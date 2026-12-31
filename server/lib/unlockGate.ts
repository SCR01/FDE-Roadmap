import crypto from "crypto";

export const UNLOCK_WAIT_MS = 5000;
export const UNLOCK_SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes
const REQUIRED_X_USERNAME = "scr01111";
const CONTROL_CHAR_RE = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g;
const MAX_TOKEN_LENGTH = 2048;

const MISSING_SECRET_LOG =
  "[unlock] Configuration error: FILE_TOKEN_SECRET is missing or shorter than 16 characters. Set a shared random secret (e.g. `openssl rand -hex 32`) in your deployment environment.";
const MISSING_SECRET_USER_ERROR =
  "The unlock service is temporarily unavailable due to a server configuration issue. Please try again shortly.";

function resolveSigningKey():
  | { ok: true; key: Buffer }
  | { ok: false; reason: "missing_secret" | "weak_secret"; error: string } {
  const raw = process.env.FILE_TOKEN_SECRET;
  const trimmed = typeof raw === "string" ? raw.trim() : "";
  if (!trimmed) {
    console.error(MISSING_SECRET_LOG, { secretPresent: false, secretLength: 0 });
    return { ok: false, reason: "missing_secret", error: MISSING_SECRET_USER_ERROR };
  }
  if (trimmed.length < 16) {
    console.error(MISSING_SECRET_LOG, {
      secretPresent: true,
      secretLength: trimmed.length,
      requiredMinLength: 16,
    });
    return { ok: false, reason: "weak_secret", error: MISSING_SECRET_USER_ERROR };
  }

  return {
    ok: true,
    key: crypto
      .createHmac("sha256", trimmed)
      .update("fde2027-unlock-gate-v1")
      .digest(),
  };
}

function normalizeXUsername(raw: string): string {
  return raw.trim().replace(/^@+/, "").toLowerCase();
}

/**
 * Validates X/Twitter status URL format after stripping query parameters and fragments,
 * and checks that the username segment matches scr01111 (case-insensitive, optional @).
 * Note: This is URL-format validation only, not X API ownership verification.
 */
export function validateXStatusUrlForCreator(rawUrl: unknown):
  | { ok: true; url: string; username: string; postId: string }
  | { ok: false; error: string } {
  if (typeof rawUrl !== "string") {
    return {
      ok: false,
      error:
        "Please enter a valid X or Twitter post link from @SCR01111 (for example, https://x.com/SCR01111/status/1234567890).",
    };
  }

  const trimmed = rawUrl.replace(CONTROL_CHAR_RE, "").trim();
  if (!trimmed) {
    return {
      ok: false,
      error: "Paste the X post URL that brought you here to continue.",
    };
  }
  if (trimmed.length > 1000) {
    return {
      ok: false,
      error: "The submitted URL is too long. Please paste a standard X post link.",
    };
  }

  let url: URL;
  try {
    const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    url = new URL(withScheme);
  } catch {
    return {
      ok: false,
      error:
        "Please enter a valid X or Twitter post link from @SCR01111 (for example, https://x.com/SCR01111/status/1234567890).",
    };
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return {
      ok: false,
      error:
        "Please enter a valid X or Twitter post link from @SCR01111 (for example, https://x.com/SCR01111/status/1234567890).",
    };
  }

  const host = url.hostname.replace(/^(?:www|mobile)\./i, "").toLowerCase();
  if (host !== "x.com" && host !== "twitter.com") {
    return {
      ok: false,
      error:
        "Please enter a valid X or Twitter post link from @SCR01111 (for example, https://x.com/SCR01111/status/1234567890).",
    };
  }

  // Strip query parameters and URL fragments before extracting username and status ID
  url.search = "";
  url.hash = "";
  const cleanPathname = url.pathname.replace(/\/+$/, "");

  const statusMatch = cleanPathname.match(
    /^\/(@?[a-zA-Z0-9_]{1,15})\/status\/(\d+)(?:\/.*)?$/
  );
  const webStatusMatch = /^\/i\/web\/status\/\d+(?:\/.*)?$/.test(cleanPathname);

  if (!statusMatch) {
    if (webStatusMatch) {
      return {
        ok: false,
        error:
          "This post doesn't belong to @SCR01111. Please enter a link to one of my X posts.",
      };
    }
    return {
      ok: false,
      error:
        "Please enter a valid X or Twitter post link from @SCR01111 (for example, https://x.com/SCR01111/status/1234567890).",
    };
  }

  const username = normalizeXUsername(statusMatch[1]);
  const postId = statusMatch[2];
  if (username !== REQUIRED_X_USERNAME) {
    return {
      ok: false,
      error:
        "This post doesn't belong to @SCR01111. Please enter a link to one of my X posts.",
    };
  }

  return {
    ok: true,
    url: `https://x.com/SCR01111/status/${postId}`,
    username,
    postId,
  };
}

