import {
  clearAttempts,
  computeDayStreak,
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
});
