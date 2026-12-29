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

const QuizEngine = ({
  topicId,
  heading,
  pageClassName = "",
  rangeConfig = null,
  difficulties = null,
  questionCount = DEFAULT_QUESTION_COUNT,
  advanceDelayMs = 800,
  buildLearningItems = null,
  learningColClassName = "col-6 col-md-4 mb-4",
  generateQuestions,
  useRangeForQuiz = false,
}) => {
  const hasLearningMode = Boolean(rangeConfig && buildLearningItems);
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
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState({ correct: 0, incorrect: 0 });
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
          totalQuestions: questions.length || questionCount,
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
      questionCount,
      questions.length,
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
      ? generateQuestions(effectiveRange, questionCount)
      : generateQuestions(difficulty, questionCount);

    scoreRef.current = { correct: 0, incorrect: 0 };
    startTimeRef.current = Date.now();
    setQuestions(generated);
    setScore({ correct: 0, incorrect: 0 });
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
    questionCount,
    range.end,
    range.start,
    rangeConfig,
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

      if (!isCorrect) {
        setMistakes((prev) => [
          ...prev,
          {
            question: currentQuestion.question,
            chosen: option,
            answer: currentQuestion.answer,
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
                <button
                  type="button"
                  className="btn btn-success quiz-btn d-inline-flex align-items-center gap-2"
                  onClick={startQuiz}
                >
                  <Play size={18} /> Start Quiz
                </button>
              </div>
            ) : isQuizActive ? (
              <div>
                <div className="quiz-meta-row mb-3">
                  <span>
                    Question {currentQuestionIndex + 1} of {questions.length}
                  </span>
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
                    {useRangeForQuiz ? "Change Range" : "Change Difficulty"}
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
                    {useRangeForQuiz ? "Change Range" : "Change Difficulty"}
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
