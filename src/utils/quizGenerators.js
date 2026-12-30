import {
  buildUniqueQuestions,
  canonicalPairKey,
  generateNumericOptions,
  shuffleArray,
} from "./quizHelpers";

const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const isPerfectSquare = (n) => {
  const root = Math.round(Math.sqrt(n));
  return root * root === n;
};

const isPerfectCube = (n) => {
  const root = Math.round(Math.cbrt(n));
  return root * root * root === n;
};

/**
 * Core SSC/Banking/Railways Fraction ↔ Percentage cheat-sheet.
 * Includes both decimal and mixed-fraction representations.
 */
export const FRACTION_PERCENT_PAIRS = [
  { fraction: "1/2", percent: "50%", mixedPercent: "50%", value: 50 },
  { fraction: "1/3", percent: "33.33%", mixedPercent: "33 1/3%", value: 33.333 },
  { fraction: "1/4", percent: "25%", mixedPercent: "25%", value: 25 },
  { fraction: "1/5", percent: "20%", mixedPercent: "20%", value: 20 },
  { fraction: "1/6", percent: "16.67%", mixedPercent: "16 2/3%", value: 16.667 },
  { fraction: "1/7", percent: "14.28%", mixedPercent: "14 2/7%", value: 14.286 },
  { fraction: "1/8", percent: "12.5%", mixedPercent: "12 1/2%", value: 12.5 },
  { fraction: "1/9", percent: "11.11%", mixedPercent: "11 1/9%", value: 11.111 },
  { fraction: "1/10", percent: "10%", mixedPercent: "10%", value: 10 },
  { fraction: "1/11", percent: "9.09%", mixedPercent: "9 1/11%", value: 9.091 },
  { fraction: "1/12", percent: "8.33%", mixedPercent: "8 1/3%", value: 8.333 },
  { fraction: "1/13", percent: "7.69%", mixedPercent: "7 9/13%", value: 7.692 },
  { fraction: "1/14", percent: "7.14%", mixedPercent: "7 1/7%", value: 7.143 },
  { fraction: "1/15", percent: "6.67%", mixedPercent: "6 2/3%", value: 6.667 },
  { fraction: "1/16", percent: "6.25%", mixedPercent: "6 1/4%", value: 6.25 },
  { fraction: "1/20", percent: "5%", mixedPercent: "5%", value: 5 },
  { fraction: "2/3", percent: "66.67%", mixedPercent: "66 2/3%", value: 66.667 },
  { fraction: "3/4", percent: "75%", mixedPercent: "75%", value: 75 },
  { fraction: "3/8", percent: "37.5%", mixedPercent: "37 1/2%", value: 37.5 },
  { fraction: "5/8", percent: "62.5%", mixedPercent: "62 1/2%", value: 62.5 },
  { fraction: "7/8", percent: "87.5%", mixedPercent: "87 1/2%", value: 87.5 },
  { fraction: "2/5", percent: "40%", mixedPercent: "40%", value: 40 },
  { fraction: "3/5", percent: "60%", mixedPercent: "60%", value: 60 },
  { fraction: "4/5", percent: "80%", mixedPercent: "80%", value: 80 },
  { fraction: "5/6", percent: "83.33%", mixedPercent: "83 1/3%", value: 83.333 },
];

export const DIVISIBILITY_RULES = [
  { divisor: 2, rule: "Last digit is even (0, 2, 4, 6, or 8)." },
  { divisor: 3, rule: "Sum of all digits is divisible by 3." },
  { divisor: 4, rule: "Last two digits form a number divisible by 4." },
  { divisor: 5, rule: "Last digit is 0 or 5." },
  { divisor: 6, rule: "Number is divisible by both 2 and 3." },
  { divisor: 7, rule: "Double the last digit and subtract from the rest; result is divisible by 7." },
  { divisor: 8, rule: "Last three digits form a number divisible by 8." },
  { divisor: 9, rule: "Sum of all digits is divisible by 9." },
  { divisor: 10, rule: "Last digit is 0." },
  { divisor: 11, rule: "Difference between sum of digits at odd and even places is 0 or divisible by 11." },
];

