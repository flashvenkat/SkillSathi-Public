# SkillSathi — Production Deployment & Hosting Guide

SkillSathi combines a Next.js 15 App Router server (`output: "standalone"`) with an isolated Python virtual environment (`/opt/venv-sarvam-tts`, pinned via `requirements-tts.txt`) for **Sarvam's latest TTS model**.

## Live Deployment Status (Verified Dec 25, 2026)

- **URL**: `https://skillsathi-c4zs.onrender.com`
- **Plan**: Render Free (`$0/mo`, no credit card required)
- **Deploy**: Manual deploy on `render.yaml` service (`srv-dcmug5sipgvc73alfo6g`), commit `98056e9`, deploy `dep-dcmv5uks728c73ckss00`, duration `1m 1s`
- **Env State**: `SARVAM_LIVE_ENABLED=false`, `SARVAM_API_KEY` unset (`keyConfigured: false`), `DEMO_ACCESS_CODE` unset (`demoAuthConfigured: false`)
- **Latency Observed**: `GET /api/health` `966 ms` *(Render Free sleeps after `15 min` inactivity; expect `30–60s` Docker cold start on wake)*

## Verified Container Runtime (`skillsathi:local`)

- **Image**: `589 MB`, built from `node:22-bookworm-slim` (includes Debian Bookworm Python `3.11.2`).
- **User**: Non-root `uid=1001(nextjs) gid=1001(nodejs)`.
- **Healthcheck**: `curl -fsS http://127.0.0.1:3000/api/health` (verified **`healthy`**).
- **Security**: No `.env*` files or `SARVAM_API_KEY` baked into the image; all 5 security headers verified live.

## Free Container Hosting Comparison (Node.js + Python + Docker + HTTPS + `>= 95s` Timeout)

| Platform | Credit Card Required? | Free-Tier Limits | HTTP Request Timeout | Sleep / Cold Start | SkillSathi Fit |
| --- | --- | --- | --- | --- | --- |
| **Render (Free Web Service)** | **No** | `750` free instance hours/month; suspends on overage (no surprise bills) | **Up to `100 min` (`6,000s`)** | Sleeps after `15 min` inactivity; `30–60s` Docker cold start | **Best zero-card demo host** (`render.yaml` included) |
| **Railway (Free Plan)** | **No** | `$5/mo` usage credit (`$0/mo` plan) | Supports long HTTP requests (`>= 95s`) | Sleeps after `5–10 min` inactivity; cold start on wake | **Strong zero-card alternative** |
| **Google Cloud Run** | **Yes** (billing card required) | Always Free: `2M` requests, `180k` vCPU-s, `360k` GiB-s, `1 GB` NA egress/mo | **`300s` default** (up to `3,600s`) | Scales to zero cleanly | **Best production option** if card & budget alerts are acceptable |
| **Fly.io (Free Allowance)** | **Yes** (card required) | `$5/mo` usage allowance (up to 3 small Machines) | Configurable; persistent VM | Always-on by default (bills per second) | Good low-latency Mumbai (`bom`) option; monitor spend |
| **Koyeb** | **Yes** (new accounts steered to Pro `$29/mo`) | Legacy/limited free instance only | Scales to zero after `1 hr` | `1–5s` wake | **Not recommended** for new free sign-ups |

*Not suitable for live TTS*: Standard Node-only serverless platforms with `10s–60s` limits (e.g., Vercel Hobby/Pro).

## Recommended Starting Configuration

1. **First Public Demo**: Deploy to **Render Free** using [render.yaml](./render.yaml) — **no credit card**, `SARVAM_LIVE_ENABLED=false` (demo mode by default), `autoDeploy: false`, `healthCheckPath: /api/health`.
2. **Enabling Live Mode Later**: Only add `SARVAM_API_KEY` (`sync: false` secret) and set `SARVAM_LIVE_ENABLED=true` once you add authentication, API gateway quotas, or accept bounded single-instance credit exposure (`12` req/min, `40` req/session, max `2` concurrent Python TTS subprocesses).

## Enabling Protected Live Mode on Render (When Approved)

> [!WARNING]
> **Ephemeral Storage Limitation**: Render Free uses an **ephemeral container filesystem**. The file-backed live counter (`.skillsathi-live-usage.json`) fails closed on read/write errors and survives restarts inside the same container, **but resets on every fresh deploy or container spin-up**. It **cannot** enforce a permanent global quota on Render Free. For a permanent cross-deploy or multi-instance hard cap, attach Redis/Postgres or enforce a hard billing limit on your Sarvam account.

To enable protected live demonstration later (never commit these values to Git):

1. Generate two high-entropy random secrets locally:
   ```bash
   node -e "console.log('DEMO_ACCESS_CODE=' + require('crypto').randomBytes(18).toString('base64url'))"
   node -e "console.log('DEMO_SESSION_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"
   ```
2. In **Render Dashboard → `skillsathi` → Environment**, add:
   - `SARVAM_API_KEY`: *(your key)*
   - `DEMO_ACCESS_CODE`: *(generated value, min 12 chars)*
   - `DEMO_SESSION_SECRET`: *(generated value, min 16 chars)*
   - `SARVAM_MAX_GLOBAL_LIVE_CALLS`: `20` (recommended cap for judging)
   - `SARVAM_KILL_SWITCH`: `false` (flip to `true` anytime to stop all live calls immediately)
   - `SARVAM_LIVE_ENABLED`: `true`
3. Trigger a manual deploy. To revoke live mode instantly without redeploying, flip `SARVAM_KILL_SWITCH` to `true` or `SARVAM_LIVE_ENABLED` to `false`.

## Local Docker Verification

```bash
docker build -t skillsathi:local .
docker run --rm -p 3000:3000 -e SARVAM_LIVE_ENABLED=false skillsathi:local
curl -i -fsS http://127.0.0.1:3000/api/health
```

## Remaining Security Advisories & Actual Production Impact

| Advisory / Package | Scope | Severity | Actual Production Impact | Remediation |
| --- | --- | --- | --- | --- |
| `postcss <=8.5.22` (nested in `next@15.5.31`) | Build-time transitive | High | **Low in production** — processes trusted local Tailwind CSS at build time only, never untrusted user CSS at runtime. Direct devDep `postcss` is already patched to `8.5.35`. | Breaking major upgrade to `next@16.5.3` (or wait for upstream 15.x backport) |
| `tinypool <=2.1.1` & `@vitest/mocker <=4.1.11` (via `vitest@3.2.7`) | Dev-only | Critical / Moderate | **None in production** — never installed in the Docker runner stage or shipped to users; runs only trusted local test suites. | Breaking major upgrade to `vitest@5.1.2` |
