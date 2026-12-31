import crypto from "crypto";

// Self-contained Vercel Serverless Function: POST /api/unlock/start
// Uses process.env.FILE_TOKEN_SECRET exclusively with HMAC-SHA256.
// Zero Google AI Studio env vars and zero random fallback secrets.

const UNLOCK_SESSION_TTL_MS = 30 * 60 * 1000; // 30 minutes
const REQUIRED_X_USERNAME = "scr01111";
const MIN_SECRET_LENGTH = 16;
const SIGNING_DOMAIN = "fde2027-unlock-gate-v1";
const CONTROL_CHAR_RE = /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g;

const WRONG_AUTHOR_ERROR =
  "This post doesn't belong to @SCR01111. Please enter a link to one of my X posts.";
const INVALID_URL_ERROR =
  "Please enter a valid X or Twitter post link from @SCR01111 (for example, https://x.com/SCR01111/status/1234567890).";
const MISSING_SECRET_USER_ERROR =
  "The unlock service is temporarily unavailable due to a server configuration issue. Please try again shortly.";

function resolveSigningKey():
  | { ok: true; key: Buffer }
  | { ok: false; reason: "missing_secret" | "weak_secret"; error: string } {
  const raw = process.env.FILE_TOKEN_SECRET;
  const trimmed = typeof raw === "string" ? raw.trim() : "";
  if (!trimmed) {
    console.error("[api/unlock/start] missing FILE_TOKEN_SECRET", {
      vercelEnv: process.env.VERCEL_ENV || "unknown",
      nodeEnv: process.env.NODE_ENV || "unknown",
      secretPresent: false,
      secretLength: 0,
    });
    return {
      ok: false,
      reason: "missing_secret",
      error: MISSING_SECRET_USER_ERROR,
    };
  }
  if (trimmed.length < MIN_SECRET_LENGTH) {
    console.error("[api/unlock/start] FILE_TOKEN_SECRET shorter than minimum length", {
      vercelEnv: process.env.VERCEL_ENV || "unknown",
      nodeEnv: process.env.NODE_ENV || "unknown",
      secretPresent: true,
      secretLength: trimmed.length,
      requiredMinLength: MIN_SECRET_LENGTH,
    });
    return {
      ok: false,
      reason: "weak_secret",
      error: MISSING_SECRET_USER_ERROR,
    };
  }
  return {
    ok: true,
    key: crypto.createHmac("sha256", trimmed).update(SIGNING_DOMAIN).digest(),
  };
}

function parseJsonBody(req: any): { ok: true; data: Record<string, any> } | { ok: false } {
  const rawBody = req?.body;
  if (rawBody === undefined || rawBody === null) {
    return { ok: true, data: {} };
  }
  if (Buffer.isBuffer(rawBody)) {
    const text = rawBody.toString("utf8").trim();
    if (!text) return { ok: true, data: {} };
    try {
      const parsed = JSON.parse(text);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? { ok: true, data: parsed }
        : { ok: false };
    } catch {
      return { ok: false };
    }
  }
  if (typeof rawBody === "string") {
    const text = rawBody.trim();
    if (!text) return { ok: true, data: {} };
    try {
      const parsed = JSON.parse(text);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? { ok: true, data: parsed }
        : { ok: false };
    } catch {
      return { ok: false };
    }
  }
  if (typeof rawBody === "object" && !Array.isArray(rawBody)) {
    return { ok: true, data: rawBody };
  }
  return { ok: false };
}

function validatePostUrl(rawUrl: unknown):
  | { ok: true; url: string; username: string; postId: string }
  | { ok: false; error: string } {
  if (typeof rawUrl !== "string") {
    return { ok: false, error: INVALID_URL_ERROR };
  }
  const trimmed = rawUrl.replace(CONTROL_CHAR_RE, "").trim();
  if (!trimmed) {
    return { ok: false, error: "Paste the X post URL that brought you here to continue." };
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
    return { ok: false, error: INVALID_URL_ERROR };
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { ok: false, error: INVALID_URL_ERROR };
  }

  const host = url.hostname.replace(/^(?:www|mobile)\./i, "").toLowerCase();
  if (host !== "x.com" && host !== "twitter.com") {
    return { ok: false, error: INVALID_URL_ERROR };
  }

  // Strip query parameters and URL fragments before extracting username and status ID
  url.search = "";
  url.hash = "";
  const cleanPathname = url.pathname.replace(/\/+$/, "");

  const statusMatch = cleanPathname.match(
    /^\/(@?[a-zA-Z0-9_]{1,15})\/status\/(\d+)(?:\/.*)?$/
  );
  if (!statusMatch) {
    if (/^\/i\/web\/status\/\d+(?:\/.*)?$/.test(cleanPathname)) {
      return { ok: false, error: WRONG_AUTHOR_ERROR };
    }
    return { ok: false, error: INVALID_URL_ERROR };
  }

  const username = statusMatch[1].trim().replace(/^@+/, "").toLowerCase();
  const postId = statusMatch[2];
  if (username !== REQUIRED_X_USERNAME) {
    return { ok: false, error: WRONG_AUTHOR_ERROR };
  }

  return {
    ok: true,
    url: `https://x.com/SCR01111/status/${postId}`,
    username,
    postId,
  };
}

function signSessionToken(
  claims: { username: string; postId: string; postUrl: string },
  key: Buffer
): string {
  const now = Date.now();
  const payload = {
    v: 1,
    k: "session",
    username: claims.username,
    postId: claims.postId,
    postUrl: claims.postUrl,
    iat: now,
    exp: now + UNLOCK_SESSION_TTL_MS,
    nonce: crypto.randomBytes(12).toString("base64url"),
  };
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", key).update(body).digest("base64url");
  return `u1.${body}.${sig}`;
}

export default function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      reason: "method_not_allowed",
      error: "Method not allowed. Use POST.",
    });
  }

  try {
    const parsedBody = parseJsonBody(req);
    if (parsedBody.ok === false) {
      return res.status(400).json({
        reason: "invalid_body",
        error: "Invalid JSON request body.",
      });
    }

    const bodyData = (parsedBody as { ok: true; data: Record<string, any> }).data;
    const validated = validatePostUrl(bodyData?.postUrl);
    if (validated.ok === false) {
      return res.status(400).json({
        reason: "invalid_url",
        error: (validated as { ok: false; error: string }).error,
      });
    }

    const keyResult = resolveSigningKey();
    if (keyResult.ok === false) {
      const fail = keyResult as { ok: false; reason: "missing_secret" | "weak_secret"; error: string };
      return res.status(500).json({
        reason: fail.reason,
        error: fail.error,
      });
    }

    const valid = validated as { ok: true; url: string; username: string; postId: string };
    const sessionToken = signSessionToken(
      { username: valid.username, postId: valid.postId, postUrl: valid.url },
      (keyResult as { ok: true; key: Buffer }).key
    );

    return res.status(200).json({
      sessionToken,
      postUrl: valid.url,
      username: valid.username,
      postId: valid.postId,
    });
  } catch (err: any) {
    console.error("[api/unlock/start] unexpected server error", {
      vercelEnv: process.env.VERCEL_ENV || "unknown",
      errorName: err?.name || "Error",
      errorMessage: err?.message || "Unknown error",
    });
    return res.status(500).json({
      reason: "server_error",
      error: "Unexpected server error while creating unlock session. Please retry shortly.",
    });
  }
}
