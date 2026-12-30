import {
  FRACTION_PERCENT_PAIRS,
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
  getMaxUniqueQuestions,
} from "./quizGenerators";

const hasSameLastDigit = (q) => {
  const target = Number(q.answer);
  if (!Number.isInteger(target) || Math.abs(target) < 20) return true;
  const digit = Math.abs(target) % 10;
  return q.options.every((opt) => Math.abs(Number(opt)) % 10 === digit);
};

const modPow = (base, exp, mod) => {
  let result = 1;
  let b = base % mod;
  let e = exp;
  while (e > 0) {
    if (e % 2 === 1) result = (result * b) % mod;
    e = Math.floor(e / 2);
    b = (b * b) % mod;
  }
  return result;
};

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
      expect(questions.length).toBeGreaterThan(0);
      expect(questions.length).toBeLessThanOrEqual(10);
      questions.forEach((q) => {
        expect(q.question).toBeTruthy();
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.options).toContain(q.answer);
      });
    });
  });

  test("getMaxUniqueQuestions matches actual finite pool sizes", () => {
    expect(getMaxUniqueQuestions("tables", null, { start: 1, end: 1 })).toBe(10);
    expect(generateTableQuestions({ start: 1, end: 1 }, 50)).toHaveLength(10);

    expect(getMaxUniqueQuestions("tables", null, { start: 7, end: 7 })).toBe(9);
    expect(generateTableQuestions({ start: 7, end: 7 }, 50)).toHaveLength(9);

    expect(getMaxUniqueQuestions("squares", "easy")).toBe(19);
    expect(generateSquareQuestions("easy", 50)).toHaveLength(19);

    expect(getMaxUniqueQuestions("squares", "medium")).toBe(21);
    expect(generateSquareQuestions("medium", 50)).toHaveLength(21);

    expect(getMaxUniqueQuestions("cubes", "level1")).toBe(9);
    expect(generateCubeQuestions("level1", 50)).toHaveLength(9);

    expect(getMaxUniqueQuestions("cubes", "level2")).toBe(19);
    expect(generateCubeQuestions("level2", 50)).toHaveLength(19);

    expect(getMaxUniqueQuestions("square-roots", "level1")).toBe(9);
    expect(generateSquareRootQuestions("level1", 50)).toHaveLength(9);

    expect(getMaxUniqueQuestions("square-roots", "level2")).toBe(16);
    expect(generateSquareRootQuestions("level2", 50)).toHaveLength(16);

    expect(getMaxUniqueQuestions("cube-roots", "level1")).toBe(9);
    expect(generateCubeRootQuestions("level1", 50)).toHaveLength(9);

    expect(getMaxUniqueQuestions("cube-roots", "level2")).toBe(18);
    expect(generateCubeRootQuestions("level2", 50)).toHaveLength(18);

    expect(getMaxUniqueQuestions("fractions")).toBe(FRACTION_PERCENT_PAIRS.length);
    expect(generateFractionPercentQuestions("mixed", 50)).toHaveLength(
      FRACTION_PERCENT_PAIRS.length
    );

    expect(getMaxUniqueQuestions("addition", "level1")).toBe(45);
    expect(getMaxUniqueQuestions("multiplication", "level1")).toBe(36);
    expect(getMaxUniqueQuestions("subtraction", "level1")).toBe(36);
  });

  test("50-iteration fuzz: uniqueness, last-digit lock, and trivial-item exclusion", () => {
    const lockedFactories = [
      () => generateTableQuestions({ start: 2, end: 12 }, 20),
      () => generateSquareQuestions("easy", 19),
      () => generateSquareQuestions("medium", 21),
      () => generateSquareQuestions("hard", 20),
      () => generateCubeQuestions("level1", 9),
      () => generateCubeQuestions("level2", 19),
      () => generateAdditionQuestions("level2", 20),
      () => generateAdditionQuestions("level3", 20),
      () => generateAdditionQuestions("level4", 20),
      () => generateSubtractionQuestions("level2", 20),
      () => generateSubtractionQuestions("level3", 20),
      () => generateSubtractionQuestions("level4", 20),
      () => generateMultiplicationQuestions("level1", 20),
      () => generateMultiplicationQuestions("level2", 20),
      () => generateMultiplicationQuestions("level3", 20),
      () => generateDivisionQuestions("level1", 20),
      () => generateDivisionQuestions("level2", 20),
      () => generateDivisionQuestions("level3", 20),
      () => generateSimplificationQuestions("level1", 20),
      () => generateSimplificationQuestions("level2", 20),
      () => generateSimplificationQuestions("level3", 20),
    ];

    for (let run = 0; run < 50; run += 1) {
      lockedFactories.forEach((make) => {
        const questions = make();
        const keys = questions.map((q) => q.key);
        expect(new Set(keys).size).toBe(keys.length);
        questions.forEach((q) => {
          expect(q.options).toHaveLength(4);
          expect(new Set(q.options).size).toBe(4);
          expect(q.options).toContain(q.answer);
          expect(hasSameLastDigit(q)).toBe(true);
        });
      });

      // Tables skip ×1 unless range is 1-1.
      generateTableQuestions({ start: 1, end: 5 }, 20).forEach((q) => {
        expect(q.question).not.toMatch(/× 1\?$/);
      });

      // Squares easy & cubes exclude base 1; hard subtraction never yields a - a = 0.
      generateSquareQuestions("easy", 19).forEach((q) => {
        expect(q.question).not.toBe("What is the square of 1?");
      });
      generateCubeQuestions("level2", 19).forEach((q) => {
        expect(q.question).not.toBe("What is the cube of 1?");
      });
      generateSquareQuestions("hard", 20).forEach((q) => {
        if (q.question.includes("−")) {
          expect(q.answer).not.toBe(0);
        }
      });

      // Subtraction L1/L2/L4 never produce 0 or negative values.
      ["level1", "level2", "level4"].forEach((lvl) => {
        generateSubtractionQuestions(lvl, 10).forEach((q) => {
          expect(Number(q.answer)).toBeGreaterThan(0);
        });
      });
    }
  });

  test("roots: L1 uses integers and L2 strictly excludes perfect squares/cubes", () => {
    const sqL1 = generateSquareRootQuestions("level1", 9);
    sqL1.forEach((q) => {
      expect(q.answer).toMatch(/^\d+$/);
      q.options.forEach((opt) => expect(opt).toMatch(/^\d+$/));
      const n = Number(q.question.match(/(\d+)\?/)[1]);
      expect(Number(q.answer) ** 2).toBe(n);
    });

    const sqL2 = generateSquareRootQuestions("level2", 16);
    sqL2.forEach((q) => {
      const n = Number(q.question.match(/(\d+)\?/)[1]);
      expect(Number.isInteger(Math.sqrt(n))).toBe(false);
      expect(q.answer).toBe(Math.sqrt(n).toFixed(2));
      q.options.forEach((opt) => expect(opt).toMatch(/^\d+\.\d{2}$/));
    });

    const cbL1 = generateCubeRootQuestions("level1", 9);
    cbL1.forEach((q) => {
      expect(q.answer).toMatch(/^\d+$/);
      q.options.forEach((opt) => expect(opt).toMatch(/^\d+$/));
      const n = Number(q.question.match(/(\d+)\?/)[1]);
      expect(Number(q.answer) ** 3).toBe(n);
    });

    const cbL2 = generateCubeRootQuestions("level2", 18);
    cbL2.forEach((q) => {
      const n = Number(q.question.match(/(\d+)\?/)[1]);
      expect(Number.isInteger(Math.cbrt(n))).toBe(false);
      expect(q.answer).toBe(Math.cbrt(n).toFixed(2));
      q.options.forEach((opt) => expect(opt).toMatch(/^\d+\.\d{2}$/));
    });
  });

  test("fractions mix decimal and mixed-fraction notation with consistent style per question", () => {
    let sawDecimal = false;
    let sawMixed = false;

    for (let run = 0; run < 20; run += 1) {
      const questions = generateFractionPercentQuestions("f2p", 25);
      expect(new Set(questions.map((q) => q.key)).size).toBe(25);
      questions.forEach((q) => {
        const hasDecimal = q.options.some((opt) => opt.includes("."));
        const hasMixed = q.options.some((opt) => opt.includes("/"));
        expect(hasDecimal && hasMixed).toBe(false);
        if (hasDecimal) sawDecimal = true;
        if (hasMixed) sawMixed = true;
      });
    }

    expect(sawDecimal).toBe(true);
    expect(sawMixed).toBe(true);
  });

  test("divisibility always has strictly one divisible option among four", () => {
    for (let run = 0; run < 50; run += 1) {
      generateDivisibilityQuestions("mixed", 10).forEach((q) => {
        const divisor = Number(q.question.match(/by (\d+)\?/)[1]);
        const divisible = q.options.filter((opt) => Number(opt) % divisor === 0);
        expect(divisible).toEqual([q.answer]);
      });
    }
  });

  test("unit digit power mode uses active bases with cycle-accurate tips", () => {
    const activeBases = new Set([2, 3, 4, 7, 8, 9]);
    for (let run = 0; run < 50; run += 1) {
      ["basic", "advanced"].forEach((mode) => {
        generateUnitDigitQuestions(mode, 10).forEach((q) => {
          const [, baseStr, expStr] = q.question.match(/(\d+)\^(\d+)\?$/);
          const base = Number(baseStr);
          const exp = Number(expStr);
          const last = base % 10;
          expect(activeBases.has(last)).toBe(true);
          expect(Number(q.answer)).toBe(modPow(base, exp, 10));
          if (last === 4 || last === 9) {
            expect(q.tip).toContain("cycle of 2");
          } else {
            expect(q.tip).toContain("cycle of 4");
          }
        });
      });

      generateUnitDigitQuestions("product", 10).forEach((q) => {
        const [, a, b, c] = q.question.match(/(\d+) × (\d+) × (\d+)\?$/);
        const expected =
          ((Number(a) % 10) * (Number(b) % 10) * (Number(c) % 10)) % 10;
        expect(Number(q.answer)).toBe(expected);
      });
    }
  });

  test("simplification L1 includes a - b × c trap and evaluates accurately", () => {
    let sawTrap = false;
    for (let run = 0; run < 50; run += 1) {
      generateSimplificationQuestions("level1", 10).forEach((q) => {
        let match;
        if ((match = q.question.match(/^Solve: (\d+) \+ (\d+) × (\d+)$/))) {
          expect(Number(q.answer)).toBe(
            Number(match[1]) + Number(match[2]) * Number(match[3])
          );
        } else if (
          (match = q.question.match(/^Solve: (\d+) − (\d+) × (\d+)$/))
        ) {
          sawTrap = true;
          expect(Number(q.answer)).toBe(
            Number(match[1]) - Number(match[2]) * Number(match[3])
          );
        } else if (
          (match = q.question.match(/^Solve: (\d+) × (\d+) − (\d+)$/))
        ) {
          expect(Number(q.answer)).toBe(
            Number(match[1]) * Number(match[2]) - Number(match[3])
          );
        } else {
          throw new Error(`Unexpected simplification L1 prompt: ${q.question}`);
        }
      });
    }
    expect(sawTrap).toBe(true);
  });
});
