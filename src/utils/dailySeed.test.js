import {
  createSeededRng,
  generateDailySprintBatch,
  getTodayDateKey,
  withSeededRandom,
} from "./dailySeed";

describe("dailySeed", () => {
  test("createSeededRng is deterministic for the same seed", () => {
    const a = createSeededRng("2026-12-30");
    const b = createSeededRng("2026-12-30");
    const c = createSeededRng("2026-12-31");

    const seqA = [a(), a(), a(), a()];
    const seqB = [b(), b(), b(), b()];
    const seqC = [c(), c(), c(), c()];

    expect(seqA).toEqual(seqB);
    expect(seqA).not.toEqual(seqC);
  });

  test("withSeededRandom always restores Math.random even on throw", () => {
    const orig = Math.random;
    expect(() =>
      withSeededRandom("err-seed", () => {
        throw new Error("boom");
      })
    ).toThrow("boom");
    expect(Math.random).toBe(orig);
  });

  test("generateDailySprintBatch produces identical questions for the same date", () => {
    const run1 = generateDailySprintBatch("2026-12-30", 0, 15);
    const run2 = generateDailySprintBatch("2026-12-30", 0, 15);
    const otherDay = generateDailySprintBatch("2026-12-31", 0, 15);

    expect(run1).toHaveLength(15);
    expect(run1.map((q) => q.question)).toEqual(run2.map((q) => q.question));
    expect(run1.map((q) => q.options)).toEqual(run2.map((q) => q.options));
    expect(run1.map((q) => q.question)).not.toEqual(
      otherDay.map((q) => q.question)
    );
    run1.forEach((q) => {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options).toContain(q.answer);
    });
  });

  test("getTodayDateKey formats YYYY-MM-DD", () => {
    expect(getTodayDateKey(new Date("2026-01-05T12:00:00"))).toBe("2026-01-05");
  });
});
