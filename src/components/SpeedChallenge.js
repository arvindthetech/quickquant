import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Flag, Flame, Play, RotateCcw, Target } from "lucide-react";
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
  getTopicStats,
  saveAttempt,
  syncAttemptToBackend,
} from "../utils/progressStore";
import "./QuizPage.css";

const CHALLENGE_SECONDS = 120;

const createChallengeQuestion = () => {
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
  return generators[Math.floor(Math.random() * generators.length)]();
};

const SpeedChallenge = () => {
  const [isActive, setIsActive] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [timeLeft, setTimeLeft] = useState(CHALLENGE_SECONDS);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState({ correct: 0, incorrect: 0 });
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [mistakes, setMistakes] = useState([]);
  const [stats, setStats] = useState(() => getTopicStats("speed-challenge"));

  const scoreRef = useRef({ correct: 0, incorrect: 0 });
  const startTimeRef = useRef(null);
  const advanceTimerRef = useRef(null);
  const finishedRef = useRef(false);

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  const finishChallenge = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearAdvanceTimer();
    setIsActive(false);
    setIsEnded(true);

    const finalScore = scoreRef.current;
    const elapsed = startTimeRef.current
      ? Math.min(
          CHALLENGE_SECONDS,
          Math.floor((Date.now() - startTimeRef.current) / 1000)
        )
      : CHALLENGE_SECONDS;

    if (finalScore.correct + finalScore.incorrect > 0) {
      const saved = saveAttempt({
        topicId: "speed-challenge",
        topicTitle: "2-Min Speed Challenge",
        difficulty: "sprint",
        correct: finalScore.correct,
        incorrect: finalScore.incorrect,
        totalQuestions: finalScore.correct + finalScore.incorrect,
        elapsedSeconds: elapsed,
      });
      setStats(getTopicStats("speed-challenge"));
      syncAttemptToBackend(saved);
    }
  }, [clearAdvanceTimer]);

  useEffect(() => clearAdvanceTimer, [clearAdvanceTimer]);

  useEffect(() => {
    if (!isActive) return undefined;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          finishChallenge();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [finishChallenge, isActive]);

  const startChallenge = () => {
    clearAdvanceTimer();
    finishedRef.current = false;
    scoreRef.current = { correct: 0, incorrect: 0 };
    startTimeRef.current = Date.now();
    setScore({ correct: 0, incorrect: 0 });
    setStreak(0);
    setBestStreak(0);
    setMistakes([]);
    setSelectedOption(null);
    setTimeLeft(CHALLENGE_SECONDS);
    setCurrentQuestion(createChallengeQuestion());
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
        setStreak((prev) => {
          const next = prev + 1;
          setBestStreak((best) => Math.max(best, next));
          return next;
        });
      } else {
        setStreak(0);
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
          setCurrentQuestion(createChallengeQuestion());
          setSelectedOption(null);
        }
      }, 320);
    },
    [currentQuestion, selectedOption]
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

      <h2 className="text-center quiz-heading">⚡ 2-Minute Speed Challenge</h2>

      {stats && (
        <div className="quiz-stats-bar tabular-nums">
          <span>
            <Target size={13} /> {stats.accuracy}% avg
          </span>
          <span>{stats.attempts} sprints</span>
        </div>
      )}

      {!isActive && !isEnded ? (
        <div className="quiz-setup">
          <p className="mb-4 fw-semibold" style={{ color: "var(--muted-text-color)" }}>
            Rapid-fire mixed sprint across Addition, Subtraction, Multiplication,
            Division, Squares, Cubes, Fractions ↔ Percentages, and BODMAS. Press{" "}
            <code>1</code>–<code>4</code> for maximum speed.
          </p>
          <button
            type="button"
            className="btn quiz-btn qq-btn-accent"
            onClick={startChallenge}
          >
            <Play size={18} /> Start 2-Min Sprint
          </button>
        </div>
      ) : isActive ? (
        <div>
          <div className="quiz-progress-track" aria-hidden="true">
            <div
              className={`quiz-progress-fill ${timerTone}`}
              style={{ width: `${timePct}%` }}
            />
          </div>
          <div className="quiz-meta-row tabular-nums">
            <span>
              ✅ {score.correct} · ❌ {score.incorrect}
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
              <div key={index} className="col-md-6">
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
            <h3 className="quiz-end-heading">⏱ Time's Up!</h3>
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
              <div className="quiz-result-stat-val">🔥 {bestStreak}</div>
              <div className="quiz-result-stat-lbl">Best Streak</div>
            </div>
          </div>

          <button
            type="button"
            className="btn quiz-btn qq-btn-accent mt-4"
            onClick={startChallenge}
          >
            <RotateCcw size={16} /> Run Again
          </button>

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
                    <div className="quiz-mistake-tip">💡 {item.tip}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SpeedChallenge;
