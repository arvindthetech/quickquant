import {
  computeAttemptXp,
  computeBadges,
  computeDailyGoal,
  computeDailyQuests,
  getGamificationSummary,
  getRankInfo,
  getTopicMastery,
  toDayKey,
} from "./gamification";

describe("gamification", () => {
  test("computeAttemptXp rewards accuracy, difficulty, and speed while preventing farming", () => {
    expect(
      computeAttemptXp({ correct: 0, incorrect: 10, difficulty: "level3", elapsedSeconds: 5 })
    ).toBe(0);

    const easy = computeAttemptXp({
      correct: 10,
      incorrect: 0,
      difficulty: "level1",
      elapsedSeconds: 60,
    });
    const hardFast = computeAttemptXp({
      correct: 10,
      incorrect: 0,
      difficulty: "level3",
      elapsedSeconds: 20,
    });

    expect(easy).toBe(120); // 100 base + 20 flawless
    expect(hardFast).toBe(175); // 140 base + 20 flawless + 15 speed
    expect(hardFast).toBeGreaterThan(easy);
  });

  test("getRankInfo maps XP to the right tier and computes progress percentage", () => {
    expect(getRankInfo(0).current.label).toBe("Warm-up");
    expect(getRankInfo(150).current.label).toBe("Apprentice");
    expect(getRankInfo(300)).toMatchObject({
      current: { label: "Apprentice" },
      next: { label: "Challenger" },
      progressPct: 50,
      xpForNext: 150,
    });
    expect(getRankInfo(5000)).toMatchObject({
      current: { label: "Grandmaster" },
      next: null,
      progressPct: 100,
    });
  });

  test("computeDailyGoal and computeDailyQuests track today's progress only", () => {
    const today = new Date("2026-12-30T10:00:00");
    const yesterday = new Date("2026-12-29T10:00:00");
    const attempts = [
      {
        topicId: "squares",
        correct: 18,
        incorrect: 2,
        elapsedSeconds: 40,
        createdAt: today.toISOString(),
      },
      {
        topicId: "speed-challenge",
        correct: 12,
        incorrect: 3,
        elapsedSeconds: 120,
        createdAt: today.toISOString(),
      },
      {
        topicId: "tables",
        correct: 30,
        incorrect: 0,
        elapsedSeconds: 50,
        createdAt: yesterday.toISOString(),
      },
    ];

    expect(computeDailyGoal(attempts, today)).toEqual({
      done: 35,
      target: 30,
      pct: 100,
      reached: true,
    });

    const quests = computeDailyQuests(attempts, {
      weakestTopic: { topicId: "squares", topicTitle: "Squares", link: "/squares" },
      date: today,
    });
    expect(quests.items).toHaveLength(3);
    expect(quests.items[0].id).toBe("weak-topic");
    expect(quests.items[0].done).toBe(true);
  });

  test("getTopicMastery computes Bronze, Silver, Gold, and Diamond accurately", () => {
    expect(getTopicMastery(null)).toBeNull();
    expect(getTopicMastery({ attempts: 1, accuracy: 50 }).tier).toBe("bronze");
    expect(getTopicMastery({ attempts: 3, accuracy: 80 }).tier).toBe("silver");
    expect(getTopicMastery({ attempts: 5, accuracy: 92 }).tier).toBe("gold");
    expect(
      getTopicMastery({ attempts: 5, accuracy: 96, avgSecPerQ: 2.8 }).tier
    ).toBe("diamond");
    expect(
      getTopicMastery({ attempts: 5, accuracy: 96, avgSecPerQ: 6.0 }).tier
    ).toBe("gold");
    // Cloud summary without pace info requires 10+ runs for Diamond
    expect(
      getTopicMastery({ attempts: 10, accuracy: 96, avgSecPerQ: null }).tier
    ).toBe("diamond");
  });

  test("computeBadges unlocks milestones and supports All-Rounder", () => {
    const badges = computeBadges({
      attempts: [
        { topicId: "tables", correct: 10, incorrect: 0 },
        { topicId: "speed-challenge", correct: 22, incorrect: 3 },
      ],
      overallStats: {
        totalAttempts: 25,
        totalCorrect: 120,
        dayStreak: 7,
        topics: [{ topicId: "tables" }, { topicId: "squares" }],
      },
      liveTopicIds: ["tables", "squares"],
    });

    const byId = Object.fromEntries(badges.map((b) => [b.id, b.earned]));
    expect(byId["first-drill"]).toBe(true);
    expect(byId.flawless).toBe(true);
    expect(byId.century).toBe(true);
    expect(byId["streak-3"]).toBe(true);
    expect(byId["streak-7"]).toBe(true);
    expect(byId["speed-demon"]).toBe(true);
    expect(byId["all-rounder"]).toBe(true);
    expect(byId.dedicated).toBe(true);
  });

  test("getGamificationSummary handles partial cloud summaries on a new device", () => {
    const todayIso = `${toDayKey(new Date())}T08:00:00`;
    const summary = getGamificationSummary({
      attempts: [],
      overallStats: {
        totalAttempts: 12,
        totalCorrect: 110,
        totalIncorrect: 10,
        dayStreak: 4,
        accuracy: 92,
        topics: [
          { topicId: "tables", topicTitle: "Tables", attempts: 6, accuracy: 92 },
        ],
        recentAttempts: [
          {
            topicId: "tables",
            correct: 10,
            incorrect: 0,
            elapsedSeconds: 30,
            createdAt: todayIso,
          },
        ],
      },
      liveTopics: [{ id: "tables", title: "Tables", link: "/tables" }],
    });

    expect(summary.isPartialCloudSync).toBe(true);
    expect(summary.totalXp).toBeGreaterThanOrEqual(1100);
    expect(summary.rank.current.label).toBe("Sprinter");
    expect(summary.masteryByTopic.tables.tier).toBe("gold");
    expect(summary.dailyGoal.done).toBe(10);
  });
});
