# SkillSathi — Test & Security Report

**Date**: December 26, 2026  
**Environment**: Windows, Node.js `v24.12.0`, npm `11.7.0`, Python `3.12.10` (local `.venv-sarvam-tts`), Docker `29.10.2` (WSL2 `Ubuntu`, v2)

## SkillSathi 4.0 — Learning Impact Edition Pass (Dec 26, 2026)

| Check | Command | Result | Details |
| --- | --- | --- | --- |
| Linter | `npm run lint` | Passed | `0` ESLint warnings or errors (`skillsathi@4.0.0`) |
| TypeScript | `npm run typecheck` | Passed | `0` errors (`tsc --noEmit`) |
| Unit & Benchmark | `npm run test` | Passed | **`23/23` files, `113/113` tests** (incl. 9 Diagnostic + 9 Transfer + multi-profile evaluation benchmark) |
| Production Build | `npm run build` | Passed | Next.js `15.5.31` standalone, `20/20` routes (`/` `186 kB` / `289 kB` First Load JS) |
| E2E Playwright | `npx playwright test --workers=1` | Passed | **`18/18` tests** (incl. 90s Judge Tour → Diagnostic → Focus Banner → Teach-Back Prism → Transfer → Learning Impact Report on desktop & `360px` mobile) |
| Bug Caught & Fixed | `evaluation-benchmark.test.ts` | Fixed | `"Read, write, execute control owner, group, and others; chmod 640 follows least privilege."` returned `0/100` before adding missing English/Telenglish verbs (`control`, `follows`, `and`, `untayi`, `untundi`, `valla`) to `src/lib/evaluate-demo.ts` |
| Inline Code Chips | `AdaptiveCheckPanel.tsx` | Fixed | Added `renderInlineCode` helper so diagnostic/transfer prompts render monospace `` `code` `` chips cleanly instead of raw backticks |
| Confidentiality | Full source + `.next/static` + docs scan | Passed | `0` secret values, `0` leaks in public docs (unrelated private repo reference removed from `FINAL_SUBMISSION_CHECKLIST.md`) |
| Credit Spend | `.env.local` & Render Free | `₹0.00` | `SARVAM_LIVE_ENABLED=false`, zero Sarvam API requests executed |

## December 26 Phase 2–6 Independent Audit & Remediation Pass (`master`)

| Check | Command | Result | Details |
| --- | --- | --- | --- |
| Linter | `npm run lint` | Passed | `0` ESLint warnings or errors (`skillsathi@3.0.0`) |
| Typecheck | `npm run typecheck` | Passed | Strict TypeScript + `noUncheckedIndexedAccess` |
| Unit & Security Tests | `npm run test` | Passed | **22 test files, 106 tests passed** (incl. `, like,` / `you know` Dictate cleanup preserving lowercase `chmod` & partial-Linux `67/100` regression) |
| Production Build | `npm run build` | Passed | Next.js `15.5.31` standalone (`20` routes, `/` `165 kB` / `268 kB` First Load JS) |
| E2E Tests | `npm run test:e2e` | Passed | **16/16 Playwright tests passed** (desktop, `390px` & `360px` mobile), verifying misconception-to-remediation jump, `10/10` matrix `Open Tool →` links, playable MP4/MP3 evidence, and zero `429` in Demo Mode |
| Bug Caught & Fixed | `/api/prism-evaluate` | Fixed | Zero-cost offline demo calls no longer consume the `12/min` live sliding-window limiter; fixed stale `"typed input above"` in `ui-strings.ts` and `360px` `<pre>` wrapping in `LessonViewer.tsx` |
| Build Streak Audit | `BUILD_STREAK_EVIDENCE.md` | Verified | `2026-12-25` (`6d18113`, `0b17387`, `d486999`) & `2026-12-26` (`719e19e`, `1c86847`) on public `main` (`HTTP 200`); noted `author.login: null` email-link observation |

## December 26 Judge-Audit Quality Polish (`feat/dec26-quality-polish`)

