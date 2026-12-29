import React, { useEffect, useRef, useState } from 'react';
import { Play, Flag, RotateCcw } from 'lucide-react';
import {
  clampNumber,
  generateNumericOptions,
  normalizeRange,
} from '../utils/quizHelpers';
import './QuizPage.css';

const MIN_VAL = 1;
const MAX_VAL = 100;

const SquareRoot = () => {
  const [activeTab, setActiveTab] = useState('learning');
  const [range, setRange] = useState({ start: 1, end: 10 });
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

  const effectiveRange = normalizeRange(range.start, range.end, MIN_VAL, MAX_VAL);

  const generateSquareRoots = () => {
    const squareRoots = [];
    for (let i = effectiveRange.start; i <= effectiveRange.end; i += 1) {
      squareRoots.push({ number: i, squareRoot: Math.sqrt(i).toFixed(2) });
    }
    return squareRoots;
  };

  const generateQuizQuestions = () => {
    const questions = [];
    for (let i = 0; i < 10; i += 1) {
      if (difficulty === 'level1') {
        const num = Math.floor(Math.random() * 10) + 1;
        const perfectSquare = num * num;
        const answer = Math.sqrt(perfectSquare).toFixed(2);
        questions.push({
          question: `What is the square root of ${perfectSquare}?`,
          options: generateNumericOptions(answer, { decimals: 2, minValue: 0.5, spread: 1 }),
          answer,
        });
      } else {
        const num = Math.floor(Math.random() * 20) + 1;
        const answer = Math.sqrt(num).toFixed(2);
        questions.push({
          question: `What is the square root of ${num}?`,
          options: generateNumericOptions(answer, { decimals: 2, minValue: 0.5, spread: 1 }),
          answer,
        });
      }
    }
    return questions;
  };

  const handleRangeChange = (field, rawValue) => {
    if (rawValue === '') {
      setRange((prev) => ({ ...prev, [field]: '' }));
      return;
    }
    const clamped = clampNumber(rawValue, MIN_VAL, MAX_VAL, MIN_VAL);
    setRange((prev) => ({ ...prev, [field]: clamped }));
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
    <div className="quiz-page square-root-page">
      <div className="container mt-3">
        <h2 className="text-center mb-4 quiz-heading">Square Root Explorer</h2>
        <div className="quiz-mode-tabs mb-4">
          <button
            type="button"
            className={`btn quiz-btn ${activeTab === 'learning' ? 'btn-primary' : 'quiz-btn-outline'}`}
            onClick={() => {
              clearAdvanceTimer();
              setActiveTab('learning');
            }}
          >
            📘 Learning Mode
          </button>
          <button
            type="button"
            className={`btn quiz-btn ${activeTab === 'practice' ? 'btn-primary' : 'quiz-btn-outline'}`}
            onClick={() => setActiveTab('practice')}
          >
            🎯 Practice Mode
          </button>
        </div>

        {activeTab === 'learning' ? (
          <div>
            <div className="row justify-content-center mb-3">
              <div className="col-md-6">
                <div className="mb-3">
                  <label htmlFor="sqrtStartRange" className="form-label quiz-label">
                    Start Range ({MIN_VAL}-{MAX_VAL}):
                  </label>
                  <input
                    type="number"
                    id="sqrtStartRange"
                    className="form-control quiz-input"
                    value={range.start}
                    min={MIN_VAL}
                    max={MAX_VAL}
                    onChange={(e) => handleRangeChange('start', e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="sqrtEndRange" className="form-label quiz-label">
                    End Range ({MIN_VAL}-{MAX_VAL}):
                  </label>
                  <input
                    type="number"
                    id="sqrtEndRange"
                    className="form-control quiz-input"
                    value={range.end}
                    min={MIN_VAL}
                    max={MAX_VAL}
                    onChange={(e) => handleRangeChange('end', e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="row">
              {generateSquareRoots().map((squareRoot) => (
                <div key={squareRoot.number} className="col-6 col-md-4 mb-4">
                  <div className="card quiz-card h-100">
                    <div className="card-body text-center">
                      <h5 className="card-title">√{squareRoot.number} = {squareRoot.squareRoot}</h5>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center">
            {!isQuizActive && !isQuizEnded ? (
              <div className="mx-auto" style={{ maxWidth: '480px' }}>
                <div className="mb-3">
                  <label htmlFor="sqrtDifficulty" className="form-label quiz-label">
                    Select Difficulty:
                  </label>
                  <select
                    id="sqrtDifficulty"
                    className="form-control quiz-select"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                  >
                    <option value="level1">Level 1 (Perfect Squares)</option>
                    <option value="level2">Level 2 (Integer Non-Perfect Squares)</option>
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
        )}
      </div>
    </div>
  );
};

export default SquareRoot;