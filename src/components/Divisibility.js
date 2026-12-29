import React from "react";
import QuizEngine from "./QuizEngine";
import {
  DIVISIBILITY_RULES,
  generateDivisibilityQuestions,
} from "../utils/quizGenerators";

const LEARNING_ITEMS = DIVISIBILITY_RULES.map((item) => ({
  key: String(item.divisor),
  title: `Divisible by ${item.divisor}`,
  subtitle: item.rule,
}));

const DIFFICULTIES = [
  { value: "mixed", label: "Mixed (3, 4, 6, 7, 8, 9, 11)" },
  { value: "basic", label: "Basic (2, 3, 4, 5, 9, 10)" },
  { value: "advanced", label: "Exam Focus (6, 7, 8, 9, 11)" },
];

const Divisibility = () => (
  <QuizEngine
    topicId="divisibility"
    heading="Divisibility Rules"
    pageClassName="divisibility-page"
    difficulties={DIFFICULTIES}
    learningItems={LEARNING_ITEMS}
    learningColClassName="col-12 col-md-6 mb-3"
    generateQuestions={generateDivisibilityQuestions}
  />
);

export default Divisibility;
