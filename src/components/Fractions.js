import React from "react";
import QuizEngine from "./QuizEngine";
import {
  FRACTION_PERCENT_PAIRS,
  generateFractionPercentQuestions,
} from "../utils/quizGenerators";

const LEARNING_ITEMS = FRACTION_PERCENT_PAIRS.map((pair) => ({
  key: pair.fraction,
  title: `${pair.fraction} = ${pair.percent}`,
  subtitle:
    pair.mixedPercent !== pair.percent ? pair.mixedPercent : undefined,
}));

const DIFFICULTIES = [
  { value: "mixed", label: "Mixed (Both Ways)" },
  { value: "f2p", label: "Fraction → Percentage" },
  { value: "p2f", label: "Percentage → Fraction" },
];

const Fractions = () => (
  <QuizEngine
    topicId="fractions"
    heading="Fractions ↔ Percentages"
    pageClassName="fractions-page"
    difficulties={DIFFICULTIES}
    learningItems={LEARNING_ITEMS}
    learningColClassName="col-6 col-md-3"
    generateQuestions={generateFractionPercentQuestions}
  />
);

export default Fractions;
