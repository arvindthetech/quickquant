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

  return {
    totalAttempts: attempts.length,
    totalCorrect,
    totalIncorrect,
    dayStreak: computeDayStreak(attempts),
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
