import React from "react";
import QuizEngine from "./QuizEngine";
import { generateDivisionQuestions } from "../utils/quizGenerators";

const DIFFICULTIES = [
  { value: "level1", label: "Level 1 (2-Digit ÷ 1-Digit)" },
  { value: "level2", label: "Level 2 (3-Digit ÷ 1-Digit)" },
  { value: "level3", label: "Level 3 (3-Digit ÷ 2-Digit)" },
  { value: "level4", label: "Level 4 (Mixed Questions)" },
];

const Division = () => (
  <QuizEngine
    topicId="division"
    heading="Division Practice"
    pageClassName="division-page"
    difficulties={DIFFICULTIES}
    generateQuestions={generateDivisionQuestions}
  />
);

export default Division;
