import {
  generateAdditionQuestions,
  generateCubeQuestions,
  generateCubeRootQuestions,
  generateDivisibilityQuestions,
  generateDivisionQuestions,
  generateFractionPercentQuestions,
  generateMultiplicationQuestions,
  generateSimplificationQuestions,
  generateSquareQuestions,
  generateSquareRootQuestions,
  generateSubtractionQuestions,
  generateTableQuestions,
  generateUnitDigitQuestions,
} from "./quizGenerators";

describe("quizGenerators", () => {
  test("every generator returns valid questions with 4 unique options containing answer", () => {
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
      generateDivisionQuestions("level1"),
      generateDivisionQuestions("level3"),
      generateDivisionQuestions("level4"),
      generateFractionPercentQuestions("f2p"),
      generateFractionPercentQuestions("p2f"),
      generateFractionPercentQuestions("mixed"),
      generateDivisibilityQuestions("basic"),
      generateDivisibilityQuestions("advanced"),
      generateDivisibilityQuestions("mixed"),
      generateUnitDigitQuestions("basic"),
      generateUnitDigitQuestions("advanced"),
      generateUnitDigitQuestions("product"),
      generateSimplificationQuestions("level1"),
      generateSimplificationQuestions("level2"),
      generateSimplificationQuestions("level3"),
      generateSimplificationQuestions("mixed"),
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
