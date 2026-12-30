import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Flag,
  Flame,
  Layers,
  LayoutGrid,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  Share2,
  Star,
  Swords,
  Target,
} from "lucide-react";
import { normalizeRange } from "../utils/quizHelpers";
import { getMaxUniqueQuestions } from "../utils/quizGenerators";
import { withSeededRandom } from "../utils/dailySeed";
import {
  buildChallengeUrl,
  compareChallengeResult,
  decodeChallenge,
  generateChallengeSeed,
} from "../utils/challengeLink";
import {
  getAttempts,
  getOverallStats,
  getTopicStats,
  saveAttempt,
  syncAttemptToBackend,
} from "../utils/progressStore";
import { ALL_TOPICS } from "../data/topics";
import {
  computeAttemptXp,
  computeBadges,
  getGamificationSummary,
} from "../utils/gamification";
import { useAuth } from "../context/AuthContext";
import RangeExplorer from "./RangeExplorer";
import SignInPromptModal from "./SignInPromptModal";
import ShareScoreModal from "./ShareScoreModal";
import "./QuizPage.css";

const DEFAULT_QUESTION_COUNT = 10;
const BASE_COUNT_OPTIONS = [10, 20, 30];
const SPEED_OPTIONS = [
  { id: "normal", label: "Normal", delay: 800 },
  { id: "fast", label: "Fast", delay: 300 },
  { id: "manual", label: "Manual", delay: null },
];

const PINS_KEY_PREFIX = "quickquant_pins_v1_";
const SPEED_PREF_KEY = "quickquant_quiz_speed";