export const UNIT_DIGIT_RULES = [
  { digit: "0, 1, 5, 6", rule: "Same unit digit for every positive power." },
  { digit: "4", rule: "Odd power → 4; Even power → 6 (cycle of 2)." },
  { digit: "9", rule: "Odd power → 9; Even power → 1 (cycle of 2)." },
  { digit: "2", rule: "Cycle of 4: 2, 4, 8, 6 (use power mod 4)." },
  { digit: "3", rule: "Cycle of 4: 3, 9, 7, 1 (use power mod 4)." },
  { digit: "7", rule: "Cycle of 4: 7, 9, 3, 1 (use power mod 4)." },
  { digit: "8", rule: "Cycle of 4: 8, 4, 2, 6 (use power mod 4)." },
];

const NON_PERFECT_SQUARES_20 = Array.from({ length: 19 }, (_, i) => i + 2).filter(
  (n) => !isPerfectSquare(n)
); // 16 values
const NON_PERFECT_CUBES_20 = Array.from({ length: 19 }, (_, i) => i + 2).filter(
  (n) => !isPerfectCube(n)
); // 18 values

/**
 * Exact finite unique pool size for a topic/difficulty/range (null = effectively unlimited).
 */
export const getMaxUniqueQuestions = (topicId, difficulty, range = null) => {
  if (topicId === "tables" && range) {
    const start = Number(range.start);
    const end = Number(range.end);
    const count = Math.max(1, end - start + 1);
    const multipliers = start === 1 && end === 1 ? 10 : 9; // skips trivial ×1 normally
    return count * multipliers;
  }
  if (topicId === "squares") {
    if (difficulty === "easy") return 19; // 2..20
    if (difficulty === "medium") return 21; // 20..40
    return null;
  }
  if (topicId === "cubes") {
    if (difficulty === "level1") return 9; // 2..10
    return 19; // 2..20
  }
  if (topicId === "square-roots") {
    if (difficulty === "level1") return 9; // 2²..10²
    return NON_PERFECT_SQUARES_20.length; // 16 non-perfect in 2..20
  }
  if (topicId === "cube-roots") {
    if (difficulty === "level1") return 9; // 2³..10³
    return NON_PERFECT_CUBES_20.length; // 18 non-perfect in 2..20
  }
  if (topicId === "fractions") {
    return FRACTION_PERCENT_PAIRS.length; // 25 unique pairs
  }
  if (topicId === "addition" && difficulty === "level1") {
    return 45; // commutative pairs 1..9
  }
  if (topicId === "multiplication" && difficulty === "level1") {
    return 36; // commutative pairs 2..9
  }
  if (topicId === "subtraction" && difficulty === "level1") {
    return 36; // 1 <= b < a <= 9
  }
  return null;
};

export const generateTableQuestions = ({ start, end }, count = 10) => {
  const minMult = start === 1 && end === 1 ? 1 : 2;
  const pool = [];
  for (let n1 = start; n1 <= end; n1 += 1) {
    for (let n2 = minMult; n2 <= 10; n2 += 1) {
      const answer = n1 * n2;
      pool.push({
        key: `table:${n1}x${n2}`,
        question: `What is ${n1} × ${n2}?`,
        options: generateNumericOptions(answer, {
          minValue: 2,
          sameLastDigit: answer >= 20,
        }),
        answer,
      });
    }
  }
  return shuffleArray(pool).slice(0, Math.min(count, pool.length));
};

const buildNear50Tip = (num) => {
  if (num < 26 || num > 49) return undefined;
  const d = 50 - num;
  const left = 25 - d;
  const right = String(d * d).padStart(2, "0");
  return `Near-50 rule: d = 50 − ${num} = ${d}. Left: 25 − ${d} = ${left}, Right: ${d}² = ${d * d} → ${left * 100 + d * d} (write ${right} when <100).`;
};

