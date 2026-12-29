import React from "react";
import QuizEngine from "./QuizEngine";
import { generateSquareQuestions } from "../utils/quizGenerators";

const buildSquareItems = ({ start, end }) =>
  Array.from({ length: end - start + 1 }, (_, idx) => {
    const n = start + idx;
    return { key: n, title: `${n}² = ${n * n}` };
  });

const DIFFICULTIES = [
  { value: "easy", label: "Easy (1-20)" },
  { value: "medium", label: "Medium (20-40)" },
  { value: "hard", label: "Hard (1-40 with operations)" },
];

const Squares = () => (
  <QuizEngine
    topicId="squares"
    heading="Squares Explorer"
    pageClassName="square-page"
    rangeConfig={{ min: 1, max: 100, defaultStart: 1, defaultEnd: 10 }}
    difficulties={DIFFICULTIES}
    buildLearningItems={buildSquareItems}
    generateQuestions={generateSquareQuestions}
    advanceDelayMs={900}
  />
);

export default Squares;