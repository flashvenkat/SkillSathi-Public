# SkillSathi 2.0 — Release Candidate Report & Launch Plan

**Date**: December 25, 2026  
**Local Branch**: `feat/skillsathi-2` (private `master` @ `cebc6bf`, public `SkillSathi-Public` @ `6d18113`, and Render Free remain untouched until approval)  
**Deadline Target**: December 29, 2026, 21:00 IST

---

## 1. Reconciled Indus Credits & Usage (Verified Read-Only)

| Metric | Value | Notes |
| --- | --- | --- |
| Initial credit grant | **`₹1,100.00`** | Free / Pay As You Go (`Credits never expire`) |
| Total org spend (`Nov 26 – Dec 25, 2026`) | **`₹212.59`** | `₹212.05` Sarvam API + `₹0.50` Document AI + `₹0.04` rounding/105B |
| `Sarvam translate v1 formal` | **`₹210.96`** | `105.5K chars` (`₹2.00 / 1,000` chars exact) |
| `Doc ai · Digitisation API` | **`₹0.50`** | `1` page PDF (`200 completed`, ZIP downloaded & verified) |
| `Transliterate Real-time` | **`₹0.02`** | `12 chars` |
| Prior spend before Option C | `₹28.23` | `₹1.09` v1 + `₹27.14` Phase A & B (Tamil) |
| **Actual Option C spend** | **`₹184.36`** | Strictly under **`₹190.00` cap** (`₹5.64` headroom) |
| Pre-settlement balance (11:35 UTC) | `908.80 Credits` | `21.39` credits still pending settlement |
| **Final settled balance (11:40 UTC)** | **`887.41 Credits`** | **Exact match**: `1,100.00 - 212.59 = 887.41` (`0.00` discrepancy) |

Usage chart window observed: `Nov 26, 2026 - Dec 25, 2026` (`Dec 25, 8 AM` to `Dec 25, 4 PM`).

---

## 2. Leaderboard Evidence Summary (Honest & Verified)

- **7 Distinct Live-Verified Sarvam Products** (zero double-counting):
  1. `saaras:v4` (Saaras STT — browser WebM/Opus → 16 kHz mono PCM WAV)
  2. Sarvam's latest TTS model (env-configured isolated Python bridge)
  3. `sarvam-105b-conversations` (Sarvam 105B evaluation + grounded lesson generation)
  4. `sarvam-prism` (`POST /v2/systemone` — caught `chmod 777` misconception live at `96.5%`, `594 ms`)
  5. `sarvam-translate:v1` (`POST /translate` — code-masked translation across 8 Indic languages)
  6. Document AI (`POST /doc-ai/v1/job/parse` → `/status` → `/download-url` — `200 completed`, ZIP extracted verbatim)
  7. Token Factory Embeddings (`embeddinggemma-2` — `4 × 768`-dim vectors live)
  - *Not counted as separate products*: Language ID (`/text-lid`), Transliteration (`/transliterate`).
- **10 Indian Languages + English**: `en, hi, te` (verified) + `ta, kn, ml, mr, bn, gu, pa, or (od-IN)` (`146/146` strings each, `88/88` critical technical tokens preserved verbatim, `16` stray boundary fences + `1` Odia `ପାକେଟ୍ → ପ୍ୟାଡ୍‌ଲକ୍` phrasing fix applied locally at `₹0`).
- **109/109 Automated Tests Passed**: `97` Vitest (`20` files) + `12` Playwright desktop/mobile E2E tests (`22` screenshots across all 11 languages, zero horizontal overflow).

---

## 3. New 119-Second Demo Video Storyboard (`1080p`, `16:9`)

