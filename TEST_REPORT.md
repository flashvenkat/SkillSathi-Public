# SkillSathi — Test & Security Report

**Date**: December 25, 2026  
**Environment**: Windows, Node.js `v24.12.0`, npm `11.7.0`, Python `3.12.10` (local `.venv-sarvam-tts`), Docker `29.10.2` (WSL2 `Ubuntu`, v2)

## Final Browser STT Fix & 3-Request Live Verification (December 25, 2026)

Root cause of the earlier browser `MediaRecorder` `HTTP 400`: outbound `FormData` in `src/lib/sarvam/adapters.ts` forwarded Chromium's parameterized `Content-Type: audio/webm;codecs=opus` header and hardcoded `teachback.webm` across formats. Fix: added client-side 16 kHz mono 16-bit PCM WAV conversion (`src/lib/audio/pcm-wav.ts`), fixed stale `recordingSeconds` closure using `recordingStartedAtRef`, normalized outbound MIME types and filename extensions, rejected `0`-byte audio locally, and added safe HTTP `400` diagnostics with secret redaction.

| Check | Command | Result | Details |
| --- | --- | --- | --- |
| Linter | `npm run lint` | Passed | 0 ESLint warnings or errors |
| Typecheck | `npm run typecheck` | Passed | Strict TypeScript + `noUncheckedIndexedAccess` |
| Unit & Security Tests | `npm run test` | Passed | **12 test files, 50 tests passed** (`1.42s`), incl. `pcm-wav.test.ts` (3 tests), normalized MIME/extension & HTTP `400` redaction in `adapters.test.ts`, and multipart `/api/stt` validation in `routes.test.ts` |
| Production Build | `npm run build` | Passed | Next.js `15.5.31` standalone build (`/` `67.8 kB`, First Load JS `171 kB`) |
| E2E Tests | `npm run test:e2e` | Passed | **6/6 Playwright tests passed** (`6.8s`, desktop + mobile), incl. browser WebM/Opus → 16 kHz mono PCM WAV upload verification |

### Bounded 3-Request Live STT Verification (Zero Retries, `3/3` Budget)

| # | Request | HTTP | Latency | Request ID | Verified Output |
| --- | --- | --- | --- | --- | --- |
| 1 | English browser `MediaRecorder` → PCM WAV (`en-IN`) | `200` (`isLive: true`) | `2498 ms` | `20261225_bea39885-c95f-47c5-bbc3-2f80546dc53c` | `"Links file permissions control read, write, and execute access."` *(input: `"Linux file permissions control read, write, and execute access."` — minor phonetic slip on `"Linux"`, editable in UI)* |
| 2 | Telugu UI browser `MediaRecorder` → PCM WAV (`te-IN`) | `200` (`isLive: true`) | `1893 ms` | `20261225_daee87ab-1bea-4e88-b9a5-e704ac3cbbd7` | `"Linux ఫైల్ పర్మిషన్స్."` *(pipeline test using local EN `stt-capture.wav` — no local Telugu speech WAV existed on disk; native TE speech accuracy previously verified in Phase 8)* |
| 3 | Normalized WebM fallback (`audio/webm`, `teachback.webm`, no `;codecs=opus`) | `200` (`isLive: true`) | `2537 ms` | `20261225_f9d5a644-22c3-4980-8f60-ea9bc4fe0484` | `"File permissions."` *(confirms stripping `;codecs=opus` alone resolves the prior HTTP `400`)* |

`SARVAM_LIVE_ENABLED=false` verified immediately after testing; temporary access code file deleted; protected live server stopped.

## Phase 12 Protected Live Mode Verification (Local)

| Check | Command | Result | Details |
| --- | --- | --- | --- |
| Linter | `npm run lint` | Passed | 0 ESLint warnings or errors |
| Typecheck | `npm run typecheck` | Passed | Strict TypeScript + `noUncheckedIndexedAccess` |
| Unit & Security Tests | `npm run test` | Passed | **11 test files, 44 tests passed** (`2.20s`), incl. `demo-auth.test.ts` (timing-safe auth, signed cookie tampering/expiry, kill switch, persistent budget) & direct API `403`/`503` bypass tests |
| Production Build | `npm run build` | Passed | Next.js `15.5.31` standalone build incl. `/api/demo-auth` |
| E2E Tests | `npm run test:e2e` | Passed | 4 Playwright tests passed (`6.0s`, desktop + mobile) |

## Live Production Verification (`https://skillsathi-c4zs.onrender.com`)