export function isValidXStatusUrl(rawUrl: unknown): string | null {
  const checked = validateXStatusUrlForCreator(rawUrl);
  return checked.ok ? checked.url : null;
}

export interface SignedUnlockPayload {
  v: 1;
  k: "session" | "receipt";
  username: string;
  postId: string;
  postUrl: string;
  iat: number;
  exp: number;
  nonce: string;
}

function signToken(payload: SignedUnlockPayload, key: Buffer): string {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", key).update(body).digest("base64url");
  return `u1.${body}.${sig}`;
}

function verifyToken(
  rawToken: unknown,
  expectedKind: "session" | "receipt",
  key: Buffer
): { ok: true; payload: SignedUnlockPayload } | { ok: false; reason: "missing_token" | "invalid_signature" } {
  if (typeof rawToken !== "string" || !rawToken.trim()) {
    return { ok: false, reason: "missing_token" };
  }
  const token = rawToken.trim();
  if (token.length > MAX_TOKEN_LENGTH) {
    return { ok: false, reason: "invalid_signature" };
  }
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "u1") {
    return { ok: false, reason: "invalid_signature" };
  }
  const [, body, sig] = parts;
  if (!body || !sig || !/^[A-Za-z0-9_-]+$/.test(body) || !/^[A-Za-z0-9_-]+$/.test(sig)) {
    return { ok: false, reason: "invalid_signature" };
  }

  const expectedSig = crypto.createHmac("sha256", key).update(body).digest("base64url");
  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) {
    return { ok: false, reason: "invalid_signature" };
  }
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { ok: false, reason: "invalid_signature" };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8")
    ) as Partial<SignedUnlockPayload>;
    if (
      parsed.v !== 1 ||
      parsed.k !== expectedKind ||
      parsed.username !== REQUIRED_X_USERNAME ||
      typeof parsed.postId !== "string" ||
      !/^\d+$/.test(parsed.postId) ||
      typeof parsed.postUrl !== "string" ||
      typeof parsed.iat !== "number" ||
      typeof parsed.exp !== "number" ||
      typeof parsed.nonce !== "string" ||
      !Number.isFinite(parsed.iat) ||
      !Number.isFinite(parsed.exp)
    ) {
      return { ok: false, reason: "invalid_signature" };
    }
    return { ok: true, payload: parsed as SignedUnlockPayload };
  } catch {
    return { ok: false, reason: "invalid_signature" };
  }
}

export type CreateUnlockResult =
  | { ok: true; status: 200; sessionToken: string; postUrl: string; username: string; postId: string }
  | { ok: false; status: 400; reason: "invalid_url"; error: string }
  | { ok: false; status: 500; reason: "missing_secret"; error: string };