| Time | Duration | Screen / Action | Narration Key Points |
| --- | --- | --- | --- |
| `0:00–0:10` | `10s` | Landing Dashboard (`EN`) → quick switch to `தமிழ்` → `മലയാളം` → `ଓଡ଼ିଆ` | "SkillSathi 2.0: one open-source AI learning coach for **10 Indian languages plus English**, powered by **7 live-verified Sarvam products**." |
| `0:10–0:24` | `14s` | Open **Study Studio** → upload/load Linux cheat sheet PDF note → click **Analyze & Find Gaps** | "Upload any study note via **Sarvam Document AI**. **Token Factory Embeddings** (`embeddinggemma-2`) map cited concepts (`[Note §1]`) and highlight knowledge gaps." |
| `0:24–0:36` | `12s` | Click **Generate Lesson & Quiz** → **Launch in SkillSathi Loop** | "**Sarvam 105B** builds a source-cited personalized lesson, 3-part rubric, and deterministic 5-question quiz—isolated from built-in verified mastery counts." |
| `0:36–0:52` | `16s` | Switch to **Linux Permissions** lesson in **Tamil / Kannada / Odia** → interact with `640 → 600` preset sync | "**Sarvam Translate** with `__CODE_N__` masking translates all lessons while keeping `chmod`, `eval()`, and URLs intact. Zero shell commands are ever executed." |
| `0:52–1:12` | `20s` | Open **Teach-Back** → record short voice sample (PCM WAV waveform) → editable transcript → click **Listen** | "Consent-gated **Saaras STT** transcribes browser audio cleanly, paired with **Sarvam's latest TTS model** for on-demand narration." |
| `1:12–1:30` | `18s` | Type `"Always use chmod 777 because it is safe"` → click **Prism Check** | "**Sarvam Prism** catches the `chmod 777` misconception live at `96.5%` confidence and coaches the learner before mastery is awarded." |
| `1:30–1:46` | `16s` | Fix explanation → evaluate (`100/100`) → answer **5/5 quiz** (`100%` progress bar) | "Deterministic rubric ID validation (`0/33/67/100`) + deterministic quiz grading guarantee honest, hallucination-free scores." |
| `1:46–1:59` | `13s` | **Mastery & Review Schedule** (demo vs live vs custom badge) → end card with live URL, GitHub & `109/109` tests | "Adaptive spaced review schedules (`0d / 1-3-7d / 5-14-30d`). Try SkillSathi live, explore the MIT code, and build for India." |

*Total*: **`119 seconds`** (`1:59`, fits strict `<= 120s` limits). Keep all access codes, `.env.local`, and confidential preview identifiers off-screen.

---

## 4. Optional 8th Product Research — Sarvam Voice Agents (Samvaad)

Verified from official documentation (`docs.sarvam.ai`):

- **Product Fit**: Real-time interactive multilingual voice tutoring ("Viva Exam Mode") where learners answer rapid-fire oral questions on Linux, Python, or phishing URLs in Indian languages.
- **Official SDKs / Channels**:
  - Browser SDK: `@sarvam/voice-agents-sdk/browser` (`ConversationAgent` with native mic capture)
  - Embed Widget: `@sarvam/voice-agents-embed`
  - Python SDK: `sarvam-conv-ai-sdk` (`AsyncSamvaadAgent`)
  - Analytics REST API: `/api/analytics/v1/{org_id}/{workspace_id}/{app_id}` (`X-API-Key` header)
- **Security Requirement**: Keep API keys strictly server-side; proxy WebSocket sessions through a backend token/relay endpoint—never ship keys in browser code.
- **Recommendation**: Treat as an **optional post-RC sprint** (only if time & Indus budget allow after publishing v2). Do **not** count Voice Agents toward the current leaderboard tally unless a real agent is built and live-verified.

---

## 5. Non-Destructive Public Repo Update Plan (Preserving `6d18113`)

Do **not** force-push or overwrite `flashvenkat/SkillSathi-Public` history (`6d18113`). Instead, after explicit owner approval:

```bash
# 1. Clone public repo cleanly into a separate staging folder
git clone https://github.com/flashvenkat/SkillSathi-Public.git /tmp/ss-pub-update
cd /tmp/ss-pub-update

# 2. Overlay ONLY audited files from submission-assets/public-release-v2/ (keep .git intact!)
# 3. Verify zero untracked secrets, run git diff --stat
# 4. Commit genuinely on top of 6d18113:
git add -A
git commit -m "Release SkillSathi 2.0: 7 Sarvam products, 10 Indian languages + EN, Study Studio"
git push origin main
```

---

## 6. Render Free Deployment Update Plan (Live Disabled Publicly)

- Keep Render Free service `skillsathi-c4zs` on `$0/mo` plan.
- Verify environment variables **before** redeploy:
  - `SARVAM_LIVE_ENABLED=false` (mandatory on public demo)
  - `SARVAM_KILL_SWITCH=false`
  - `SARVAM_API_KEY` omitted publicly (or protected behind `DEMO_ACCESS_CODE` + `DEMO_SESSION_SECRET` only during approved recording windows)
- After approved push to private `flashvenkat/SkillSathi` `master`, trigger manual deploy on Render, wait for `/api/health` → `200`, and verify anonymously:
  - `mode: "demo"`, `isLive: false`, `tts: "sarvam-latest-tts"`, `liveVerified` lists 7 products, `supportedPlatformLanguages.length === 11`, zero confidential IDs.
