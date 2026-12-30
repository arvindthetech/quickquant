import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Flag,
  Flame,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  Share2,
  Swords,
  Target,
  X,
} from "lucide-react";
import {
  generateAdditionQuestions,
  generateCubeQuestions,
  generateDivisionQuestions,
  generateFractionPercentQuestions,
  generateMultiplicationQuestions,
  generateSimplificationQuestions,
  generateSquareQuestions,
  generateSubtractionQuestions,
} from "../utils/quizGenerators";
import {
  getAttempts,
  getOverallStats,
  getTopicStats,
  saveAttempt,
  syncAttemptToBackend,
} from "../utils/progressStore";
import {
  generateDailySprintBatch,
  getTodayDateKey,
  withSeededRandom,
} from "../utils/dailySeed";
import {
  buildChallengeUrl,
  compareChallengeResult,
  decodeChallenge,
  generateChallengeSeed,
} from "../utils/challengeLink";
import { ALL_TOPICS } from "../data/topics";
import {
  computeAttemptXp,
  computeBadges,
  getGamificationSummary,
} from "../utils/gamification";
import { useAuth } from "../context/AuthContext";
import SignInPromptModal from "./SignInPromptModal";
import ShareScoreModal from "./ShareScoreModal";
import "./QuizPage.css";

const CHALLENGE_SECONDS = 120;
const RECENT_WINDOW = 25;
const LIVE_TOPICS = ALL_TOPICS.filter((t) => t.status === "live");
const LIVE_TOPIC_IDS = LIVE_TOPICS.map((t) => t.id);

const pickFreshChallengeQuestion = (recentKeys) => {
  const generators = [
    () => generateAdditionQuestions("level2", 1)[0],
    () => generateSubtractionQuestions("level2", 1)[0],
    () => generateMultiplicationQuestions("level2", 1)[0],
    () => generateDivisionQuestions("level1", 1)[0],
    () => generateSquareQuestions("easy", 1)[0],
    () => generateCubeQuestions("level1", 1)[0],
    () => generateFractionPercentQuestions("mixed", 1)[0],
    () => generateSimplificationQuestions("level1", 1)[0],
  ];

  let candidate = null;
  for (let i = 0; i < 20; i += 1) {
    const q = generators[Math.floor(Math.random() * generators.length)]();
    candidate = q;
    const key = q.key || q.question;
    if (!recentKeys.includes(key)) {
      recentKeys.push(key);
      if (recentKeys.length > RECENT_WINDOW) recentKeys.shift();
      return q;
    }
  }
  return candidate;
};

