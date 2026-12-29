import React from "react";
import QuizEngine from "./QuizEngine";
import { generateSquareRootQuestions } from "../utils/quizGenerators";

const buildSquareRootItems = ({ start, end }) =>
  Array.from({ length: end - start + 1 }, (_, idx) => {
    const n = start + idx;
    return { key: n, title: `√${n} = ${Math.sqrt(n).toFixed(2)}` };
  });

const DIFFICULTIES = [
  { value: "level1", label: "Level 1 (Perfect Squares)" },
  { value: "level2", label: "Level 2 (Integer Non-Perfect Squares)" },
];

const SquareRoots = () => (
  <QuizEngine
    topicId="square-roots"
    heading="Square Root Explorer"
    pageClassName="square-root-page"
    rangeConfig={{ min: 1, max: 100, defaultStart: 1, defaultEnd: 10 }}
    difficulties={DIFFICULTIES}
    buildLearningItems={buildSquareRootItems}
    generateQuestions={generateSquareRootQuestions}
  />
);

export default SquareRoots;