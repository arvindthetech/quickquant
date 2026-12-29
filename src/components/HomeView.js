import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronUp, Flame, Play, RotateCcw, Target, Zap } from "lucide-react";
import { ALL_TOPICS, TOPIC_CATEGORIES } from "../data/topics";
import { getOverallStats } from "../utils/progressStore";
import { Tabs, TabPanel } from "./Tabs";
import Card from "./Card";

const HomeView = ({ user, darkMode }) => {
  const [expandedRoadmaps, setExpandedRoadmaps] = useState({});

  const stats = useMemo(() => getOverallStats(), []);
  const statsByTopic = useMemo(() => {
    const map = {};
    stats.topics.forEach((entry) => {
      map[entry.topicId] = entry;
    });
    return map;
  }, [stats]);

  const lastAttempt = stats.recentAttempts[0];
  const lastTopic = lastAttempt
    ? ALL_TOPICS.find((t) => t.id === lastAttempt.topicId && t.status === "live")
    : null;

  const toggleRoadmap = (categoryId) => {
    setExpandedRoadmaps((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  const firstName = user?.name ? user.name.trim().split(/\s+/)[0] : null;

  return (
    <>
      <section className="home-hero" aria-label="Quick start">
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
          {lastTopic && (
            <Link to={lastTopic.link} className="qq-btn qq-btn-ghost">
              <RotateCcw size={16} /> {lastTopic.title}
            </Link>
          )}
        </div>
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
    </>
  );
};

export default HomeView;