const SpeedChallenge = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const incomingChallenge = React.useMemo(
    () => decodeChallenge(searchParams.get("challenge")),
    [searchParams]
  );
  const initialMode =
    searchParams.get("mode") === "daily" || incomingChallenge?.mode === "daily"
      ? "daily"
      : "random";
  const [sprintMode, setSprintMode] = useState(initialMode);
  const dailyDate = getTodayDateKey();
  const isDaily = sprintMode === "daily";
  const topicId = isDaily ? "daily-sprint" : "speed-challenge";
  const runSeedRef = useRef(null);

  const [isActive, setIsActive] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [timeLeft, setTimeLeft] = useState(CHALLENGE_SECONDS);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionSeq, setQuestionSeq] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState({ correct: 0, incorrect: 0 });
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [mistakes, setMistakes] = useState([]);
  const [stats, setStats] = useState(() => getTopicStats(topicId));
  const [liveStatus, setLiveStatus] = useState("");
  const [runRewards, setRunRewards] = useState(null);
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [finalElapsed, setFinalElapsed] = useState(0);

  const scoreRef = useRef({ correct: 0, incorrect: 0 });
  const streakRef = useRef(0);
  const bestStreakRef = useRef(0);
  const startTimeRef = useRef(null);
  const endTimeRef = useRef(null);
  const advanceTimerRef = useRef(null);
  const promptTimerRef = useRef(null);
  const finishedRef = useRef(false);
  const recentKeysRef = useRef([]);
  const dailyQueueRef = useRef([]);
  const dailyIndexRef = useRef(0);
  const dailyBatchRef = useRef(0);

  useEffect(() => {
    const paramMode = searchParams.get("mode") === "daily" ? "daily" : "random";
    if (!isActive && paramMode !== sprintMode) {
      setSprintMode(paramMode);
    }
  }, [isActive, searchParams, sprintMode]);

  useEffect(() => {
    setStats(getTopicStats(topicId));
  }, [topicId]);

  const switchMode = (nextMode) => {
    setSprintMode(nextMode);
    setIsEnded(false);
    setRunRewards(null);
    if (nextMode === "daily") {
      setSearchParams({ mode: "daily" }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const getNextQuestion = useCallback(() => {
    if (sprintMode === "daily") {
      if (dailyIndexRef.current >= dailyQueueRef.current.length) {
        const nextBatch = generateDailySprintBatch(
          dailyDate,
          dailyBatchRef.current,
          40
        );
        dailyBatchRef.current += 1;
        dailyQueueRef.current = dailyQueueRef.current.concat(nextBatch);
      }
      const q = dailyQueueRef.current[dailyIndexRef.current];
      dailyIndexRef.current += 1;
      return q;
    }
    const activeSeed = incomingChallenge?.seed || runSeedRef.current;
    if (activeSeed) {
      if (dailyIndexRef.current >= dailyQueueRef.current.length) {
        const seedKey = `${activeSeed}:${dailyBatchRef.current}`;
        const nextBatch = withSeededRandom(seedKey, () =>
          generateDailySprintBatch(seedKey, 0, 40)
        );
        dailyBatchRef.current += 1;
        dailyQueueRef.current = dailyQueueRef.current.concat(nextBatch);
      }
      const q = dailyQueueRef.current[dailyIndexRef.current];
      dailyIndexRef.current += 1;
      return q;
    }
    return pickFreshChallengeQuestion(recentKeysRef.current);
  }, [dailyDate, incomingChallenge?.seed, sprintMode]);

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

  const finishChallenge = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearAdvanceTimer();
    setIsActive(false);
    setIsEnded(true);
    setTimeLeft(0);

    const finalScore = scoreRef.current;
    const elapsed = startTimeRef.current
      ? Math.min(
          CHALLENGE_SECONDS,
          Math.floor((Date.now() - startTimeRef.current) / 1000)
        )
      : CHALLENGE_SECONDS;
    setFinalElapsed(elapsed);

    const answered = finalScore.correct + finalScore.incorrect;
    if (answered > 0) {
      const prevAttempts = getAttempts();
      const prevBestCorrect = prevAttempts
        .filter((a) => a.topicId === topicId)
        .reduce((max, a) => Math.max(max, a.correct || 0), 0);
      const prevEarned = new Set(
        computeBadges({
          attempts: prevAttempts,
          overallStats: getOverallStats(),
          liveTopicIds: LIVE_TOPIC_IDS,
        })
          .filter((b) => b.earned)
          .map((b) => b.id)
      );

      const saved = saveAttempt({
        topicId,
        topicTitle: isDaily ? "Daily Seeded Sprint" : "2-Min Speed Challenge",
        difficulty: isDaily ? "daily" : "sprint",
        correct: finalScore.correct,
        incorrect: finalScore.incorrect,
        totalQuestions: answered,
        elapsedSeconds: elapsed,
      });

      const earnedXp = computeAttemptXp(saved);
      const updatedAttempts = getAttempts();
      const updatedStats = getOverallStats();
      const summary = getGamificationSummary({
        attempts: updatedAttempts,
        overallStats: updatedStats,
        liveTopics: LIVE_TOPICS,
      });
      const newBadges = summary.badges.filter(
        (b) => b.earned && !prevEarned.has(b.id)
      );

      setRunRewards({
        xp: earnedXp,
        rankLabel: summary.rank.current.label,
        isNewPb: finalScore.correct > 0 && finalScore.correct > prevBestCorrect,
        pace: answered > 0 ? (elapsed / answered).toFixed(1) : null,
        newBadges,
      });

      if (!user && earnedXp > 0) {
        promptTimerRef.current = setTimeout(() => {
          setShowSignInModal(true);
        }, 450);
      }

      setStats(getTopicStats(topicId));
      syncAttemptToBackend(saved);
    }
  }, [clearAdvanceTimer, isDaily, topicId, user]);

  useEffect(() => clearAdvanceTimer, [clearAdvanceTimer]);

  // Wall-clock countdown prevents timer drift when tab is backgrounded or phone sleeps.
  useEffect(() => {
    if (!isActive || !endTimeRef.current) return undefined;
    const interval = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil((endTimeRef.current - Date.now()) / 1000)
      );
      setTimeLeft(remaining);
      if (remaining === 0) {
        clearInterval(interval);
        finishChallenge();
      }
    }, 250);
    return () => clearInterval(interval);
  }, [finishChallenge, isActive]);

  const startChallenge = () => {
    clearAdvanceTimer();
    finishedRef.current = false;
    scoreRef.current = { correct: 0, incorrect: 0 };
    streakRef.current = 0;
    bestStreakRef.current = 0;
    recentKeysRef.current = [];
    dailyQueueRef.current = [];
    dailyIndexRef.current = 0;
    dailyBatchRef.current = 0;
    runSeedRef.current = isDaily
      ? `daily-${dailyDate}`
      : incomingChallenge?.seed || generateChallengeSeed();
    const now = Date.now();
    startTimeRef.current = now;
    endTimeRef.current = now + CHALLENGE_SECONDS * 1000;
    setScore({ correct: 0, incorrect: 0 });
    setStreak(0);
    setBestStreak(0);
    setMistakes([]);
    setSelectedOption(null);
    setLiveStatus("");
    setRunRewards(null);
    setShowSignInModal(false);
    setShowShareModal(false);
    setTimeLeft(CHALLENGE_SECONDS);
    setCurrentQuestion(getNextQuestion());
    setQuestionSeq(1);
    setIsEnded(false);
    setIsActive(true);
  };

  const handleAnswer = useCallback(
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
        setLiveStatus(`Incorrect. Answer is ${currentQuestion.answer}.`);
        setMistakes((prev) => [
          ...prev,
          {
            question: currentQuestion.question,
            chosen: option,
            answer: currentQuestion.answer,
            tip: currentQuestion.tip,
          },
        ]);
      }

      advanceTimerRef.current = setTimeout(() => {
        advanceTimerRef.current = null;
        if (!finishedRef.current) {
          setCurrentQuestion(getNextQuestion());
          setQuestionSeq((prev) => prev + 1);
          setSelectedOption(null);
          setLiveStatus("");
        }
      }, 320);
    },
    [currentQuestion, getNextQuestion, selectedOption]
  );

  useEffect(() => {
    if (!isActive || selectedOption !== null || !currentQuestion) return undefined;
    const onKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
      const index = Number(e.key) - 1;
      if (index >= 0 && index < currentQuestion.options.length) {
        handleAnswer(currentQuestion.options[index]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentQuestion, handleAnswer, isActive, selectedOption]);

  const formatTime = (sec) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${mins}:${String(rem).padStart(2, "0")}`;
  };

  const total = score.correct + score.incorrect;
  const accuracy = total > 0 ? Math.round((score.correct / total) * 100) : 0;
  const timePct = Math.round((timeLeft / CHALLENGE_SECONDS) * 100);
  const timerTone =
    timeLeft <= 20 ? "timer-urgent" : timeLeft <= 50 ? "timer-warn" : "timer-ok";
  const ringTone = accuracy >= 80 ? "high" : accuracy >= 50 ? "mid" : "low";

  const getOptionClass = (option) => {
    if (selectedOption === null) return "btn quiz-option-btn opt-idle";
    if (option === currentQuestion.answer) return "btn quiz-option-btn opt-correct";
    if (option === selectedOption) return "btn quiz-option-btn opt-wrong";
    return "btn quiz-option-btn opt-dim";
  };

  return (
    <div className="quiz-page speed-challenge-page">
      <div className="quiz-top-nav">
        <Link to="/" className="quiz-back-link">
          <ArrowLeft size={16} /> Back
        </Link>
        {isActive && (
          <button
            type="button"
            className="quiz-back-link"
            onClick={finishChallenge}
          >
            <Flag size={14} /> Finish Early
          </button>
        )}
      </div>

      <h2 className="text-center quiz-heading">
        {isDaily ? "Daily Seeded Sprint" : "2-Minute Speed Challenge"}
      </h2>

      {incomingChallenge && !isEnded && (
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

      {stats && (
        <div className="quiz-stats-bar tabular-nums">
          <span>
            <Target size={13} /> {stats.accuracy}% avg
          </span>
          <span>{stats.attempts} sprints</span>
        </div>
      )}

      {!isActive && !isEnded && (
        <div className="text-center mb-3">
          <div className="quiz-mode-tabs" role="tablist" aria-label="Sprint mode">
            <button
              type="button"
              role="tab"
              aria-selected={!isDaily}
              className={`quiz-mode-btn ${!isDaily ? "active" : ""}`}
              onClick={() => switchMode("random")}
            >
              <Play size={15} /> Random
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isDaily}
              className={`quiz-mode-btn ${isDaily ? "active" : ""}`}
              onClick={() => switchMode("daily")}
            >
              <Calendar size={15} /> Daily ({dailyDate.slice(5)})
            </button>
          </div>
        </div>
      )}

      {!isActive && !isEnded ? (
        <div className="quiz-setup">
          <p className="mb-4 fw-semibold" style={{ color: "var(--muted-text-color)" }}>
            {isDaily ? (
              <>
                Today&apos;s set (<code>{dailyDate}</code>): every student gets the{" "}
                <strong>same questions in the same order</strong>. Press{" "}
                <code>1</code>-<code>4</code> for speed.
              </>
            ) : (
              <>
                Rapid-fire mixed sprint across arithmetic, squares, cubes, fractions,
                and BODMAS. Press <code>1</code>-<code>4</code> for speed.
              </>
            )}
          </p>
          <button
            type="button"
            className="btn quiz-btn qq-btn-accent"
            onClick={startChallenge}
          >
            <Play size={18} />{" "}
            {isDaily ? "Start Daily Sprint" : "Start 2-Min Sprint"}
          </button>
        </div>
      ) : isActive ? (
        <div>
          <div className="visually-hidden" aria-live="polite">
            {liveStatus}
          </div>
          <div className="quiz-progress-track" aria-hidden="true">
            <div
              className={`quiz-progress-fill ${timerTone}`}
              style={{ width: `${timePct}%` }}
            />
          </div>
          <div className="quiz-meta-row tabular-nums">
            <span className="quiz-score-tally">
              <span className="quiz-score-ok">
                <Check size={15} /> {score.correct}
              </span>
              <span className="quiz-score-bad">
                <X size={15} /> {score.incorrect}
              </span>
            </span>
            {streak >= 2 && (
              <span className="quiz-streak-pill">
                <Flame size={14} /> {streak}
              </span>
            )}
            <span className={`challenge-timer ${timeLeft <= 20 ? "urgent" : ""}`}>
              {formatTime(timeLeft)}
            </span>
          </div>

          <div className="quiz-question-box">
            <p className="quiz-question">{currentQuestion?.question}</p>
          </div>

          <div className="row g-3">
            {currentQuestion?.options.map((option, index) => (
              <div key={`${questionSeq}-${option}`} className="col-md-6">
                <button
                  type="button"
                  className={getOptionClass(option)}
                  onClick={() => handleAnswer(option)}
                  disabled={selectedOption !== null}
                >
                  <span className="quiz-key-hint">{index + 1}</span>
                  {option}
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center">
          <div className="quiz-result-hero">
            <div className={`score-ring ${ringTone} tabular-nums`}>
              <div className="score-ring-value">{accuracy}%</div>
              <div className="score-ring-label">Accuracy</div>
            </div>
            <h3 className="quiz-end-heading">
              <Clock size={22} /> Time&apos;s up
            </h3>
            {runRewards && (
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
          </div>

          <div className="quiz-result-grid tabular-nums">
            <div className="quiz-result-stat">
              <div className="quiz-result-stat-val">{total}</div>
              <div className="quiz-result-stat-lbl">Solved</div>
            </div>
            <div className="quiz-result-stat">
              <div className="quiz-result-stat-val text-success">{score.correct}</div>
              <div className="quiz-result-stat-lbl">Correct</div>
            </div>
            <div className="quiz-result-stat">
              <div className="quiz-result-stat-val text-danger">{score.incorrect}</div>
              <div className="quiz-result-stat-lbl">Incorrect</div>
            </div>
            <div className="quiz-result-stat">
              <div className="quiz-result-stat-val">
                <Flame size={16} /> {bestStreak}
              </div>
              <div className="quiz-result-stat-lbl">Best Streak</div>
            </div>
          </div>

          {incomingChallenge && (() => {
            const vs = compareChallengeResult({
              friend: incomingChallenge,
              mine: {
                correct: score.correct,
                total,
                elapsedSeconds: finalElapsed,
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
                      {score.correct}/{total}
                    </span>
                    <span>You, {finalElapsed}s</span>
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
              className="btn quiz-btn qq-btn-accent"
              onClick={startChallenge}
            >
              <RotateCcw size={16} /> Run Again
            </button>
            <button
              type="button"
              className="btn quiz-btn quiz-btn-outline"
              onClick={() => setShowShareModal(true)}
            >
              <Share2 size={16} /> Share Score
            </button>
          </div>

          {mistakes.length > 0 && (
            <div className="quiz-mistakes mt-4 mx-auto">
              <h4 className="mb-2 fw-bold">Review Mistakes ({mistakes.length})</h4>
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
          title: isDaily ? `Daily Sprint · ${dailyDate}` : "2-Min Speed Sprint",
          subtitle: isDaily ? "DAILY SPRINT" : "2-MIN SPRINT",
          isDaily,
          dailyDate,
          accuracy,
          correct: score.correct,
          incorrect: score.incorrect,
          total,
          elapsedSeconds: finalElapsed,
          bestStreak,
          pace: runRewards?.pace || (total > 0 ? (finalElapsed / total).toFixed(1) : null),
          isNewPb: Boolean(runRewards?.isNewPb && user),
          showRankXp: Boolean(user && runRewards),
          rankLabel: runRewards?.rankLabel || "",
          xpEarned: runRewards?.xp || 0,
          playerName: user?.name ? user.name.trim().split(/\s+/)[0] : "",
          challengeUrl: buildChallengeUrl("/speed-challenge", {
            seed: isDaily
              ? `daily-${dailyDate}`
              : runSeedRef.current || generateChallengeSeed(),
            difficulty: isDaily ? "daily" : "sprint",
            count: total || 20,
            mode: isDaily ? "daily" : "random",
            senderName: user?.name || "A friend",
            correct: score.correct,
            total,
            elapsedSeconds: finalElapsed,
          }),
        }}
      />
    </div>
  );
};

export default SpeedChallenge;
