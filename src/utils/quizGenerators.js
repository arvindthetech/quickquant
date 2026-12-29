import { generateNumericOptions, shuffleArray } from "./quizHelpers";

const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

/**
 * Core SSC/Banking/Railways Fraction ↔ Percentage cheat-sheet.
 */
export const FRACTION_PERCENT_PAIRS = [
  { fraction: "1/2", percent: "50%", value: 50 },
  { fraction: "1/3", percent: "33.33%", value: 33.33 },
  { fraction: "1/4", percent: "25%", value: 25 },
  { fraction: "1/5", percent: "20%", value: 20 },
  { fraction: "1/6", percent: "16.67%", value: 16.67 },
  { fraction: "1/7", percent: "14.28%", value: 14.28 },
  { fraction: "1/8", percent: "12.5%", value: 12.5 },
  { fraction: "1/9", percent: "11.11%", value: 11.11 },
  { fraction: "1/10", percent: "10%", value: 10 },
  { fraction: "1/11", percent: "9.09%", value: 9.09 },
  { fraction: "1/12", percent: "8.33%", value: 8.33 },
  { fraction: "1/13", percent: "7.69%", value: 7.69 },
  { fraction: "1/14", percent: "7.14%", value: 7.14 },
  { fraction: "1/15", percent: "6.67%", value: 6.67 },
  { fraction: "1/16", percent: "6.25%", value: 6.25 },
  { fraction: "1/20", percent: "5%", value: 5 },
  { fraction: "2/3", percent: "66.67%", value: 66.67 },
  { fraction: "3/4", percent: "75%", value: 75 },
  { fraction: "3/8", percent: "37.5%", value: 37.5 },
  { fraction: "5/8", percent: "62.5%", value: 62.5 },
  { fraction: "7/8", percent: "87.5%", value: 87.5 },
  { fraction: "2/5", percent: "40%", value: 40 },
  { fraction: "3/5", percent: "60%", value: 60 },
  { fraction: "4/5", percent: "80%", value: 80 },
  { fraction: "5/6", percent: "83.33%", value: 83.33 },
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
  { digit: "4", rule: "Odd power → 4; Even power → 6." },
  { digit: "9", rule: "Odd power → 9; Even power → 1." },
  { digit: "2", rule: "Cycle of 4: 2, 4, 8, 6 (use power mod 4)." },
  { digit: "3", rule: "Cycle of 4: 3, 9, 7, 1 (use power mod 4)." },
  { digit: "7", rule: "Cycle of 4: 7, 9, 3, 1 (use power mod 4)." },
  { digit: "8", rule: "Cycle of 4: 8, 4, 2, 6 (use power mod 4)." },
];

export const generateTableQuestions = ({ start, end }, count = 10) =>
  Array.from({ length: count }, () => {
    const num1 = randomInt(start, end);
    const num2 = randomInt(1, 10);
    const answer = num1 * num2;
    return {
      question: `What is ${num1} × ${num2}?`,
      options: generateNumericOptions(answer, { minValue: 1 }),
      answer,
    };
  });

export const generateSquareQuestions = (difficulty, count = 10) =>
  Array.from({ length: count }, () => {
    if (difficulty === "easy") {
      const num = randomInt(1, 20);
      const answer = num * num;
      return {
        question: `What is the square of ${num}?`,
        options: generateNumericOptions(answer, { minValue: 1 }),
        answer,
      };
    }
    if (difficulty === "medium") {
      const num = randomInt(20, 40);
      const answer = num * num;
      const diff = num - 25;
      const tip =
        num >= 26 && num <= 40
          ? `Shortcut near 50 or break as (${num - (num % 10)} + ${num % 10})²; check diff from 25 (${diff >= 0 ? "+" : ""}${diff}).`
          : undefined;
      return {
        question: `What is the square of ${num}?`,
        options: generateNumericOptions(answer, { minValue: 1 }),
        answer,
        tip,
      };
    }
    const num1 = randomInt(1, 40);
    const num2 = randomInt(1, 40);
    const isAdd = Math.random() > 0.5;
    const answer = isAdd ? num1 * num1 + num2 * num2 : num1 * num1 - num2 * num2;
    return {
      question: `Solve ${num1}² ${isAdd ? "+" : "-"} ${num2}²`,
      options: generateNumericOptions(answer, { minValue: isAdd ? 1 : null }),
      answer,
      tip: isAdd
        ? `${num1}² = ${num1 * num1}, ${num2}² = ${num2 * num2}`
        : `Use a² - b² = (a - b)(a + b) = (${num1 - num2})(${num1 + num2})`,
    };
  });