export const generateSquareQuestions = (difficulty, count = 10) => {
  if (difficulty === "easy") {
    const pool = Array.from({ length: 19 }, (_, i) => i + 2).map((num) => {
      const answer = num * num;
      return {
        key: `sq:${num}`,
        question: `What is the square of ${num}?`,
        options: generateNumericOptions(answer, {
          minValue: 4,
          sameLastDigit: answer >= 20,
        }),
        answer,
      };
    });
    return shuffleArray(pool).slice(0, Math.min(count, pool.length));
  }

  if (difficulty === "medium") {
    const pool = Array.from({ length: 21 }, (_, i) => i + 20).map((num) => {
      const answer = num * num;
      return {
        key: `sq:${num}`,
        question: `What is the square of ${num}?`,
        options: generateNumericOptions(answer, {
          minValue: 100,
          sameLastDigit: true,
        }),
        answer,
        tip: buildNear50Tip(num),
      };
    });
    return shuffleArray(pool).slice(0, Math.min(count, pool.length));
  }

  return buildUniqueQuestions(count, () => {
    const num1 = randomInt(2, 40);
    let num2 = randomInt(2, 40);
    const isAdd = Math.random() > 0.5;
    if (!isAdd && num1 === num2) {
      num2 = num1 === 40 ? 39 : num1 + 1;
    }
    const answer = isAdd ? num1 * num1 + num2 * num2 : num1 * num1 - num2 * num2;
    return {
      key: isAdd
        ? canonicalPairKey("sqadd", num1, num2)
        : `sqsub:${num1},${num2}`,
      question: `Solve ${num1}² ${isAdd ? "+" : "−"} ${num2}²`,
      options: generateNumericOptions(answer, {
        minValue: isAdd ? 8 : null,
        sameLastDigit: Math.abs(answer) >= 20,
      }),
      answer,
      tip: isAdd
        ? `${num1}² = ${num1 * num1}, ${num2}² = ${num2 * num2}`
        : `Use a² − b² = (a − b)(a + b) = (${num1 - num2})(${num1 + num2})`,
    };
  });
};

export const generateCubeQuestions = (difficulty, count = 10) => {
  const maxNum = difficulty === "level1" ? 10 : 20;
  const pool = Array.from({ length: maxNum - 1 }, (_, i) => i + 2).map((num) => {
    const answer = num * num * num;
    return {
      key: `cb:${num}`,
      question: `What is the cube of ${num}?`,
      options: generateNumericOptions(answer, {
        minValue: 4,
        sameLastDigit: answer >= 20,
      }),
      answer,
    };
  });
  return shuffleArray(pool).slice(0, Math.min(count, pool.length));
};

export const generateSquareRootQuestions = (difficulty, count = 10) => {
  if (difficulty === "level1") {
    const pool = Array.from({ length: 9 }, (_, i) => i + 2).map((root) => {
      const perfectSquare = root * root;
      const answer = String(root);
      return {
        key: `sqrt-p:${perfectSquare}`,
        question: `What is the square root of ${perfectSquare}?`,
        // Integer distractors so the whole number doesn't give itself away.
        options: generateNumericOptions(root, {
          minValue: 1,
          spread: 4,
          asString: true,
        }),
        answer,
        tip: `${root} × ${root} = ${perfectSquare}`,
      };
    });
    return shuffleArray(pool).slice(0, Math.min(count, pool.length));
  }

  const pool = NON_PERFECT_SQUARES_20.map((num) => {
    const answer = Math.sqrt(num).toFixed(2);
    return {
      key: `sqrt-np:${num}`,
      question: `What is the square root of ${num}?`,
      options: generateNumericOptions(answer, {
        decimals: 2,
        minValue: 1,
        spread: 0.9,
      }),
      answer,
      tip: `Between √${Math.floor(Math.sqrt(num)) ** 2} = ${Math.floor(
        Math.sqrt(num)
      )} and √${Math.ceil(Math.sqrt(num)) ** 2} = ${Math.ceil(Math.sqrt(num))}`,
    };
  });
  return shuffleArray(pool).slice(0, Math.min(count, pool.length));
};

