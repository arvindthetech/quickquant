import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  Lock,
  RefreshCw,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import { resolveAvatarSrc } from "../utils/avatars";
import "./Leaderboard.css";

const RANK_MEDAL = {
  1: "🥇",
  2: "🥈",
  3: "🥉",
};

const Leaderboard = () => {
  const { user, authLoading } = useAuth();
  const [tab, setTab] = useState("weekly");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchBoard = useCallback(async (boardTab) => {
    setLoading(true);
    setError("");
    try {
      const response = await apiClient.get(`/api/leaderboard/${boardTab}`);
      setData(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load leaderboard right now."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    fetchBoard(tab);
  }, [fetchBoard, tab, user]);

  if (authLoading) {
    return (
      <div className="route-loading" role="status">
        <div className="skeleton-line short" />
        <div className="skeleton-line tall" />
      </div>
    );
  }

  // Signed-in only gate
  if (!user) {
    return (
      <div className="leaderboard-page">
        <div className="leaderboard-gate-card">
          <div className="leaderboard-gate-icon" aria-hidden="true">
            <Lock size={26} />
          </div>
          <h2 className="leaderboard-title">Leaderboards Are Members-Only</h2>
          <p className="leaderboard-gate-copy">
            Sign in free to compete on the <strong>Weekly XP</strong> board
            (resets Monday) and today&apos;s <strong>Daily Sprint</strong>{" "}
            ranking. Only your first name, avatar, and target exam are shown.
          </p>
          <div className="leaderboard-gate-perks">
            <span className="hero-pill">
              <Trophy size={13} /> Weekly XP Reset
            </span>
            <span className="hero-pill">
              <Calendar size={13} /> Fair 1st-Attempt Daily Board
            </span>
            <span className="hero-pill">
              <Zap size={13} /> Live Rank Tracking
            </span>
          </div>
          <Link
            to="/auth"
            state={{ from: "/leaderboard" }}
            className="qq-btn qq-btn-accent mt-3"
          >
            <Sparkles size={16} /> Sign In / Sign Up Free
          </Link>
        </div>
      </div>
    );
  }

  const entries = data?.entries || [];
  const myRank = data?.myRank || null;

  return (
    <div className="leaderboard-page">
      <div className="leaderboard-header">
        <div>
          <h2 className="leaderboard-title mb-1">🏆 Leaderboard</h2>
          <p className="leaderboard-subtitle mb-0">
            {data?.resetLabel || "Compete fairly with first name & avatar only."}
          </p>
        </div>
        <button
          type="button"
          className="qq-btn qq-btn-ghost leaderboard-refresh-btn"
          onClick={() => fetchBoard(tab)}
          disabled={loading}
          aria-label="Refresh leaderboard"
        >
          <RefreshCw size={15} className={loading ? "spin-icon" : ""} /> Refresh
        </button>
      </div>

      <div className="text-center mb-3">
        <div className="quiz-mode-tabs" role="tablist" aria-label="Leaderboard type">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "weekly"}
            className={`quiz-mode-btn ${tab === "weekly" ? "active" : ""}`}
            onClick={() => setTab("weekly")}
          >
            <Trophy size={15} /> Weekly XP
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "daily"}
            className={`quiz-mode-btn ${tab === "daily" ? "active" : ""}`}
            onClick={() => setTab("daily")}
          >
            <Calendar size={15} /> Daily Sprint
          </button>
        </div>
      </div>

      {myRank && (
        <div className="leaderboard-my-card tabular-nums">
          <div className="leaderboard-my-left">
            <span className="leaderboard-my-rank">#{myRank.rank}</span>
            <img
              src={resolveAvatarSrc(myRank.avatar)}
              alt=""
              className="leaderboard-avatar"
            />
            <div>
              <div className="fw-bold">
                Your Rank {RANK_MEDAL[myRank.rank] || ""}
              </div>
              <div className="leaderboard-meta">
                of {data.totalParticipants}{" "}
                {data.totalParticipants === 1 ? "learner" : "learners"}
              </div>
            </div>
          </div>
          <div className="leaderboard-my-score">
            {tab === "weekly" ? (
              <>
                <span className="leaderboard-primary-val">
                  {myRank.weeklyXp} XP
                </span>
                <span className="leaderboard-meta">
                  {myRank.runs} runs · {myRank.accuracy}%
                </span>
              </>
            ) : (
              <>
                <span className="leaderboard-primary-val">
                  {myRank.correct}/{myRank.total}
                </span>
                <span className="leaderboard-meta">
                  {myRank.accuracy}% · {myRank.elapsedSeconds}s
                </span>
              </>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="leaderboard-error" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="qq-btn qq-btn-ghost"
            onClick={() => fetchBoard(tab)}
          >
            Retry
          </button>
        </div>
      )}

      {loading && !data ? (
        <div className="leaderboard-list">
          <div className="skeleton-line tall" />
          <div className="skeleton-line" />
          <div className="skeleton-line" />
        </div>
      ) : entries.length === 0 && !error ? (
        <div className="leaderboard-empty">
          <p className="mb-3 fw-bold">
            {tab === "weekly"
              ? "No weekly runs yet — be the first to claim #1!"
              : "No Daily Sprint runs yet today — set the benchmark!"}
          </p>
          <Link
            to={
              tab === "daily"
                ? "/speed-challenge?mode=daily"
                : "/speed-challenge"
            }
            className="qq-btn qq-btn-accent"
          >
            <Zap size={16} />{" "}
            {tab === "daily" ? "Play Daily Sprint" : "Start a Sprint"}
          </Link>
        </div>
      ) : (
        <div className="leaderboard-list" role="list">
          {entries.map((entry) => (
            <div
              key={`${tab}-${entry.rank}-${entry.displayName}`}
              role="listitem"
              className={`leaderboard-row ${entry.isMe ? "is-me" : ""} ${
                entry.rank <= 3 ? `top-${entry.rank}` : ""
              }`}
            >
              <div className="leaderboard-row-left">
                <span className="leaderboard-rank tabular-nums">
                  {RANK_MEDAL[entry.rank] || `#${entry.rank}`}
                </span>
                <img
                  src={resolveAvatarSrc(entry.avatar)}
                  alt=""
                  className="leaderboard-avatar"
                />
                <div className="leaderboard-identity">
                  <div className="leaderboard-name">
                    {entry.displayName}
                    {entry.isMe && <span className="leaderboard-you-tag">You</span>}
                  </div>
                  {entry.targetExam && (
                    <div className="leaderboard-exam">{entry.targetExam}</div>
                  )}
                </div>
              </div>

              <div className="leaderboard-row-right tabular-nums">
                {tab === "weekly" ? (
                  <>
                    <span className="leaderboard-primary-val">
                      {entry.weeklyXp} XP
                    </span>
                    <span className="leaderboard-meta">
                      {entry.runs} runs · {entry.accuracy}%
                    </span>
                  </>
                ) : (
                  <>
                    <span className="leaderboard-primary-val">
                      {entry.correct}/{entry.total}
                    </span>
                    <span className="leaderboard-meta">
                      {entry.accuracy}% · {entry.elapsedSeconds}s
                    </span>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
