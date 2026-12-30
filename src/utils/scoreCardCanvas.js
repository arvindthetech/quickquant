import logoUrl from "../assets/logo1.png";

export const SCORE_CARD_THEMES = {
  paper: {
    id: "paper",
    label: "Paper",
    bg: "#f6f7fb",
    bgAccent: "#e0e7ff",
    cardBg: "#ffffff",
    tileBg: "#f1f3f9",
    ink: "#111827",
    muted: "#5b6476",
    border: "#1f2430",
    shadow: "#111827",
    primary: "#3730a3",
    primarySoft: "#e0e7ff",
    accent: "#ea580c",
    accentSoft: "#ffedd5",
    success: "#059669",
    successSoft: "#d1fae5",
    danger: "#dc2626",
    dangerSoft: "#fee2e2",
    ringTrack: "#e2e8f0",
  },
  indigo: {
    id: "indigo",
    label: "Indigo",
    bg: "#312e81",
    bgAccent: "#4338ca",
    cardBg: "#ffffff",
    tileBg: "#eef2ff",
    ink: "#111827",
    muted: "#4f46e5",
    border: "#111827",
    shadow: "#0f172a",
    primary: "#3730a3",
    primarySoft: "#e0e7ff",
    accent: "#ea580c",
    accentSoft: "#ffedd5",
    success: "#059669",
    successSoft: "#d1fae5",
    danger: "#dc2626",
    dangerSoft: "#fee2e2",
    ringTrack: "#e0e7ff",
  },
  slate: {
    id: "slate",
    label: "Slate",
    bg: "#0f172a",
    bgAccent: "#1e293b",
    cardBg: "#1e293b",
    tileBg: "#0f172a",
    ink: "#f1f5f9",
    muted: "#94a3b8",
    border: "#475569",
    shadow: "#020617",
    primary: "#818cf8",
    primarySoft: "rgba(129, 140, 248, 0.2)",
    accent: "#fb923c",
    accentSoft: "rgba(251, 146, 60, 0.2)",
    success: "#34d399",
    successSoft: "rgba(52, 211, 153, 0.2)",
    danger: "#f87171",
    dangerSoft: "rgba(248, 113, 113, 0.2)",
    ringTrack: "#334155",
  },
};

const drawRoundedRect = (ctx, x, y, w, h, r) => {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
};

const loadLogoImage = () =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = logoUrl;
  });

const pickStamp = ({ accuracy, isNewPb, correct }) => {
  if (isNewPb) return { text: "NEW PERSONAL BEST", tone: "success" };
  if (accuracy === 100 && correct >= 5) return { text: "FLAWLESS RUN", tone: "success" };
  if (accuracy >= 90) return { text: "EXAM READY", tone: "primary" };
  if (accuracy >= 75) return { text: "SHARP SPEED", tone: "accent" };
  if (accuracy >= 50) return { text: "SOLID PRACTICE", tone: "accent" };
  return { text: "WARM-UP COMPLETE", tone: "primary" };
};

const drawShadowedBox = (ctx, x, y, w, h, r, shadowOffset, fill, border, shadow) => {
  ctx.fillStyle = shadow;
  drawRoundedRect(ctx, x + shadowOffset, y + shadowOffset, w, h, r);
  ctx.fill();

  ctx.fillStyle = fill;
  drawRoundedRect(ctx, x, y, w, h, r);
  ctx.fill();

  ctx.lineWidth = 4;
  ctx.strokeStyle = border;
  drawRoundedRect(ctx, x, y, w, h, r);
  ctx.stroke();
};

/**
 * Build a WhatsApp/Telegram-friendly challenge message.
 */
export const buildShareText = ({
  title,
  accuracy,
  correct,
  total,
  pace,
  isDaily = false,
  dailyDate = "",
}) => {
  const label = isDaily ? `Daily Sprint (${dailyDate})` : title;
  const pacePart = pace ? ` at ${pace}s/Q` : "";
  return `I scored ${correct}/${total} (${accuracy}%)${pacePart} on ${label} on QuickQuant — Solve Fast. Score Big! Can you beat my score? https://arvindthetech.github.io/quickquant/`;
};

/**
 * Render a 1080x1080 soft neo-brutalist QuickQuant Score Card onto `canvas`.
 * Uses the locally bundled logo (zero MongoDB storage, no CORS taint).
 */
