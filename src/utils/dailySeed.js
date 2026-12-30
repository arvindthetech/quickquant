import {
  generateAdditionQuestions,
  generateCubeQuestions,
  generateDivisionQuestions,
  generateFractionPercentQuestions,
  generateMultiplicationQuestions,
  generateSimplificationQuestions,
  generateSquareQuestions,
  generateSubtractionQuestions,
} from "./quizGenerators";

export const getTodayDateKey = (date = new Date()) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const hashSeed = (seedStr) => {
  let h = 2166136261;
  const str = String(seedStr);
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/**
 * Deterministic Mulberry32 PRNG returning values in [0, 1).
 */
export const createSeededRng = (seedStr) => {
  let state = hashSeed(seedStr) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/**
 * Temporarily swap Math.random inside a synchronous generator block
 * so existing quiz generators produce 100% deterministic questions.
 */
export const withSeededRandom = (seedStr, fn) => {
  const originalRandom = Math.random;
  Math.random = createSeededRng(seedStr);
  try {
    return fn();
  } finally {
    Math.random = originalRandom;
  }
};

/**
 * Generate a deterministic batch of mixed Daily Sprint questions for `dateKey`.
 * Every learner playing the same calendar date gets identical questions in the same order.
 */
export const generateDailySprintBatch = (
  dateKey = getTodayDateKey(),
  batchIndex = 0,
  batchSize = 40
) => {
  const seed = `quickquant-daily:${dateKey}:batch:${batchIndex}`;
  return withSeededRandom(seed, () => {
    const generators = [
      () => generateAdditionQuestions("level2", 1)[0],
      () => generateSubtractionQuestions("level2", 1)[0],
      () => generateMultiplicationQuestions("level2", 1)[0],
      () => generateDivisionQuestions("level1", 1)[0],
      () => generateSquareQuestions("easy", 1)[0],
      () => generateCubeQuestions("level1", 1)[0],
      () => generateFractionPercentQuestions("mixed", 1)[0],
      () => generateSimplificationQuestions("level1", 1)[0],
    ];

    const seen = new Set();
    const list = [];
    let slot = 0;

    while (list.length < batchSize && slot < batchSize * 6) {
      const make = generators[slot % generators.length];
      slot += 1;
      const q = make();
      if (!q) continue;
      const key = q.key || q.question;
      if (seen.has(key) && list.length < batchSize - 2) continue;
      seen.add(key);
      list.push({ ...q, key });
    }

    return list;
  });
};