export const generateCubeQuestions = (difficulty, count = 10) => {
  const maxNum = difficulty === "level1" ? 10 : 20;
  return Array.from({ length: count }, () => {
    const num = randomInt(1, maxNum);
    const answer = num * num * num;
    return {
      question: `What is the cube of ${num}?`,
      options: generateNumericOptions(answer, { minValue: 1 }),
      answer,
    };
  });
};

export const generateSquareRootQuestions = (difficulty, count = 10) =>
  Array.from({ length: count }, () => {
    if (difficulty === "level1") {
      const num = randomInt(1, 10);
      const perfectSquare = num * num;
      const answer = Math.sqrt(perfectSquare).toFixed(2);
      return {
        question: `What is the square root of ${perfectSquare}?`,
        options: generateNumericOptions(answer, {
          decimals: 2,
          minValue: 0.5,
          spread: 1,
        }),
        answer,
      };
    }
    const num = randomInt(1, 20);
    const answer = Math.sqrt(num).toFixed(2);
    return {
      question: `What is the square root of ${num}?`,
      options: generateNumericOptions(answer, {
        decimals: 2,
        minValue: 0.5,
        spread: 1,
      }),
      answer,
    };
  });

export const generateCubeRootQuestions = (difficulty, count = 10) =>
  Array.from({ length: count }, () => {
    if (difficulty === "level1") {
      const num = randomInt(1, 10);
      const perfectCube = num * num * num;
      const answer = Math.cbrt(perfectCube).toFixed(2);
      return {
        question: `What is the cube root of ${perfectCube}?`,
        options: generateNumericOptions(answer, {
          decimals: 2,
          minValue: 0.5,
          spread: 1,
        }),
        answer,
      };
    }
    const num = randomInt(1, 20);
    const answer = Math.cbrt(num).toFixed(2);
    return {
      question: `What is the cube root of ${num}?`,
      options: generateNumericOptions(answer, {
        decimals: 2,
        minValue: 0.5,
        spread: 1,
      }),
      answer,
    };
  });

const createAdditionQuestion = (level) => {
  if (level === 1) {
    const a = randomInt(1, 9);
    const b = randomInt(1, 9);
    const answer = a + b;
    return {
      question: `What is ${a} + ${b}?`,
      options: generateNumericOptions(answer, { minValue: 1, asString: true }),
      answer: String(answer),
    };
  }
  if (level === 2) {
    const a = randomInt(10, 99);
    const b = randomInt(10, 99);
    const answer = a + b;
    return {
      question: `What is ${a} + ${b}?`,
      options: generateNumericOptions(answer, { minValue: 1, asString: true }),
      answer: String(answer),
    };
  }
  if (level === 3) {
    const a = randomInt(10, 99);
    const b = randomInt(10, 99);
    const c = randomInt(10, 99);
    const answer = a + b + c;
    return {
      question: `What is ${a} + ${b} + ${c}?`,
      options: generateNumericOptions(answer, { minValue: 1, asString: true }),
      answer: String(answer),
    };
  }
  const a = randomInt(100, 999);
  const b = randomInt(100, 999);
  const answer = a + b;
  return {
    question: `What is ${a} + ${b}?`,
    options: generateNumericOptions(answer, { minValue: 1, asString: true }),
    answer: String(answer),
  };
};

export const generateAdditionQuestions = (difficulty, count = 10) => {
  const levelMap = { level1: 1, level2: 2, level3: 3, level4: 4 };
  return Array.from({ length: count }, () =>
    createAdditionQuestion(levelMap[difficulty] || randomInt(1, 4))
  );
};

const createSubtractionQuestion = (level) => {
  if (level === 1) {
    const a = randomInt(1, 9);
    const b = randomInt(1, a);
    const answer = a - b;
    return {
      question: `What is ${a} - ${b}?`,
      options: generateNumericOptions(answer, { minValue: 0, asString: true }),
      answer: String(answer),
    };
  }
  if (level === 2) {
    const a = randomInt(10, 99);
    const b = randomInt(1, a);
    const answer = a - b;
    return {
      question: `What is ${a} - ${b}?`,
      options: generateNumericOptions(answer, { minValue: 0, asString: true }),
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
      question: isAddFirst
        ? `What is ${a} + ${b} - ${c}?`
        : `What is ${a} - ${b} + ${c}?`,
      options: generateNumericOptions(answer, { minValue: null, asString: true }),
      answer: String(answer),
    };
  }
  const a = randomInt(100, 999);
  const b = randomInt(1, a);
  const answer = a - b;
  return {
    question: `What is ${a} - ${b}?`,
    options: generateNumericOptions(answer, { minValue: 0, asString: true }),
    answer: String(answer),
  };
};

