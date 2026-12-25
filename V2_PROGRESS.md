# SkillSathi 2.0 — Enhancement Progress (`feat/skillsathi-2`)

**Base Release Preserved**: `cebc6bf` (private `master` & Render Free `dep-dcmve6ui0phs73e6bcqg`)  
**Public Release Preserved**: https://github.com/flashvenkat/SkillSathi-Public (`6d18113`)  
**Live App (Demo Mode)**: https://skillsathi-c4zs.onrender.com  
**Verified YouTube Demo**: https://youtu.be/mNYuTo9sFVA

## Honest Leaderboard Product Tally

| Category | Products | Status |
| --- | --- | --- |
| **Live-Verified (7)** | **Saaras STT** (`saaras:v4`), **Sarvam TTS** (env-configured latest model), **Sarvam 105B** (`sarvam-105b-conversations`), **Sarvam Prism** (`/v2/systemone`), **Sarvam Translate** (`/translate`), **Document AI** (`/doc-ai/v1/job/parse` → `/status` → `/download-url`), **Token Factory Embeddings** (`embeddinggemma-2`, `/v2/embeddings`) | All 7 verified live against Indus APIs! |
| **Supporting Utilities (NOT counted as separate products)** | Language ID (`/text-lid`), Transliteration (`/transliterate`) | Built cleanly as helper utilities inside Teach-Back |
| **Optional 8th Product** | Voice Agents (in-browser multi-turn STT→105B→TTS or Samvaad) | Optional future phase |

## Day 1 — Dec 25, 2026 (Offline Implementation Complete)

- [x] Created enhancement branch `feat/skillsathi-2` from `cebc6bf` (`master` untouched).
- [x] Added **11-language registry** (`src/lib/languages.ts`: `en, hi, te, ta, kn, ml, mr, bn, gu, pa, or` → Odia mapped to `od-IN`) and **7 lazy-loaded variable Google Noto fonts** (`preload: false`, Marathi reuses Devanagari).
- [x] Implemented **Sarvam Prism** (`src/lib/sarvam/prism.ts` + `/api/prism-evaluate`) with `noul` rubric checks feeding deterministic `0/33/67/100` scoring, `choice` misconception coaching, and `score` clarity band (`0–3`).
- [x] Implemented **Sarvam Translate** (`src/lib/sarvam/translate.ts` + `/api/translate`) with pure-TS `__CODE_N__` technical token masking (`chmod`, `int()`, `ValueError`, URLs).
- [x] Implemented supporting **LID** (`/api/lid` + offline Unicode script detector) and **Transliteration** (`/api/transliterate` — zero fake output in demo mode).
- [x] Prepared Day 2 modules: `src/lib/sarvam/doc-ai.ts` & `src/lib/sarvam/embeddings.ts`.
- [x] Updated `/api/health` to honestly report `liveVerified`, `offlineReadyPendingLive`, `architecturePrepDay2`, and `supportingUtilitiesNotCounted` with zero confidential model/speaker/SDK IDs.
- [x] Added compact **11-Language Tools & Prism Check** panel inside `TeachBackPanel.tsx`.
- [x] Added verified YouTube URL (`https://youtu.be/mNYuTo9sFVA`) to `README.md`.
- [x] Passed **`70` automated tests** (`62` Vitest / `14` files + `8` Playwright desktop & mobile E2E tests), `lint`, `typecheck`, standalone `next build`, and confidentiality scans (`NEW_FILES_CONFIDENTIAL_HITS=0`, `CLIENT_BUNDLE_CONFIDENTIAL_HITS=0`).
- [ ] **Indus Credit Inspection**: Browser tab paused for user control; credit balance remains to be confirmed by owner before any Day 2+ live API calls or batch translations.

## Day 2 — Dec 26, 2026 (Study Studio Offline Implementation Complete)

- [x] Committed Day 1 checkpoint locally (`be82f91` on `feat/skillsathi-2`).
- [x] Implemented complete **Study Studio** workflow:
  - Client-safe sample notes (`src/lib/study-samples.ts`), pure-TS chunker/concept/gap/lesson engine (`src/lib/study-studio.ts`).
  - Protected routes: `/api/notes/parse` (PDF/PNG/JPEG Document AI + local `.txt`/`.md` + offline samples), `/api/notes/analyze` (Token Factory `embeddinggemma-2` + lexical cosine demo fallback), `/api/notes/generate-lesson` (Sarvam 105B + deterministic source-cited demo fallback).
  - Full UI (`src/components/StudyStudio.tsx`) integrated into `src/app/page.tsx` launching generated lessons straight into `LessonViewer → TeachBackPanel (Voice + Prism) → QuizPanel → ProgressDashboard`.