const readPinned = (topicId) => {
  try {
    const raw = localStorage.getItem(`${PINS_KEY_PREFIX}${topicId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const writePinned = (topicId, keys) => {
  try {
    localStorage.setItem(`${PINS_KEY_PREFIX}${topicId}`, JSON.stringify(keys));
  } catch {
    // Ignore storage errors
  }
};

const splitFlashcardFaces = (item) => {
  if (item.subtitle) {
    return { front: item.title, back: item.subtitle };
  }
  const eqIndex = item.title.indexOf("=");
  if (eqIndex > 0) {
    return {
      front: item.title.slice(0, eqIndex).trim(),
      back: item.title.slice(eqIndex + 1).trim(),
    };
  }
  return { front: item.title, back: item.title };
};

const QuizEngine = ({
  topicId,
  heading,
  pageClassName = "",
  rangeConfig = null,
  difficulties = null,
  questionCount = DEFAULT_QUESTION_COUNT,
  allowQuestionCountSelect = true,
  advanceDelayMs = 800,
  buildLearningItems = null,
  learningItems = null,
  learningColClassName = "col-6 col-md-4",
  generateQuestions,
  useRangeForQuiz = false,
}) => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const incomingChallenge = useMemo(
    () => decodeChallenge(searchParams.get("challenge")),
    [searchParams]
  );

  const hasRangeLearning = Boolean(rangeConfig && buildLearningItems);
  const hasStaticLearning = Boolean(learningItems && learningItems.length > 0);
  const hasLearningMode = hasRangeLearning || hasStaticLearning;

  const [activeTab, setActiveTab] = useState(
    incomingChallenge || !hasLearningMode ? "practice" : "learning"
  );
  const [range, setRange] = useState(
    incomingChallenge?.range
      ? incomingChallenge.range
      : rangeConfig
      ? { start: rangeConfig.defaultStart, end: rangeConfig.defaultEnd }
      : { start: 1, end: 10 }
  );
  const [difficulty, setDifficulty] = useState(
    incomingChallenge?.difficulty &&
      difficulties?.some((d) => d.value === incomingChallenge.difficulty)
      ? incomingChallenge.difficulty
      : difficulties?.[0]?.value || "default"
  );
  const [selectedCount, setSelectedCount] = useState(
    incomingChallenge?.count || questionCount
  );
  const [speedMode, setSpeedMode] = useState(() => {
    try {
      return localStorage.getItem(SPEED_PREF_KEY) || "normal";
    } catch {
      return "normal";
    }
  });

  // Learning mode state
  const [learnQuery, setLearnQuery] = useState("");
  const [learnView, setLearnView] = useState("grid");
  const [onlyPinned, setOnlyPinned] = useState(false);
  const [pinnedKeys, setPinnedKeys] = useState(() => readPinned(topicId));
  const [flashIndex, setFlashIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Quiz state
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState({ correct: 0, incorrect: 0 });
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const { user } = useAuth();
  const [isQuizActive, setIsQuizActive] = useState(false);
  const [isQuizEnded, setIsQuizEnded] = useState(false);
  const [isRetryRun, setIsRetryRun] = useState(false);
  const [runRewards, setRunRewards] = useState(null);
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [topicStats, setTopicStats] = useState(() => getTopicStats(topicId));
  const promptTimerRef = useRef(null);
  const runSeedRef = useRef(null);
  const [mistakes, setMistakes] = useState([]);
  const [showMistakes, setShowMistakes] = useState(true);
  const [liveStatus, setLiveStatus] = useState("");

  const startTimeRef = useRef(null);
  const lastAnsweredAtRef = useRef(null);
  const advanceTimerRef = useRef(null);
  const scoreRef = useRef({ correct: 0, incorrect: 0 });
  const streakRef = useRef(0);
  const bestStreakRef = useRef(0);
  const isRetryRef = useRef(false);

  const effectiveQuizRange = useMemo(
    () =>
      rangeConfig
        ? normalizeRange(range.start, range.end, rangeConfig.min, rangeConfig.max)
        : null,
    [range.end, range.start, rangeConfig]
  );

  const maxUnique = useMemo(
    () =>
      getMaxUniqueQuestions(
        topicId,
        difficulty,
        useRangeForQuiz ? effectiveQuizRange : null
      ),
    [difficulty, effectiveQuizRange, topicId, useRangeForQuiz]
  );

  const countOptions = useMemo(() => {
    if (maxUnique === null) return BASE_COUNT_OPTIONS;
    const within = BASE_COUNT_OPTIONS.filter((n) => n <= maxUnique);
    if (!within.includes(maxUnique)) within.push(maxUnique);
    return within.sort((a, b) => a - b);
  }, [maxUnique]);

  const effectiveCount = useMemo(() => {
    if (maxUnique === null) return selectedCount;
    return Math.min(selectedCount, maxUnique);
  }, [maxUnique, selectedCount]);

  // Auto-cap selectedCount whenever difficulty or range reduces the unique pool
  useEffect(() => {
    if (maxUnique !== null && selectedCount > maxUnique) {
      setSelectedCount(maxUnique);
    }
  }, [maxUnique, selectedCount]);

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (promptTimerRef.current) {
      clearTimeout(promptTimerRef.current);
      promptTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearAdvanceTimer, [clearAdvanceTimer]);

  useEffect(() => {
    try {
      localStorage.setItem(SPEED_PREF_KEY, speedMode);
    } catch {
      // Ignore storage errors
    }
  }, [speedMode]);

  useEffect(() => {
    if (!isQuizActive || !startTimeRef.current) return undefined;
    const interval = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [isQuizActive]);

  const allLearningItems = useMemo(() => {
    if (hasRangeLearning && effectiveQuizRange) {
      return buildLearningItems(effectiveQuizRange);
    }
    return learningItems || [];
  }, [buildLearningItems, effectiveQuizRange, hasRangeLearning, learningItems]);

  const filteredLearningItems = useMemo(() => {
    const q = learnQuery.trim().toLowerCase();
    return allLearningItems.filter((item) => {
      const keyStr = String(item.key);
      if (onlyPinned && !pinnedKeys.includes(keyStr)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.subtitle || "").toLowerCase().includes(q)
      );
    });
  }, [allLearningItems, learnQuery, onlyPinned, pinnedKeys]);

  const togglePin = (key) => {
    const keyStr = String(key);
    setPinnedKeys((prev) => {
      const next = prev.includes(keyStr)
        ? prev.filter((k) => k !== keyStr)
        : [...prev, keyStr];
      writePinned(topicId, next);
      return next;
    });
  };

  const finishQuiz = useCallback(
    (finalScore = scoreRef.current) => {
      clearAdvanceTimer();
      const endTs = lastAnsweredAtRef.current || Date.now();
      const totalElapsed = startTimeRef.current
        ? Math.max(0, Math.floor((endTs - startTimeRef.current) / 1000))
        : 0;
      setElapsedSeconds(totalElapsed);
      setIsQuizActive(false);
      setIsQuizEnded(true);
      setShowMistakes(true);

      // Do not save retry-mistakes sessions into overall stats so bestTime stays honest.
      const answered = finalScore.correct + finalScore.incorrect;
      if (!isRetryRef.current && answered > 0) {
        const prevStats = getTopicStats(topicId);
        const prevEarned = new Set(
          computeBadges({
            attempts: getAttempts(),
            overallStats: getOverallStats(),
            liveTopicIds: ALL_TOPICS.filter((t) => t.status === "live").map(
              (t) => t.id
            ),
          })
            .filter((b) => b.earned)
            .map((b) => b.id)
        );

        const saved = saveAttempt({
          topicId,
          topicTitle: heading,
          difficulty: useRangeForQuiz ? "range" : difficulty,
          correct: finalScore.correct,
          incorrect: finalScore.incorrect,
          totalQuestions: questions.length || effectiveCount,
          elapsedSeconds: totalElapsed,
        });

        const isNewPb =
          finalScore.correct > 0 &&
          prevStats?.bestTimeSeconds !== null &&
          prevStats?.bestTimeSeconds !== undefined &&
          totalElapsed < prevStats.bestTimeSeconds;

        const earnedXp = computeAttemptXp(saved);
        const summary = getGamificationSummary({
          attempts: getAttempts(),
          overallStats: getOverallStats(),
          liveTopics: ALL_TOPICS.filter((t) => t.status === "live"),
        });
        const newBadges = summary.badges.filter(
          (b) => b.earned && !prevEarned.has(b.id)
        );

        setRunRewards({
          xp: earnedXp,
          rankLabel: summary.rank.current.label,
          pace: answered > 0 ? (totalElapsed / answered).toFixed(1) : null,
          isNewPb,
          newBadges,
        });

        if (!user && earnedXp > 0) {
          promptTimerRef.current = setTimeout(() => {
            setShowSignInModal(true);
          }, 450);
        }

        setTopicStats(getTopicStats(topicId));
        syncAttemptToBackend(saved);
      } else {
        setRunRewards(null);
      }
    },
    [
      clearAdvanceTimer,
      difficulty,
      effectiveCount,
      heading,
      questions.length,
      topicId,
      useRangeForQuiz,
      user,
    ]
  );

  const launchQuestions = useCallback(
    (questionList, retry = false) => {
      clearAdvanceTimer();
      scoreRef.current = { correct: 0, incorrect: 0 };
      streakRef.current = 0;
      bestStreakRef.current = 0;
      isRetryRef.current = retry;
      startTimeRef.current = Date.now();
      lastAnsweredAtRef.current = null;
      setIsRetryRun(retry);
      setRunRewards(null);
      setShowSignInModal(false);
      setShowShareModal(false);
      setQuestions(questionList);
      setScore({ correct: 0, incorrect: 0 });
      setStreak(0);
      setBestStreak(0);
      setMistakes([]);
      setSelectedOption(null);
      setCurrentQuestionIndex(0);
      setElapsedSeconds(0);
      setLiveStatus("");
      setIsQuizEnded(false);
      setIsQuizActive(true);
    },
    [clearAdvanceTimer]
  );

  const startQuiz = useCallback(() => {
    if (rangeConfig && useRangeForQuiz && effectiveQuizRange) {
      setRange(effectiveQuizRange);
    }

    const seed = incomingChallenge?.seed || generateChallengeSeed();
    runSeedRef.current = seed;
    const generated = withSeededRandom(seed, () =>
      useRangeForQuiz
        ? generateQuestions(effectiveQuizRange, effectiveCount)
        : generateQuestions(difficulty, effectiveCount)
    );

    launchQuestions(generated, false);
  }, [
    difficulty,
    effectiveCount,
    effectiveQuizRange,
    generateQuestions,
    incomingChallenge?.seed,
    launchQuestions,
    rangeConfig,
    useRangeForQuiz,
  ]);

  const retryMistakes = () => {
    const retryList = mistakes.map((m) => m.rawQuestion).filter(Boolean);
    if (retryList.length > 0) {
      launchQuestions(retryList, true);
    }
  };

  const currentQuestion = questions[currentQuestionIndex];

  const advanceToNext = useCallback(() => {
    clearAdvanceTimer();
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedOption(null);
      setLiveStatus("");
    } else {
      finishQuiz(scoreRef.current);
    }
  }, [clearAdvanceTimer, currentQuestionIndex, finishQuiz, questions.length]);

  const handleAnswerSelection = useCallback(
    (option) => {
      if (!currentQuestion || selectedOption !== null) return;
      setSelectedOption(option);

      const isCorrect = option === currentQuestion.answer;
      const nextScore = {
        correct: scoreRef.current.correct + (isCorrect ? 1 : 0),
        incorrect: scoreRef.current.incorrect + (isCorrect ? 0 : 1),
      };
      scoreRef.current = nextScore;
      setScore(nextScore);

      if (currentQuestionIndex === questions.length - 1) {
        lastAnsweredAtRef.current = Date.now();
      }

      if (isCorrect) {
        const nextStreak = streakRef.current + 1;
        streakRef.current = nextStreak;
        bestStreakRef.current = Math.max(bestStreakRef.current, nextStreak);
        setStreak(nextStreak);
        setBestStreak(bestStreakRef.current);
        setLiveStatus("Correct!");
      } else {
        streakRef.current = 0;
        setStreak(0);
        setLiveStatus(`Incorrect. Correct answer is ${currentQuestion.answer}.`);
        setMistakes((prev) => [
          ...prev,
          {
            question: currentQuestion.question,
            chosen: option,
            answer: currentQuestion.answer,
            tip: currentQuestion.tip,
            rawQuestion: currentQuestion,
          },
        ]);
      }

      const activeSpeed = SPEED_OPTIONS.find((s) => s.id === speedMode);
      const delay = activeSpeed ? activeSpeed.delay : advanceDelayMs;

      if (delay !== null) {
        advanceTimerRef.current = setTimeout(() => {
          advanceTimerRef.current = null;
          if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex((prev) => prev + 1);
            setSelectedOption(null);
            setLiveStatus("");
          } else {
            finishQuiz(nextScore);
          }
        }, delay);
      }
    },
    [
      advanceDelayMs,
      currentQuestion,
      currentQuestionIndex,
      finishQuiz,
      questions.length,
      selectedOption,
      speedMode,
    ]
  );

  useEffect(() => {
    if (!isQuizActive || !currentQuestion) return undefined;
    const handleKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
      if (selectedOption !== null) {
        if (speedMode === "manual" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          advanceToNext();
        }
        return;
      }
      const index = Number(e.key) - 1;
      if (index >= 0 && index < currentQuestion.options.length) {
        handleAnswerSelection(currentQuestion.options[index]);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [advanceToNext, currentQuestion, handleAnswerSelection, isQuizActive, selectedOption, speedMode]);

  const resetSetup = () => {
    clearAdvanceTimer();
    setSelectedOption(null);
    setIsQuizActive(false);
    setIsQuizEnded(false);
    setIsRetryRun(false);
    setQuestions([]);
    setMistakes([]);
  };

  const getOptionButtonClass = (option) => {
    if (selectedOption === null) return "btn quiz-option-btn opt-idle";
    if (option === currentQuestion.answer) return "btn quiz-option-btn opt-correct";
    if (option === selectedOption) return "btn quiz-option-btn opt-wrong";
    return "btn quiz-option-btn opt-dim";
  };

  const answeredCount = score.correct + score.incorrect;
  const accuracy =
    answeredCount > 0 ? Math.round((score.correct / answeredCount) * 100) : 0;
  const progressPct =
    questions.length > 0
      ? Math.round(
          ((currentQuestionIndex + (selectedOption !== null ? 1 : 0)) /
            questions.length) *
            100
        )
      : 0;
  const ringTone = accuracy >= 80 ? "high" : accuracy >= 50 ? "mid" : "low";

  const safeFlashIndex =
    filteredLearningItems.length > 0
      ? flashIndex % filteredLearningItems.length
      : 0;
  const currentFlashItem = filteredLearningItems[safeFlashIndex];
  const flashFaces = currentFlashItem
    ? splitFlashcardFaces(currentFlashItem)
    : null;

  return (
    <div className={`quiz-page ${pageClassName}`.trim()}>
      <div className="quiz-top-nav">
        <Link to="/" className="quiz-back-link">
          <ArrowLeft size={16} /> Back
        </Link>
        {isQuizActive && (
          <button
            type="button"
            className="quiz-back-link"
            onClick={() => finishQuiz()}
          >
            <Flag size={14} /> Finish
          </button>
        )}
      </div>

      <h2 className="text-center quiz-heading">{heading}</h2>

      {incomingChallenge && !isQuizEnded && (
        <div className="challenge-banner tabular-nums">
          <Swords size={15} />{" "}
          <span>
            <strong>{incomingChallenge.senderName}</strong> challenged you: beat{" "}
            <strong>
              {incomingChallenge.correct}/{incomingChallenge.total}
            </strong>{" "}
            in <strong>{incomingChallenge.elapsedSeconds}s</strong> (same questions)
          </span>
        </div>
      )}

      {topicStats && (
        <div className="quiz-stats-bar tabular-nums" aria-label="Topic progress summary">
          <span>
            <Target size={13} /> {topicStats.accuracy}% avg
          </span>
          <span>{topicStats.attempts} runs</span>
          {topicStats.bestTimeSeconds !== null && (
            <span>Best {topicStats.bestTimeSeconds}s</span>
          )}
        </div>
      )}

      {hasLearningMode && !isQuizActive && (
        <div className="text-center">
          <div className="quiz-mode-tabs">
            <button
              type="button"
              className={`quiz-mode-btn ${activeTab === "learning" ? "active" : ""}`}
              onClick={() => {
                clearAdvanceTimer();
                setActiveTab("learning");
              }}
            >
              <BookOpen size={16} /> Learn
            </button>
            <button
              type="button"
              className={`quiz-mode-btn ${activeTab === "practice" ? "active" : ""}`}
              onClick={() => setActiveTab("practice")}
            >
              <Play size={16} /> Practice
            </button>
          </div>
        </div>
      )}

      {activeTab === "learning" && hasLearningMode && !isQuizActive ? (
        <div>
          {hasRangeLearning && (
            <RangeExplorer
              idPrefix={`${topicId}-learn`}
              min={rangeConfig.min}
              max={rangeConfig.max}
              range={range}
              onChange={setRange}
            />
          )}

          <div className="learn-toolbar">
            <input
              type="search"
              className="learn-filter-input"
              placeholder="Filter items"
              value={learnQuery}
              onChange={(e) => {
                setLearnQuery(e.target.value);
                setFlashIndex(0);
                setIsFlipped(false);
              }}
              aria-label="Filter learning items"
            />
            <div className="learn-view-toggles">
              <button
                type="button"
                className={`quiz-pill ${onlyPinned ? "selected" : ""}`}
                onClick={() => {
                  setOnlyPinned((prev) => !prev);
                  setFlashIndex(0);
                  setIsFlipped(false);
                }}
              >
                <Star size={14} className="me-1" /> Saved ({pinnedKeys.length})
              </button>
              <button
                type="button"
                className={`quiz-pill ${learnView === "grid" ? "selected" : ""}`}
                onClick={() => setLearnView("grid")}
                aria-label="Grid view"
              >
                <LayoutGrid size={14} />
              </button>
              <button
                type="button"
                className={`quiz-pill ${learnView === "flashcard" ? "selected" : ""}`}
                onClick={() => {
                  setLearnView("flashcard");
                  setIsFlipped(false);
                }}
                aria-label="Flashcard view"
              >
                <Layers size={14} />
              </button>
            </div>
          </div>

          {filteredLearningItems.length === 0 ? (
            <div className="empty-live-note">
              {onlyPinned
                ? "No saved items yet. Tap the star on any card to bookmark it for revision."
                : "No items match your filter."}
            </div>
          ) : learnView === "grid" ? (
            <div className="row g-3">
              {filteredLearningItems.map((item) => {
                const pinned = pinnedKeys.includes(String(item.key));
                return (
                  <div key={item.key} className={learningColClassName}>
                    <div className="card quiz-card h-100">
                      <button
                        type="button"
                        className={`learn-star-btn ${pinned ? "pinned" : ""}`}
                        onClick={() => togglePin(item.key)}
                        aria-label={pinned ? "Remove bookmark" : "Bookmark item"}
                      >
                        <Star size={14} fill={pinned ? "currentColor" : "none"} />
                      </button>
                      <div className="card-body">
                        <h5 className="card-title">{item.title}</h5>
                        {item.subtitle && (
                          <p className="card-text mb-0">{item.subtitle}</p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flashcard-wrap">
              <div
                role="button"
                tabIndex={0}
                className={`flashcard-box ${isFlipped ? "flipped" : ""}`}
                onClick={() => setIsFlipped((prev) => !prev)}
                onKeyDown={(e) => {
                  if (e.key === " " || e.key === "Enter") {
                    e.preventDefault();
                    setIsFlipped((prev) => !prev);
                  }
                }}
                aria-label="Flip flashcard"
              >
                <button
                  type="button"
                  className={`learn-star-btn ${
                    pinnedKeys.includes(String(currentFlashItem.key)) ? "pinned" : ""
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePin(currentFlashItem.key);
                  }}
                  aria-label="Toggle bookmark"
                >
                  <Star
                    size={16}
                    fill={
                      pinnedKeys.includes(String(currentFlashItem.key))
                        ? "currentColor"
                        : "none"
                    }
                  />
                </button>
                <div className={isFlipped ? "flashcard-sub" : "flashcard-main"}>
                  {isFlipped ? flashFaces.back : flashFaces.front}
                </div>
                <div className="flashcard-hint">
                  {isFlipped ? "Tap to see prompt" : "Tap to reveal answer"}
                </div>
              </div>
              <div className="d-flex justify-content-between align-items-center mt-3">
                <button
                  type="button"
                  className="quiz-pill"
                  onClick={() => {
                    setFlashIndex(
                      (prev) =>
                        (prev - 1 + filteredLearningItems.length) %
                        filteredLearningItems.length
                    );
                    setIsFlipped(false);
                  }}
                >
                  <ChevronLeft size={16} /> Prev
                </button>
                <span className="fw-bold tabular-nums text-muted">
                  {safeFlashIndex + 1} / {filteredLearningItems.length}
                </span>
                <button
                  type="button"
                  className="quiz-pill"
                  onClick={() => {
                    setFlashIndex((prev) => (prev + 1) % filteredLearningItems.length);
                    setIsFlipped(false);
                  }}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center">
          {!isQuizActive && !isQuizEnded ? (
            <div className="quiz-setup">
              {useRangeForQuiz && rangeConfig ? (
                <div className="quiz-setup-group">
                  <RangeExplorer
                    idPrefix={`${topicId}-quiz`}
                    min={rangeConfig.min}
                    max={rangeConfig.max}
                    range={range}
                    onChange={setRange}
                  />
                </div>
              ) : (
                difficulties && (
                  <div className="quiz-setup-group">
                    <span className="quiz-label">Difficulty</span>
                    <div className="quiz-pill-grid">
                      {difficulties.map((item) => (
                        <button
                          key={item.value}
                          type="button"
                          className={`quiz-pill ${
                            difficulty === item.value ? "selected" : ""
                          }`}
                          onClick={() => setDifficulty(item.value)}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              )}

              {allowQuestionCountSelect && (
                <div className="quiz-setup-group">
                  <span className="quiz-label">
                    Questions
                    {maxUnique !== null ? ` (max ${maxUnique} unique)` : ""}
                  </span>
                  <div className="quiz-pill-grid">
                    {countOptions.map((count) => (
                      <button
                        key={count}
                        type="button"
                        className={`quiz-pill tabular-nums ${
                          effectiveCount === count ? "selected" : ""
                        }`}
                        onClick={() => setSelectedCount(count)}
                      >
                        {count}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="quiz-setup-group">
                <span className="quiz-label">Pace</span>
                <div className="quiz-pill-grid">
                  {SPEED_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`quiz-pill ${
                        speedMode === opt.id ? "selected" : ""
                      }`}
                      onClick={() => setSpeedMode(opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary quiz-btn mt-2"
                onClick={startQuiz}
              >
                <Play size={18} /> Start Drill ({effectiveCount} Qs)
              </button>
            </div>
          ) : isQuizActive ? (
            <div>
              <div className="visually-hidden" aria-live="polite">
                {liveStatus}
              </div>
              {isRetryRun && (
                <div className="mb-2">
                  <span className="hero-pill">Retry Mistakes · won't affect Best Time</span>
                </div>
              )}
              <div className="quiz-progress-track" aria-hidden="true">
                <div
                  className="quiz-progress-fill"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="quiz-meta-row tabular-nums">
                <span>
                  Q {currentQuestionIndex + 1} / {questions.length}
                </span>
                {streak >= 2 && (
                  <span className="quiz-streak-pill">
                    <Flame size={14} /> {streak}
                  </span>
                )}
                <span className="quiz-meta-item">
                  <Clock size={14} /> {elapsedSeconds}s
                </span>
              </div>

              <div className="quiz-question-box">
                <p className="quiz-question">{currentQuestion?.question}</p>
              </div>

              <div className="row g-3">
                {currentQuestion?.options.map((option, index) => (
                  <div key={`${currentQuestionIndex}-${option}`} className="col-md-6">
                    <button
                      type="button"
                      className={getOptionButtonClass(option)}
                      onClick={() => handleAnswerSelection(option)}
                      disabled={selectedOption !== null}
                    >
                      <span className="quiz-key-hint">{index + 1}</span>
                      {option}
                    </button>
                  </div>
                ))}
              </div>

              {selectedOption !== null &&
                selectedOption !== currentQuestion?.answer &&
                currentQuestion?.tip && (
                  <div className="quiz-inline-tip">
                    <Lightbulb size={15} className="flex-shrink-0 mt-1" />
                    <span>{currentQuestion.tip}</span>
                  </div>
                )}

              <div className="d-flex justify-content-center flex-wrap gap-2 mt-4">
                {selectedOption !== null && speedMode === "manual" && (
                  <button
                    type="button"
                    className="btn btn-primary quiz-btn"
                    onClick={advanceToNext}
                  >
                    {currentQuestionIndex < questions.length - 1 ? (
                      <>
                        Next Question <ArrowRight size={16} />
                      </>
                    ) : (
                      "See Results"
                    )}
                  </button>
                )}
                <button
                  type="button"
                  className="btn quiz-btn quiz-btn-outline"
                  onClick={resetSetup}
                >
                  <RotateCcw size={16} />{" "}
                  {useRangeForQuiz ? "Change Range" : "Settings"}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="quiz-result-hero">
                <div className={`score-ring ${ringTone} tabular-nums`}>
                  <div className="score-ring-value">{accuracy}%</div>
                  <div className="score-ring-label">Accuracy</div>
                </div>
                <h3 className="quiz-end-heading">
                  {accuracy >= 80
                    ? "Great speed & accuracy"
                    : accuracy >= 50
                    ? "Solid run. Keep pushing."
                    : "Warm-up complete. Review tips below."}
                </h3>
                {runRewards && !isRetryRun && (
                  <div className="quiz-reward-row tabular-nums">
                    {user ? (
                      <>
                        <span className="reward-pill">+{runRewards.xp} XP</span>
                        {runRewards.pace && (
                          <span className="reward-pill pace">{runRewards.pace}s/Q</span>
                        )}
                        {runRewards.isNewPb && (
                          <span className="reward-pill pb">NEW PB</span>
                        )}
                        {runRewards.newBadges.map((b) => (
                          <span key={b.id} className="reward-pill badge">
                            {b.title}
                          </span>
                        ))}
                      </>
                    ) : (
                      <>
                        {runRewards.pace && (
                          <span className="reward-pill pace">{runRewards.pace}s/Q</span>
                        )}
                        {runRewards.xp > 0 && (
                          <button
                            type="button"
                            className="reward-pill guest-locked"
                            onClick={() => setShowSignInModal(true)}
                          >
                            <Lock size={12} /> +{runRewards.xp} XP unsaved, save it
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}
                {isRetryRun && (
                  <span className="hero-pill">
                    Retry practice (Best Time &amp; run count unchanged)
                  </span>
                )}
              </div>

              <div className="quiz-result-grid tabular-nums">
                <div className="quiz-result-stat">
                  <div className="quiz-result-stat-val text-success">{score.correct}</div>
                  <div className="quiz-result-stat-lbl">Correct</div>
                </div>
                <div className="quiz-result-stat">
                  <div className="quiz-result-stat-val text-danger">{score.incorrect}</div>
                  <div className="quiz-result-stat-lbl">Incorrect</div>
                </div>
                <div className="quiz-result-stat">
                  <div className="quiz-result-stat-val">{elapsedSeconds}s</div>
                  <div className="quiz-result-stat-lbl">Time</div>
                </div>
                <div className="quiz-result-stat">
                  <div className="quiz-result-stat-val">
                    <Flame size={16} /> {bestStreak}
                  </div>
                  <div className="quiz-result-stat-lbl">Best Streak</div>
                </div>
              </div>

              {incomingChallenge && !isRetryRun && (() => {
                const vs = compareChallengeResult({
                  friend: incomingChallenge,
                  mine: {
                    correct: score.correct,
                    total: answeredCount,
                    elapsedSeconds,
                  },
                });
                if (!vs) return null;
                return (
                  <div className={`challenge-vs-card ${vs.outcome} tabular-nums`}>
                    <div className="challenge-vs-title">
                      <Swords size={15} /> {vs.label}
                    </div>
                    <div className="challenge-vs-grid">
                      <div className="challenge-vs-col">
                        <span className="challenge-vs-score">
                          {score.correct}/{answeredCount}
                        </span>
                        <span>You, {elapsedSeconds}s</span>
                      </div>
                      <span className="challenge-vs-badge">VS</span>
                      <div className="challenge-vs-col">
                        <span className="challenge-vs-score">
                          {incomingChallenge.correct}/{incomingChallenge.total}
                        </span>
                        <span>
                          {incomingChallenge.senderName}, {incomingChallenge.elapsedSeconds}s
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })()}

              <div className="d-flex justify-content-center flex-wrap gap-2 mt-4">
                <button
                  type="button"
                  className="btn btn-primary quiz-btn"
                  onClick={startQuiz}
                >
                  <RotateCcw size={16} /> Play Again
                </button>
                {mistakes.length > 0 && (
                  <button
                    type="button"
                    className="btn quiz-btn qq-btn-accent"
                    onClick={retryMistakes}
                  >
                    Retry Mistakes ({mistakes.length})
                  </button>
                )}
                <button
                  type="button"
                  className="btn quiz-btn quiz-btn-outline"
                  onClick={() => setShowShareModal(true)}
                >
                  <Share2 size={16} /> Share Score
                </button>
                <button
                  type="button"
                  className="btn quiz-btn quiz-btn-outline"
                  onClick={resetSetup}
                >
                  {useRangeForQuiz ? "Change Range" : "Settings"}
                </button>
              </div>

              {mistakes.length > 0 && (
                <div className="quiz-mistakes mt-4 mx-auto">
                  <button
                    type="button"
                    className="d-flex justify-content-between align-items-center w-100 border-0 bg-transparent p-0 fw-bold"
                    style={{ color: "var(--text-color)" }}
                    onClick={() => setShowMistakes((prev) => !prev)}
                    aria-expanded={showMistakes}
                  >
                    <span>Review Mistakes ({mistakes.length})</span>
                    {showMistakes ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                  {showMistakes && (
                    <div className="mt-2">
                      {mistakes.map((item, idx) => (
                        <div key={idx} className="quiz-mistake-item">
                          <div className="fw-bold">{item.question}</div>
                          <div className="small">
                            Your answer:{" "}
                            <span className="text-danger fw-bold">{item.chosen}</span> ·
                            Correct:{" "}
                            <span className="text-success fw-bold">{item.answer}</span>
                          </div>
                          {item.tip && (
                            <div className="quiz-mistake-tip">
                              <Lightbulb size={14} className="flex-shrink-0 mt-1" />
                              <span>{item.tip}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <SignInPromptModal
        open={showSignInModal}
        onClose={() => setShowSignInModal(false)}
        xp={runRewards?.xp || 0}
        context="xp"
      />

      <ShareScoreModal
        open={showShareModal}
        onClose={() => setShowShareModal(false)}
        scoreData={{
          title: heading,
          subtitle: useRangeForQuiz ? "RANGE DRILL" : String(difficulty).toUpperCase(),
          accuracy,
          correct: score.correct,
          incorrect: score.incorrect,
          total: answeredCount,
          elapsedSeconds,
          bestStreak,
          pace:
            answeredCount > 0
              ? (elapsedSeconds / answeredCount).toFixed(1)
              : null,
          isNewPb: Boolean(runRewards?.isNewPb && user),
          showRankXp: Boolean(user && !isRetryRun && runRewards),
          rankLabel: runRewards?.rankLabel || "",
          xpEarned: runRewards?.xp || 0,
          playerName: user?.name ? user.name.trim().split(/\s+/)[0] : "",
          challengeUrl: !isRetryRun
            ? buildChallengeUrl(location.pathname, {
                seed: runSeedRef.current || generateChallengeSeed(),
                difficulty: useRangeForQuiz ? "range" : difficulty,
                count: questions.length || effectiveCount,
                senderName: user?.name || "A friend",
                correct: score.correct,
                total: answeredCount,
                elapsedSeconds,
                range: useRangeForQuiz ? effectiveQuizRange : null,
              })
            : "",
        }}
      />
    </div>
  );
};

export default QuizEngine;