export function createUnlockSession(rawPostUrl: unknown): CreateUnlockResult {
  const checked = validateXStatusUrlForCreator(rawPostUrl);
  if (checked.ok === false) {
    return {
      ok: false,
      status: 400,
      reason: "invalid_url",
      error: (checked as { ok: false; error: string }).error,
    };
  }

  const keyResult = resolveSigningKey();
  if (keyResult.ok === false) {
    return {
      ok: false,
      status: 500,
      reason: "missing_secret",
      error: (keyResult as { ok: false; error: string }).error,
    };
  }

  const now = Date.now();
  const payload: SignedUnlockPayload = {
    v: 1,
    k: "session",
    username: checked.username,
    postId: checked.postId,
    postUrl: checked.url,
    iat: now,
    exp: now + UNLOCK_SESSION_TTL_MS,
    nonce: crypto.randomBytes(12).toString("base64url"),
  };

  return {
    ok: true,
    status: 200,
    sessionToken: signToken(payload, keyResult.key),
    postUrl: checked.url,
    username: checked.username,
    postId: checked.postId,
  };
}

export type VerifyUnlockResult =
  | { ok: true; status: 200; unlocked: true; postUrl: string; username: string; postId: string; unlockReceipt: string }
  | { ok: false; status: 500; unlocked: false; reason: "missing_secret"; error: string }
  | { ok: false; status: 400; unlocked: false; reason: "missing_token"; error: string }
  | { ok: false; status: 401; unlocked: false; reason: "invalid_signature"; error: string }
  | { ok: false; status: 410; unlocked: false; reason: "expired"; error: string }
  | { ok: false; status: 425; unlocked: false; reason: "too_early"; error: string };

export function verifyUnlockSession(rawToken: unknown): VerifyUnlockResult {
  const keyResult = resolveSigningKey();
  if (keyResult.ok === false) {
    return {
      ok: false,
      status: 500,
      unlocked: false,
      reason: "missing_secret",
      error: (keyResult as { ok: false; error: string }).error,
    };
  }

  const verified = verifyToken(rawToken, "session", keyResult.key);
  if (verified.ok === false) {
    const fail = verified as { ok: false; reason: "missing_token" | "invalid_signature" };
    if (fail.reason === "missing_token") {
      return {
        ok: false,
        status: 400,
        unlocked: false,
        reason: "missing_token",
        error: "No unlock session was found. Please re-enter your X post link.",
      };
    }
    console.warn("[unlock] Token signature or claim verification failed.");
    return {
      ok: false,
      status: 401,
      unlocked: false,
      reason: "invalid_signature",
      error: "Your unlock session could not be verified. Please re-enter your X post link.",
    };
  }

  const payload = verified.payload;
  const now = Date.now();
  if (payload.iat > now + 1000) {
    console.warn("[unlock] Rejected session token with future issued-at timestamp.");
    return {
      ok: false,
      status: 401,
      unlocked: false,
      reason: "invalid_signature",
      error: "Your unlock session could not be verified. Please re-enter your X post link.",
    };
  }

  if (now > payload.exp) {
    return {
      ok: false,
      status: 410,
      unlocked: false,
      reason: "expired",
      error: "Your unlock session has expired. Please re-enter your X post link.",
    };
  }

  if (now - payload.iat < UNLOCK_WAIT_MS) {
    return {
      ok: false,
      status: 425,
      unlocked: false,
      reason: "too_early",
      error:
        "Please wait a moment before accessing your FDE 2027 field guide. Your free guide will be ready shortly.",
    };
  }

  const receiptPayload: SignedUnlockPayload = {
    v: 1,
    k: "receipt",
    username: payload.username,
    postId: payload.postId,
    postUrl: payload.postUrl,
    iat: now,
    exp: now + 365 * 24 * 60 * 60 * 1000,
    nonce: crypto.randomBytes(12).toString("base64url"),
  };

  return {
    ok: true,
    status: 200,
    unlocked: true,
    postUrl: payload.postUrl,
    username: payload.username,
    postId: payload.postId,
    unlockReceipt: signToken(receiptPayload, keyResult.key),
  };
}
