const BASE_PATH = "/quickquant";

const toBase64Url = (str) => {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
};

const fromBase64Url = (encoded) => {
  const padded = encoded
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(encoded.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

export const generateChallengeSeed = () =>
  `q${Date.now().toString(36).slice(-4)}${Math.random()
    .toString(36)
    .slice(2, 6)}`;

/**
 * Encode a friend challenge payload into a compact URL-safe token (0 DB storage).
 */
export const encodeChallenge = ({
  seed,
  difficulty = "default",
  count = 10,
  senderName = "",
  correct = 0,
  total = 10,
  elapsedSeconds = 0,
  mode = "",
  range = null,
}) => {
  const compact = {
    s: String(seed || generateChallengeSeed()).slice(0, 24),
    d: String(difficulty || "default").slice(0, 24),
    c: Math.max(1, Math.min(50, Number(count) || 10)),
    n: String(senderName || "A friend").trim().split(/\s+/)[0].slice(0, 20),
    sc: Math.max(0, Math.min(500, Number(correct) || 0)),
    tot: Math.max(1, Math.min(500, Number(total) || 10)),
    t: Math.max(0, Math.min(3600, Number(elapsedSeconds) || 0)),
    ...(mode ? { m: String(mode).slice(0, 16) } : {}),
    ...(range && Number(range.start) > 0 && Number(range.end) >= Number(range.start)
      ? { r: [Number(range.start), Number(range.end)] }
      : {}),
  };
  return toBase64Url(JSON.stringify(compact));
};

/**
 * Decode and strictly sanitize a challenge token from URL query params.
 */
export const decodeChallenge = (token) => {
  if (!token || typeof token !== "string" || token.length > 400) return null;
  try {
    const parsed = JSON.parse(fromBase64Url(token));
    if (!parsed || typeof parsed !== "object" || !parsed.s) return null;
    const range =
      Array.isArray(parsed.r) &&
      parsed.r.length === 2 &&
      Number.isFinite(Number(parsed.r[0])) &&
      Number.isFinite(Number(parsed.r[1]))
        ? {
            start: Math.max(1, Math.min(30, Math.round(Number(parsed.r[0])))),
            end: Math.max(1, Math.min(30, Math.round(Number(parsed.r[1])))),
          }
        : null;

    return {
      seed: String(parsed.s).slice(0, 24),
      difficulty: String(parsed.d || "default").slice(0, 24),
      count: Math.max(1, Math.min(50, Math.round(Number(parsed.c) || 10))),
      senderName: String(parsed.n || "A friend").slice(0, 20),
      correct: Math.max(0, Math.min(500, Math.round(Number(parsed.sc) || 0))),
      total: Math.max(1, Math.min(500, Math.round(Number(parsed.tot) || 10))),
      elapsedSeconds: Math.max(
        0,
        Math.min(3600, Math.round(Number(parsed.t) || 0))
      ),
      mode: parsed.m ? String(parsed.m).slice(0, 16) : "",
      range: range && range.end >= range.start ? range : null,
    };
  } catch {
    return null;
  }
};

export const buildChallengeUrl = (pathname, payload) => {
  const token = encodeChallenge(payload);
  const cleanPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const origin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "https://arvindthetech.github.io";
  const prefix = cleanPath.startsWith(BASE_PATH) ? "" : BASE_PATH;
  const params = new URLSearchParams();
  if (payload.mode === "daily") {
    params.set("mode", "daily");
  }
  params.set("challenge", token);
  return `${origin}${prefix}${cleanPath}?${params.toString()}`;
};

export const compareChallengeResult = ({ friend, mine }) => {
  if (!friend || !mine) return null;
  const friendAcc =
    friend.total > 0 ? Math.round((friend.correct / friend.total) * 100) : 0;
  const myAcc = mine.total > 0 ? Math.round((mine.correct / mine.total) * 100) : 0;

  let outcome = "tie";
  if (mine.correct > friend.correct) {
    outcome = "win";
  } else if (mine.correct < friend.correct) {
    outcome = "loss";
  } else if (myAcc > friendAcc) {
    outcome = "win";
  } else if (myAcc < friendAcc) {
    outcome = "loss";
  } else if (mine.elapsedSeconds < friend.elapsedSeconds) {
    outcome = "win";
  } else if (mine.elapsedSeconds > friend.elapsedSeconds) {
    outcome = "loss";
  }

  return {
    outcome,
    label:
      outcome === "win"
        ? `You beat ${friend.senderName}!`
        : outcome === "loss"
        ? `${friend.senderName} wins this round`
        : `Dead tie with ${friend.senderName}!`,
    friendAcc,
    myAcc,
  };
};
