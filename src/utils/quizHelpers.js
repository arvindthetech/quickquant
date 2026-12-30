/**
 * Fisher-Yates shuffle returning a new array.
 */
export const shuffleArray = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/**
 * Clamp a numeric input value safely within [min, max].
 * Falls back to `fallback` when the input is empty or non-numeric.
 */
export const clampNumber = (rawValue, min, max, fallback) => {
  const parsed = parseInt(rawValue, 10);
  if (Number.isNaN(parsed)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, parsed));
};

/**
 * Normalize a start/end range so it stays within [min, max] and start <= end.
 */
export const normalizeRange = (start, end, min, max) => {
  const safeStart = clampNumber(start, min, max, min);
  const safeEnd = clampNumber(end, min, max, max);
  return safeStart <= safeEnd
    ? { start: safeStart, end: safeEnd }
    : { start: safeEnd, end: safeStart };
};

/**
 * Build a canonical key for commutative operations (e.g. 3+7 === 7+3).
 */
export const canonicalPairKey = (prefix, a, b) => {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  return `${prefix}:${lo},${hi}`;
};

/**
 * Generate up to `count` unique questions using `getKey(q)` for deduplication.
 * Guaranteed to terminate even if the underlying generator space is tight.
 */
export const buildUniqueQuestions = (count, makeQuestion, getKey = (q) => q.question) => {
  const result = [];
  const seen = new Set();
  const maxAttempts = Math.max(60, count * 25);
  let attempts = 0;

  while (result.length < count && attempts < maxAttempts) {
    attempts += 1;
    const question = makeQuestion();
    if (!question) continue;
    const key = question.key || getKey(question);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ ...question, key });
  }

  return result;
};

/**
 * Generate 4 unique multiple-choice options without risking an infinite loop.
 *
 * - When `sameLastDigit` is enabled and |target| >= 20 (integers), generates
 *   tight-magnitude distractors sharing the exact same unit digit (±10, ±20, ...)
 *   so users cannot guess using the last digit shortcut.
 * - Respects `minValue` and always falls back deterministically to terminate.
 */
export const generateNumericOptions = (
  correctAnswer,
  {
    count = 4,
    decimals = 0,
    minValue = null,
    spread = null,
    asString = false,
    sameLastDigit = false,
  } = {}
) => {
  const target = Number(correctAnswer);
  const format = (val) => {
    if (decimals > 0) {
      return val.toFixed(decimals);
    }
    return asString ? String(val) : val;
  };

  const correctFormatted = format(target);
  const options = new Set([correctFormatted]);

  const useUnitDigitLock =
    sameLastDigit && decimals === 0 && Math.abs(target) >= 20;

  if (useUnitDigitLock) {
    const magnitude = Math.abs(target);
    // Keep same-last-digit offsets tight and realistic (multiples of 10).
    const maxStep =
      magnitude >= 1000
        ? Math.max(8, Math.round((magnitude * 0.12) / 10))
        : magnitude >= 200
        ? 7
        : magnitude >= 60
        ? 5
        : 3;

    const targetLastDigit = Math.abs(target) % 10;
    const isValidLocked = (val) => {
      if (minValue !== null && val < minValue) return false;
      if (target >= 0 ? val < 0 : val >= 0) return false;
      return Math.abs(val) % 10 === targetLastDigit;
    };

    const candidates = [];
    for (let k = -maxStep; k <= maxStep; k += 1) {
      if (k === 0) continue;
      const val = target + k * 10;
      if (!isValidLocked(val)) continue;
      candidates.push(val);
    }

    // Prefer nearby decades with a bit of randomness.
    const picked = shuffleArray(candidates).slice(0, count - 1);
    picked.forEach((val) => options.add(format(val)));

    let k = 1;
    while (options.size < count) {
      const up = target + k * 10;
      if (isValidLocked(up)) options.add(format(up));
      if (options.size < count) {
        const down = target - k * 10;
        if (isValidLocked(down)) options.add(format(down));
      }
      k += 1;
    }

    return shuffleArray(Array.from(options));
  }

  const effectiveSpread =
    spread !== null
      ? spread
      : decimals > 0
      ? 1
      : Math.max(6, Math.round(Math.abs(target) * 0.2));

  const step = decimals > 0 ? Math.pow(10, -decimals) : 1;
  const maxAttempts = 200;
  let attempts = 0;

  while (options.size < count && attempts < maxAttempts) {
    attempts += 1;
    let candidate;
    if (decimals > 0) {
      const delta = (Math.random() * 2 - 1) * effectiveSpread;
      candidate = Number((target + delta).toFixed(decimals));
    } else {
      const delta =
        Math.floor(Math.random() * (effectiveSpread * 2 + 1)) - effectiveSpread;
      candidate = target + delta;
    }

    if (candidate === target) continue;
    if (minValue !== null && candidate < minValue) continue;

    options.add(format(candidate));
  }

  let offset = 1;
  while (options.size < count) {
    const up =
      decimals > 0
        ? Number((target + offset * step).toFixed(decimals))
        : target + offset;
    if (minValue === null || up >= minValue) {
      options.add(format(up));
    }
    if (options.size < count) {
      const down =
        decimals > 0
          ? Number((target - offset * step).toFixed(decimals))
          : target - offset;
      if (minValue === null || down >= minValue) {
        options.add(format(down));
      }
    }
    offset += 1;
  }

  return shuffleArray(Array.from(options));
};
