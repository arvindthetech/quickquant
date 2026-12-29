import React from "react";
import QuizEngine from "./QuizEngine";
import { generateSubtractionQuestions } from "../utils/quizGenerators";

const DIFFICULTIES = [
  { value: "level1", label: "Level 1 (Single-Digit Subtraction)" },
  { value: "level2", label: "Level 2 (Two-Digit Subtraction)" },
  { value: "level3", label: "Level 3 (Mixed Addition and Subtraction)" },
  { value: "level4", label: "Level 4 (Three-Digit Subtraction)" },
  { value: "level5", label: "Level 5 (Mixed Questions)" },
];

const Subtraction = () => (
  <QuizEngine
    topicId="subtraction"
    heading="Subtraction Practice"
    pageClassName="subtraction-page"
    difficulties={DIFFICULTIES}
    generateQuestions={generateSubtractionQuestions}
  />
);

export default Subtraction;
