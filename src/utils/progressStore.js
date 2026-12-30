import apiClient, { getAuthToken } from "../api/client";

const STORAGE_KEY = "quickquant_progress_v1";
const MAX_ATTEMPTS = 100;

const safeReadAttempts = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const safeWriteAttempts = (attempts) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(attempts));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
};

/**
 * Save a compact quiz attempt summary locally.
 * Structured to map 1:1 to MongoDB QuizAttempt documents.
 */
export const saveAttempt = ({
  topicId,
  topicTitle,
  difficulty,
  correct,
  incorrect,
  totalQuestions,
  elapsedSeconds,
}) => {
  const attempt = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    topicId,
    topicTitle: topicTitle || topicId,
    difficulty: difficulty || "default",
    correct,
    incorrect,
    totalQuestions: totalQuestions || correct + incorrect,
    elapsedSeconds,
    createdAt: new Date().toISOString(),
  };

  const existing = safeReadAttempts();
  const updated = [attempt, ...existing].slice(0, MAX_ATTEMPTS);
  safeWriteAttempts(updated);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("quickquant:progress-updated"));
  }
  return attempt;
};

export const getAttempts = () => safeReadAttempts();

export const clearAttempts = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("quickquant:progress-updated"));
  }
};

export const getTopicStats = (topicId) => {
  const attempts = safeReadAttempts().filter((a) => a.topicId === topicId);
  if (attempts.length === 0) return null;

  const totals = attempts.reduce(
    (acc, item) => ({
      correct: acc.correct + item.correct,
      incorrect: acc.incorrect + item.incorrect,
      elapsedSeconds: acc.elapsedSeconds + item.elapsedSeconds,
      bestTime:
        item.correct > 0 && (acc.bestTime === null || item.elapsedSeconds < acc.bestTime)
          ? item.elapsedSeconds
          : acc.bestTime,
    }),
    { correct: 0, incorrect: 0, elapsedSeconds: 0, bestTime: null }
  );

  const answered = totals.correct + totals.incorrect;
  return {
    attempts: attempts.length,
    accuracy: answered > 0 ? Math.round((totals.correct / answered) * 100) : 0,
    avgTimeSeconds: Math.round(totals.elapsedSeconds / attempts.length),
    bestTimeSeconds: totals.bestTime,
    lastAttemptAt: attempts[0].createdAt,
  };
};

