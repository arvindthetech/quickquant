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
 * Generate 4 unique multiple-choice options without risking an infinite loop.
 *
 * - For integer answers (decimals === 0), scales distractor spread relative to magnitude.
 * - For decimal answers (decimals > 0), generates nearby fixed-decimal distractors.
 * - Respects `minValue` only when valid distractors exist; otherwise falls back to
 *   expanding upward/nearest unique values so the loop is always guaranteed to terminate.
 */
export const generateNumericOptions = (
  correctAnswer,
  {
    count = 4,
    decimals = 0,
    minValue = null,
    spread = null,
    asString = false,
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

  const effectiveSpread =
    spread !== null
      ? spread
      : decimals > 0
      ? 1
      : Math.max(10, Math.round(Math.abs(target) * 0.15));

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
      const delta = Math.floor(Math.random() * (effectiveSpread * 2 + 1)) - effectiveSpread;
      candidate = target + delta;
    }

    if (candidate === target) continue;
    if (minValue !== null && candidate < minValue) continue;

    options.add(format(candidate));
  }

  // Deterministic fallback if random attempts somehow didn't fill all slots.
  let offset = 1;
  while (options.size < count) {
    const up = decimals > 0 ? Number((target + offset * step).toFixed(decimals)) : target + offset;
    if (minValue === null || up >= minValue) {
      options.add(format(up));
    }
    if (options.size < count) {
      const down = decimals > 0 ? Number((target - offset * step).toFixed(decimals)) : target - offset;
      if (minValue === null || down >= minValue) {
        options.add(format(down));
      }
    }
    offset += 1;
  }

  return shuffleArray(Array.from(options));
};
