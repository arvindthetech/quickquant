import {
  clearAttempts,
  computeDayStreak,
  computeStreakDetails,
  getOverallStats,
  getTopicStats,
  saveAttempt,
} from "./progressStore";

describe("progressStore", () => {
  beforeEach(() => {
    clearAttempts();
  });

  test("returns null / zero stats when empty", () => {
    expect(getTopicStats("addition")).toBeNull();
    expect(getOverallStats().totalAttempts).toBe(0);
    expect(getOverallStats().accuracy).toBe(0);
    expect(getOverallStats().dayStreak).toBe(0);
  });

  test("saves attempts and computes per-topic and overall stats", () => {
    saveAttempt({
      topicId: "addition",
      topicTitle: "Addition Practice",
      difficulty: "level1",
      correct: 8,
      incorrect: 2,
      totalQuestions: 10,
      elapsedSeconds: 20,
    });
    saveAttempt({
      topicId: "addition",
      topicTitle: "Addition Practice",
      difficulty: "level2",
      correct: 6,
      incorrect: 4,
      totalQuestions: 10,
      elapsedSeconds: 30,
    });

    const topicStats = getTopicStats("addition");
    expect(topicStats.attempts).toBe(2);
    expect(topicStats.accuracy).toBe(70);
    expect(topicStats.avgTimeSeconds).toBe(25);
    expect(topicStats.bestTimeSeconds).toBe(20);

    const overall = getOverallStats();
    expect(overall.totalAttempts).toBe(2);
    expect(overall.totalCorrect).toBe(14);
    expect(overall.accuracy).toBe(70);
    expect(overall.dayStreak).toBe(1);
    expect(overall.topics).toHaveLength(1);
  });

  test("computeDayStreak counts consecutive calendar days", () => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const twoDaysAgo = new Date(today);
    twoDaysAgo.setDate(today.getDate() - 2);
    const gapDay = new Date(today);
    gapDay.setDate(today.getDate() - 4);

    const streak = computeDayStreak([
      { createdAt: today.toISOString() },
      { createdAt: yesterday.toISOString() },
      { createdAt: twoDaysAgo.toISOString() },
      { createdAt: gapDay.toISOString() },
    ]);
    expect(streak).toBe(3);
  });

  test("computeStreakDetails earns 1 freeze per 7 active days and bridges a single missed day", () => {
    const today = new Date("2026-12-30T12:00:00");
    const makeDay = (daysAgo) => {
      const d = new Date(today);
      d.setDate(today.getDate() - daysAgo);
      return { createdAt: d.toISOString() };
    };

    // Active days: 8,7,6,5,4,3,2 (7 days => earns 1 freeze), missed day 1 (yesterday), active today (day 0)
    const bridged = computeStreakDetails(
      [makeDay(8), makeDay(7), makeDay(6), makeDay(5), makeDay(4), makeDay(3), makeDay(2), makeDay(0)],
      today
    );
    expect(bridged.streak).toBe(8);
    expect(bridged.freezesAvailable).toBe(0);
    expect(bridged.frozenDays).toEqual(["2026-12-29"]);

    // Active 7 days ending 2 days ago => freeze protects yesterday automatically
    const protectedNow = computeStreakDetails(
      [makeDay(8), makeDay(7), makeDay(6), makeDay(5), makeDay(4), makeDay(3), makeDay(2)],
      today
    );
    expect(protectedNow.streak).toBe(7);
    expect(protectedNow.freezeActiveNow).toBe(true);
    expect(protectedNow.freezesAvailable).toBe(0);

    // 7 consecutive days ending today => 1 freeze banked and ready
    const banked = computeStreakDetails(
      [makeDay(6), makeDay(5), makeDay(4), makeDay(3), makeDay(2), makeDay(1), makeDay(0)],
      today
    );
    expect(banked.streak).toBe(7);
    expect(banked.freezesAvailable).toBe(1);
    expect(banked.activeDaysToNextFreeze).toBe(7);

    // 2 missed days breaks streak even with a banked freeze
    const broken = computeStreakDetails(
      [makeDay(9), makeDay(8), makeDay(7), makeDay(6), makeDay(5), makeDay(4), makeDay(3)],
      today
    );
    expect(broken.streak).toBe(0);
  });
});