export const generateSubtractionQuestions = (difficulty, count = 10) => {
  const levelMap = { level1: 1, level2: 2, level3: 3, level4: 4 };
  return Array.from({ length: count }, () =>
    createSubtractionQuestion(levelMap[difficulty] || randomInt(1, 4))
  );
};

const createMultiplicationQuestion = (level) => {
  if (level === 1) {
    const a = randomInt(1, 9);
    const b = randomInt(1, 9);
    const answer = a * b;
    return {
      question: `What is ${a} × ${b}?`,
      options: generateNumericOptions(answer, { minValue: 1, asString: true }),
      answer: String(answer),
    };
  }
  if (level === 2) {
    const a = randomInt(10, 99);
    const b = randomInt(1, 9);
    const answer = a * b;
    return {
      question: `What is ${a} × ${b}?`,
      options: generateNumericOptions(answer, { minValue: 1, asString: true }),
      answer: String(answer),
      tip: `Split: (${Math.floor(a / 10) * 10} × ${b}) + (${a % 10} × ${b})`,
    };
  }
  const a = randomInt(10, 99);
  const b = randomInt(10, 99);
  const answer = a * b;
  return {
    question: `What is ${a} × ${b}?`,
    options: generateNumericOptions(answer, { minValue: 1, asString: true }),
    answer: String(answer),
  };
};

export const generateMultiplicationQuestions = (difficulty, count = 10) => {
  const levelMap = { level1: 1, level2: 2, level3: 3 };
  return Array.from({ length: count }, () =>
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
    question: `What is ${dividend} ÷ ${divisor}?`,
    options: generateNumericOptions(quotient, { minValue: 1, asString: true }),
    answer: String(quotient),
    tip: `Check by multiplying: ${divisor} × ${quotient} = ${dividend}`,
  };
};

export const generateDivisionQuestions = (difficulty, count = 10) => {
  const levelMap = { level1: 1, level2: 2, level3: 3 };
  return Array.from({ length: count }, () =>
    createDivisionQuestion(levelMap[difficulty] || randomInt(1, 3))
  );
};

export const generateFractionPercentQuestions = (difficulty, count = 10) =>
  Array.from({ length: count }, () => {
    const mode =
      difficulty === "f2p"
        ? "f2p"
        : difficulty === "p2f"
        ? "p2f"
        : Math.random() > 0.5
        ? "f2p"
        : "p2f";

    const chosen = FRACTION_PERCENT_PAIRS[randomInt(0, FRACTION_PERCENT_PAIRS.length - 1)];
    const distractors = shuffleArray(
      FRACTION_PERCENT_PAIRS.filter((p) => p.fraction !== chosen.fraction)
    ).slice(0, 3);

    if (mode === "f2p") {
      return {
        question: `Convert ${chosen.fraction} to a percentage`,
        options: shuffleArray([
          chosen.percent,
          ...distractors.map((d) => d.percent),
        ]),
        answer: chosen.percent,
        tip: `${chosen.fraction} × 100 = ${chosen.percent}`,
      };
    }

    return {
      question: `Convert ${chosen.percent} to a fraction`,
      options: shuffleArray([
        chosen.fraction,
        ...distractors.map((d) => d.fraction),
      ]),
      answer: chosen.fraction,
      tip: `${chosen.percent} = ${chosen.fraction}`,
    };
  });

export const generateDivisibilityQuestions = (difficulty, count = 10) => {
  const pool =
    difficulty === "basic"
      ? [2, 3, 4, 5, 9, 10]
      : difficulty === "advanced"
      ? [6, 7, 8, 9, 11]
      : [3, 4, 6, 7, 8, 9, 11];

  return Array.from({ length: count }, () => {
    const divisor = pool[randomInt(0, pool.length - 1)];
    const ruleObj = DIVISIBILITY_RULES.find((r) => r.divisor === divisor);
    const minMult = Math.ceil(100 / divisor);
    const maxMult = Math.floor(9999 / divisor);
    const correctNum = randomInt(minMult, maxMult) * divisor;

    const wrongSet = new Set();
    while (wrongSet.size < 3) {
      const candidate = randomInt(100, 9999);
      if (candidate % divisor !== 0 && candidate !== correctNum) {
        wrongSet.add(String(candidate));
      }
    }

    const answer = String(correctNum);
    return {
      question: `Which number is divisible by ${divisor}?`,
      options: shuffleArray([answer, ...Array.from(wrongSet)]),
      answer,
      tip: `Rule for ${divisor}: ${ruleObj?.rule || ""}`,
    };
  });
};

