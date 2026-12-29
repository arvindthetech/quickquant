import React from "react";
import QuizEngine from "./QuizEngine";
import {
  UNIT_DIGIT_RULES,
  generateUnitDigitQuestions,
} from "../utils/quizGenerators";

const LEARNING_ITEMS = UNIT_DIGIT_RULES.map((item) => ({
  key: item.digit,
  title: `Base ending in ${item.digit}`,
  subtitle: item.rule,
}));

const DIFFICULTIES = [
  { value: "basic", label: "Powers (Basic)" },
  { value: "advanced", label: "Powers (Large Exponents)" },
  { value: "product", label: "Products of Numbers" },
];

const UnitDigit = () => (
  <QuizEngine
    topicId="unit-digit"
    heading="Unit Digit Mastery"
    pageClassName="unit-digit-page"
    difficulties={DIFFICULTIES}
    learningItems={LEARNING_ITEMS}
    learningColClassName="col-12 col-md-6 mb-3"
    generateQuestions={generateUnitDigitQuestions}
  />
);

export default UnitDigit;
