import { generateNumericOptions } from "./quizHelpers";

const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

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
      return {
        question: `What is the square of ${num}?`,
        options: generateNumericOptions(answer, { minValue: 1 }),
        answer,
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