- [x] Added dry-run code-masked translation planner (`scripts/translate-lessons.ts`): measured **`146` EN strings**, **`11,102` source chars/language**, **`88,816` chars across 8 new Indian languages** (`ta, kn, ml, mr, bn, gu, pa, or → od-IN`), **`100` masked technical tokens verified** (`maskRoundTripAllPassed: true`, `₹0`).
- [x] Added `src/lib/locales/registry.ts` displaying honest `Verified ✓` (EN/HI/TE) vs `Translate-ready` (8 Indic langs) readiness matrix.
- [x] Passed **`79` automated tests** (`69` Vitest / `16` files + `10` Playwright E2E desktop & mobile), `lint` (0 warnings), `typecheck`, standalone `next build` (`2.4s`), `npm audit --omit=dev --audit-level=critical` (`AUDIT_EXIT=0`, zero new deps), and `BUNDLE_HITS=0`.

## Day 3 Preparation — Dec 25, 2026 (Complete Offline, Awaiting Live Approval)

- [x] Committed Day 2 checkpoint locally (`8316972` on `feat/skillsathi-2`).
- [x] Fixed desktop nav tab truncation (`"4. Mastery & Review"` → `"4. Mastery"`, concise HI/TE equivalents).
- [x] Polished `StudyStudio.tsx` (`aria-live="polite"`, `Clear Notes` button, mobile `title` tooltips, `COVERED`/`GAP` guidance).
- [x] **Real E2E bug caught & fixed:** `/api/prism-evaluate` and `/api/evaluate` now accept strictly validated `customLesson` payloads (`validateLesson()`) for `custom-*` Study Studio lessons without storing learner notes on the server.
- [x] Created guarded `scripts/smoke-test-v2.ts` (requires `SARVAM_LIVE_ENABLED=true` + `SARVAM_API_KEY` + `--confirm-live-v2`; hard cap **`15` HTTP requests**, accounting explicitly for Document AI upload + polling + download, zero automatic retries).
- [x] Passed **`102/102` automated tests** (`92` Vitest across `18` files + `10` Playwright desktop & mobile E2E tests), `lint` (0 warnings), `typecheck`, standalone `next build` (`2.8s`).
- [x] Built & audited sanitized zero-history package `submission-assets/public-release-v2/` (**`125` files, `0` real confidential/secret hits**, `CLIENT_BUNDLE_HITS=0`, MIT `LICENSE` preserved).

## Exact 88,816-Character Translation Cost Calculation (`ta, kn, ml, mr, bn, gu, pa, or`)

- **Indus Balance Verified (Read-Only, Dec 25, 2026):** **`1,098.91 Credits`** (`₹1 = 1 credit`, excl. GST; `₹1.09` org spend Nov 26–Dec 25; **`Credits never expire`**; Free / Pay As You Go; ALL 5 services enabled!).
- Measured by `npx tsx scripts/translate-lessons.ts`: **`146` EN strings**, **`11,102` chars/lang** × **`8` new langs** = **`88,816` billable source chars** (`100` masked technical tokens verified!).
- **Scenario A (Indus REST Translate `/pricing/buy-credits`: `₹2.00 / 1,000` chars):** `88.816 × ₹2.00` = **`₹177.63 INR`** *(16% of balance, excl. GST)*.
- **Scenario B (Conservative Model Catalogue ceiling: `₹5.00 / 1,000` chars):** `88.816 × ₹5.00` = **`₹444.08 INR`** *(40% of balance, excl. GST)*.
- **Scenario C (1-language pilot, Tamil `ta-IN`, `11,102` chars):** **`₹22.20 INR`** (at `₹2/1k`) to **`₹55.51 INR`** (at `₹5/1k`).
- **Token Factory Embeddings (`embeddinggemma-2`) Verified Rate:** **`₹2.00 / 1M` input tokens**, **`₹0` output**.

## Bounded Live Verification Plan (`scripts/smoke-test-v2.ts`, Max `15` HTTP Requests, Zero Retries)

| # | Product / Check | HTTP Requests | Est. Cost (INR) |
| --- | --- | --- | --- |
| 1 | **Sarvam Prism** (`/v2/systemone`) — 3 calls (EN, EN/HI, `chmod 777` misconception) | `3` | `~₹0.01` |
| 2 | **Sarvam Translate** (`/translate`) — 3 calls (`ta-IN`, `bn-IN`, `od-IN`, code-masked) | `3` | `~₹0.02–₹1.50` *(verify Indus REST rate)* |
| 3 | **Token Factory Embeddings** (`embeddinggemma-2`) — 1 batch (4 short inputs) | `1` | `< ₹0.05` *(verify Indus rate)* |
| 4 | **Document AI** (`/doc-ai/v1/job/parse`) — 1 upload + up to 3 polls + 1 download (1-page PDF) | `<= 5` | `₹0.50` |
| 5 | **Sarvam 105B Lesson Gen** (`/v2/chat/completions`) — 1 grounded summary | `1` | `~₹0.04` |
| 6 | **LID + Transliteration** utilities (optional sanity check) | `2` | `~₹0.25` |
| **Total** | **Hard Cap (zero automatic retries)** | **`<= 15`** | **`<= ₹3.00 INR` (excl. 8-lang batch)** |

