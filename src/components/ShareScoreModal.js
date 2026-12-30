import React, { useEffect, useRef, useState } from "react";
import { Check, Download, Share2, Swords, X } from "lucide-react";
import { toast } from "react-toastify";
import {
  buildShareText,
  renderScoreCard,
  SCORE_CARD_THEMES,
} from "../utils/scoreCardCanvas";
import "./ShareScoreModal.css";

const HOME_URL = "https://arvindthetech.github.io/quickquant/";

const ShareScoreModal = ({ open, onClose, scoreData }) => {
  const [themeId, setThemeId] = useState("paper");
  const [includeRankXp, setIncludeRankXp] = useState(
    Boolean(scoreData?.showRankXp)
  );
  const [challengeReady, setChallengeReady] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (open) {
      setIncludeRankXp(Boolean(scoreData?.showRankXp));
      setChallengeReady(false);
    }
  }, [open, scoreData?.showRankXp]);

  useEffect(() => {
    if (!open || !canvasRef.current || !scoreData) return;
    renderScoreCard(canvasRef.current, {
      ...scoreData,
      themeId,
      showRankXp: includeRankXp && Boolean(scoreData.showRankXp),
    });
  }, [includeRankXp, open, scoreData, themeId]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || !scoreData) return null;

  const baseShareText = buildShareText(scoreData);
  const challengeText = scoreData.challengeUrl
    ? `${baseShareText.replace(HOME_URL, "").replace("Can you beat my score?", "Same questions — think you can beat me?").trim()}\n${scoreData.challengeUrl}`
    : baseShareText;

  const fileSlug = (scoreData.title || "score")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const fileName = `quickquant-${fileSlug}.png`;

  const getPngBlob = () =>
    new Promise((resolve) => {
      if (!canvasRef.current?.toBlob) {
        resolve(null);
        return;
      }
      canvasRef.current.toBlob((blob) => resolve(blob), "image/png");
    });

  const triggerDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return false;
    try {
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = fileName;
      link.href = dataUrl;
      link.click();
      return true;
    } catch {
      return false;
    }
  };

  const handleDownload = () => {
    if (triggerDownload()) {
      toast.success("Score card downloaded!");
    } else {
      toast.error("Could not generate image on this browser.");
    }
  };

  const shareWithFallback = async ({ title, text, isChallenge = false }) => {
    const blob = await getPngBlob();
    if (blob && typeof navigator !== "undefined" && navigator.share) {
      try {
        const file = new File([blob], fileName, { type: "image/png" });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({ title, text, files: [file] });
          return;
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text });
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }

    if (isChallenge) {
      let copiedText = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          copiedText = true;
        }
      } catch {
        copiedText = false;
      }
      const downloaded = triggerDownload();
      if (copiedText && downloaded) {
        setChallengeReady(true);
        toast.success(
          "Challenge text copied & score card downloaded — send both to your friends!"
        );
      } else if (copiedText) {
        setChallengeReady(true);
        toast.success("Challenge link copied! Send it on WhatsApp/Telegram.");
      } else if (downloaded) {
        toast.success("Score card downloaded!");
      } else {
        toast.error("Could not share on this browser.");
      }
      return;
    }

    handleDownload();
  };

  const handleShare = () =>
    shareWithFallback({
      title: "QuickQuant Score",
      text: baseShareText,
      isChallenge: false,
    });

  const handleChallenge = () =>
    shareWithFallback({
      title: "QuickQuant Challenge",
      text: challengeText,
      isChallenge: true,
    });

  return (
    <div
      className="share-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={onClose}
    >
      <div className="share-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="share-modal-head">
          <h3 id="share-modal-title" className="share-modal-title">
            Share Your Score Card
          </h3>
          <button
            type="button"
            className="signin-modal-close share-close-inline"
            onClick={onClose}
            aria-label="Close share score card"
          >
            <X size={18} />
          </button>
        </div>

        <div className="share-canvas-wrap">
          <canvas
            ref={canvasRef}
            className="share-canvas-preview"
            aria-label="QuickQuant shareable score card preview"
          />
        </div>

        <div className="share-controls">
          <div className="share-theme-pills" role="group" aria-label="Card theme">
            {Object.values(SCORE_CARD_THEMES).map((theme) => (
              <button
                key={theme.id}
                type="button"
                className={`share-theme-btn ${themeId === theme.id ? "active" : ""}`}
                onClick={() => setThemeId(theme.id)}
              >
                <span
                  className={`share-theme-dot ${theme.id}`}
                  aria-hidden="true"
                />
                {theme.label}
              </button>
            ))}
          </div>

          {scoreData.showRankXp && (
            <label className="share-toggle-chip">
              <input
                type="checkbox"
                checked={includeRankXp}
                onChange={(e) => setIncludeRankXp(e.target.checked)}
              />
              <span>Show Rank & XP</span>
            </label>
          )}
        </div>

        <div className="share-modal-actions">
          <button
            type="button"
            className="qq-btn qq-btn-ghost"
            onClick={handleShare}
          >
            <Share2 size={16} /> Share
          </button>
          <button
            type="button"
            className="qq-btn btn-primary"
            onClick={handleDownload}
          >
            <Download size={16} /> Download
          </button>
          <button
            type="button"
            className="qq-btn qq-btn-accent share-challenge-cta"
            onClick={handleChallenge}
          >
            {challengeReady ? <Check size={17} /> : <Swords size={17} />}
            {challengeReady
              ? "Challenge Ready — Send Both!"
              : "Challenge Friends to Beat You"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareScoreModal;