export const generateCubeRootQuestions = (difficulty, count = 10) => {
  if (difficulty === "level1") {
    const pool = Array.from({ length: 9 }, (_, i) => i + 2).map((root) => {
      const perfectCube = root * root * root;
      const answer = String(root);
      return {
        key: `cbrt-p:${perfectCube}`,
        question: `What is the cube root of ${perfectCube}?`,
        options: generateNumericOptions(root, {
          minValue: 1,
          spread: 4,
          asString: true,
        }),
        answer,
        tip: `${root}³ = ${perfectCube}`,
      };
    });
    return shuffleArray(pool).slice(0, Math.min(count, pool.length));
  }

  const pool = NON_PERFECT_CUBES_20.map((num) => {
    const answer = Math.cbrt(num).toFixed(2);
    return {
      key: `cbrt-np:${num}`,
      question: `What is the cube root of ${num}?`,
      options: generateNumericOptions(answer, {
        decimals: 2,
        minValue: 1,
        spread: 0.7,
      }),
      answer,
      tip: `Between ∛${Math.floor(Math.cbrt(num)) ** 3} = ${Math.floor(
        Math.cbrt(num)
      )} and ∛${Math.ceil(Math.cbrt(num)) ** 3} = ${Math.ceil(Math.cbrt(num))}`,
    };
  });
  return shuffleArray(pool).slice(0, Math.min(count, pool.length));
};

const createAdditionQuestion = (level) => {
  if (level === 1) {
    const a = randomInt(1, 9);
    const b = randomInt(1, 9);
    const answer = a + b;
    return {
      key: canonicalPairKey("add1", a, b),
      question: `What is ${a} + ${b}?`,
      options: generateNumericOptions(answer, { minValue: 2, asString: true }),
      answer: String(answer),
    };
  }
  if (level === 2) {
    const a = randomInt(10, 99);
    const b = randomInt(10, 99);
    const answer = a + b;
    return {
      key: canonicalPairKey("add2", a, b),
      question: `What is ${a} + ${b}?`,
      options: generateNumericOptions(answer, {
        minValue: 20,
        asString: true,
        sameLastDigit: true,
      }),
      answer: String(answer),
    };
  }
  if (level === 3) {
    const a = randomInt(10, 99);
    const b = randomInt(10, 99);
    const c = randomInt(10, 99);
    const sorted = [a, b, c].sort((x, y) => x - y).join(",");
    const answer = a + b + c;
    return {
      key: `add3:${sorted}`,
      question: `What is ${a} + ${b} + ${c}?`,
      options: generateNumericOptions(answer, {
        minValue: 30,
        asString: true,
        sameLastDigit: true,
      }),
      answer: String(answer),
    };
  }
  const a = randomInt(100, 999);
  const b = randomInt(100, 999);
  const answer = a + b;
  return {
    key: canonicalPairKey("add4", a, b),
    question: `What is ${a} + ${b}?`,
    options: generateNumericOptions(answer, {
      minValue: 200,
      asString: true,
      sameLastDigit: true,
    }),
    answer: String(answer),
  };
};

export const generateAdditionQuestions = (difficulty, count = 10) => {
  const levelMap = { level1: 1, level2: 2, level3: 3, level4: 4 };
  return buildUniqueQuestions(count, () =>
    createAdditionQuestion(levelMap[difficulty] || randomInt(1, 4))
  );
};

