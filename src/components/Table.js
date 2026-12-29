import React, { useEffect, useRef, useState } from 'react';
import { Play, Flag, RotateCcw } from 'lucide-react';
import {
  clampNumber,
  generateNumericOptions,
  normalizeRange,
} from '../utils/quizHelpers';
import './QuizPage.css';

const MIN_TABLE = 1;
const MAX_TABLE = 30;

const Table = () => {
  const [activeTab, setActiveTab] = useState('learning');
  const [tablesRange, setTablesRange] = useState({ start: 1, end: 5 });
  const [questions, setQuestions] = useState([]);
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

  const effectiveRange = normalizeRange(
    tablesRange.start,
    tablesRange.end,
    MIN_TABLE,
    MAX_TABLE
  );

  const generateTables = () => {
    const tables = [];
    for (let i = effectiveRange.start; i <= effectiveRange.end; i += 1) {
      const tableRow = [];
      for (let j = 1; j <= 10; j += 1) {
        tableRow.push(i * j);
      }
      tables.push({ number: i, values: tableRow });
    }
    return tables;
  };

  const generateQuestions = () => {
    const { start, end } = effectiveRange;
    const generated = [];
    for (let i = 0; i < 10; i += 1) {
      const num1 = Math.floor(Math.random() * (end - start + 1)) + start;
      const num2 = Math.floor(Math.random() * 10) + 1;
      const answer = num1 * num2;
      const options = generateNumericOptions(answer, { minValue: 1 });
      generated.push({ num1, num2, answer, options });
    }
    return generated;
  };

  const handleRangeChange = (field, rawValue) => {
    if (rawValue === '') {
      setTablesRange((prev) => ({ ...prev, [field]: '' }));
      return;
    }
    const clamped = clampNumber(rawValue, MIN_TABLE, MAX_TABLE, MIN_TABLE);
    setTablesRange((prev) => ({ ...prev, [field]: clamped }));
  };

  const endQuiz = () => {
    clearAdvanceTimer();
    setIsQuizActive(false);
    setIsQuizEnded(true);
    setElapsedSeconds(startTime ? Math.floor((Date.now() - startTime) / 1000) : 0);
  };

  const startQuiz = () => {
    clearAdvanceTimer();
    setTablesRange(effectiveRange);
    setQuestions(generateQuestions());
    setSelectedOption(null);
    setIsQuizActive(true);
    setIsQuizEnded(false);
    setScore({ correct: 0, incorrect: 0 });
    setCurrentQuestionIndex(0);
    setStartTime(Date.now());
    setElapsedSeconds(0);
  };

  const handleAnswerSelection = (option) => {
    if (selectedOption !== null) return;
    setSelectedOption(option);
    const current = questions[currentQuestionIndex];
    if (option === current.answer) {
      setScore((prev) => ({ ...prev, correct: prev.correct + 1 }));
    } else {
      setScore((prev) => ({ ...prev, incorrect: prev.incorrect + 1 }));
    }
    advanceTimerRef.current = setTimeout(() => {
      advanceTimerRef.current = null;
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
        setSelectedOption(null);
      } else {
        endQuiz();
      }
    }, 800);
  };

  const changeRange = () => {
    clearAdvanceTimer();
    setSelectedOption(null);
    setIsQuizActive(false);
    setIsQuizEnded(false);
    setQuestions([]);
  };

  const currentQuestion = questions[currentQuestionIndex];

  const getOptionButtonClass = (option) => {
    if (selectedOption === null) return 'btn quiz-btn-outline quiz-option-btn w-100';
    if (option === currentQuestion.answer) return 'btn btn-success quiz-option-btn w-100';
    if (option === selectedOption) return 'btn btn-danger quiz-option-btn w-100';
    return 'btn quiz-btn-outline quiz-option-btn w-100';
  };

  return (
    <div className="quiz-page table-page">
      <div className="container mt-3">
        <h2 className="text-center mb-4 quiz-heading">Tables Explorer</h2>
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
                  <label htmlFor="tableStartRange" className="form-label quiz-label">
                    Start Range ({MIN_TABLE}-{MAX_TABLE}):
                  </label>
                  <input
                    type="number"
                    id="tableStartRange"
                    className="form-control quiz-input"
                    value={tablesRange.start}
                    min={MIN_TABLE}
                    max={MAX_TABLE}
                    onChange={(e) => handleRangeChange('start', e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="tableEndRange" className="form-label quiz-label">
                    End Range ({MIN_TABLE}-{MAX_TABLE}):
                  </label>
                  <input
                    type="number"
                    id="tableEndRange"
                    className="form-control quiz-input"
                    value={tablesRange.end}
                    min={MIN_TABLE}
                    max={MAX_TABLE}
                    onChange={(e) => handleRangeChange('end', e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="row">
              {generateTables().map((table) => (
                <div key={table.number} className="col-12 col-sm-6 col-md-4 mb-4">
                  <div className="card quiz-card h-100">
                    <div className="card-body text-center">
                      <h5 className="card-title">Table of {table.number}</h5>
                      <p className="card-text">{table.values.join(', ')}</p>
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
                  <label htmlFor="tableQuizStart" className="form-label quiz-label">
                    Start Range ({MIN_TABLE}-{MAX_TABLE}):
                  </label>
                  <input
                    type="number"
                    id="tableQuizStart"
                    className="form-control quiz-input"
                    value={tablesRange.start}
                    min={MIN_TABLE}
                    max={MAX_TABLE}
                    onChange={(e) => handleRangeChange('start', e.target.value)}
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="tableQuizEnd" className="form-label quiz-label">
                    End Range ({MIN_TABLE}-{MAX_TABLE}):
                  </label>
                  <input
                    type="number"
                    id="tableQuizEnd"
                    className="form-control quiz-input"
                    value={tablesRange.end}
                    min={MIN_TABLE}
                    max={MAX_TABLE}
                    onChange={(e) => handleRangeChange('end', e.target.value)}
                  />
                </div>
                <button type="button" className="btn btn-success quiz-btn d-inline-flex align-items-center gap-2" onClick={startQuiz}>
                  <Play size={18} /> Start Quiz
                </button>
              </div>
            ) : isQuizActive ? (
              <div>
                <div className="mb-3 quiz-question">
                  Question {currentQuestionIndex + 1} of {questions.length}
                </div>
                <div className="mb-4 quiz-question">
                  What is {currentQuestion?.num1} × {currentQuestion?.num2}?
                </div>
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
                  <button type="button" className="btn btn-secondary quiz-btn d-flex align-items-center gap-2" onClick={changeRange}>
                    <RotateCcw size={18} /> Change Range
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
                  <button type="button" className="btn btn-secondary quiz-btn d-flex align-items-center gap-2" onClick={changeRange}>
                    <RotateCcw size={18} /> Change Range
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

export default Table;