| Check | Result | Details |
| --- | --- | --- |
| Render Deploy (`render.yaml`, Free) | Passed | Commit `98056e9`, deploy `dep-dcmv5uks728c73ckss00` (`1m 1s`, `$0/mo`, `keyConfigured: false`, `SARVAM_LIVE_ENABLED=false`) |
| `GET /api/health` | `200 OK` | `966 ms`; `mode: "demo"`, `isLive: false`, `storageHealthy: true`, `liveVerified: false` |
| Security Headers (HTTPS) | Passed | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), geolocation=(), microphone=(self)`, `X-DNS-Prefetch-Control: off` |
| API Routes (Demo) | Passed | `/api/evaluate` (`200`, `demo`, `100`), `/api/tts` (`400` at 501 chars), `/api/stt` (`501`, `transcript: null`), `/api/demo-auth` (`503`) |
| Production Playwright E2E | Passed | EN/HI/TE switching, Linux `640 → 600` playground, `Demo Mode Active` banner, teach-back `100/100`, quiz `5/5`, mastery `Demo-derived`, mobile `390×844` (`overflow: false`) |
| Repo Privacy | Verified | `flashvenkat/SkillSathi-Public` remains `PRIVATE` |

## Five-Request Multilingual Live Smoke Test (Executed & Verified)

| # | Request | Status | Latency | Request ID | Verified Output |
| --- | --- | --- | --- | --- | --- |
| 1 | Hindi TTS (`hi-IN`, Flash, Python SDK) | `OK` (`isLive: true`) | `3265 ms` | `20261225_b2b5eada-9f13-48a7-a205-962b39a856af` | Valid RIFF/WAVE (`218,924` bytes) |
| 2 | Telugu TTS (`te-IN`, Flash, Python SDK) | `OK` (`isLive: true`) | `3310 ms` | `20261225_fb10a951-06ee-43ef-a3c6-8af3ea6e5f5f` | Valid RIFF/WAVE (`288,044` bytes) |
| 3 | Hindi STT (`hi-IN`, `saaras:v4`) | `200 OK` (`isLive: true`) | `1834 ms` | `20261225_1e46a61e-942d-416d-9fa2-897474216f1e` | `"लिंगक्स में आर पढ़ना, डब्ल्यू लिखना और एक्स चलाना है।"` (`Linux` phonetically transcribed — validates editable transcript UX) |
| 4 | Telugu STT (`te-IN`, `saaras:v4`) | `200 OK` (`isLive: true`) | `2502 ms` | `20261225_136f4036-b67f-46f6-ad7e-06f466523d43` | `"లింక్నెక్స్ లో ఆర్ చదవడం, డబ్ల్యూ రాయడం మరియు ఎక్స్ నడపడం."` (`Linux` phonetically transcribed — validates editable transcript UX) |
| 5 | EN/HI Eval (`sarvam-105b-conversations`) | `200 OK` (`isLive: true`) | `636 ms` | `20261225_2ab5b8b5-81b2-404b-97c2-3fb040f3365d` | `553` tokens (`305` prompt / `248` completion); `rubric-rwx: true`, `rubric-ugo: true`, `rubric-chmod-640: false` → **deterministic score `67`** |

Estimated credit usage (based on public pay-as-you-go rates): **`~₹0.26` (`< ₹0.50` INR)** across all 5 requests (0 automatic retries). `SARVAM_LIVE_ENABLED=false` was restored immediately. *(Check Sarvam dashboard for exact billed amount.)*

## Earlier 3-Request English Live Smoke Test (Phase 5 Evidence)

| Request | Status | Latency | Request ID | Verified Output |
| --- | --- | --- | --- | --- |
| 1. STT (`saaras:v4`) | `200 OK` | `1070 ms` | `20261225_8dc43e25-7265-4cf2-b3d7-6207ad135f54` | Exact transcript `"Linux file permissions."` |
| 2. TTS (Flash, Python SDK) | `OK` | `3111 ms` | `20261225_bf02399a-793d-405f-bb0b-998dd14f57ec` | Valid RIFF/WAVE (`276,524` bytes, `24000 Hz`, `5.76s`) |
| 3. AI Eval (`sarvam-105b-conversations`) | `200 OK` | `714 ms` | `20261225_3696ac5f-3d83-48d4-b7f2-7ae751224448` | `507` tokens; all 3 criteria `true` (score now deterministically `100`) |

## Final Docker Rebuild & Security Audit

- **Docker Image (`skillsathi:local`)**: Rebuilt with `postcss@8.5.35` (`589 MB`, Node.js 22 + Python `3.11.2`).
  - `HEALTHCHECK`: **`healthy`**
  - User: **`uid=1001(nextjs) gid=1001(nodejs)`**
  - Env: `SARVAM_LIVE_ENABLED=false`, `keyConfigured: false`
- **Secret & Confidential Audit**: Only `.env.example` tracked; `GIT_HISTORY_SECRET_HITS=0`; `PUBLIC_DOCS_CONFIDENTIAL_HITS=0`; `0` matches in `docker history` and `.next/static`.
- **Dependency Advisories**:
  - `npm audit --omit=dev`: **0 critical vulnerabilities** (build-time `postcss <=8.5.22` nested inside `next@15.5.31`; requires `next@16.5.3` breaking upgrade).
  - Dev-only: `tinypool <=2.1.1` (critical) & `@vitest/mocker <=4.1.11` (moderate) via `vitest@3.2.7` (requires `vitest@5.1.2`, never shipped in production image).
- **Regression Suite**: `lint` (0 warnings), `typecheck` (passed), `39` Vitest tests (passed), `next build` (passed), `4` Playwright E2E tests (passed).