const createSubtractionQuestion = (level) => {
  if (level === 1) {
    const a = randomInt(2, 9);
    const b = randomInt(1, a - 1);
    const answer = a - b;
    return {
      key: `sub1:${a}-${b}`,
      question: `What is ${a} − ${b}?`,
      options: generateNumericOptions(answer, { minValue: 1, asString: true }),
      answer: String(answer),
    };
  }
  if (level === 2) {
    const a = randomInt(11, 99);
    const b = randomInt(2, a - 1);
    const answer = a - b;
    return {
      key: `sub2:${a}-${b}`,
      question: `What is ${a} − ${b}?`,
      options: generateNumericOptions(answer, {
        minValue: 1,
        asString: true,
        sameLastDigit: answer >= 20,
      }),
      answer: String(answer),
    };
  }
  if (level === 3) {
    const a = randomInt(10, 99);
    const b = randomInt(10, 99);
    const c = randomInt(10, 99);
    const isAddFirst = Math.random() > 0.5;
    const answer = isAddFirst ? a + b - c : a - b + c;
    return {
      key: isAddFirst ? `sub3:${a}+${b}-${c}` : `sub3:${a}-${b}+${c}`,
      question: isAddFirst
        ? `What is ${a} + ${b} − ${c}?`
        : `What is ${a} − ${b} + ${c}?`,
      options: generateNumericOptions(answer, {
        minValue: null,
        asString: true,
        sameLastDigit: Math.abs(answer) >= 20,
      }),
      answer: String(answer),
    };
  }
  const a = randomInt(101, 999);
  const b = randomInt(12, a - 1);
  const answer = a - b;
  return {
    key: `sub4:${a}-${b}`,
    question: `What is ${a} − ${b}?`,
    options: generateNumericOptions(answer, {
      minValue: 1,
      asString: true,
      sameLastDigit: answer >= 20,
    }),
    answer: String(answer),
  };
};

export const generateSubtractionQuestions = (difficulty, count = 10) => {
  const levelMap = { level1: 1, level2: 2, level3: 3, level4: 4 };
  return buildUniqueQuestions(count, () =>
    createSubtractionQuestion(levelMap[difficulty] || randomInt(1, 4))
  );
};

const createMultiplicationQuestion = (level) => {
  if (level === 1) {
    const a = randomInt(2, 9);
    const b = randomInt(2, 9);
    const answer = a * b;
    return {
      key: canonicalPairKey("mul1", a, b),
      question: `What is ${a} × ${b}?`,
      options: generateNumericOptions(answer, {
        minValue: 4,
        asString: true,
        sameLastDigit: answer >= 20,
      }),
      answer: String(answer),
    };
  }
  if (level === 2) {
    const a = randomInt(12, 99);
    const b = randomInt(2, 9);
    const answer = a * b;
    return {
      key: canonicalPairKey("mul2", a, b),
      question: `What is ${a} × ${b}?`,
      options: generateNumericOptions(answer, {
        minValue: 20,
        asString: true,
        sameLastDigit: true,
      }),
      answer: String(answer),
      tip: `Split: (${Math.floor(a / 10) * 10} × ${b}) + (${a % 10} × ${b})`,
    };
  }
  const a = randomInt(12, 99);
  const b = randomInt(12, 99);
  const answer = a * b;
  return {
    key: canonicalPairKey("mul3", a, b),
    question: `What is ${a} × ${b}?`,
    options: generateNumericOptions(answer, {
      minValue: 100,
      asString: true,
      sameLastDigit: true,
    }),
    answer: String(answer),
  };
};

export const generateMultiplicationQuestions = (difficulty, count = 10) => {
  const levelMap = { level1: 1, level2: 2, level3: 3 };
  return buildUniqueQuestions(count, () =>
    createMultiplicationQuestion(levelMap[difficulty] || randomInt(1, 3))
  );
};

