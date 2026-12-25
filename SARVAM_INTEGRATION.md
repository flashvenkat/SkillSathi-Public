# SkillSathi — Sarvam AI Integration Guide

This document describes the server-side Sarvam AI adapter configuration, credit protection, verified smoke-test evidence, and bounded multilingual live test plan. **Live API calls remain disabled** (`SARVAM_LIVE_ENABLED=false`) until explicit approval.

## Environment Variables (Server-Side Only)

Configure locally in `.env.local` (excluded by `.gitignore`, never committed):

```bash
SARVAM_API_KEY=
SARVAM_LIVE_ENABLED=false
SARVAM_KILL_SWITCH=false
DEMO_ACCESS_CODE=
DEMO_SESSION_SECRET=
SARVAM_MAX_GLOBAL_LIVE_CALLS=50
```

- Never prefix with `NEXT_PUBLIC_`, log, or print `SARVAM_API_KEY` or `DEMO_ACCESS_CODE`.
- Public visitors always have **unlimited** offline lessons, interactive playgrounds, deterministic quizzes, and demo teach-back feedback.
- Live Sarvam calls require **all 5** server-side checks: `SARVAM_KILL_SWITCH !== "true"`, `SARVAM_LIVE_ENABLED === "true"` + non-empty `SARVAM_API_KEY`, valid signed `HttpOnly` session cookie (or `x-demo-access-code` header via `timingSafeEqual`), persistent global live budget remaining (`< SARVAM_MAX_GLOBAL_LIVE_CALLS`), and sliding-window rate limit + duplicate guard.
- Direct API requests cannot bypass protection (`/api/stt` returns `403`; `/api/tts` & `/api/evaluate` return `403` on `requireLive: true` or demo-only without calling Sarvam).
- **Ephemeral Storage Note**: On Render Free, the local-file global counter fails closed on I/O or JSON parse errors, uses atomic rename writes, and prevents concurrent double-reservation in-process, **but resets when a fresh container boots after sleep or redeploy**. It cannot enforce a permanent global quota without an external store (Redis/Postgres).
- `/api/health` reports `keyConfigured`, `liveReady`, `killSwitchActive`, `demoAuthConfigured`, `liveBudget`, and `liveVerified: false` without exposing secrets.

## Server-Side Adapter Architecture

1. **Speech-to-Text (`src/lib/sarvam/adapters.ts` → `transcribeWithSarvam`)**
   - Endpoint: `POST https://api.sarvam.ai/speech-to-text`
   - Model: `saaras:v4` (`mode: "transcribe"`, BCP-47 `en-IN` / `hi-IN` / `te-IN`)
   - Limits: Max `5 MB` audio payload (non-empty), max `30` seconds duration, `15,000 ms` timeout. Browser recordings are converted in-memory to **16 kHz mono 16-bit PCM WAV** (`src/lib/audio/pcm-wav.ts`), and server outbound `FormData` always strips MIME codec parameters (`audio/webm;codecs=opus` → `audio/webm`) and maps matching extensions (`wav`, `webm`, `ogg`, `m4a`, `mp3`). Safe redacted HTTP `400` diagnostics surface provider validation errors without exposing secrets.
   - Safety: Never fabricates transcripts for arbitrary audio; returns `501` demo notice when live mode is inactive.

2. **Text-to-Speech (`synthesizeWithSarvam` → `scripts/tts_bridge.py` + `src/lib/sarvam/chunking.ts`)**
   - Uses an isolated Python virtual environment (`.venv-sarvam-tts`, excluded by `.gitignore`) with the pinned Python TTS SDK in `requirements-tts.txt` to invoke **Sarvam's latest TTS model** (`flash` variant for interactive tutoring, `expressive` variant for recorded narration).
   - Required parameters: `text`, `language_code` (`en-IN`, `hi-IN`, `te-IN`), and `speaker`.
   - Limits: **Max `500` characters per request**, **`90,000 ms` (90s) timeout**, **`max_retries=0`**.
   - Chunking: `chunkTextForTts` splits longer educational summaries on sentence boundaries (`.`, `!`, `?`, `।`) and word boundaries without exceeding 500 characters per request.

3. **Teach-Back Evaluation (`evaluateWithSarvam` + `src/lib/rubric-scoring.ts`)**
   - Endpoint: `POST https://api.sarvam.ai/v2/chat/completions`
   - Model: `sarvam-105b-conversations`
   - Limits: Max `4,000` characters learner explanation, `20,000 ms` timeout.
   - Output Validation & Scoring: Assistant response is parsed as JSON and validated against a strict 3-part Zod schema. `validateAndScoreRubric()` confirms every expected rubric ID appears exactly once (rejecting missing, duplicate, or unknown IDs) and computes mastery deterministically (`0 / 33 / 67 / 100`), ignoring raw model `score` fields.
   - Fallback: `401`/`403`, `429`, timeouts, cancellations, or malformed AI JSON safely fall back to `evaluateTeachBackDemo` (`mode: "demo"`, `isLive: false`, `liveVerified: false`).

## Credit Protection (`src/lib/sarvam/rate-limit.ts`)

