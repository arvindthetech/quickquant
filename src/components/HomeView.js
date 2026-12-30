import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  Calendar,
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
  Zap,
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

  // Prefer cloud summary when signed in on a fresh device (or when cloud has more runs).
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
      <section className="home-hero home-hero-stack" aria-label="Quick start">
        <div className="home-hero-main">
          <div className="home-hero-copy">
            <div className="home-hero-pills">
              {stats.dayStreak > 0 ? (
                <span className="hero-pill streak tabular-nums">
                  <Flame size={13} /> {stats.dayStreak}-day streak
                </span>
              ) : (
                <span className="hero-pill">
                  <Zap size={13} /> SSC · Banking · Railways
                </span>
              )}
              {user && (streakFreezes > 0 || freezeActiveNow) && (
                <span
                  className="hero-pill freeze tabular-nums"
                  title={
                    freezeActiveNow
                      ? "Streak Freeze saved your streak from yesterday's miss!"
                      : `${streakFreezes} Streak Freeze ready (auto-saves a 1-day miss)`
                  }
                >
                  <Snowflake size={12} />{" "}
                  {freezeActiveNow ? "Freeze active" : `${streakFreezes} freeze`}
                </span>
              )}
              {stats.totalAttempts > 0 && (
                <span className="hero-pill accuracy tabular-nums">
                  <Target size={13} /> {stats.accuracy}% accuracy · {stats.totalAttempts} runs
                </span>
              )}
            </div>
            <h2 className="home-hero-title">
              {firstName
                ? `Ready to sharpen your speed, ${firstName}?`
                : "Build exam calculation speed."}
            </h2>
            <p className="home-hero-desc">
              Short interactive drills, shortcut tips, and instant feedback designed for fast recall.
            </p>
          </div>

          <div className="home-hero-actions">
            <Link to="/speed-challenge" className="qq-btn qq-btn-accent">
              <Play size={16} /> 2-Min Sprint
            </Link>
            <Link to="/speed-challenge?mode=daily" className="qq-btn qq-btn-ghost">
              <Calendar size={16} /> Daily Sprint
            </Link>
            {lastTopic && (
              <Link to={lastTopic.link} className="qq-btn qq-btn-ghost">
                <RotateCcw size={16} /> {lastTopic.title}
              </Link>
            )}
          </div>
        </div>

        {user ? (
          <>
            {/* Compact Daily Goal + Rank + Collapsible Quests Strip (Signed-in only) */}
            <div className="hero-goal-strip">
              <span
                className="hero-rank-pill tabular-nums"
                title={
                  rank.next
                    ? `${rank.xpForNext} XP to ${rank.next.label}`
                    : "Max rank reached"
                }
              >
                <Award size={14} /> {rank.current.label} · {rank.totalXp} XP
              </span>

              <div className="daily-goal-wrap tabular-nums">
                <span className="daily-goal-lbl">
                  {dailyGoal.reached
                    ? `Goal hit (${dailyGoal.done}/${dailyGoal.target})`
                    : `Today ${dailyGoal.done}/${dailyGoal.target} Qs`}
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
                {questsOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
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
                        <CheckCircle2 size={15} className="quest-check" />
                      ) : (
                        <Circle size={15} className="quest-circle" />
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
          /* Single-line soft gate teaser for guests */
          <button
            type="button"
            className="guest-lock-strip"
            onClick={() => setShowSignInModal(true)}
          >
            <span className="guest-lock-left">
              <Lock size={14} />
              <span>Unlock XP, Ranks, Daily Goal, 3 Quests & Badges</span>
            </span>
            <span className="guest-lock-cta">Sign in free →</span>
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
                      icon={topic.icon}
                      stats={statsByTopic[topic.id] || null}
                      mastery={user ? masteryByTopic[topic.id] || null : null}
                      darkMode={darkMode}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-live-note">
                  Live drills for {category.label} are coming soon. Expand the roadmap below to see planned chapters.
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
                      Roadmap · {soonTopics.length} upcoming{" "}
                      {soonTopics.length === 1 ? "topic" : "topics"}
                    </span>
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>

                  {isOpen && (
                    <div className="roadmap-chips">
                      {soonTopics.map((topic) => (
                        <Link
                          key={topic.link}
                          to={topic.link}
                          className="roadmap-chip"
                        >
                          <span className="material-icons" aria-hidden="true">
                            {topic.icon}
                          </span>
                          <span>{topic.title}</span>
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