const computeUnitDigit = (base, exp) => {
  const b = base % 10;
  if ([0, 1, 5, 6].includes(b)) return b;
  const cycleMap = {
    2: [2, 4, 8, 6],
    3: [3, 9, 7, 1],
    4: [4, 6],
    7: [7, 9, 3, 1],
    8: [8, 4, 2, 6],
    9: [9, 1],
  };
  const cycle = cycleMap[b];
  const idx = (exp - 1) % cycle.length;
  return cycle[idx];
};

export const generateUnitDigitQuestions = (difficulty, count = 10) =>
  Array.from({ length: count }, () => {
    if (difficulty === "product") {
      const a = randomInt(12, 99);
      const b = randomInt(12, 99);
      const c = randomInt(12, 99);
      const answer = String((a * b * c) % 10);
      const wrongDigits = shuffleArray(
        ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"].filter((d) => d !== answer)
      ).slice(0, 3);
      return {
        question: `What is the unit digit of ${a} × ${b} × ${c}?`,
        options: shuffleArray([answer, ...wrongDigits]),
        answer,
        tip: `Multiply only last digits: (${a % 10} × ${b % 10} × ${c % 10}) = ${(a % 10) * (b % 10) * (c % 10)} → unit digit ${answer}`,
      };
    }

    const base =
      difficulty === "basic" ? randomInt(2, 9) : randomInt(12, 98);
    const exp =
      difficulty === "basic" ? randomInt(2, 25) : randomInt(15, 250);
    const answer = String(computeUnitDigit(base, exp));
    const wrongDigits = shuffleArray(
      ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"].filter((d) => d !== answer)
    ).slice(0, 3);
    return {
      question: `What is the unit digit of ${base}^${exp}?`,
      options: shuffleArray([answer, ...wrongDigits]),
      answer,
      tip: `Look at base unit digit ${base % 10} and reduce exponent ${exp} by its cycle length (mod 4: remainder ${exp % 4 || 4}).`,
    };
  });

const createSimplificationQuestion = (level) => {
  if (level === 1) {
    const a = randomInt(2, 12);
    const b = randomInt(2, 12);
    const c = randomInt(2, 9);
    const isAdd = Math.random() > 0.5;
    const answer = isAdd ? a + b * c : a * c - b;
    const question = isAdd
      ? `Solve: ${a} + ${b} × ${c}`
      : `Solve: ${a} × ${c} - ${b}`;
    return {
      question,
      options: generateNumericOptions(answer, { minValue: null, asString: true }),
      answer: String(answer),
      tip: `BODMAS: multiply first (${isAdd ? `${b}×${c}=${b * c}` : `${a}×${c}=${a * c}`}), then ${isAdd ? "add" : "subtract"}.`,
    };
  }
  if (level === 2) {
    const divisor = randomInt(2, 9);
    const quotient = randomInt(2, 12);
    const dividend = divisor * quotient;
    const a = randomInt(5, 30);
    const b = randomInt(2, 9);
    const answer = a + dividend / divisor - b;
    return {
      question: `Solve: ${a} + ${dividend} ÷ ${divisor} - ${b}`,
      options: generateNumericOptions(answer, { minValue: null, asString: true }),
      answer: String(answer),
      tip: `BODMAS: divide first (${dividend} ÷ ${divisor} = ${quotient}), then ${a} + ${quotient} - ${b} = ${answer}.`,
    };
  }
  const x = randomInt(2, 9);
  const y = randomInt(2, 9);
  const k = randomInt(2, 6);
  const d = randomInt(2, 5);
  const answer = (x + y) * k - d;
  return {
    question: `Solve: (${x} + ${y}) × ${k} - ${d}`,
    options: generateNumericOptions(answer, { minValue: null, asString: true }),
    answer: String(answer),
    tip: `Bracket first (${x}+${y}=${x + y}), multiply by ${k} (${(x + y) * k}), then subtract ${d}.`,
  };
};

export const generateSimplificationQuestions = (difficulty, count = 10) => {
  const levelMap = { level1: 1, level2: 2, level3: 3 };
  return Array.from({ length: count }, () =>
    createSimplificationQuestion(levelMap[difficulty] || randomInt(1, 3))
  );
};
