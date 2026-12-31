import crypto from "crypto";

// Self-contained Vercel Serverless Function: POST /api/unlock/verify
// Uses process.env.FILE_TOKEN_SECRET exclusively with HMAC-SHA256 and timing-safe checks.
// Zero Google AI Studio env vars and zero random fallback secrets.

const UNLOCK_WAIT_MS = 5000;
const REQUIRED_X_USERNAME = "scr01111";
const MIN_SECRET_LENGTH = 16;
const SIGNING_DOMAIN = "fde2027-unlock-gate-v1";
const MAX_TOKEN_LENGTH = 2048;

const MISSING_SECRET_USER_ERROR =
  "The unlock service is temporarily unavailable due to a server configuration issue. Please try again shortly.";

function resolveSigningKey():
  | { ok: true; key: Buffer }
  | { ok: false; reason: "missing_secret" | "weak_secret"; error: string } {
  const raw = process.env.FILE_TOKEN_SECRET;
  const trimmed = typeof raw === "string" ? raw.trim() : "";
  if (!trimmed) {
    console.error("[api/unlock/verify] missing FILE_TOKEN_SECRET", {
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
    console.error("[api/unlock/verify] FILE_TOKEN_SECRET shorter than minimum length", {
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

interface SignedUnlockPayload {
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

function verifySessionToken(
  rawToken: unknown,
  key: Buffer
):
  | { ok: true; payload: SignedUnlockPayload }
  | { ok: false; reason: "missing_token" | "invalid_signature" } {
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
      parsed.k !== "session" ||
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

export default function handler(req: any, res: any) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      unlocked: false,
      reason: "method_not_allowed",
      error: "Method not allowed. Use POST.",
    });
  }

  try {
    const parsedBody = parseJsonBody(req);
    if (parsedBody.ok === false) {
      return res.status(400).json({
        unlocked: false,
        reason: "invalid_body",
        error: "Invalid JSON request body.",
      });
    }

    const keyResult = resolveSigningKey();
    if (keyResult.ok === false) {
      const fail = keyResult as { ok: false; reason: "missing_secret" | "weak_secret"; error: string };
      return res.status(500).json({
        unlocked: false,
        reason: fail.reason,
        error: fail.error,
      });
    }

    const bodyData = (parsedBody as { ok: true; data: Record<string, any> }).data;
    const verified = verifySessionToken(
      bodyData?.sessionToken,
      (keyResult as { ok: true; key: Buffer }).key
    );
    if (verified.ok === false) {
      const fail = verified as { ok: false; reason: "missing_token" | "invalid_signature" };
      if (fail.reason === "missing_token") {
        return res.status(400).json({
          unlocked: false,
          reason: "missing_token",
          error: "No unlock session was found. Please re-enter your X post link.",
        });
      }
      console.warn("[api/unlock/verify] signature or claim check failed", {
        vercelEnv: process.env.VERCEL_ENV || "unknown",
        reason: "invalid_signature",
      });
      return res.status(401).json({
        unlocked: false,
        reason: "invalid_signature",
        error: "Your unlock session could not be verified. Please re-enter your X post link.",
      });
    }

    const payload = (verified as { ok: true; payload: SignedUnlockPayload }).payload;
    const now = Date.now();
    if (payload.iat > now + 1000) {
      console.warn("[api/unlock/verify] rejected future iat claim", {
        vercelEnv: process.env.VERCEL_ENV || "unknown",
      });
      return res.status(401).json({
        unlocked: false,
        reason: "invalid_signature",
        error: "Your unlock session could not be verified. Please re-enter your X post link.",
      });
    }

    if (now > payload.exp) {
      return res.status(410).json({
        unlocked: false,
        reason: "expired",
        error: "Your unlock session has expired. Please re-enter your X post link.",
      });
    }

    if (now - payload.iat < UNLOCK_WAIT_MS) {
      return res.status(425).json({
        unlocked: false,
        reason: "too_early",
        error:
          "Please wait a moment before accessing your FDE 2027 field guide. Your free guide will be ready shortly.",
      });
    }

    const receipt = signToken(
      {
        v: 1,
        k: "receipt",
        username: payload.username,
        postId: payload.postId,
        postUrl: payload.postUrl,
        iat: now,
        exp: now + 365 * 24 * 60 * 60 * 1000,
        nonce: crypto.randomBytes(12).toString("base64url"),
      },
      (keyResult as { ok: true; key: Buffer }).key
    );

    return res.status(200).json({
      unlocked: true,
      postUrl: payload.postUrl,
      username: payload.username,
      postId: payload.postId,
      unlockReceipt: receipt,
    });
  } catch (err: any) {
    console.error("[api/unlock/verify] unexpected server error", {
      vercelEnv: process.env.VERCEL_ENV || "unknown",
      errorName: err?.name || "Error",
      errorMessage: err?.message || "Unknown error",
    });
    return res.status(500).json({
      unlocked: false,
      reason: "server_error",
      error: "Unexpected server error while verifying unlock session. Please retry shortly.",
    });
  }
}
