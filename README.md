# FDE 2027 — The Field Guide

An independent, free 8-chapter interactive roadmap taking software engineers
from engineering foundations to Forward Deployed Engineering.

## Unlock Session Signing (`FILE_TOKEN_SECRET`)

The two-step unlock flow uses stateless **HMAC-SHA256** signed session tokens
with a 30-minute expiration and a server-enforced 5-second waiting period.

Both `/api/unlock/start` and `/api/unlock/verify` must share the **exact same**
server-side secret: `FILE_TOKEN_SECRET` (minimum 16 characters, never prefixed
with `NEXT_PUBLIC_` or `VITE_`).

### Generating a secret

```bash
openssl rand -hex 32
```

### Configuring `FILE_TOKEN_SECRET` in Vercel

1. Open your project in the **Vercel Dashboard**.
2. Go to **Settings → Environment Variables**.
3. Add a new variable:
   - **Key**: `FILE_TOKEN_SECRET`
   - **Value**: the random hex string generated above (keep it private)
   - **Environments**: check **Production**, **Preview**, and **Development** (use the same value for Preview/Production so tokens created by `/api/unlock/start` always verify in `/api/unlock/verify` across serverless instances).
4. Save and **redeploy** your project so the serverless functions pick up the variable.

If `FILE_TOKEN_SECRET` is missing or shorter than 16 characters in Vercel or
production, both unlock API routes fail closed with HTTP `500` and log the
configuration error on the server instead of generating inconsistent per-instance
fallback secrets.

## Running Locally

```bash
cp .env.example .env
# Optional in single-process local dev: set FILE_TOKEN_SECRET="$(openssl rand -hex 32)"
npm install
npm run dev
```

## Production Build & Self-Hosting

```bash
export FILE_TOKEN_SECRET="$(openssl rand -hex 32)"
npm run build
npm start
```