const toDayKey = (dateInput) => {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const computeDayStreak = (attempts) => {
  const days = new Set(attempts.map((a) => toDayKey(a.createdAt)).filter(Boolean));
  if (days.size === 0) return 0;

  const cursor = new Date();
  let todayKey = toDayKey(cursor);
  if (!days.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
    todayKey = toDayKey(cursor);
    if (!days.has(todayKey)) return 0;
  }

  let streak = 0;
  while (days.has(toDayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
};

const MAX_STREAK_FREEZES = 2;
const MS_PER_DAY = 86400000;

const dayKeyToUtcMs = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

const addDaysToKey = (key, days) => {
  const d = new Date(dayKeyToUtcMs(key) + days * MS_PER_DAY);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const diffDayKeys = (olderKey, newerKey) =>
  Math.round((dayKeyToUtcMs(newerKey) - dayKeyToUtcMs(olderKey)) / MS_PER_DAY);

/**
 * Deterministic Streak Freeze calculation from attempt dates.
 * Earns 1 freeze every 7 active days (max 2 banked) and automatically bridges a single missed day.
 */
export const computeStreakDetails = (attempts = [], today = new Date()) => {
  const todayKey = toDayKey(today);
  const sortedDays = Array.from(
    new Set(
      attempts
        .map((a) => toDayKey(a.createdAt))
        .filter((k) => Boolean(k) && (!todayKey || k <= todayKey))
    )
  ).sort();

  if (sortedDays.length === 0) {
    return {
      streak: 0,
      rawStreak: 0,
      freezesAvailable: 0,
      frozenDays: [],
      freezeActiveNow: false,
      activeDaysToNextFreeze: 7,
    };
  }

  let streak = 1;
  let freezes = 0;
  let activeCount = 1;
  const frozenDays = [];

  for (let i = 1; i < sortedDays.length; i += 1) {
    const prevKey = sortedDays[i - 1];
    const currKey = sortedDays[i];
    const gap = diffDayKeys(prevKey, currKey);

    if (gap === 1) {
      streak += 1;
    } else if (gap === 2 && freezes > 0) {
      freezes -= 1;
      streak += 1;
      frozenDays.push(addDaysToKey(prevKey, 1));
    } else {
      streak = 1;
    }

    activeCount += 1;
    if (activeCount % 7 === 0 && freezes < MAX_STREAK_FREEZES) {
      freezes += 1;
    }
  }

  const lastKey = sortedDays[sortedDays.length - 1];
  const gapToToday = todayKey ? diffDayKeys(lastKey, todayKey) : 0;
  let freezeActiveNow = false;

  if (gapToToday === 2 && freezes > 0) {
    freezes -= 1;
    frozenDays.push(addDaysToKey(lastKey, 1));
    freezeActiveNow = true;
  } else if (gapToToday > 1) {
    streak = 0;
  }

  return {
    streak,
    rawStreak: computeDayStreak(attempts),
    freezesAvailable: freezes,
    frozenDays,
    freezeActiveNow,
    activeDaysToNextFreeze:
      freezes >= MAX_STREAK_FREEZES ? 0 : 7 - (activeCount % 7),
  };
};

export const getOverallStats = () => {
  const attempts = safeReadAttempts();
  const totalCorrect = attempts.reduce((sum, a) => sum + a.correct, 0);
  const totalIncorrect = attempts.reduce((sum, a) => sum + a.incorrect, 0);
  const totalAnswered = totalCorrect + totalIncorrect;

  const byTopic = new Map();
  attempts.forEach((a) => {
    const prev = byTopic.get(a.topicId) || {
      topicId: a.topicId,
      topicTitle: a.topicTitle,
      attempts: 0,
      correct: 0,
      incorrect: 0,
    };
    prev.attempts += 1;
    prev.correct += a.correct;
    prev.incorrect += a.incorrect;
    byTopic.set(a.topicId, prev);
  });

  const streakInfo = computeStreakDetails(attempts);

  return {
    totalAttempts: attempts.length,
    totalCorrect,
    totalIncorrect,
    dayStreak: streakInfo.streak,
    streakFreezes: streakInfo.freezesAvailable,
    frozenDays: streakInfo.frozenDays,
    freezeActiveNow: streakInfo.freezeActiveNow,
    activeDaysToNextFreeze: streakInfo.activeDaysToNextFreeze,
    accuracy: totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0,
    recentAttempts: attempts.slice(0, 5),
    topics: Array.from(byTopic.values()).map((entry) => {
      const answered = entry.correct + entry.incorrect;
      return {
        ...entry,
        accuracy: answered > 0 ? Math.round((entry.correct / answered) * 100) : 0,
      };
    }),
  };
};

/**
 * Push a single quiz attempt to MongoDB when authenticated.
 * Failures are swallowed so offline/cold-start never blocks the quiz UI.
 */
export const syncAttemptToBackend = async (attempt) => {
  if (!getAuthToken() || !attempt) return null;
  try {
    const response = await apiClient.post("/api/progress", attempt);
    return response.data;
  } catch {
    return null;
  }
};

/**
 * Idempotently sync local guest attempts to MongoDB after sign-in.
 */
export const syncLocalProgressToBackend = async () => {
  if (!getAuthToken()) return null;
  const localAttempts = safeReadAttempts();
  if (localAttempts.length === 0) return fetchRemoteProgress();
  try {
    const response = await apiClient.post("/api/progress/sync", {
      attempts: localAttempts,
    });
    return response.data;
  } catch {
    return null;
  }
};

export const fetchRemoteProgress = async () => {
  if (!getAuthToken()) return null;
  try {
    const response = await apiClient.get("/api/progress");
    return response.data;
  } catch {
    return null;
  }
};

export const clearRemoteProgress = async () => {
  if (!getAuthToken()) return false;
  try {
    await apiClient.delete("/api/progress");
    return true;
  } catch {
    return false;
  }
};