const createDivisionQuestion = (level) => {
  let divisor;
  let quotient;
  if (level === 1) {
    divisor = randomInt(2, 9);
    quotient = randomInt(2, 12);
  } else if (level === 2) {
    divisor = randomInt(3, 12);
    quotient = randomInt(11, 45);
  } else {
    divisor = randomInt(11, 25);
    quotient = randomInt(10, 40);
  }
  const dividend = divisor * quotient;
  return {
    key: `div:${dividend}/${divisor}`,
    question: `What is ${dividend} ÷ ${divisor}?`,
    options: generateNumericOptions(quotient, {
      minValue: 2,
      asString: true,
      sameLastDigit: quotient >= 20,
    }),
    answer: String(quotient),
    tip: `Check by multiplying: ${divisor} × ${quotient} = ${dividend}`,
  };
};

export const generateDivisionQuestions = (difficulty, count = 10) => {
  const levelMap = { level1: 1, level2: 2, level3: 3 };
  return buildUniqueQuestions(count, () =>
    createDivisionQuestion(levelMap[difficulty] || randomInt(1, 3))
  );
};

const getNearestPairs = (chosen, count = 3) =>
  FRACTION_PERCENT_PAIRS.filter((p) => p.fraction !== chosen.fraction)
    .sort((a, b) => Math.abs(a.value - chosen.value) - Math.abs(b.value - chosen.value))
    .slice(0, 6);

export const generateFractionPercentQuestions = (difficulty, count = 10) => {
  const shuffledPool = shuffleArray(FRACTION_PERCENT_PAIRS).slice(
    0,
    Math.min(count, FRACTION_PERCENT_PAIRS.length)
  );

  return shuffledPool.map((chosen) => {
    const mode =
      difficulty === "f2p"
        ? "f2p"
        : difficulty === "p2f"
        ? "p2f"
        : Math.random() > 0.5
        ? "f2p"
        : "p2f";

    // Mix decimal % and mixed-fraction % randomly per question (same style for all 4 options).
    const useMixed =
      chosen.mixedPercent !== chosen.percent && Math.random() > 0.5;
    const formatPercent = (pair) => (useMixed ? pair.mixedPercent : pair.percent);

    const distractors = shuffleArray(getNearestPairs(chosen)).slice(0, 3);

    if (mode === "f2p") {
      const answer = formatPercent(chosen);
      return {
        key: `frac:${chosen.fraction}`,
        question: `Convert ${chosen.fraction} to a percentage`,
        options: shuffleArray([answer, ...distractors.map(formatPercent)]),
        answer,
        tip: `${chosen.fraction} = ${chosen.percent}${
          chosen.mixedPercent !== chosen.percent ? ` (${chosen.mixedPercent})` : ""
        }`,
      };
    }

    const promptPercent = formatPercent(chosen);
    return {
      key: `frac:${chosen.fraction}`,
      question: `Convert ${promptPercent} to a fraction`,
      options: shuffleArray([
        chosen.fraction,
        ...distractors.map((d) => d.fraction),
      ]),
      answer: chosen.fraction,
      tip: `${chosen.percent}${
        chosen.mixedPercent !== chosen.percent ? ` (${chosen.mixedPercent})` : ""
      } = ${chosen.fraction}`,
    };
  });
};

const makeDivisibilityTrap = (divisor) => {
  // Generate realistic exam-trap non-multiples instead of obvious random numbers.
  const base = randomInt(Math.ceil(120 / divisor), Math.floor(9900 / divisor));
  if (divisor === 6) {
    // Divisible by 2 only or 3 only
    return Math.random() > 0.5 ? base * 6 + 2 : base * 6 + 3;
  }
  if (divisor === 9) {
    // Divisible by 3 only
    return base * 9 + (Math.random() > 0.5 ? 3 : 6);
  }
  if (divisor === 8) {
    // Divisible by 4 only
    return base * 8 + 4;
  }
  if (divisor === 4) {
    // Even but not divisible by 4
    return base * 4 + 2;
  }
  if (divisor === 11) {
    // Off by 1 or 2 from multiple of 11
    return base * 11 + (Math.random() > 0.5 ? 1 : 2);
  }
  const offset = randomInt(1, divisor - 1);
  return base * divisor + offset;
};

