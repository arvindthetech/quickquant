import {
  buildUniqueQuestions,
  canonicalPairKey,
  clampNumber,
  generateNumericOptions,
  normalizeRange,
  shuffleArray,
} from './quizHelpers';

describe('quizHelpers', () => {
  test('generateNumericOptions terminates and includes negative answer when minValue is null', () => {
    const options = generateNumericOptions(-75, { minValue: null, asString: true });
    expect(options).toHaveLength(4);
    expect(new Set(options).size).toBe(4);
    expect(options).toContain('-75');
  });

  test('generateNumericOptions avoids negative options when minValue is 0 or 1', () => {
    const zeroOptions = generateNumericOptions(0, { minValue: 0, asString: true });
    expect(zeroOptions).toHaveLength(4);
    expect(zeroOptions).toContain('0');
    zeroOptions.forEach((opt) => expect(Number(opt)).toBeGreaterThanOrEqual(0));

    const addOptions = generateNumericOptions(2, { minValue: 1, asString: true });
    expect(addOptions).toHaveLength(4);
    expect(addOptions).toContain('2');
    addOptions.forEach((opt) => expect(Number(opt)).toBeGreaterThanOrEqual(1));
  });

  test('generateNumericOptions handles decimal root answers cleanly', () => {
    const options = generateNumericOptions('1.00', {
      decimals: 2,
      minValue: 0.5,
      spread: 1,
    });
    expect(options).toHaveLength(4);
    expect(new Set(options).size).toBe(4);
    expect(options).toContain('1.00');
    options.forEach((opt) => {
      expect(opt).toMatch(/^\d+\.\d{2}$/);
      expect(parseFloat(opt)).toBeGreaterThanOrEqual(0.5);
    });
  });

  test('generateNumericOptions scales spread for large multiplication answers', () => {
    const options = generateNumericOptions(8100, { minValue: 1 });
    expect(options).toHaveLength(4);
    expect(options).toContain(8100);
    const maxDiff = Math.max(...options.map((n) => Math.abs(n - 8100)));
    expect(maxDiff).toBeGreaterThan(10);
  });

  test('generateNumericOptions sameLastDigit locks unit digit without sign flips', () => {
    const cases = [
      { target: 1786, minValue: 100 },
      { target: 81, minValue: 4 },
      { target: 23, minValue: null },
      { target: 20, minValue: 20 },
      { target: -23, minValue: null },
      { target: -75, minValue: null },
      { target: -20, minValue: null },
    ];

    cases.forEach(({ target, minValue }) => {
      const expectedDigit = Math.abs(target) % 10;
      for (let i = 0; i < 20; i += 1) {
        const options = generateNumericOptions(target, {
          minValue,
          sameLastDigit: true,
        });
        expect(options).toHaveLength(4);
        expect(new Set(options).size).toBe(4);
        expect(options).toContain(target);
        options.forEach((opt) => {
          expect(Math.abs(opt) % 10).toBe(expectedDigit);
          if (minValue !== null) {
            expect(opt).toBeGreaterThanOrEqual(minValue);
          }
          expect(target >= 0 ? opt >= 0 : opt < 0).toBe(true);
        });
      }
    });
  });

  test('canonicalPairKey treats commutative pairs identically', () => {
    expect(canonicalPairKey('mul', 3, 7)).toBe(canonicalPairKey('mul', 7, 3));
    expect(canonicalPairKey('add', 12, 5)).toBe('add:5,12');
    expect(canonicalPairKey('add', 4, 4)).toBe('add:4,4');
  });

  test('buildUniqueQuestions deduplicates by key and terminates on tiny pools', () => {
    const seq = ['a', 'a', 'b', 'a', 'c', 'b', 'd'];
    let idx = 0;
    const questions = buildUniqueQuestions(4, () => {
      const id = seq[idx % seq.length];
      idx += 1;
      return { key: id, question: `Q-${id}` };
    });
    expect(questions.map((q) => q.key)).toEqual(['a', 'b', 'c', 'd']);

    const capped = buildUniqueQuestions(10, () => ({ key: 'only', question: 'Q' }));
    expect(capped).toHaveLength(1);
  });

  test('clampNumber handles empty and out-of-range inputs', () => {
    expect(clampNumber('', 1, 30, 1)).toBe(1);
    expect(clampNumber('abc', 1, 30, 5)).toBe(5);
    expect(clampNumber('999', 1, 30, 1)).toBe(30);
    expect(clampNumber('-4', 1, 30, 1)).toBe(1);
    expect(clampNumber('12', 1, 30, 1)).toBe(12);
  });

  test('normalizeRange swaps inverted start/end values', () => {
    expect(normalizeRange(10, 3, 1, 30)).toEqual({ start: 3, end: 10 });
    expect(normalizeRange('', 5, 1, 30)).toEqual({ start: 1, end: 5 });
  });

  test('shuffleArray preserves elements without mutating input', () => {
    const input = [1, 2, 3, 4];
    const result = shuffleArray(input);
    expect(input).toEqual([1, 2, 3, 4]);
    expect(result.sort()).toEqual([1, 2, 3, 4]);
  });
});