- Best-effort in-memory sliding window (`12` requests / `60s`), per-session budget (`40` requests), concurrent duplicate-request blocking, `request.signal` cancellation, and non-sensitive usage counters exposed in `/api/health`.
- Bounded Python TTS subprocess pool (`MAX_CONCURRENT_TTS_PROCESSES = 2`) with `SIGKILL` termination on `AbortSignal`.
- **Scope note**: An in-memory limiter protects a single Node.js instance and does **not** provide a hard global quota in a multi-instance serverless deployment.

## Deployment Compatibility & Recommendation (Python TTS Bridge)

- **Cross-Platform Python Paths**: `resolvePythonBin()` in `src/lib/sarvam/adapters.ts` checks `SARVAM_PYTHON_BIN`, `.venv-sarvam-tts/Scripts/python.exe` (Windows), `.venv-sarvam-tts/bin/python` (Linux/macOS), and falls back to `python`.
- **Pinned Dependencies**: Production Docker images install `requirements-tts.txt` in `/opt/venv-sarvam-tts` alongside Node.js 22 LTS.
- **Process Cancellation & Concurrency**: `child_process.spawn` wires `AbortSignal` to `child.kill("SIGKILL")` without shell interpolation, capped at `2` concurrent Python subprocesses. Spawning Python per request adds ~150–300ms startup overhead; for higher concurrency, promote `tts_bridge.py` to a persistent local sidecar process.
- **Hosting Timeouts**: Because Sarvam's latest TTS model requires a `90s` client timeout, standard serverless platforms with `10s–60s` function timeouts (e.g., Vercel Hobby/Pro) are unsuitable for live TTS.
- **Recommended Hosting**: Deploy as a **Docker container (Node.js 22 + Python 3.12)** on Railway, Fly.io, Render, or Google Cloud Run with `>= 95s` request timeout, `SARVAM_API_KEY` stored as a secret, and a Redis-backed rate limiter if scaled horizontally.

## Controlled 3-Request Live Smoke Test (Verified Dec 25, 2026)

1. `npm run smoke:sarvam -- --confirm-live` passed all 3 requests (`STT 1070ms`, `TTS 3111ms`, `Eval 714ms`) with `max_retries=0`.
2. `SARVAM_LIVE_ENABLED=false` is currently restored until further testing or deployment is approved.

## Bounded Multilingual Live API Test (Verified Dec 25, 2026)

Executed via `npm run smoke:sarvam:multilingual -- --confirm-live-multilingual` (zero automatic retries; `SARVAM_LIVE_ENABLED=false` restored immediately):

| # | Route / Language | Result | Latency | Notes |
| --- | --- | --- | --- | --- |
| 1 | Hindi TTS (`hi-IN`, `flash`) | `ok: true`, `isLive: true` | `3265 ms` | Valid RIFF/WAVE (`218,924` bytes) |
| 2 | Telugu TTS (`te-IN`, `flash`) | `ok: true`, `isLive: true` | `3310 ms` | Valid RIFF/WAVE (`288,044` bytes) |
| 3 | Hindi STT (`hi-IN`, `saaras:v4`) | `ok: true`, `isLive: true` | `1834 ms` | Phonetic Hindi transcript (confirms editable transcript UX value for technical terms) |
| 4 | Telugu STT (`te-IN`, `saaras:v4`) | `ok: true`, `isLive: true` | `2502 ms` | Phonetic Telugu transcript (confirms editable transcript UX value for technical terms) |
| 5 | EN/HI Code-Mix Eval (`sarvam-105b-conversations`) | `mode: "live"`, `isLive: true` | `636 ms` | `553` tokens; `2/3` criteria `met: true` → **deterministic score `67`** |

Estimated cost across all 5 requests: **`~₹0.26` (`< ₹0.50` INR)** based on public pay-as-you-go rates *(check Sarvam dashboard for exact billed amount).*

## Bounded Browser STT Live Verification (Verified Dec 25, 2026, 3/3 Passed)

Executed within a strict `SARVAM_MAX_GLOBAL_LIVE_CALLS=3` cap (zero automatic retries; `SARVAM_LIVE_ENABLED=false` verified afterward):

| # | Check | HTTP | Latency | Request ID | Result |
| --- | --- | --- | --- | --- | --- |
| 1 | EN browser `MediaRecorder` → PCM WAV (`en-IN`) | `200` | `2498 ms` | `20261225_bea39885-c95f-47c5-bbc3-2f80546dc53c` | `"Links file permissions control read, write, and execute access."` |
| 2 | TE UI browser `MediaRecorder` → PCM WAV (`te-IN`) | `200` | `1893 ms` | `20261225_daee87ab-1bea-4e88-b9a5-e704ac3cbbd7` | `"Linux ఫైల్ పర్మిషన్స్."` *(EN `stt-capture.wav` pipeline probe; native TE speech accuracy verified above)* |
| 3 | Normalized WebM fallback (`audio/webm`, no `;codecs=opus`) | `200` | `2537 ms` | `20261225_f9d5a644-22c3-4980-8f60-ea9bc4fe0484` | `"File permissions."` |
