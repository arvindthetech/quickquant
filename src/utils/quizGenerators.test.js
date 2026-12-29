import {
  generateAdditionQuestions,
  generateCubeQuestions,
  generateCubeRootQuestions,
  generateMultiplicationQuestions,
  generateSquareQuestions,
  generateSquareRootQuestions,
  generateSubtractionQuestions,
  generateTableQuestions,
} from "./quizGenerators";

describe("quizGenerators", () => {
  test("every generator returns 10 valid questions with 4 unique options containing answer", () => {
    const suites = [
      generateTableQuestions({ start: 1, end: 10 }),
      generateSquareQuestions("easy"),
      generateSquareQuestions("medium"),
      generateSquareQuestions("hard"),
      generateCubeQuestions("level1"),
      generateCubeQuestions("level2"),
      generateSquareRootQuestions("level1"),
      generateSquareRootQuestions("level2"),
      generateCubeRootQuestions("level1"),
      generateCubeRootQuestions("level2"),
      generateAdditionQuestions("level5"),
      generateSubtractionQuestions("level3"),
      generateSubtractionQuestions("level5"),
      generateMultiplicationQuestions("level3"),
      generateMultiplicationQuestions("level4"),
    ];

    suites.forEach((questions) => {
      expect(questions).toHaveLength(10);
      questions.forEach((q) => {
        expect(q.question).toBeTruthy();
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.options).toContain(q.answer);
      });
    });
  });
});
