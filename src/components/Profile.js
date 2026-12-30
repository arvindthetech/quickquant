import React, { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Compass,
  Edit3,
  Flame,
  Hash,
  LogOut,
  Medal,
  Play,
  Snowflake,
  Target,
  Trash2,
  Trophy,
  Zap,
} from "lucide-react";
import { toast } from "react-toastify";
import apiClient from "../api/client";
import { ALL_TOPICS } from "../data/topics";
import {
  AVATAR_OPTIONS,
  DEFAULT_AVATAR_KEY,
  resolveAvatarSrc,
} from "../utils/avatars";
import {
  clearAttempts,
  clearRemoteProgress,
  computeDayStreak,
  computeStreakDetails,
  fetchRemoteProgress,
  getAttempts,
  getOverallStats,
} from "../utils/progressStore";
import { getGamificationSummary } from "../utils/gamification";
import "./Profile.css";

const LIVE_TOPICS = ALL_TOPICS.filter((t) => t.status === "live");

const BADGE_ICONS = {
  "first-drill": Play,
  flawless: Target,
  century: Hash,
  "streak-3": Flame,
  "streak-7": Trophy,
  "speed-demon": Zap,
  "all-rounder": Compass,
  dedicated: Medal,
};

const getLast7Days = (attempts = [], frozenDays = []) => {
  const activeSet = new Set(
    attempts
      .map((a) => {
        const d = new Date(a.createdAt);
        if (Number.isNaN(d.getTime())) return null;
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
          d.getDate()
        ).padStart(2, "0")}`;
      })
      .filter(Boolean)
  );
  const frozenSet = new Set(frozenDays);

  const dayNames = ["S", "M", "T", "W", "T", "F", "S"];
  const result = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
    result.push({
      key,
      label: dayNames[d.getDay()],
      active: activeSet.has(key),
      frozen: !activeSet.has(key) && frozenSet.has(key),
      isToday: i === 0,
    });
  }
  return result;
};

const Profile = ({
  user,
  authLoading,
  remoteProgress = null,
  onRemoteProgressChange = null,
  onLogout,
  onUserUpdate,
  darkMode,
  toggleDarkMode,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(
    user?.avatar || DEFAULT_AVATAR_KEY
  );
  const [progress, setProgress] = useState(() => {
    const local = getOverallStats();
    if (remoteProgress && remoteProgress.totalAttempts >= local.totalAttempts) {
      return remoteProgress;
    }
    return local;
  });
  const [progressSource, setProgressSource] = useState(
    remoteProgress ? "cloud" : "local"
  );
  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    education: user?.education || "",
    targetExam: user?.targetExam || "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      setSelectedAvatar(user.avatar || DEFAULT_AVATAR_KEY);
      setProfileData({
        name: user.name || "",
        email: user.email || "",
        education: user.education || "",
        targetExam: user.targetExam || "",
      });
    }
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    fetchRemoteProgress().then((remote) => {
      if (active && remote) {
        setProgress(remote);
        setProgressSource("cloud");
        if (typeof onRemoteProgressChange === "function") {
          onRemoteProgressChange(remote);
        }
      }
    });
    return () => {
      active = false;
    };
  }, [onRemoteProgressChange, user]);

  const localAttempts = useMemo(() => getAttempts(), [progress]);
  const streakDetails = useMemo(
    () =>
      computeStreakDetails(
        localAttempts.length > 0 ? localAttempts : progress.recentAttempts || []
      ),
    [localAttempts, progress.recentAttempts]
  );

  const gamification = useMemo(
    () =>
      getGamificationSummary({
        attempts: localAttempts,
        overallStats: progress,
        liveTopics: LIVE_TOPICS,
      }),
    [localAttempts, progress]
  );

  const last7Days = useMemo(
    () =>
      getLast7Days(
        localAttempts.length > 0 ? localAttempts : progress.recentAttempts || [],
        streakDetails.frozenDays
      ),
    [localAttempts, progress.recentAttempts, streakDetails.frozenDays]
  );

  const recommendedTopic = useMemo(() => {
    if (!progress.topics || progress.topics.length === 0) return null;
    const sorted = [...progress.topics].sort((a, b) => a.accuracy - b.accuracy);
    const weakest = sorted[0];
    const meta = LIVE_TOPICS.find((t) => t.id === weakest.topicId);
    return meta ? { ...weakest, link: meta.link } : null;
  }, [progress.topics]);

  if (authLoading) {
    return (
      <div className="route-loading" role="status">
        <div className="skeleton-line short" />
        <div className="skeleton-line tall" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  const handleLogout = () => {
    onLogout();
    toast.info("Logged out successfully.");
    navigate("/");
  };

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    const trimmedName = profileData.name.trim();
    if (!trimmedName) {
      toast.error("Name cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const response = await apiClient.put("/api/auth/me", {
        name: trimmedName,
        education: profileData.education.trim(),
        targetExam: profileData.targetExam.trim(),
        avatar: selectedAvatar,
      });
      if (typeof onUserUpdate === "function" && response.data?.user) {
        onUserUpdate(response.data.user);
      }
      setIsEditing(false);
      toast.success("Profile saved!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleClearProgress = async () => {
    clearAttempts();
    const clearedRemote = await clearRemoteProgress();
    setProgress(getOverallStats());
    if (typeof onRemoteProgressChange === "function") {
      onRemoteProgressChange(null);
    }
    toast.info(
      clearedRemote
        ? "Practice history cleared from your account."
        : "Local practice history cleared."
    );
  };

  const localDayStreak = computeDayStreak(progress.recentAttempts || []);
  const displayStreak = progress.dayStreak ?? localDayStreak;
  const { rank, badges, earnedBadgesCount, masteryByTopic } = gamification;

  return (
    <div className="profile-dashboard">
      {/* Left Identity Card */}
      <aside className="profile-card">
        <div className="profile-header">
          <img
            src={resolveAvatarSrc(selectedAvatar)}
            alt="Profile avatar"
            className="profile-icon"
          />
          <h2 className="profile-name">{profileData.name || "Learner"}</h2>
          {profileData.targetExam && (
            <span className="hero-pill">{profileData.targetExam}</span>
          )}
        </div>

        {!isEditing ? (
          <>
            <div className="profile-info">
              <div className="profile-field">
                <strong>Email</strong>
                <span>{profileData.email || "Not set"}</span>
              </div>
              <div className="profile-field">
                <strong>Education</strong>
                <span>{profileData.education || "Not set"}</span>
              </div>
              <div className="profile-field">
                <strong>Target Exam</strong>
                <span>{profileData.targetExam || "Not set"}</span>
              </div>
            </div>

            <div className="profile-preference">
              <label htmlFor="profile-dark-mode">Dark Mode</label>
              <label className="profile-toggle">
                <input
                  id="profile-dark-mode"
                  type="checkbox"
                  checked={Boolean(darkMode)}
                  onChange={toggleDarkMode}
                />
                <span className="slider"></span>
              </label>
            </div>

            <div className="profile-actions">
              <button
                type="button"
                className="qq-btn btn-primary"
                onClick={() => setIsEditing(true)}
              >
                <Edit3 size={15} /> Edit Profile
              </button>
              <button
                type="button"
                className="qq-btn qq-btn-ghost"
                onClick={handleLogout}
              >
                <LogOut size={15} /> Logout
              </button>
            </div>
          </>
        ) : (
          <form className="profile-edit-form" onSubmit={handleSaveChanges}>
            <div className="profile-modal-field">
              <label htmlFor="profile-edit-name">Name</label>
              <input
                id="profile-edit-name"
                type="text"
                value={profileData.name}
                onChange={(e) =>
                  setProfileData({ ...profileData, name: e.target.value })
                }
                required
              />
            </div>
            <div className="profile-modal-field">
              <label htmlFor="profile-edit-email">Email (read-only)</label>
              <input
                id="profile-edit-email"
                type="email"
                value={profileData.email}
                readOnly
                disabled
              />
            </div>
            <div className="profile-modal-field">
              <label htmlFor="profile-edit-education">Education</label>
              <input
                id="profile-edit-education"
                type="text"
                value={profileData.education}
                onChange={(e) =>
                  setProfileData({ ...profileData, education: e.target.value })
                }
              />
            </div>
            <div className="profile-modal-field">
              <label htmlFor="profile-edit-exam">Target Exam</label>
              <input
                id="profile-edit-exam"
                type="text"
                value={profileData.targetExam}
                onChange={(e) =>
                  setProfileData({ ...profileData, targetExam: e.target.value })
                }
              />
            </div>
            <div className="profile-modal-field">
              <label>Avatar</label>
              <div className="profile-icon-list">
                {AVATAR_OPTIONS.map((icon) => (
                  <button
                    key={icon.key}
                    type="button"
                    className={`profile-icon-button ${
                      selectedAvatar === icon.key ? "selected" : ""
                    }`}
                    onClick={() => setSelectedAvatar(icon.key)}
                    aria-label={`Select ${icon.key} avatar`}
                  >
                    <img
                      src={icon.src}
                      alt={icon.key}
                      className="profile-icon-option"
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="profile-actions">
              <button
                type="submit"
                className="qq-btn btn-primary"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save"}
              </button>
              <button
                type="button"
                className="qq-btn qq-btn-ghost"
                onClick={() => setIsEditing(false)}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </aside>

      {/* Right Progress Panel */}
      <section className="profile-progress-panel">
        <div className="d-flex justify-content-between align-items-center mb-1">
          <h3 className="profile-panel-title mb-0">Practice Progress</h3>
          {progress.totalAttempts > 0 && (
            <button
              type="button"
              className="profile-clear-btn"
              onClick={handleClearProgress}
            >
              <Trash2 size={13} /> Clear
            </button>
          )}
        </div>
        <p className="profile-progress-note">
          {progressSource === "cloud"
            ? "Synced with your QuickQuant account."
            : "Showing local browser progress (cloud sync connects when online)."}
        </p>

        {/* Compact Rank & XP Progress */}
        <div className="profile-rank-card tabular-nums">
          <div className="profile-rank-head">
            <span>
              {rank.current.label} · {rank.totalXp} XP
            </span>
            <span className="profile-rank-next">
              {rank.next ? `${rank.xpForNext} XP to ${rank.next.label}` : "Max rank"}
            </span>
          </div>
          <div className="profile-rank-track" aria-hidden="true">
            <div
              className="profile-rank-fill"
              style={{ width: `${rank.progressPct}%` }}
            />
          </div>
        </div>

        <div className="profile-stats-grid tabular-nums">
          <div className="profile-stat-box">
            <div className="profile-stat-value">{progress.totalAttempts}</div>
            <div className="profile-stat-label">Quizzes</div>
          </div>
          <div className="profile-stat-box">
            <div className="profile-stat-value">{progress.accuracy}%</div>
            <div className="profile-stat-label">Accuracy</div>
          </div>
          <div className="profile-stat-box">
            <div className="profile-stat-value accent">
              <Flame size={18} /> {displayStreak}d
            </div>
            <div className="profile-stat-label">Streak</div>
          </div>
        </div>

        {/* Last 7 Days Dots */}
        <div className="activity-strip">
          <div>
            <div className="activity-strip-label">Last 7 Days</div>
            <div className="activity-freeze-meta tabular-nums">
              <Snowflake size={13} />
              {streakDetails.freezesAvailable > 0
                ? `${streakDetails.freezesAvailable} freeze ready`
                : streakDetails.freezeActiveNow
                ? "Freeze saved your streak"
                : `${streakDetails.activeDaysToNextFreeze}d to next freeze`}
            </div>
          </div>
          <div className="activity-dots">
            {last7Days.map((day) => (
              <div key={day.key} className="activity-day">
                <span
                  className={`activity-dot ${day.active ? "active" : ""} ${
                    day.frozen ? "frozen" : ""
                  } ${day.isToday ? "today" : ""}`}
                  title={
                    day.frozen
                      ? `${day.key} (saved by Streak Freeze)`
                      : day.key
                  }
                />
                <span className="activity-day-lbl">{day.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Compact Badges Grid */}
        <div className="profile-badges-section">
          <div className="profile-badges-head tabular-nums">
            <span>Badges</span>
            <span>
              {earnedBadgesCount}/{badges.length} unlocked
            </span>
          </div>
          <div className="profile-badge-grid">
            {badges.map((badge) => {
              const BadgeIcon = BADGE_ICONS[badge.id] || Award;
              return (
                <div
                  key={badge.id}
                  className={`profile-badge-item ${badge.earned ? "" : "locked"}`}
                  title={badge.desc}
                >
                  <span className="profile-badge-icon" aria-hidden="true">
                    <BadgeIcon size={15} />
                  </span>
                  <span className="profile-badge-title">{badge.title}</span>
                </div>
              );
            })}
          </div>
        </div>

        {recommendedTopic && (
          <div className="recommended-card">
            <div>
              <div className="recommended-label">Recommended Next</div>
              <div className="recommended-title">
                {recommendedTopic.topicTitle} ({recommendedTopic.accuracy}%)
              </div>
            </div>
            <Link to={recommendedTopic.link} className="qq-btn qq-btn-accent">
              Practice <ArrowRight size={15} />
            </Link>
          </div>
        )}

        {progress.totalAttempts === 0 ? (
          <div className="empty-live-note mt-3">
            No quiz attempts yet. Start a 2-Min Sprint or any drill from the home page!
          </div>
        ) : (
          <div className="profile-topic-bars mt-3">
            {progress.topics.map((topic) => {
              const barTone =
                topic.accuracy >= 80 ? "" : topic.accuracy >= 50 ? "mid" : "low";
              const mastery = masteryByTopic[topic.topicId];
              return (
                <div key={topic.topicId} className="topic-bar-row">
                  <div className="topic-bar-head tabular-nums">
                    <span className="topic-bar-title">
                      <span className="fw-bold">{topic.topicTitle}</span>
                      {mastery && (
                        <span className={`mastery-pill ${mastery.tier}`}>
                          {mastery.shortLabel}
                        </span>
                      )}
                    </span>
                    <span className="text-muted">
                      {topic.attempts} runs · {topic.accuracy}%
                    </span>
                  </div>
                  <div className="card-progress-track">
                    <div
                      className={`card-progress-fill ${barTone}`}
                      style={{ width: `${Math.max(4, topic.accuracy)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default Profile;