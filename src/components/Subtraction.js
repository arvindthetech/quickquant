import React, { useEffect, useRef, useState } from 'react';
import { Play, Flag, RotateCcw } from 'lucide-react';
import { generateNumericOptions } from '../utils/quizHelpers';
import './QuizPage.css';

const createSubtractionQuestion = (level) => {
  if (level === 1) {
    const num1 = Math.floor(Math.random() * 9) + 1;
    const num2 = Math.floor(Math.random() * num1) + 1;
    const answer = num1 - num2;
    return {
      question: `What is ${num1} - ${num2}?`,
      options: generateNumericOptions(answer, { minValue: 0, asString: true }),
      answer: String(answer),
    };
  }
  if (level === 2) {
    const num1 = Math.floor(Math.random() * 90) + 10;
    const num2 = Math.floor(Math.random() * num1) + 1;
    const answer = num1 - num2;
    return {
      question: `What is ${num1} - ${num2}?`,
      options: generateNumericOptions(answer, { minValue: 0, asString: true }),
      answer: String(answer),
    };
  }
  if (level === 3) {
    const num1 = Math.floor(Math.random() * 90) + 10;
    const num2 = Math.floor(Math.random() * 90) + 10;
    const num3 = Math.floor(Math.random() * 90) + 10;
    const isAddFirst = Math.random() > 0.5;
    const answer = isAddFirst ? num1 + num2 - num3 : num1 - num2 + num3;
    const questionText = isAddFirst
      ? `What is ${num1} + ${num2} - ${num3}?`
      : `What is ${num1} - ${num2} + ${num3}?`;
    // Allow negative distractors since level 3 results can be negative.
    return {
      question: questionText,
      options: generateNumericOptions(answer, { minValue: null, asString: true }),
      answer: String(answer),
    };
  }
  const num1 = Math.floor(Math.random() * 900) + 100;
  const num2 = Math.floor(Math.random() * num1) + 1;
  const answer = num1 - num2;
  return {
    question: `What is ${num1} - ${num2}?`,
    options: generateNumericOptions(answer, { minValue: 0, asString: true }),
    answer: String(answer),
  };
};

const Subtraction = () => {
  const [difficulty, setDifficulty] = useState('level1');
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState({ correct: 0, incorrect: 0 });
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isQuizActive, setIsQuizActive] = useState(false);
  const [isQuizEnded, setIsQuizEnded] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const advanceTimerRef = useRef(null);

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  useEffect(() => clearAdvanceTimer, []);

  const generateQuizQuestions = () => {
    const levelMap = { level1: 1, level2: 2, level3: 3, level4: 4 };
    return Array.from({ length: 10 }, () => {
      const level = levelMap[difficulty] || Math.floor(Math.random() * 4) + 1;
      return createSubtractionQuestion(level);
    });
  };

  const endQuiz = () => {
    clearAdvanceTimer();
    setIsQuizActive(false);
    setIsQuizEnded(true);
    setElapsedSeconds(startTime ? Math.floor((Date.now() - startTime) / 1000) : 0);
  };

  const startQuiz = () => {
    clearAdvanceTimer();
    setQuizQuestions(generateQuizQuestions());
    setSelectedOption(null);
    setIsQuizActive(true);
    setIsQuizEnded(false);
    setScore({ correct: 0, incorrect: 0 });
    setElapsedSeconds(0);
    setCurrentQuestionIndex(0);
    setStartTime(Date.now());
  };

  const handleAnswerSelection = (option) => {
    if (selectedOption !== null) return;
    setSelectedOption(option);
    const current = quizQuestions[currentQuestionIndex];
    if (option === current.answer) {
      setScore((prev) => ({ ...prev, correct: prev.correct + 1 }));
    } else {
      setScore((prev) => ({ ...prev, incorrect: prev.incorrect + 1 }));
    }
    advanceTimerRef.current = setTimeout(() => {
      advanceTimerRef.current = null;
      if (currentQuestionIndex < quizQuestions.length - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
        setSelectedOption(null);
      } else {
        endQuiz();
      }
    }, 800);
  };

  const resetDifficulty = () => {
    clearAdvanceTimer();
    setSelectedOption(null);
    setIsQuizActive(false);
    setIsQuizEnded(false);
    setQuizQuestions([]);
  };

  const currentQuestion = quizQuestions[currentQuestionIndex];

  const getOptionButtonClass = (option) => {
    if (selectedOption === null) return 'btn quiz-btn-outline quiz-option-btn w-100';
    if (option === currentQuestion.answer) return 'btn btn-success quiz-option-btn w-100';
    if (option === selectedOption) return 'btn btn-danger quiz-option-btn w-100';
    return 'btn quiz-btn-outline quiz-option-btn w-100';
  };

  return (
    <div className="quiz-page subtraction-page">
      <div className="container mt-3">
        <h2 className="text-center mb-4 quiz-heading">Subtraction Practice</h2>
        <div className="text-center">
          {!isQuizActive && !isQuizEnded ? (
            <div className="mx-auto" style={{ maxWidth: '480px' }}>
              <div className="mb-3">
                <label htmlFor="subtractionDifficulty" className="form-label quiz-label">Select Difficulty:</label>
                <select
                  id="subtractionDifficulty"
                  className="form-control quiz-select"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                >
                  <option value="level1">Level 1 (Single-Digit Subtraction)</option>
                  <option value="level2">Level 2 (Two-Digit Subtraction)</option>
                  <option value="level3">Level 3 (Mixed Addition and Subtraction)</option>
                  <option value="level4">Level 4 (Three-Digit Subtraction)</option>
                  <option value="level5">Level 5 (Mixed Questions)</option>
                </select>
              </div>
              <button type="button" className="btn btn-success quiz-btn d-inline-flex align-items-center gap-2" onClick={startQuiz}>
                <Play size={18} /> Start Quiz
              </button>
            </div>
          ) : isQuizActive ? (
            <div>
              <div className="mb-3 quiz-question">
                Question {currentQuestionIndex + 1} of {quizQuestions.length}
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
                      {option}
                    </button>
                  </div>
                ))}
              </div>
              <div className="d-flex justify-content-center flex-wrap gap-3 mt-3">
                <button type="button" className="btn btn-danger quiz-btn d-flex align-items-center gap-2" onClick={endQuiz}>
                  <Flag size={18} /> End Quiz
                </button>
                <button type="button" className="btn btn-secondary quiz-btn d-flex align-items-center gap-2" onClick={resetDifficulty}>
                  <RotateCcw size={18} /> Change Difficulty
                </button>
              </div>
            </div>
          ) : (
            <div>
              <h3 className="quiz-end-heading">🎉 Quiz Completed!</h3>
              <div className="mt-3 quiz-score">⏱️ Time Taken: {elapsedSeconds} seconds</div>
              <div className="mt-3 quiz-score">✅ Correct: {score.correct} | ❌ Incorrect: {score.incorrect}</div>
              <div className="d-flex justify-content-center flex-wrap gap-3 mt-4">
                <button type="button" className="btn btn-primary quiz-btn d-flex align-items-center gap-2" onClick={startQuiz}>
                  <RotateCcw size={18} /> Restart Quiz
                </button>
                <button type="button" className="btn btn-secondary quiz-btn d-flex align-items-center gap-2" onClick={resetDifficulty}>
                  <RotateCcw size={18} /> Change Difficulty
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Subtraction;
