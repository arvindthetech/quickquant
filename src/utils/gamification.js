export const DAILY_GOAL_QUESTIONS = 30;

export const RANKS = [
  { id: "warmup", label: "Warm-up", minXp: 0 },
  { id: "apprentice", label: "Apprentice", minXp: 150 },
  { id: "challenger", label: "Challenger", minXp: 450 },
  { id: "sprinter", label: "Sprinter", minXp: 1000 },
  { id: "master", label: "Quant Master", minXp: 2000 },
  { id: "grandmaster", label: "Grandmaster", minXp: 3500 },
];

const DIFFICULTY_WEIGHTS = {
  level1: 1.0,
  easy: 1.0,
  basic: 1.0,
  range: 1.0,
  default: 1.0,
  level2: 1.2,
  medium: 1.2,
  f2p: 1.15,
  p2f: 1.15,
  mixed: 1.25,
  level3: 1.4,
  hard: 1.4,
  advanced: 1.4,
  sprint: 1.35,
  daily: 1.4,
  level4: 1.5,
};

export const toDayKey = (dateInput = new Date()) => {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getAttemptTotal = (attempt) =>
  (attempt?.correct || 0) + (attempt?.incorrect || 0);

/**
 * Compute XP earned for a single quiz attempt.
 * Rewards accuracy, difficulty, and speed while preventing wrong-answer farming.
 */
export const computeAttemptXp = (attempt) => {
  const correct = Math.max(0, Number(attempt?.correct) || 0);
  const incorrect = Math.max(0, Number(attempt?.incorrect) || 0);
  const answered = correct + incorrect;
  if (correct === 0 || answered === 0) return 0;

  const weight = DIFFICULTY_WEIGHTS[attempt?.difficulty] || 1.0;
  let xp = Math.round(correct * 10 * weight);

  const accuracy = (correct / answered) * 100;
  if (accuracy === 100 && correct >= 5) {
    xp += 20;
  } else if (accuracy >= 80 && answered >= 5) {
    xp += 10;
  }

  const elapsed = Number(attempt?.elapsedSeconds) || 0;
  if (elapsed > 0 && correct >= 5) {
    const avgSec = elapsed / answered;
    if (avgSec <= 2.5) {
      xp += 15;
    } else if (avgSec <= 4) {
      xp += 8;
    }
  }

  return xp;
};

/**
 * Resolve current Rank tier and progress toward next tier.
 */
export const getRankInfo = (totalXp = 0) => {
  const safeXp = Math.max(0, Math.round(totalXp));
  let currentIndex = 0;
  for (let i = RANKS.length - 1; i >= 0; i -= 1) {
    if (safeXp >= RANKS[i].minXp) {
      currentIndex = i;
      break;
    }
  }

  const current = RANKS[currentIndex];
  const next = RANKS[currentIndex + 1] || null;

  if (!next) {
    return {
      current,
      next: null,
      totalXp: safeXp,
      xpIntoRank: safeXp - current.minXp,
      xpForNext: 0,
      progressPct: 100,
    };
  }

  const span = next.minXp - current.minXp;
  const into = safeXp - current.minXp;
  return {
    current,
    next,
    totalXp: safeXp,
    xpIntoRank: into,
    xpForNext: next.minXp - safeXp,
    progressPct: Math.min(100, Math.max(0, Math.round((into / span) * 100))),
  };
};

/**
 * Compute daily question goal progress for the given calendar day.
 */
export const computeDailyGoal = (
  attempts = [],
  date = new Date(),
  target = DAILY_GOAL_QUESTIONS
) => {
  const todayKey = toDayKey(date);
  const done = attempts
    .filter((a) => toDayKey(a.createdAt) === todayKey)
    .reduce((sum, a) => sum + getAttemptTotal(a), 0);

  return {
    done,
    target,
    pct: Math.min(100, Math.round((done / target) * 100)),
    reached: done >= target,
  };
};

const dateSeed = (date) => {
  const key = toDayKey(date) || "2026-01-01";
  return key.split("-").reduce((acc, part) => acc * 31 + Number(part), 7);
};

/**
 * Compute 3 rotating daily quests from today's attempts.
 */
export const computeDailyQuests = (
  attempts = [],
  { weakestTopic = null, date = new Date() } = {}
) => {
  const todayKey = toDayKey(date);
  const todayAttempts = attempts.filter((a) => toDayKey(a.createdAt) === todayKey);

  const todayQuestions = todayAttempts.reduce(
    (sum, a) => sum + getAttemptTotal(a),
    0
  );
  const todayRuns = todayAttempts.length;
  const hasHighAccuracy = todayAttempts.some((a) => {
    const total = getAttemptTotal(a);
    return total >= 5 && (a.correct / total) * 100 >= 90;
  });
  const hasPerfectRun = todayAttempts.some((a) => {
    const total = getAttemptTotal(a);
    return total >= 5 && a.incorrect === 0;
  });
  const hasSprint = todayAttempts.some(
    (a) => a.topicId === "speed-challenge" || a.topicId === "daily-sprint"
  );
  const didWeakTopic = weakestTopic
    ? todayAttempts.some((a) => a.topicId === weakestTopic.topicId)
    : false;

  const questPool = [
    {
      id: "accuracy-90",
      label: "Score ≥ 90% in any drill",
      progressLabel: hasHighAccuracy ? "Done" : "0/1",
      done: hasHighAccuracy,
      link: weakestTopic?.link || "/squares",
    },
    {
      id: "speed-sprint",
      label: "Finish a 2-Min Sprint",
      progressLabel: hasSprint ? "Done" : "0/1",
      done: hasSprint,
      link: "/speed-challenge",
    },
    {
      id: "two-runs",
      label: "Complete 2 drills today",
      progressLabel: `${Math.min(todayRuns, 2)}/2`,
      done: todayRuns >= 2,
      link: "/tables",
    },
    {
      id: "burst-20",
      label: "Solve 20 questions today",
      progressLabel: `${Math.min(todayQuestions, 20)}/20`,
      done: todayQuestions >= 20,
      link: "/addition",
    },
    {
      id: "perfect-5",
      label: "Get 100% on a drill (5+ Qs)",
      progressLabel: hasPerfectRun ? "Done" : "0/1",
      done: hasPerfectRun,
      link: "/multiplication",
    },
  ];

  // Always prefer weakest-topic quest when the learner has one.
  const selected = [];
  if (weakestTopic && weakestTopic.link) {
    selected.push({
      id: "weak-topic",
      label: `Practice ${weakestTopic.topicTitle}`,
      progressLabel: didWeakTopic ? "Done" : "0/1",
      done: didWeakTopic,
      link: weakestTopic.link,
    });
  }

  const seed = dateSeed(date);
  let cursor = seed % questPool.length;
  const visited = new Set();
  while (selected.length < 3 && visited.size < questPool.length) {
    const candidate = questPool[cursor % questPool.length];
    visited.add(candidate.id);
    if (!selected.some((q) => q.id === candidate.id)) {
      selected.push(candidate);
    }
    cursor += 2; // step coprime with 5 so rotation varies cleanly
  }

  return {
    items: selected,
    completedCount: selected.filter((q) => q.done).length,
    totalCount: selected.length,
  };
};

/**
 * Compute topic mastery medal (Bronze -> Silver -> Gold -> Diamond).
 */
export const getTopicMastery = (topicSummary, { isSprint = false } = {}) => {
  if (!topicSummary || !topicSummary.attempts) return null;

  const { attempts, accuracy, avgSecPerQ = null } = topicSummary;
  const speedTarget = isSprint ? 4.5 : 3.5;

  if (attempts >= 5 && accuracy >= 95) {
    if (
      (avgSecPerQ !== null && avgSecPerQ <= speedTarget) ||
      (avgSecPerQ === null && attempts >= 10)
    ) {
      return { tier: "diamond", label: "Diamond", shortLabel: "Diamond" };
    }
  }
  if (attempts >= 5 && accuracy >= 90) {
    return { tier: "gold", label: "Gold", shortLabel: "Gold" };
  }
  if (attempts >= 3 && accuracy >= 75) {
    return { tier: "silver", label: "Silver", shortLabel: "Silver" };
  }
  return { tier: "bronze", label: "Bronze", shortLabel: "Bronze" };
};

export const BADGE_DEFS = [
  {
    id: "first-drill",
    icon: "🚀",
    title: "First Drill",
    desc: "Complete your first quiz run",
  },
  {
    id: "flawless",
    icon: "🎯",
    title: "Flawless",
    desc: "Score 100% on 10+ questions",
  },
  {
    id: "century",
    icon: "💯",
    title: "Century",
    desc: "Answer 100 questions correctly",
  },
  {
    id: "streak-3",
    icon: "🔥",
    title: "3-Day Habit",
    desc: "Practice 3 days in a row",
  },
  {
    id: "streak-7",
    icon: "🏆",
    title: "7-Day Habit",
    desc: "Practice 7 days in a row",
  },
  {
    id: "speed-demon",
    icon: "⚡",
    title: "Speed Demon",
    desc: "20+ correct in a 2-Min Sprint",
  },
  {
    id: "all-rounder",
    icon: "🧭",
    title: "All-Rounder",
    desc: "Try every live drill topic",
  },
  {
    id: "dedicated",
    icon: "🎖️",
    title: "25 Runs",
    desc: "Complete 25 total quizzes",
  },
];

export const computeBadges = ({
  attempts = [],
  overallStats = null,
  liveTopicIds = [],
} = {}) => {
  const totalAttempts = overallStats?.totalAttempts ?? attempts.length;
  const totalCorrect =
    overallStats?.totalCorrect ??
    attempts.reduce((sum, a) => sum + (a.correct || 0), 0);
  const dayStreak = overallStats?.dayStreak ?? 0;

  const triedTopics = new Set(
    (overallStats?.topics || attempts).map((entry) => entry.topicId)
  );
  const hasAllRounder =
    liveTopicIds.length > 0 && liveTopicIds.every((id) => triedTopics.has(id));

  const hasFlawless = attempts.some(
    (a) => getAttemptTotal(a) >= 10 && a.incorrect === 0
  );
  const hasSpeedDemon = attempts.some(
    (a) =>
      (a.topicId === "speed-challenge" || a.topicId === "daily-sprint") &&
      (a.correct || 0) >= 20
  );

  const earnedMap = {
    "first-drill": totalAttempts >= 1,
    flawless: hasFlawless,
    century: totalCorrect >= 100,
    "streak-3": dayStreak >= 3,
    "streak-7": dayStreak >= 7,
    "speed-demon": hasSpeedDemon,
    "all-rounder": hasAllRounder,
    dedicated: totalAttempts >= 25,
  };

  return BADGE_DEFS.map((badge) => ({
    ...badge,
    earned: Boolean(earnedMap[badge.id]),
  }));
};

/**
 * Compute average seconds per question per topic from local/full attempts.
 */
const buildAvgPaceByTopic = (attempts = []) => {
  const totals = new Map();
  attempts.forEach((a) => {
    const answered = getAttemptTotal(a);
    const elapsed = Number(a.elapsedSeconds) || 0;
    if (answered <= 0 || elapsed <= 0) return;
    const prev = totals.get(a.topicId) || { answered: 0, elapsed: 0 };
    prev.answered += answered;
    prev.elapsed += elapsed;
    totals.set(a.topicId, prev);
  });

  const pace = {};
  totals.forEach((val, topicId) => {
    pace[topicId] = val.elapsed / val.answered;
  });
  return pace;
};

/**
 * Single entry point for UI components.
 * Works cleanly with full local attempts OR partial cloud summaries on a new device.
 */
export const getGamificationSummary = ({
  attempts = [],
  overallStats = null,
  liveTopics = [],
  date = new Date(),
} = {}) => {
  const stats = overallStats || {
    totalAttempts: attempts.length,
    totalCorrect: attempts.reduce((sum, a) => sum + (a.correct || 0), 0),
    totalIncorrect: attempts.reduce((sum, a) => sum + (a.incorrect || 0), 0),
    dayStreak: 0,
    accuracy: 0,
    topics: [],
    recentAttempts: attempts.slice(0, 5),
  };

  // Detect when cloud summary has more total runs than we have individual attempt docs locally.
  const hasFullAttempts = attempts.length >= stats.totalAttempts;
  const totalXp = hasFullAttempts
    ? attempts.reduce((sum, a) => sum + computeAttemptXp(a), 0)
    : Math.max(
        attempts.reduce((sum, a) => sum + computeAttemptXp(a), 0),
        Math.round((stats.totalCorrect || 0) * 10)
      );

  const rank = getRankInfo(totalXp);

  // For today's goal and quests, prefer full local attempts; fall back to recentAttempts if present.
  const todaySource =
    attempts.length > 0 ? attempts : stats.recentAttempts || [];
  const dailyGoal = computeDailyGoal(todaySource, date);

  const weakestTopic = (() => {
    if (!stats.topics || stats.topics.length === 0) return null;
    const sorted = [...stats.topics].sort((a, b) => a.accuracy - b.accuracy);
    const meta = liveTopics.find((t) => t.id === sorted[0].topicId);
    return meta ? { ...sorted[0], link: meta.link } : null;
  })();

  const quests = computeDailyQuests(todaySource, { weakestTopic, date });
  const paceByTopic = buildAvgPaceByTopic(attempts);

  const masteryByTopic = {};
  (stats.topics || []).forEach((topic) => {
    masteryByTopic[topic.topicId] = getTopicMastery(
      {
        ...topic,
        avgSecPerQ:
          paceByTopic[topic.topicId] !== undefined
            ? paceByTopic[topic.topicId]
            : null,
      },
      { isSprint: topic.topicId === "speed-challenge" }
    );
  });

  const liveTopicIds = liveTopics.map((t) => t.id);
  const badgeAttempts =
    attempts.length > 0 ? attempts : stats.recentAttempts || [];
  const badges = computeBadges({
    attempts: badgeAttempts,
    overallStats: stats,
    liveTopicIds,
  });

  return {
    totalXp,
    rank,
    dailyGoal,
    quests,
    masteryByTopic,
    badges,
    earnedBadgesCount: badges.filter((b) => b.earned).length,
    isPartialCloudSync: !hasFullAttempts && stats.totalAttempts > 0,
  };
};