export const generateDivisibilityQuestions = (difficulty, count = 10) => {
  const pool =
    difficulty === "basic"
      ? [2, 3, 4, 5, 9, 10]
      : difficulty === "advanced"
      ? [6, 7, 8, 9, 11]
      : [3, 4, 6, 7, 8, 9, 11];

  return buildUniqueQuestions(count, () => {
    const divisor = pool[randomInt(0, pool.length - 1)];
    const ruleObj = DIVISIBILITY_RULES.find((r) => r.divisor === divisor);
    const minMult = Math.ceil(120 / divisor);
    const maxMult = Math.floor(9900 / divisor);
    const correctNum = randomInt(minMult, maxMult) * divisor;

    const wrongSet = new Set();
    let attempts = 0;
    while (wrongSet.size < 3 && attempts < 100) {
      attempts += 1;
      const candidate =
        attempts < 40 ? makeDivisibilityTrap(divisor) : randomInt(120, 9999);
      if (
        candidate >= 100 &&
        candidate <= 9999 &&
        candidate % divisor !== 0 &&
        candidate !== correctNum
      ) {
        wrongSet.add(String(candidate));
      }
    }

    const answer = String(correctNum);
    return {
      key: `divis:${divisor}:${answer}`,
      question: `Which number is divisible by ${divisor}?`,
      options: shuffleArray([answer, ...Array.from(wrongSet)]),
      answer,
      tip: `Rule for ${divisor}: ${ruleObj?.rule || ""}`,
    };
  });
};

const UNIT_CYCLES = {
  0: [0],
  1: [1],
  2: [2, 4, 8, 6],
  3: [3, 9, 7, 1],
  4: [4, 6],
  5: [5],
  6: [6],
  7: [7, 9, 3, 1],
  8: [8, 4, 2, 6],
  9: [9, 1],
};

const computeUnitDigit = (base, exp) => {
  const b = base % 10;
  const cycle = UNIT_CYCLES[b];
  return cycle[(exp - 1) % cycle.length];
};

const getUnitDigitTip = (base, exp, answer) => {
  const b = base % 10;
  const cycle = UNIT_CYCLES[b];
  if (cycle.length === 1) {
    return `Any positive power of a number ending in ${b} always ends in ${b}.`;
  }
  if (cycle.length === 2) {
    return `Base ends in ${b} (cycle of 2: ${cycle.join(", ")}). Since ${exp} is ${
      exp % 2 === 0 ? "even" : "odd"
    }, unit digit is ${answer}.`;
  }
  const rem = exp % 4 || 4;
  return `Base ends in ${b} (cycle of 4: ${cycle.join(", ")}). ${exp} mod 4 → position ${rem}, so unit digit is ${answer}.`;
};

const ACTIVE_UNIT_BASES = [2, 3, 4, 7, 8, 9];

export const generateUnitDigitQuestions = (difficulty, count = 10) =>
  buildUniqueQuestions(count, () => {
    if (difficulty === "product") {
      let a;
      let b;
      let c;
      let unit;
      let attempts = 0;
      do {
        a = randomInt(12, 99);
        b = randomInt(12, 99);
        c = randomInt(12, 99);
        unit = ((a % 10) * (b % 10) * (c % 10)) % 10;
        attempts += 1;
      } while (unit === 0 && attempts < 20);

      const answer = String(unit);
      const wrongDigits = shuffleArray(
        ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"].filter(
          (d) => d !== answer
        )
      ).slice(0, 3);
      return {
        key: `ud-prod:${[a, b, c].sort((x, y) => x - y).join("x")}`,
        question: `What is the unit digit of ${a} × ${b} × ${c}?`,
        options: shuffleArray([answer, ...wrongDigits]),
        answer,
        tip: `Multiply only last digits: (${a % 10} × ${b % 10} × ${c % 10}) = ${
          (a % 10) * (b % 10) * (c % 10)
        } → unit digit ${answer}`,
      };
    }

    const lastDigit =
      ACTIVE_UNIT_BASES[randomInt(0, ACTIVE_UNIT_BASES.length - 1)];
    const base =
      difficulty === "basic"
        ? lastDigit
        : randomInt(1, 9) * 10 + lastDigit;
    const exp =
      difficulty === "basic" ? randomInt(2, 35) : randomInt(15, 250);
    const answer = String(computeUnitDigit(base, exp));
    const wrongDigits = shuffleArray(
      ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"].filter(
        (d) => d !== answer
      )
    ).slice(0, 3);
    return {
      key: `ud-pow:${base}^${exp}`,
      question: `What is the unit digit of ${base}^${exp}?`,
      options: shuffleArray([answer, ...wrongDigits]),
      answer,
      tip: getUnitDigitTip(base, exp, answer),
    };
  });

