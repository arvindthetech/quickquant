import React, { useCallback, useEffect, useRef, useState } from "react";
import { Play, Flag, RotateCcw } from "lucide-react";
import { normalizeRange } from "../utils/quizHelpers";
import {
  getTopicStats,
  saveAttempt,
  syncAttemptToBackend,
} from "../utils/progressStore";
import RangeExplorer from "./RangeExplorer";
import "./QuizPage.css";

const DEFAULT_QUESTION_COUNT = 10;
const QUESTION_COUNT_OPTIONS = [10, 20, 30];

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
  learningColClassName = "col-6 col-md-4 mb-4",
  generateQuestions,
  useRangeForQuiz = false,
}) => {
  const hasRangeLearning = Boolean(rangeConfig && buildLearningItems);
  const hasStaticLearning = Boolean(learningItems && learningItems.length > 0);
  const hasLearningMode = hasRangeLearning || hasStaticLearning;

  const [activeTab, setActiveTab] = useState(
    hasLearningMode ? "learning" : "practice"
  );
  const [range, setRange] = useState(
    rangeConfig
      ? { start: rangeConfig.defaultStart, end: rangeConfig.defaultEnd }
      : { start: 1, end: 10 }
  );
  const [difficulty, setDifficulty] = useState(
    difficulties?.[0]?.value || "default"
  );
  const [selectedCount, setSelectedCount] = useState(questionCount);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState({ correct: 0, incorrect: 0 });
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isQuizActive, setIsQuizActive] = useState(false);
  const [isQuizEnded, setIsQuizEnded] = useState(false);
  const [topicStats, setTopicStats] = useState(() => getTopicStats(topicId));
  const [mistakes, setMistakes] = useState([]);

  const startTimeRef = useRef(null);
  const advanceTimerRef = useRef(null);
  const scoreRef = useRef({ correct: 0, incorrect: 0 });

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearAdvanceTimer, [clearAdvanceTimer]);

  // Live elapsed timer while quiz is active
  useEffect(() => {
    if (!isQuizActive || !startTimeRef.current) return undefined;
    const interval = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [isQuizActive]);

  const finishQuiz = useCallback(
    (finalScore = scoreRef.current) => {
      clearAdvanceTimer();
      const totalElapsed = startTimeRef.current
        ? Math.floor((Date.now() - startTimeRef.current) / 1000)
        : 0;
      setElapsedSeconds(totalElapsed);
      setIsQuizActive(false);
      setIsQuizEnded(true);

      if (finalScore.correct + finalScore.incorrect > 0) {
        const saved = saveAttempt({
          topicId,
          topicTitle: heading,
          difficulty: useRangeForQuiz ? "range" : difficulty,
          correct: finalScore.correct,
          incorrect: finalScore.incorrect,
          totalQuestions: questions.length || selectedCount,
          elapsedSeconds: totalElapsed,
        });
        setTopicStats(getTopicStats(topicId));
        syncAttemptToBackend(saved);
      }
    },
    [
      clearAdvanceTimer,
      difficulty,
      heading,
      questions.length,
      selectedCount,
      topicId,
      useRangeForQuiz,
    ]
  );

  const startQuiz = useCallback(() => {
    clearAdvanceTimer();
    const effectiveRange = rangeConfig
      ? normalizeRange(range.start, range.end, rangeConfig.min, rangeConfig.max)
      : null;

    if (rangeConfig && useRangeForQuiz && effectiveRange) {
      setRange(effectiveRange);
    }

    const generated = useRangeForQuiz
      ? generateQuestions(effectiveRange, selectedCount)
      : generateQuestions(difficulty, selectedCount);

    scoreRef.current = { correct: 0, incorrect: 0 };
    startTimeRef.current = Date.now();
    setQuestions(generated);
    setScore({ correct: 0, incorrect: 0 });
    setStreak(0);
    setBestStreak(0);
    setMistakes([]);
    setSelectedOption(null);
    setCurrentQuestionIndex(0);
    setElapsedSeconds(0);
    setIsQuizEnded(false);
    setIsQuizActive(true);
  }, [
    clearAdvanceTimer,
    difficulty,
    generateQuestions,
    range.end,
    range.start,
    rangeConfig,
    selectedCount,
    useRangeForQuiz,
  ]);

  const currentQuestion = questions[currentQuestionIndex];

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
        if (currentQuestionIndex < questions.length - 1) {
          setCurrentQuestionIndex((prev) => prev + 1);
          setSelectedOption(null);
        } else {
          finishQuiz(nextScore);
        }
      }, advanceDelayMs);
    },
    [
      advanceDelayMs,
      currentQuestion,
      currentQuestionIndex,
      finishQuiz,
      questions.length,
      selectedOption,
    ]
  );

  // Keyboard shortcuts 1-4 to pick options quickly during practice
  useEffect(() => {
    if (!isQuizActive || selectedOption !== null || !currentQuestion) return undefined;
    const handleKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
      const index = Number(e.key) - 1;
      if (index >= 0 && index < currentQuestion.options.length) {
        handleAnswerSelection(currentQuestion.options[index]);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentQuestion, handleAnswerSelection, isQuizActive, selectedOption]);

  const resetSetup = () => {
    clearAdvanceTimer();
    setSelectedOption(null);
    setIsQuizActive(false);
    setIsQuizEnded(false);
    setQuestions([]);
    setMistakes([]);
  };

  const getOptionButtonClass = (option) => {
    if (selectedOption === null) return "btn quiz-btn-outline quiz-option-btn w-100";
    if (option === currentQuestion.answer) return "btn btn-success quiz-option-btn w-100";
    if (option === selectedOption) return "btn btn-danger quiz-option-btn w-100";
    return "btn quiz-btn-outline quiz-option-btn w-100";
  };

  const answeredCount = score.correct + score.incorrect;
  const accuracy =
    answeredCount > 0 ? Math.round((score.correct / answeredCount) * 100) : 0;

  return (
    <div className={`quiz-page ${pageClassName}`.trim()}>
      <div className="container mt-3">
        <h2 className="text-center mb-3 quiz-heading">{heading}</h2>

        {topicStats && (
          <div className="quiz-stats-bar mb-4" aria-label="Topic progress summary">
            <span>Attempts: {topicStats.attempts}</span>
            <span>Avg Accuracy: {topicStats.accuracy}%</span>
            {topicStats.bestTimeSeconds !== null && (
              <span>Best Time: {topicStats.bestTimeSeconds}s</span>
            )}
          </div>
        )}

        {hasLearningMode && (
          <div className="quiz-mode-tabs mb-4">
            <button
              type="button"
              className={`btn quiz-btn ${
                activeTab === "learning" ? "btn-primary" : "quiz-btn-outline"
              }`}
              onClick={() => {
                clearAdvanceTimer();
                setActiveTab("learning");
              }}
            >
              📘 Learning Mode
            </button>
            <button
              type="button"
              className={`btn quiz-btn ${
                activeTab === "practice" ? "btn-primary" : "quiz-btn-outline"
              }`}
              onClick={() => setActiveTab("practice")}
            >
              🎯 Practice Mode
            </button>
          </div>
        )}

        {activeTab === "learning" && hasLearningMode ? (
          hasRangeLearning ? (
            <RangeExplorer
              idPrefix={`${topicId}-learn`}
              min={rangeConfig.min}
              max={rangeConfig.max}
              range={range}
              onChange={setRange}
              buildItems={buildLearningItems}
              colClassName={learningColClassName}
            />
          ) : (
            <div className="row">
              {learningItems.map((item) => (
                <div key={item.key} className={learningColClassName}>
                  <div className="card quiz-card h-100">
                    <div className="card-body text-center">
                      <h5 className="card-title">{item.title}</h5>
                      {item.subtitle && (
                        <p className="card-text mb-0">{item.subtitle}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="text-center">
            {!isQuizActive && !isQuizEnded ? (
              <div className="mx-auto" style={{ maxWidth: "480px" }}>
                {useRangeForQuiz && rangeConfig ? (
                  <RangeExplorer
                    idPrefix={`${topicId}-quiz`}
                    min={rangeConfig.min}
                    max={rangeConfig.max}
                    range={range}
                    onChange={setRange}
                    showCards={false}
                  />
                ) : (
                  difficulties && (
                    <div className="mb-3">
                      <label
                        htmlFor={`${topicId}-difficulty`}
                        className="form-label quiz-label"
                      >
                        Select Difficulty:
                      </label>
                      <select
                        id={`${topicId}-difficulty`}
                        className="form-control quiz-select"
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                      >
                        {difficulties.map((item) => (
                          <option key={item.value} value={item.value}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )
                )}

                {allowQuestionCountSelect && (
                  <div className="mb-3">
                    <span className="form-label quiz-label d-block">
                      Questions:
                    </span>
                    <div className="d-flex justify-content-center gap-2">
                      {QUESTION_COUNT_OPTIONS.map((count) => (
                        <button
                          key={count}
                          type="button"
                          className={`btn quiz-btn ${
                            selectedCount === count
                              ? "btn-primary"
                              : "quiz-btn-outline"
                          }`}
                          onClick={() => setSelectedCount(count)}
                        >
                          {count}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  className="btn btn-success quiz-btn d-inline-flex align-items-center gap-2 mt-2"
                  onClick={startQuiz}
                >
                  <Play size={18} /> Start Quiz
                </button>
              </div>
            ) : isQuizActive ? (
              <div>
                <div className="quiz-meta-row mb-3">
                  <span>
                    Q {currentQuestionIndex + 1} / {questions.length}
                  </span>
                  {streak >= 2 && (
                    <span className="quiz-streak-pill">🔥 {streak}</span>
                  )}
                  <span>⏱️ {elapsedSeconds}s</span>
                </div>
                <div className="mb-4 quiz-question">{currentQuestion?.question}</div>
                <div className="row">
                  {currentQuestion?.options.map((option, index) => (
                    <div key={index} className="col-md-6 mb-3">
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
                <div className="d-flex justify-content-center flex-wrap gap-3 mt-3">
                  <button
                    type="button"
                    className="btn btn-danger quiz-btn d-flex align-items-center gap-2"
                    onClick={() => finishQuiz()}
                  >
                    <Flag size={18} /> End Quiz
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary quiz-btn d-flex align-items-center gap-2"
                    onClick={resetSetup}
                  >
                    <RotateCcw size={18} />{" "}
                    {useRangeForQuiz ? "Change Range" : "Change Settings"}
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <h3 className="quiz-end-heading">🎉 Quiz Completed!</h3>
                <div className="mt-3 quiz-score">⏱️ Time Taken: {elapsedSeconds} seconds</div>
                <div className="mt-2 quiz-score">
                  ✅ Correct: {score.correct} | ❌ Incorrect: {score.incorrect} | 🎯 Accuracy: {accuracy}%
                </div>
                {bestStreak >= 2 && (
                  <div className="mt-2 quiz-score">🔥 Best Streak: {bestStreak}</div>
                )}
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
                <div className="d-flex justify-content-center flex-wrap gap-3 mt-4">
                  <button
                    type="button"
                    className="btn btn-primary quiz-btn d-flex align-items-center gap-2"
                    onClick={startQuiz}
                  >
                    <RotateCcw size={18} /> Restart Quiz
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary quiz-btn d-flex align-items-center gap-2"
                    onClick={resetSetup}
                  >
                    <RotateCcw size={18} />{" "}
                    {useRangeForQuiz ? "Change Range" : "Change Settings"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizEngine;
