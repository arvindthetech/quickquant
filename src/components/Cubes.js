import React from "react";
import QuizEngine from "./QuizEngine";
import { generateCubeQuestions } from "../utils/quizGenerators";

const buildCubeItems = ({ start, end }) =>
  Array.from({ length: end - start + 1 }, (_, idx) => {
    const n = start + idx;
    return { key: n, title: `${n}³ = ${n * n * n}` };
  });

const DIFFICULTIES = [
  { value: "level1", label: "Level 1 (1-10)" },
  { value: "level2", label: "Level 2 (1-20)" },
];

const Cubes = () => (
  <QuizEngine
    topicId="cubes"
    heading="Cubes Explorer"
    pageClassName="cube-page"
    rangeConfig={{ min: 1, max: 20, defaultStart: 1, defaultEnd: 10 }}
    difficulties={DIFFICULTIES}
    buildLearningItems={buildCubeItems}
    generateQuestions={generateCubeQuestions}
    advanceDelayMs={900}
  />
);

export default Cubes;