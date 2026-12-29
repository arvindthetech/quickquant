import React from "react";
import QuizEngine from "./QuizEngine";
import { generateAdditionQuestions } from "../utils/quizGenerators";

const DIFFICULTIES = [
  { value: "level1", label: "Level 1 (Single-Digit Addition)" },
  { value: "level2", label: "Level 2 (Two-Digit Addition)" },
  { value: "level3", label: "Level 3 (Three Two-Digit Addition)" },
  { value: "level4", label: "Level 4 (Three-Digit Addition)" },
  { value: "level5", label: "Level 5 (Mixed Questions)" },
];

const Addition = () => (
  <QuizEngine
    topicId="addition"
    heading="Addition Practice"
    pageClassName="addition-page"
    difficulties={DIFFICULTIES}
    generateQuestions={generateAdditionQuestions}
  />
);

export default Addition;