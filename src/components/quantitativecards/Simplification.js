import React from "react";
import QuizEngine from "../QuizEngine";
import { generateSimplificationQuestions } from "../../utils/quizGenerators";

const DIFFICULTIES = [
  { value: "level1", label: "Level 1 (Multiply, Add & Subtract)" },
  { value: "level2", label: "Level 2 (With Division)" },
  { value: "level3", label: "Level 3 (With Brackets)" },
  { value: "mixed", label: "Level 4 (Mixed BODMAS)" },
];

const Simplification = () => (
  <QuizEngine
    topicId="simplification"
    heading="BODMAS Simplification"
    pageClassName="simplification-page"
    difficulties={DIFFICULTIES}
    generateQuestions={generateSimplificationQuestions}
  />
);

export default Simplification;
