import React, { useEffect, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Award, Cloud, Flame, Lock, Sparkles, X } from "lucide-react";
import "./SignInPromptModal.css";

const pickXpCopy = (xp) => {
  const options = [
    {
      emoji: "😅",
      title: `Ohho! You earned +${xp} XP…`,
      body: "But it's not saved! It's just floating in space right now. Sign in to rescue it before it disappears.",
    },
    {
      emoji: "🫣",
      title: `Whoa! +${xp} XP just went unsaved`,
      body: "Great calculation speed — don't let those points go to waste. Log in free and lock them in forever.",
    },
    {
      emoji: "⚡",
      title: `+${xp} XP unlocked (almost!)`,
      body: "Guest mode can't hold all this brainpower. Sign in or create a free account to claim your XP & Rank.",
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
        emoji: "🔒",
        title: "Unlock XP, Quests & Medals!",
        body: "Practice stays 100% free as a guest. Sign in to track Ranks, Daily Goal, 3 Daily Quests, Mastery Medals & Badges.",
      };
    }
    return {
      emoji: "✨",
      title: "Save your progress across devices",
      body: "Create a free account in 10 seconds to unlock XP, Ranks, Daily Quests, Medals & cloud backup.",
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
          {copy.emoji}
        </div>

        {xp > 0 && (
          <div className="signin-modal-xp-chip tabular-nums">
            <Lock size={13} /> +{xp} XP waiting to be saved
          </div>
        )}

        <h3 id="signin-modal-title" className="signin-modal-title">
          {copy.title}
        </h3>
        <p className="signin-modal-body">{copy.body}</p>

        <div className="signin-modal-perks">
          <span className="signin-perk">
            <Award size={13} /> XP & Ranks
          </span>
          <span className="signin-perk">
            <Flame size={13} /> Daily Goal & Quests
          </span>
          <span className="signin-perk">
            <Cloud size={13} /> Cross-Device Sync
          </span>
        </div>

        <div className="signin-modal-actions">
          <button
            type="button"
            className="qq-btn qq-btn-accent signin-modal-cta"
            onClick={handleGoAuth}
          >
            <Sparkles size={16} />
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
          Your recent guest runs sync automatically once you sign in!
        </p>
      </div>
    </div>
  );
};

export default SignInPromptModal;
