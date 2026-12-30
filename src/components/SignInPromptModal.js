import React, { useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Award, Cloud, Flame, Lock, X, Zap } from "lucide-react";
import "./SignInPromptModal.css";

const pickXpCopy = (xp) => {
  const options = [
    {
      title: `Ohho! You earned +${xp} XP, unsaved.`,
      body: "That score is sitting in thin air right now. Sign in free to lock it onto your account.",
    },
    {
      title: `Whoa, +${xp} XP left behind.`,
      body: "Nice speed. Create a free account so your next drill actually moves your rank up.",
    },
    {
      title: `+${xp} XP waiting to be claimed.`,
      body: "Guest runs stay on this browser only. Sign in to save XP, quests, and rankings.",
    },
  ];
  return options[xp % options.length];
};

const SignInPromptModal = ({ open, onClose, xp = 0, context = "xp" }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const copy = useMemo(() => {
    if (xp > 0) return pickXpCopy(xp);
    if (context === "home") {
      return {
        title: "Unlock XP, Quests & Medals",
        body: "Practice stays free as a guest. Sign in to track ranks, daily goals, streaks, and leaderboard scores.",
      };
    }
    return {
      title: "Save progress across devices",
      body: "Sign in free to sync drills, streaks, XP, and medals on your phone and laptop.",
    };
  }, [context, xp]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleGoAuth = () => {
    onClose?.();
    navigate("/auth", {
      state: {
        from: location.pathname,
        unclaimedXp: xp > 0 ? xp : 0,
      },
    });
  };

  return (
    <div
      className="signin-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
      onClick={onClose}
    >
      <div
        className="signin-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="signin-modal-close"
          onClick={onClose}
          aria-label="Close sign-in reminder"
        >
          <X size={18} />
        </button>

        <div className="signin-modal-emoji" aria-hidden="true">
          {xp > 0 ? <Zap size={24} /> : <Lock size={22} />}
        </div>

        {xp > 0 && (
          <div className="signin-modal-xp-chip tabular-nums">
            <Lock size={12} /> +{xp} XP waiting to be saved
          </div>
        )}

        <h3 id="signin-modal-title" className="signin-modal-title">
          {copy.title}
        </h3>
        <p className="signin-modal-body">{copy.body}</p>

        <div className="signin-modal-perks">
          <span className="signin-perk">
            <Award size={12} /> XP & Ranks
          </span>
          <span className="signin-perk">
            <Flame size={12} /> Daily Quests
          </span>
          <span className="signin-perk">
            <Cloud size={12} /> Sync
          </span>
        </div>

        <div className="signin-modal-actions">
          <button
            type="button"
            className="qq-btn qq-btn-accent signin-modal-cta"
            onClick={handleGoAuth}
          >
            {xp > 0 ? `Save +${xp} XP · Sign In` : "Sign In / Sign Up Free"}
          </button>
          <button
            type="button"
            className="qq-btn qq-btn-ghost signin-modal-later"
            onClick={onClose}
          >
            Maybe later
          </button>
        </div>

        <p className="signin-modal-note">
          Recent guest runs sync automatically after sign-in.
        </p>
      </div>
    </div>
  );
};

export default SignInPromptModal;