const createSimplificationQuestion = (level) => {
  if (level === 1) {
    const a = randomInt(2, 15);
    const b = randomInt(2, 12);
    const c = randomInt(2, 9);
    const variant = randomInt(1, 3);
    let question;
    let answer;
    let tip;
    if (variant === 1) {
      answer = a + b * c;
      question = `Solve: ${a} + ${b} × ${c}`;
      tip = `BODMAS: multiply first (${b} × ${c} = ${b * c}), then add ${a}.`;
    } else if (variant === 2) {
      answer = a - b * c;
      question = `Solve: ${a} − ${b} × ${c}`;
      tip = `BODMAS trap: multiply first (${b} × ${c} = ${b * c}), then ${a} − ${b * c} = ${answer}.`;
    } else {
      answer = a * c - b;
      question = `Solve: ${a} × ${c} − ${b}`;
      tip = `BODMAS: multiply first (${a} × ${c} = ${a * c}), then subtract ${b}.`;
    }
    return {
      key: `simp1:${question}`,
      question,
      options: generateNumericOptions(answer, {
        minValue: null,
        asString: true,
        sameLastDigit: Math.abs(answer) >= 20,
      }),
      answer: String(answer),
      tip,
    };
  }
  if (level === 2) {
    const divisor = randomInt(2, 9);
    const quotient = randomInt(2, 12);
    const dividend = divisor * quotient;
    const a = randomInt(5, 30);
    const b = randomInt(2, 9);
    const answer = a + quotient - b;
    const question = `Solve: ${a} + ${dividend} ÷ ${divisor} − ${b}`;
    return {
      key: `simp2:${question}`,
      question,
      options: generateNumericOptions(answer, {
        minValue: null,
        asString: true,
        sameLastDigit: Math.abs(answer) >= 20,
      }),
      answer: String(answer),
      tip: `BODMAS: divide first (${dividend} ÷ ${divisor} = ${quotient}), then ${a} + ${quotient} − ${b} = ${answer}.`,
    };
  }
  const x = randomInt(2, 9);
  const y = randomInt(2, 9);
  const k = randomInt(2, 6);
  const d = randomInt(2, 9);
  const answer = (x + y) * k - d;
  const question = `Solve: (${x} + ${y}) × ${k} − ${d}`;
  return {
    key: `simp3:${question}`,
    question,
    options: generateNumericOptions(answer, {
      minValue: null,
      asString: true,
      sameLastDigit: Math.abs(answer) >= 20,
    }),
    answer: String(answer),
    tip: `Bracket first (${x} + ${y} = ${x + y}), multiply by ${k} (${(x + y) * k}), then subtract ${d}.`,
  };
};

export const generateSimplificationQuestions = (difficulty, count = 10) => {
  const levelMap = { level1: 1, level2: 2, level3: 3 };
  return buildUniqueQuestions(count, () =>
    createSimplificationQuestion(levelMap[difficulty] || randomInt(1, 3))
  );
};