export const renderScoreCard = async (
  canvas,
  {
    themeId = "paper",
    title = "QuickQuant Drill",
    subtitle = "",
    isDaily = false,
    accuracy = 0,
    correct = 0,
    incorrect = 0,
    total = 0,
    elapsedSeconds = 0,
    bestStreak = 0,
    pace = null,
    isNewPb = false,
    showRankXp = false,
    rankLabel = "",
    xpEarned = 0,
    playerName = "",
  } = {}
) => {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const t = SCORE_CARD_THEMES[themeId] || SCORE_CARD_THEMES.paper;
  const size = 1080;
  canvas.width = size;
  canvas.height = size;

  const font = "'Poppins', -apple-system, BlinkMacSystemFont, sans-serif";

  // Background + subtle dot pattern for crisp graphic texture
  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = t.bgAccent;
  for (let gx = 36; gx < size; gx += 48) {
    for (let gy = 36; gy < size; gy += 48) {
      ctx.beginPath();
      ctx.arc(gx, gy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Main Card Frame
  const pad = 64;
  const cardX = pad;
  const cardY = pad;
  const cardW = size - pad * 2;
  const cardH = size - pad * 2;
  drawShadowedBox(ctx, cardX, cardY, cardW, cardH, 36, 12, t.cardBg, t.border, t.shadow);

  // Header: Logo + QuickQuant + Tagline
  const logoImg = await loadLogoImage();
  const logoX = cardX + 52;
  const logoY = cardY + 52;
  const logoBox = 86;

  ctx.fillStyle = t.primarySoft;
  drawRoundedRect(ctx, logoX, logoY, logoBox, logoBox, 20);
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = t.border;
  drawRoundedRect(ctx, logoX, logoY, logoBox, logoBox, 20);
  ctx.stroke();

  if (logoImg) {
    ctx.save();
    drawRoundedRect(ctx, logoX + 8, logoY + 8, logoBox - 16, logoBox - 16, 14);
    ctx.clip();
    ctx.drawImage(logoImg, logoX + 8, logoY + 8, logoBox - 16, logoBox - 16);
    ctx.restore();
  } else {
    ctx.fillStyle = t.primary;
    ctx.font = `900 34px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("QQ", logoX + logoBox / 2, logoY + logoBox / 2 + 2);
  }

  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = t.ink;
  ctx.font = `800 42px ${font}`;
  ctx.fillText("QuickQuant", logoX + logoBox + 22, logoY + 4);

  ctx.fillStyle = t.muted;
  ctx.font = `600 22px ${font}`;
  ctx.fillText("Solve Fast. Score Big.", logoX + logoBox + 22, logoY + 52);

  // Top-right Mode Pill
  const badgeText = isDaily ? "DAILY SPRINT" : subtitle || "QUIZ RUN";
  ctx.font = `800 18px ${font}`;
  const pillW = Math.min(280, ctx.measureText(badgeText.toUpperCase()).width + 40);
  const pillX = cardX + cardW - 52 - pillW;
  const pillY = logoY + 18;
  drawShadowedBox(
    ctx,
    pillX,
    pillY,
    pillW,
    48,
    24,
    4,
    isDaily ? t.accentSoft : t.primarySoft,
    t.border,
    t.shadow
  );
  ctx.fillStyle = isDaily ? t.accent : t.primary;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText.toUpperCase(), pillX + pillW / 2, pillY + 25);

  // Divider
  ctx.strokeStyle = t.border;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(cardX + 52, cardY + 172);
  ctx.lineTo(cardX + cardW - 52, cardY + 172);
  ctx.stroke();
  ctx.setLineDash([]);

  // Topic Title
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = t.ink;
  ctx.font = `800 44px ${font}`;
  const displayTitle = title.length > 26 ? `${title.slice(0, 25)}…` : title;
  ctx.fillText(displayTitle, size / 2, cardY + 206);

  if (playerName) {
    ctx.fillStyle = t.muted;
    ctx.font = `600 22px ${font}`;
    ctx.fillText(`by ${playerName}`, size / 2, cardY + 260);
  }

  // Hero Accuracy Ring
  const ringCx = size / 2;
  const ringCy = cardY + 432;
  const ringR = 118;
  const ringColor = accuracy >= 80 ? t.success : accuracy >= 50 ? t.accent : t.danger;
  const ringSoft = accuracy >= 80 ? t.successSoft : accuracy >= 50 ? t.accentSoft : t.dangerSoft;

  ctx.beginPath();
  ctx.arc(ringCx, ringCy, ringR + 18, 0, Math.PI * 2);
  ctx.fillStyle = ringSoft;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = t.border;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(ringCx, ringCy, ringR, 0, Math.PI * 2);
  ctx.strokeStyle = t.ringTrack;
  ctx.lineWidth = 18;
  ctx.stroke();

  const startAngle = -Math.PI / 2;
  const endAngle = startAngle + (Math.max(0, Math.min(100, accuracy)) / 100) * Math.PI * 2;
  ctx.beginPath();
  ctx.arc(ringCx, ringCy, ringR, startAngle, endAngle);
  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 18;
  ctx.lineCap = "round";
  ctx.stroke();

  ctx.fillStyle = ringColor;
  ctx.font = `900 72px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`${accuracy}%`, ringCx, ringCy - 10);

  ctx.fillStyle = t.muted;
  ctx.font = `800 18px ${font}`;
  ctx.fillText("ACCURACY", ringCx, ringCy + 42);

  // Stamp Pill
  const stamp = pickStamp({ accuracy, isNewPb, correct });
  const stampBg =
    stamp.tone === "success"
      ? t.successSoft
      : stamp.tone === "accent"
      ? t.accentSoft
      : t.primarySoft;
  const stampFg =
    stamp.tone === "success"
      ? t.success
      : stamp.tone === "accent"
      ? t.accent
      : t.primary;
  ctx.font = `800 20px ${font}`;
  const stampW = ctx.measureText(stamp.text).width + 44;
  drawRoundedRect(ctx, size / 2 - stampW / 2, cardY + 586, stampW, 46, 23);
  ctx.fillStyle = stampBg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = t.border;
  ctx.stroke();
  ctx.fillStyle = stampFg;
  ctx.textBaseline = "middle";
  ctx.fillText(stamp.text, size / 2, cardY + 610);

  // 4 Stat Tiles
  const gridY = cardY + 662;
  const gridGap = 20;
  const gridPad = 52;
  const tileW = (cardW - gridPad * 2 - gridGap * 3) / 4;
  const tileH = 128;
  const tiles = [
    { label: "SCORE", value: `${correct}/${total || correct + incorrect}`, color: t.success },
    { label: "PACE", value: pace ? `${pace}s/Q` : "—", color: t.primary },
    { label: "STREAK", value: `🔥 ${bestStreak}`, color: t.accent },
    { label: "TIME", value: `${elapsedSeconds}s`, color: t.ink },
  ];

  tiles.forEach((tile, idx) => {
    const tx = cardX + gridPad + idx * (tileW + gridGap);
    drawShadowedBox(ctx, tx, gridY, tileW, tileH, 20, 5, t.tileBg, t.border, t.shadow);

    ctx.fillStyle = tile.color;
    ctx.font = `800 36px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tile.value, tx + tileW / 2, gridY + 52);

    ctx.fillStyle = t.muted;
    ctx.font = `700 17px ${font}`;
    ctx.fillText(tile.label, tx + tileW / 2, gridY + 96);
  });

  // Footer Row: Rank/XP or Challenge CTA + URL
  const footerY = cardY + cardH - 110;
  if (showRankXp && (rankLabel || xpEarned > 0)) {
    const rankStr = [rankLabel, xpEarned > 0 ? `+${xpEarned} XP` : ""]
      .filter(Boolean)
      .join(" · ");
    ctx.font = `800 22px ${font}`;
    const rw = ctx.measureText(rankStr).width + 44;
    drawRoundedRect(ctx, cardX + 52, footerY, rw, 52, 26);
    ctx.fillStyle = t.primarySoft;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = t.border;
    ctx.stroke();
    ctx.fillStyle = t.primary;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(rankStr, cardX + 52 + rw / 2, footerY + 27);

    ctx.textAlign = "right";
    ctx.fillStyle = t.muted;
    ctx.font = `700 21px ${font}`;
    ctx.fillText("arvindthetech.github.io/quickquant", cardX + cardW - 52, footerY + 27);
  } else {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = t.ink;
    ctx.font = `700 23px ${font}`;
    ctx.fillText("Can you beat this score? Try it free 👇", size / 2, footerY + 12);
    ctx.fillStyle = t.primary;
    ctx.font = `700 21px ${font}`;
    ctx.fillText("arvindthetech.github.io/quickquant", size / 2, footerY + 46);
  }
};
