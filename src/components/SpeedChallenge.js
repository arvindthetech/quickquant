import React, { useCallback, useEffect, useRef, useState } from "react";
import { Play, Flag, RotateCcw } from "lucide-react";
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
  const pick = generators[Math.floor(Math.random() * generators.length)];
  return pick();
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
      }, 350);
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

  const getOptionClass = (option) => {
    if (selectedOption === null) return "btn quiz-btn-outline quiz-option-btn w-100";
    if (option === currentQuestion.answer) return "btn btn-success quiz-option-btn w-100";
    if (option === selectedOption) return "btn btn-danger quiz-option-btn w-100";
    return "btn quiz-btn-outline quiz-option-btn w-100";
  };

  return (
    <div className="quiz-page speed-challenge-page">
      <div className="container mt-3 text-center">
        <h2 className="mb-3 quiz-heading">⚡ 2-Minute Speed Challenge</h2>

        {stats && (
          <div className="quiz-stats-bar mb-4">
            <span>Runs: {stats.attempts}</span>
            <span>Avg Accuracy: {stats.accuracy}%</span>
          </div>
        )}

        {!isActive && !isEnded ? (
          <div className="mx-auto" style={{ maxWidth: "560px" }}>
            <p className="mb-4 fw-semibold">
              Solve as many mixed mental-math questions as you can in 2 minutes!
              Covers Addition, Subtraction, Multiplication, Division, Squares,
              Cubes, Fractions ↔ Percentages, and BODMAS. Use keys{" "}
              <code>1</code>–<code>4</code> for maximum speed.
            </p>
            <button
              type="button"
              className="btn btn-success quiz-btn d-inline-flex align-items-center gap-2"
              onClick={startChallenge}
            >
              <Play size={18} /> Start 2-Min Sprint
            </button>
          </div>
        ) : isActive ? (
          <div>
            <div className="quiz-meta-row mb-3">
              <span>✅ {score.correct} | ❌ {score.incorrect}</span>
              {streak >= 2 && (
                <span className="quiz-streak-pill">🔥 {streak}</span>
              )}
              <span className={`challenge-timer ${timeLeft <= 20 ? "urgent" : ""}`}>
                {formatTime(timeLeft)}
              </span>
            </div>
            <div className="mb-4 quiz-question">{currentQuestion?.question}</div>
            <div className="row">
              {currentQuestion?.options.map((option, index) => (
                <div key={index} className="col-md-6 mb-3">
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
            <button
              type="button"
              className="btn btn-danger quiz-btn d-inline-flex align-items-center gap-2 mt-3"
              onClick={finishChallenge}
            >
              <Flag size={18} /> Finish Early
            </button>
          </div>
        ) : (
          <div>
            <h3 className="quiz-end-heading">⏱️ Time's Up!</h3>
            <div className="mt-3 quiz-score">
              Solved: {total} · Correct: {score.correct} · Incorrect: {score.incorrect}
            </div>
            <div className="mt-2 quiz-score">
              🎯 Accuracy: {accuracy}%
              {bestStreak >= 2 ? ` · 🔥 Best Streak: ${bestStreak}` : ""}
            </div>
            {mistakes.length > 0 && (
              <div className="quiz-mistakes mt-4 mx-auto">
                <h4 className="mb-3">Review Mistakes</h4>
                {mistakes.map((item, idx) => (
                  <div key={idx} className="quiz-mistake-item">
                    <div className="fw-bold">{item.question}</div>
                    <div>
                      Your answer: <span className="text-danger">{item.chosen}</span> ·
                      Correct: <span className="text-success">{item.answer}</span>
                    </div>
                    {item.tip && (
                      <div className="quiz-mistake-tip">💡 {item.tip}</div>
                    )}
                  </div>
                ))}
              </div>
            )}
            <button
              type="button"
              className="btn btn-primary quiz-btn d-inline-flex align-items-center gap-2 mt-4"
              onClick={startChallenge}
            >
              <RotateCcw size={18} /> Run Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpeedChallenge;
