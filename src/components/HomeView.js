import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Flame,
  Lock,
  Play,
  RotateCcw,
  Snowflake,
  Target,
} from "lucide-react";
import { ALL_TOPICS, TOPIC_CATEGORIES } from "../data/topics";
import { getAttempts, getOverallStats } from "../utils/progressStore";
import { getGamificationSummary } from "../utils/gamification";
import { Tabs, TabPanel } from "./Tabs";
import Card from "./Card";
import SignInPromptModal from "./SignInPromptModal";

const LIVE_TOPICS = ALL_TOPICS.filter((t) => t.status === "live");

const HomeView = ({ user, remoteProgress = null, darkMode }) => {
  const [expandedRoadmaps, setExpandedRoadmaps] = useState({});
  const [questsOpen, setQuestsOpen] = useState(false);
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [localVersion, setLocalVersion] = useState(0);

  useEffect(() => {
    const onUpdate = () => setLocalVersion((v) => v + 1);
    window.addEventListener("quickquant:progress-updated", onUpdate);
    return () =>
      window.removeEventListener("quickquant:progress-updated", onUpdate);
  }, []);

  const localStats = useMemo(() => getOverallStats(), [localVersion]);
  const attempts = useMemo(() => getAttempts(), [localVersion]);

  const stats = useMemo(() => {
    if (
      user &&
      remoteProgress &&
      remoteProgress.totalAttempts >= localStats.totalAttempts &&
      remoteProgress.totalAttempts > 0
    ) {
      return remoteProgress;
    }
    return localStats;
  }, [localStats, remoteProgress, user]);

  const gamification = useMemo(
    () =>
      getGamificationSummary({
        attempts,
        overallStats: stats,
        liveTopics: LIVE_TOPICS,
      }),
    [attempts, stats]
  );

  const statsByTopic = useMemo(() => {
    const map = {};
    (stats.topics || []).forEach((entry) => {
      map[entry.topicId] = entry;
    });
    return map;
  }, [stats]);

  const lastAttempt = (stats.recentAttempts || [])[0];
  const lastTopic = lastAttempt
    ? LIVE_TOPICS.find((t) => t.id === lastAttempt.topicId)
    : null;

  const toggleRoadmap = (categoryId) => {
    setExpandedRoadmaps((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  const firstName = user?.name ? user.name.trim().split(/\s+/)[0] : null;
  const { rank, dailyGoal, quests, masteryByTopic } = gamification;
  const streakFreezes = localStats.streakFreezes || 0;
  const freezeActiveNow = Boolean(localStats.freezeActiveNow);

  return (
    <>
      <section className="home-hero" aria-label="Quick start">
        <div className="home-hero-main">
          <div className="home-hero-copy">
            <span className="home-hero-kicker">SSC / Banking / Railways</span>
            <h2 className="home-hero-title">
              {firstName
                ? `Back to the desk, ${firstName}.`
                : "Mental math drills for exam speed."}
            </h2>
            <p className="home-hero-desc">
              Pick a topic below, run a timed sprint, or compare against today&apos;s set.
            </p>
          </div>

          <div className="home-hero-actions">
            <Link to="/speed-challenge?mode=daily" className="qq-btn qq-btn-accent">
              <Play size={15} /> Daily Sprint
            </Link>
            <Link to="/speed-challenge" className="qq-btn qq-btn-ghost">
              Random 2-Min
            </Link>
            {lastTopic && (
              <Link to={lastTopic.link} className="qq-btn qq-btn-ghost">
                <RotateCcw size={14} /> {lastTopic.title}
              </Link>
            )}
          </div>
        </div>

        {user ? (
          <>
            <div className="hero-meta-strip">
              <div className="hero-meta-left tabular-nums">
                <span
                  className="hero-meta-stat"
                  title={
                    rank.next
                      ? `${rank.xpForNext} XP to ${rank.next.label}`
                      : "Max rank reached"
                  }
                >
                  <Award size={14} /> {rank.current.label} · {rank.totalXp} XP
                </span>
                {stats.dayStreak > 0 && (
                  <span className="hero-meta-stat">
                    <Flame size={14} /> {stats.dayStreak}d streak
                  </span>
                )}
                {(streakFreezes > 0 || freezeActiveNow) && (
                  <span
                    className="hero-meta-stat freeze"
                    title={
                      freezeActiveNow
                        ? "Streak Freeze protected yesterday"
                        : `${streakFreezes} Streak Freeze ready`
                    }
                  >
                    <Snowflake size={13} />{" "}
                    {freezeActiveNow ? "Freeze active" : `${streakFreezes} freeze`}
                  </span>
                )}
                {stats.totalAttempts > 0 && (
                  <span className="hero-meta-stat">
                    <Target size={13} /> {stats.accuracy}% ({stats.totalAttempts})
                  </span>
                )}
              </div>

              <div className="d-flex align-items-center flex-wrap gap-3">
                <div className="daily-goal-wrap tabular-nums">
                  <span className="daily-goal-lbl">
                    {dailyGoal.reached
                      ? `Goal ${dailyGoal.done}/${dailyGoal.target}`
                      : `Today ${dailyGoal.done}/${dailyGoal.target}`}
                  </span>
                  <div className="daily-goal-track" aria-hidden="true">
                    <div
                      className={`daily-goal-fill ${dailyGoal.reached ? "done" : ""}`}
                      style={{ width: `${dailyGoal.pct}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  className="quest-toggle-btn tabular-nums"
                  onClick={() => setQuestsOpen((prev) => !prev)}
                  aria-expanded={questsOpen}
                >
                  Quests {quests.completedCount}/{quests.totalCount}
                  {questsOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </button>
              </div>
            </div>

            {questsOpen && (
              <div className="quest-list" aria-label="Daily quests">
                {quests.items.map((quest) => (
                  <Link
                    key={quest.id}
                    to={quest.link}
                    className={`quest-row ${quest.done ? "done" : ""}`}
                  >
                    <span className="quest-row-left">
                      {quest.done ? (
                        <CheckCircle2 size={14} className="quest-check" />
                      ) : (
                        <Circle size={14} className="quest-circle" />
                      )}
                      <span>{quest.label}</span>
                    </span>
                    <span className="quest-progress tabular-nums">
                      {quest.progressLabel}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </>
        ) : (
          <button
            type="button"
            className="guest-lock-strip"
            onClick={() => setShowSignInModal(true)}
          >
            <span className="guest-lock-left">
              <Lock size={14} />
              <span>
                {stats.totalAttempts > 0
                  ? `${stats.accuracy}% accuracy across ${stats.totalAttempts} local runs. Sign in to save XP, quests, and medals.`
                  : "Practice free anytime. Sign in to save XP, daily quests, streaks, and badges."}
              </span>
            </span>
            <span className="guest-lock-cta">Sign in</span>
          </button>
        )}
      </section>

      <Tabs>
        {TOPIC_CATEGORIES.map((category) => {
          const liveTopics = category.topics.filter((t) => t.status === "live");
          const soonTopics = category.topics.filter((t) => t.status !== "live");
          const isOpen = Boolean(expandedRoadmaps[category.id]);

          return (
            <TabPanel
              key={category.id}
              label={category.label}
              count={liveTopics.length}
            >
              {liveTopics.length > 0 ? (
                <div className="row g-3">
                  {liveTopics.map((topic) => (
                    <Card
                      key={topic.link}
                      title={topic.title}
                      link={topic.link}
                      specimen={topic.specimen}
                      stats={statsByTopic[topic.id] || null}
                      mastery={user ? masteryByTopic[topic.id] || null : null}
                      darkMode={darkMode}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-live-note">
                  Drills for {category.label} are planned. Open the list below to preview chapters.
                </div>
              )}

              {soonTopics.length > 0 && (
                <div className="roadmap-section">
                  <button
                    type="button"
                    className="roadmap-toggle"
                    onClick={() => toggleRoadmap(category.id)}
                    aria-expanded={isOpen}
                  >
                    <span>
                      Planned ({soonTopics.length})
                    </span>
                    {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>

                  {isOpen && (
                    <div className="roadmap-chips">
                      {soonTopics.map((topic) => (
                        <Link
                          key={topic.link}
                          to={topic.link}
                          className="roadmap-chip"
                        >
                          {topic.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </TabPanel>
          );
        })}
      </Tabs>

      <SignInPromptModal
        open={showSignInModal}
        onClose={() => setShowSignInModal(false)}
        context="home"
      />
    </>
  );
};

export default HomeView;
