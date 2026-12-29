import male1 from "../assets/avatar/male1.png";
import male2 from "../assets/avatar/male2.png";
import male3 from "../assets/avatar/male3.png";
import female1 from "../assets/avatar/female1.png";
import female2 from "../assets/avatar/female2.png";
import female3 from "../assets/avatar/female3.png";

export const AVATAR_OPTIONS = [
  { key: "male1", src: male1 },
  { key: "male2", src: male2 },
  { key: "male3", src: male3 },
  { key: "female1", src: female1 },
  { key: "female2", src: female2 },
  { key: "female3", src: female3 },
];

const AVATAR_MAP = Object.fromEntries(
  AVATAR_OPTIONS.map((item) => [item.key, item.src])
);

export const DEFAULT_AVATAR_KEY = "male1";

/**
 * Resolve a stored avatar key ("male1") or external https URL (Google photo) to an <img> src.
 */
export const resolveAvatarSrc = (avatarValue) => {
  if (!avatarValue) return AVATAR_MAP[DEFAULT_AVATAR_KEY];
  if (AVATAR_MAP[avatarValue]) return AVATAR_MAP[avatarValue];
  if (typeof avatarValue === "string" && avatarValue.startsWith("https://")) {
    return avatarValue;
  }
  return AVATAR_MAP[DEFAULT_AVATAR_KEY];
};