| Check | Command | Result | Details |
| --- | --- | --- | --- |
| Linter | `npm run lint` | Passed | `0` ESLint warnings or errors |
| Typecheck | `npm run typecheck` | Passed | Strict TypeScript + `noUncheckedIndexedAccess` |
| Unit & Security Tests | `npm run test` | Passed | **22 test files, 106 tests passed** (`2.45s`), incl. new judge-regression test blocking false `100/100` when Group/Others is omitted |
| Production Build | `npm run build` | Passed | Next.js `15.5.31` standalone (`20` routes, `/` `164 kB` / `267 kB` First Load JS, includes `public/evidence/` media) |
| E2E Tests | `npm run test:e2e` | Passed | **14/14 Playwright tests passed** (`12.8s`, desktop + mobile), verifying onboarding CTA, labs, 11 languages, and AI Lab |
| Confidentiality Audit | `.next/static` + diff | Passed | `0` leaks across all `5` private literals and confidential preview identifiers |

## SkillSathi 3.0 Verification & Live Stage A/B Evidence (`feat/skillsathi-3`, Dec 25, 2026)

| Check | Command | Result | Details |
| --- | --- | --- | --- |
| Linter | `npm run lint` | Passed | `0` ESLint warnings or errors |
| Typecheck | `npm run typecheck` | Passed | Strict TypeScript + `noUncheckedIndexedAccess` |
| Unit & Security Tests | `npm run test` | Passed | **22 test files, 105 tests passed** (`4.19s`), incl. `v3-modules.test.ts` (Dictate, Samvaad lowercase `interaction_type=call` signed-URL `200`/`401` & WSS host validation, 16 kHz PCM16 round-trip & RIFF stripping, Dubbing `editor_flow=false` & SSRF, pure-Node ZIP extraction), `v2-routes.test.ts` & `v3-routes.test.ts` (`10/10` `/api/health`, `403`/`503`/`400` guards) |
| Production Build | `npm run build` | Passed | Next.js `15.5.31` standalone (`20` routes, `/` `162 kB` / `264 kB` First Load JS, `5.7s`) |
| E2E Tests | `npm run test:e2e` | Passed | **14/14 Playwright tests passed** (`11.1s`, desktop + mobile), incl. Dictate → Study Studio handoff, Viva Tutor, Dubbing planner, and 10/10 Product Matrix |
| Stage A — Dictate (Live) | `POST /v2/dictate` | Passed | `1,420 ms`, req `20261225_f4002f7b-c244-4f4e-808d-19e375cd9abb`, `dictate-v1-2026-11-11`, billed **`₹0.07`** (`0.1 min`) |
| Stage A — Doc AI Async (Live) | `GET /api/notes/doc-job` | Passed | `1,256 ms`, retrieved existing job `01a2acf1-5a4f-73b3-a5f4-63320e5fa435` verbatim via Central Directory ZIP reader (`₹0.00` extra) |
| Stage B — Dubbing (Live) | `POST /dubbing/jobs` | Passed | `15s` EN→HI job `99c7d656-ca1e-477b-81b3-a5e789eceb33` `completed` (`editor_flow=false`), `303,990`B MP4 (`1280×720`, `15.00s`, `-21.0 dB` mean / `-2.0 dB` max; `₹10.00` pending settlement) |
| Stage B — Samvaad v3 Re-test (Live) | `GET /api/app-runtime/.../url?interaction_type=call&version=3` | **Passed** | Signed URL **`HTTP 200` (`768 ms`, `ref: 8dfa6ceb-ec40-439e-b166-3b661ccc32ed`)**, `interaction_id: 20261225/ec460e64-21:10:35-aw1899dd`, sent `1,628` PCM16 frames, received **`48.95s` clear speech** (`-19.4 dB` mean / `-1.0 dB` max, `780,601` non-zero samples), `2` `user_interrupt` barge-ins, `4` live transcripts, and seamless EN→HI `chmod 600` explanation (`₹3.50`, 1 pulse). *(Prior run #1 `a12b2179-...`, `₹3.50`, revealed the `interaction_connected` wait bug, fixed via `ws.onopen` streaming.)* |
| Client Bundle & Package Audit | `.next/static` + `public-release-v3` | Passed | `V3_FINAL_CLIENT_HITS=0`; `public-release-v3` (`186` files, MIT `LICENSE`, `.env.local` excluded, `5` private literals checked incl. `SARVAM_API_KEY`, `SARVAM_VOICE_AGENT_API_KEY`, and all 3 Samvaad IDs): `0` real leaks (`1` synthetic redaction fixture in `adapters.test.ts`) |
| V3 Screenshots | Captured | Passed | `e2e/screenshots/v3-{dictate,viva,dubbing,matrix}-{desktop,mobile}.png` |

## Option C — Complete 11-Language Expansion & Doc AI Verification (`feat/skillsathi-2`, Dec 25, 2026)

| Check | Command / Source | Result | Details |
| --- | --- | --- | --- |
| Linter | `npm run lint` | Passed | `0` ESLint warnings or errors |
| Typecheck | `npm run typecheck` | Passed | Strict TypeScript + `noUncheckedIndexedAccess` (`submission-assets` excluded) |
| Unit & Security Tests | `npm run test` | Passed | **20 test files, 97 tests passed** (`2.03s`), incl. `all-locales.test.ts` (all 8 packs `146/146`, script checks, token integrity, zero stray fences, custom-rubric isolation) |
| Production Build | `npm run build` | Passed | Next.js `15.5.31` standalone (`3.3s`, `/` `144 kB`, First Load JS `247 kB`, all 8 packs bundled offline) |
| E2E Tests | `npm run test:e2e` | Passed | **12/12 Playwright tests passed** (`11.0s`, desktop + mobile), incl. switching all 11 languages with zero overflow |
| Locale Screenshots | Captured | Passed | `22` files: `e2e/screenshots/lang-{en,hi,te,ta,kn,ml,mr,bn,gu,pa,or}-{desktop,mobile}.png` |
| Document AI E2E | Indus Job `01a2acf1-...` | Passed | `200 completed`, ZIP `1,314` bytes downloaded, extracted Markdown matched PDF verbatim (`₹0.50`) |
| 7-Language Translation | `scripts/translate-option-c.ts` | Passed | `kn, ml, mr, bn, gu, pa, or` (`od-IN`), `56` requests, `86,408` chars, `146/146` each, `0` token issues, `0` mismatch batches; `16` stray boundary fences cleaned locally (`0` remaining); Tamil reused |
| Indus Spend (Read-Only) | `/billing` & `/usage` | Verified | Option C spend: **`₹184.36`** (≤ `190` cap); total org spend **`₹212.59`**; settled balance **`887.41 Credits left`** (`1,100.00 - 212.59`) |
| Semantic Token Audit | All 8 packs (`88` checks) | Passed | `88/88` critical tokens preserved (`chmod`, `eval(user_input)`, `int('abc')`, `https://`); fixed 1 Odia phrasing nuance (`ପାକେଟ୍` → `ପ୍ୟାଡ୍‌ଲକ୍`) |
| Confidentiality Audit | `.next/static` + `public-release-v2` | Passed | `CLIENT_BUNDLE_HITS=0`, `PUBLIC_RELEASE_V2_FILES=164`, `AUDIT_HITS=0`, MIT `LICENSE` preserved |
| Live Safety Flag | `.env.local` | Verified | `SARVAM_LIVE_ENABLED=false` |

## SkillSathi 2.0 Day 3 Preparation Verification (`feat/skillsathi-2`, Dec 25, 2026)

| Check | Command | Result | Details |
| --- | --- | --- | --- |
| Linter | `npm run lint` | Passed | `0` ESLint warnings or errors |
| Typecheck | `npm run typecheck` | Passed | Strict TypeScript + `noUncheckedIndexedAccess` |
| Unit & Security Tests | `npm run test` | Passed | **18 test files, 92 tests passed** (`2.12s`), adding `v2-hardening.test.ts` (15 tests) & `v2-coverage.test.ts` (8 tests) |
| Production Build | `npm run build` | Passed | Next.js `15.5.31` standalone (`2.8s`, `/` `73.7 kB`, First Load JS `177 kB`) |
| E2E Tests | `npm run test:e2e` | Passed | **10/10 Playwright tests passed** (`10.5s`, desktop + mobile), incl. complete Study Studio → Teach-Back (Prism) → Quiz → Mastery loop |
| Confidentiality Audit | Source + `.next/static` + `public-release-v2` | Passed | `CLIENT_BUNDLE_HITS=0`, `0` real confidential/secret hits across `125` sanitized files |

## SkillSathi 2.0 Day 2 Offline Verification (`feat/skillsathi-2`, Dec 25, 2026)

| Check | Command | Result | Details |
| --- | --- | --- | --- |
| Translation Dry-Run | `npx tsx scripts/translate-lessons.ts` | Passed | `146` EN strings, `11,102` chars/lang, `88,816` chars across 8 Indic langs, `100` masked tokens verified (`₹0`) |
| Linter | `npm run lint` | Passed | `0` ESLint warnings or errors |
| Typecheck | `npm run typecheck` | Passed | Strict TypeScript + `noUncheckedIndexedAccess` |
| Unit & Security Tests | `npm run test` | Passed | **16 test files, 69 tests passed** (`1.83s`), adding `study-studio.test.ts` (4 tests) & `notes-routes.test.ts` (3 tests) |
| Production Build | `npm run build` | Passed | Next.js `15.5.31` standalone (`/` `73.5 kB`, First Load JS `176 kB`, 12 API routes) |
| E2E Tests | `npm run test:e2e` | Passed | **10/10 Playwright tests passed** (`9.3s`, desktop + mobile), incl. complete Study Studio workflow |
| Prod Dependency Audit | `npm audit --omit=dev --audit-level=critical` | Passed | `AUDIT_EXIT=0` (zero new deps; only existing build-time `postcss <=8.5.22` in `next@15.5.31`) |
| Client Bundle Scan | `.next/static` regex audit | Passed | `BUNDLE_HITS=0` |
| Screenshots | Captured | Passed | `e2e/screenshots/v2-desktop-study-studio.png`, `e2e/screenshots/v2-mobile-study-studio.png` |

## SkillSathi 2.0 Day 1 Offline Verification (`feat/skillsathi-2`, Dec 25, 2026)

| Check | Command | Result | Details |
| --- | --- | --- | --- |
| Linter | `npm run lint` | Passed | `0` ESLint warnings or errors |
| Typecheck | `npm run typecheck` | Passed | Strict TypeScript + `noUncheckedIndexedAccess` |
| Unit & Security Tests | `npm run test` | Passed | **14 test files, 62 tests passed** (`2.63s`), adding `v2-adapters.test.ts` (9 tests) & `v2-routes.test.ts` (3 tests) |
| Production Build | `npm run build` | Passed | Next.js `15.5.31` standalone (`/` `69.8 kB`, First Load JS `173 kB`, 7 lazy Indic variable Noto fonts) |
| E2E Tests | `npm run test:e2e` | Passed | **8/8 Playwright tests passed** (`9.9s`, desktop + mobile), adding Prism diagnostic + LID + 11-language selector |
| Confidentiality Audit | Regex + bundle scan | Passed | `NEW_FILES_CONFIDENTIAL_HITS=0`, `CLIENT_BUNDLE_CONFIDENTIAL_HITS=0` |
| Screenshots | Captured | Passed | `e2e/screenshots/v2-desktop-prism-tools.png`, `e2e/screenshots/v2-mobile-prism-tools.png` |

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
| Repo Privacy | Verified | `flashvenkat/SkillSathi` remains `PRIVATE` |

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
