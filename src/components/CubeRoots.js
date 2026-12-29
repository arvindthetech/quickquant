import React from "react";
import QuizEngine from "./QuizEngine";
import { generateCubeRootQuestions } from "../utils/quizGenerators";

const buildCubeRootItems = ({ start, end }) =>
  Array.from({ length: end - start + 1 }, (_, idx) => {
    const n = start + idx;
    return { key: n, title: `∛${n} = ${Math.cbrt(n).toFixed(2)}` };
  });

const DIFFICULTIES = [
  { value: "level1", label: "Level 1 (Perfect Cubes)" },
  { value: "level2", label: "Level 2 (Non-Perfect Cubes up to 20)" },
];

const CubeRoots = () => (
  <QuizEngine
    topicId="cube-roots"
    heading="Cube Root Explorer"
    pageClassName="cube-root-page"
    rangeConfig={{ min: 1, max: 100, defaultStart: 1, defaultEnd: 10 }}
    difficulties={DIFFICULTIES}
    buildLearningItems={buildCubeRootItems}
    generateQuestions={generateCubeRootQuestions}
  />
);

export default CubeRoots;