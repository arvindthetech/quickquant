import React from "react";
import QuizEngine from "./QuizEngine";
import { generateTableQuestions } from "../utils/quizGenerators";

const buildTableItems = ({ start, end }) => {
  const items = [];
  for (let i = start; i <= end; i += 1) {
    const values = Array.from({ length: 10 }, (_, idx) => i * (idx + 1));
    items.push({
      key: i,
      title: `Table of ${i}`,
      subtitle: values.join(", "),
    });
  }
  return items;
};

const Table = () => (
  <QuizEngine
    topicId="tables"
    heading="Tables Explorer"
    pageClassName="table-page"
    rangeConfig={{ min: 1, max: 30, defaultStart: 1, defaultEnd: 5 }}
    buildLearningItems={buildTableItems}
    learningColClassName="col-12 col-sm-6 col-md-4 mb-4"
    generateQuestions={generateTableQuestions}
    useRangeForQuiz
  />
);

export default Table;