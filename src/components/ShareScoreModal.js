import React, { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, Share2, X } from "lucide-react";
import { toast } from "react-toastify";
import {
  buildShareText,
  renderScoreCard,
  SCORE_CARD_THEMES,
} from "../utils/scoreCardCanvas";
import "./ShareScoreModal.css";

const ShareScoreModal = ({ open, onClose, scoreData }) => {
  const [themeId, setThemeId] = useState("paper");
  const [includeRankXp, setIncludeRankXp] = useState(
    Boolean(scoreData?.showRankXp)
  );
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (open) {
      setIncludeRankXp(Boolean(scoreData?.showRankXp));
      setCopied(false);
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

  const shareText = scoreData.challengeUrl
    ? `${buildShareText(scoreData).replace(
        "https://arvindthetech.github.io/quickquant/",
        scoreData.challengeUrl
      )}`
    : buildShareText(scoreData);

  const handleCopyChallenge = async () => {
    if (!scoreData.challengeUrl) return;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      toast.success("Friend challenge link copied! Send it on WhatsApp/Telegram.");
    } catch {
      toast.error("Could not copy challenge link.");
    }
  };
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

  const handleDownload = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = fileName;
      link.href = dataUrl;
      link.click();
      toast.success("Score card downloaded!");
    } catch {
      toast.error("Could not generate image on this browser.");
    }
  };

  const handleShare = async () => {
    const blob = await getPngBlob();
    if (blob && typeof navigator !== "undefined" && navigator.share) {
      try {
        const file = new File([blob], fileName, { type: "image/png" });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: "QuickQuant Score",
            text: shareText,
            files: [file],
          });
          return;
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "QuickQuant Score",
          text: shareText,
        });
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }
    await handleDownload();
  };

  const handleCopy = async () => {
    const blob = await getPngBlob();
    if (
      blob &&
      typeof navigator !== "undefined" &&
      navigator.clipboard?.write &&
      typeof window.ClipboardItem !== "undefined"
    ) {
      try {
        await navigator.clipboard.write([
          new window.ClipboardItem({ "image/png": blob }),
        ]);
        setCopied(true);
        toast.success("Score card image copied!");
        return;
      } catch {
        // Fall through to text copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      toast.success("Challenge link copied!");
    } catch {
      toast.error("Copy not supported here — use Download PNG.");
    }
  };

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
            className="qq-btn qq-btn-accent"
            onClick={handleShare}
          >
            <Share2 size={16} /> Share
          </button>
          <button
            type="button"
            className="qq-btn btn-primary"
            onClick={handleDownload}
          >
            <Download size={16} /> Download PNG
          </button>
          <button
            type="button"
            className="qq-btn qq-btn-ghost"
            onClick={handleCopy}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        {scoreData.challengeUrl && (
          <button
            type="button"
            className="share-challenge-bar"
            onClick={handleCopyChallenge}
          >
            ⚔️ Copy Friend Challenge Link (same questions!)
          </button>
        )}
      </div>
    </div>
  );
};

export default ShareScoreModal;