| # | Product / Check | Calls | Est. Input | Est. Cost (INR) |
| --- | --- | --- | --- | --- |
| 1 | **Sarvam Prism** (`/v2/systemone`) — EN + EN/HI + chmod 777 misconception | 3 | ~2.5k tokens | `~₹0.01` |
| 2 | **Sarvam Translate** (`/translate`) — `ta-IN`, `bn-IN`, `od-IN` w/ code mask | 3 | ~300 chars | `~₹0.02–₹1.50` *(verify Indus REST rate)* |
| 3 | **Document AI** (`/doc-ai/v1/job/parse`) — 1-page sample PDF | 1 | 1 page | `₹0.50` |
| 4 | **Token Factory Embeddings** (`embeddinggemma-2`) — query + 3 chunks | 1 | ~200 tokens | `< ₹0.05` *(verify Indus rate)* |
| 5 | **Sarvam 105B Lesson Gen** (`/v2/chat/completions`) — 1 short note | 1 | ~1.5k tokens | `~₹0.04` |
| 6 | **LID + Transliteration** utilities (optional sanity check) | 2 | ~150 chars | `~₹0.25` |
| **Total** | **9–11 bounded requests (`max_retries=0`)** | **11** | — | **`< ₹3.00 INR`** |

*(Optional full 8-language static batch: `88,816` chars — hold until REST `/translate` billing rate is confirmed in Indus Dashboard!)*

## Option C — Complete 11-Language Expansion & Doc AI E2E (Complete, Dec 25, 2026)

- [x] **Document AI E2E verified**: Job `01a2acf1-5a4f-73b3-a5f4-63320e5fa435` polled via `GET /doc-ai/v1/job/{id}/status` (`200 completed`), downloaded via `GET /doc-ai/v1/job/{id}/download-url` (ZIP `1,314` bytes), extracted `sample-study-note.md` matching PDF verbatim. Updated `src/lib/sarvam/doc-ai.ts` with `getDocAiStatusUrl` & `getDocAiDownloadUrl`.
- [x] **Tamil reused (₹0 re-translation)**: Preserved `src/lib/locales/ta.json` (`146/146`, `0` token issues).
- [x] **Remaining 7 Indian languages translated** using compact `\n<<<S>>>\n` delimiter (`56` requests, `86,408` source chars, zero retries):
  - `kn` (`kn-IN`), `ml` (`ml-IN`), `mr` (`mr-IN`), `bn` (`bn-IN`), `gu` (`gu-IN`), `pa` (`pa-IN`), `or` (`od-IN`) — **every pack `146/146` strings, `0` token issues, `0` mismatch batches**.
  - Cleaned 16 stray batch-boundary markdown triple-backtick fences (`kn`: 6, `bn`: 2, `pa`: 8) locally at ₹0; `0` remaining artifacts across all `1,168` strings.
- [x] **Verified Indus Billing & Usage (Read-Only)**:
  - Total org spend: **`₹212.59`** (`₹28.23` prior + **`₹184.36` Option C**, strictly under **`190` approved credit cap**; `₹210.96` `sarvam-translate:v1` across `105.5K` chars, `₹0.50` Doc AI `1` page, `₹0.02` Transliterate).
  - Remaining balance: **`887.41 Credits left`** (settled from `908.80`; exact reconciliation `1,100.00 - 212.59 = 887.41`, `Credits never expire`).
- [x] **Full 11-Language UI Integration**:
  - Added `src/lib/locales/loader.ts`, `src/lib/locales/platform-ui.ts`, `src/lib/locales/types.ts`, and `src/lib/mastery-utils.ts`.
  - Wired all 11 languages (`EN/HI/TE` verified + 8 `Sarvam Translate` packs clearly labeled `AI-translated`) into `LanguageSelector`, `LandingDashboard`, `LessonViewer`, `TeachBackPanel`, `QuizPanel`, `ProgressDashboard`, `StudyStudio`, and all 3 playgrounds with dynamic Google Noto font classes and `<html lang>`.
  - Isolated custom untrusted Study Studio lessons (`evaluationTrust: "custom_untrusted"`) so they never contaminate verified built-in mastery counts (`0/3` denominator).
- [x] **Tests & Build**: `lint` (`0` warnings), `typecheck` (`0` errors), **`97` Vitest tests (`20` files)**, standalone `next build` (`3.3s`, `/` `144 kB` / `247 kB` First Load JS), **`12/12` Playwright E2E tests** (`11.0s`), **`22` desktop + mobile screenshots** (`e2e/screenshots/lang-*-desktop.png` & `-mobile.png`), zero horizontal overflow across all 11 languages.
- [x] **Sanitized Package & Safety**: Refreshed `submission-assets/public-release-v2/` (**`164` files, `AUDIT_HITS=0`, `CLIENT_BUNDLE_HITS=0`**, MIT `LICENSE` preserved); verified `SARVAM_LIVE_ENABLED=false` in `.env.local`.
- [ ] **Stopped before**: public GitHub push, Render redeploy, new demo video, or hackathon submission (awaiting owner approval).

## Next Phase — Approval Gate
- Review refreshed `submission-assets/public-release-v2/` & 11-language screenshots → approve public push to `flashvenkat/SkillSathi-Public`, private push, Render Free redeploy, and/or final submission.
