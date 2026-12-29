import React from "react";
import QuizEngine from "./QuizEngine";
import { generateMultiplicationQuestions } from "../utils/quizGenerators";

const DIFFICULTIES = [
  { value: "level1", label: "Level 1 (Single-Digit Multiplication)" },
  { value: "level2", label: "Level 2 (Two-Digit × One-Digit Multiplication)" },
  { value: "level3", label: "Level 3 (Two-Digit × Two-Digit Multiplication)" },
  { value: "level4", label: "Level 4 (Mixed Questions)" },
];

const Multiplication = () => (
  <QuizEngine
    topicId="multiplication"
    heading="Multiplication Practice"
    pageClassName="multiplication-page"
    difficulties={DIFFICULTIES}
    generateQuestions={generateMultiplicationQuestions}
  />
);

export default Multiplication;