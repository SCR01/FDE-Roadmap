import { RoadmapProgress, UnlockState } from "../types";

const PROGRESS_KEY = "fde2027_progress_v1";
const UNLOCK_KEY = "fde2027_unlock_v1";
const PERMANENT_UNLOCK_KEY = "fde_2027_permanently_unlocked";
const UNLOCK_SESSION_KEY = "fde2027_unlock_session_v1";

export interface PendingUnlockSession {
  sessionToken: string;
  postUrl: string;
}

export const DEFAULT_PROGRESS: RoadmapProgress = {
  completedCheckpointIds: [],
  activeChapterId: "chapter-01",
  completedAt: null,
  celebrationDismissed: false,
};

export const DEFAULT_UNLOCK: UnlockState = {
  isUnlocked: false,
  postUrl: "",
  unlockedAt: null,
};

export function loadProgress(): RoadmapProgress {
  if (typeof window === "undefined") return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<RoadmapProgress>;
    return {
      completedCheckpointIds: Array.isArray(parsed.completedCheckpointIds)
        ? parsed.completedCheckpointIds.filter((id): id is string => typeof id === "string")
        : [],
      activeChapterId:
        typeof parsed.activeChapterId === "string" && parsed.activeChapterId.startsWith("chapter-")
          ? parsed.activeChapterId
          : "chapter-01",
      completedAt: typeof parsed.completedAt === "string" ? parsed.completedAt : null,
      celebrationDismissed: Boolean(parsed.celebrationDismissed),
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: RoadmapProgress): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

export function resetProgressStorage(): RoadmapProgress {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(PROGRESS_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  return { ...DEFAULT_PROGRESS };
}

export function isPermanentlyUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(PERMANENT_UNLOCK_KEY) === "true";
  } catch {
    return false;
  }
}

export function loadUnlockState(): UnlockState {
  if (typeof window === "undefined") return DEFAULT_UNLOCK;
  try {
    const permanentFlag = window.localStorage.getItem(PERMANENT_UNLOCK_KEY) === "true";
    const raw = window.localStorage.getItem(UNLOCK_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<UnlockState>) : null;
    const legacyUnlocked = Boolean(parsed?.isUnlocked);

    // Existing unlocked visitors keep permanent access seamlessly on upgrade
    if (permanentFlag || legacyUnlocked) {
      if (!permanentFlag) {
        window.localStorage.setItem(PERMANENT_UNLOCK_KEY, "true");
      }
      return {
        isUnlocked: true,
        postUrl: typeof parsed?.postUrl === "string" ? parsed.postUrl : "",
        unlockedAt: typeof parsed?.unlockedAt === "string" ? parsed.unlockedAt : null,
      };
    }

    return DEFAULT_UNLOCK;
  } catch {
    return DEFAULT_UNLOCK;
  }
}

/**
 * Persists permanent per-browser unlock access.
 * Must only be called after successful backend verification of the unlock session.
 */
export function saveUnlockState(state: UnlockState): void {
  if (typeof window === "undefined" || !state.isUnlocked) return;
  try {
    window.localStorage.setItem(PERMANENT_UNLOCK_KEY, "true");
    window.localStorage.setItem(UNLOCK_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function loadPendingUnlockSession(): PendingUnlockSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(UNLOCK_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingUnlockSession>;
    if (
      typeof parsed.sessionToken === "string" &&
      parsed.sessionToken.startsWith("u1.") &&
      typeof parsed.postUrl === "string" &&
      parsed.postUrl.length > 0
    ) {
      return {
        sessionToken: parsed.sessionToken,
        postUrl: parsed.postUrl,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function savePendingUnlockSession(session: PendingUnlockSession): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(UNLOCK_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage errors
  }
}

export function clearPendingUnlockSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(UNLOCK_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

export const REQUIRED_X_USERNAME = "SCR01111";

export type XPostUrlValidation =
  | { valid: true; normalizedUrl: string }
  | { valid: false; reason: "empty" | "invalid_url" | "wrong_author"; error: string };

function normalizeXUsername(raw: string): string {
  return raw.trim().replace(/^@+/, "").toLowerCase();
}

/**
 * Validates X/Twitter status URL format and checks that the username segment
 * matches SCR01111 (case-insensitive, optional leading @).
 * Note: This is URL-format validation only, not X API ownership verification.
 */
export function validateSCR01111PostUrl(rawUrl: string): XPostUrlValidation {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      valid: false,
      reason: "empty",
      error: "Paste the X post URL that brought you here to continue.",
    };
  }

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  } catch {
    return {
      valid: false,
      reason: "invalid_url",
      error:
        "Please enter a valid X or Twitter post link from @SCR01111 (for example, https://x.com/SCR01111/status/1234567890).",
    };
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return {
      valid: false,
      reason: "invalid_url",
      error:
        "Please enter a valid X or Twitter post link from @SCR01111 (for example, https://x.com/SCR01111/status/1234567890).",
    };
  }

  const host = url.hostname.replace(/^(?:www|mobile)\./i, "").toLowerCase();
  if (host !== "x.com" && host !== "twitter.com") {
    return {
      valid: false,
      reason: "invalid_url",
      error:
        "Please enter a valid X or Twitter post link from @SCR01111 (for example, https://x.com/SCR01111/status/1234567890).",
    };
  }

  // Explicitly remove query parameters and URL fragments before extracting username & status ID
  url.search = "";
  url.hash = "";
  const cleanPathname = url.pathname.replace(/\/+$/, "");

  // Match /<optional @><username>/status/<numeric_id> with optional trailing segments
  const statusMatch = cleanPathname.match(/^\/(@?[a-zA-Z0-9_]{1,15})\/status\/(\d+)(?:\/.*)?$/);
  const webStatusMatch = /^\/i\/web\/status\/\d+(?:\/.*)?$/.test(cleanPathname);

  if (!statusMatch) {
    if (webStatusMatch) {
      return {
        valid: false,
        reason: "wrong_author",
        error:
          "This post doesn't belong to @SCR01111. Please enter a link to one of my X posts.",
      };
    }
    return {
      valid: false,
      reason: "invalid_url",
      error:
        "Please enter a valid X or Twitter post link from @SCR01111 (for example, https://x.com/SCR01111/status/1234567890).",
    };
  }

  const extractedUser = normalizeXUsername(statusMatch[1]);
  const statusId = statusMatch[2];
  const expectedUser = normalizeXUsername(REQUIRED_X_USERNAME);
  if (extractedUser !== expectedUser) {
    return {
      valid: false,
      reason: "wrong_author",
      error:
        "This post doesn't belong to @SCR01111. Please enter a link to one of my X posts.",
    };
  }

  return { valid: true, normalizedUrl: `https://x.com/SCR01111/status/${statusId}` };
}

export function isValidXPostUrl(rawUrl: string): boolean {
  return validateSCR01111PostUrl(rawUrl).valid;
}

export function normalizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}
