# SkillSathi

A multilingual AI technical learning coach for Indian students, supporting **10 Indian languages + English** (**Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia**, and **English**).

Built for the **Sarvam Year-End Hackathon 2026** (Track: *Learn a New Skill*).

- **Live Demo (Render Free — Demo Mode)**: [https://skillsathi-c4zs.onrender.com](https://skillsathi-c4zs.onrender.com) (`SARVAM_LIVE_ENABLED=false`)
- **Public Sanitized Repository**: [https://github.com/flashvenkat/SkillSathi-Public](https://github.com/flashvenkat/SkillSathi-Public) *(v2 release live; v3 release candidate prepared locally)*
- **Verified Demo Video (v1)**: [https://youtu.be/mNYuTo9sFVA](https://youtu.be/mNYuTo9sFVA) (`119.00s`, `1080p`, `30 fps`, `H.264 + AAC`)

## SkillSathi 3.0 AI Lab (`feat/skillsathi-3` — `10/10` Sarvam Products Live-Verified)

Builds on the 7 live-verified V2 products with 3 new live-verified Sarvam integrations and full Document AI async ZIP extraction:
- **Sarvam Dictate** (`POST /v2/dictate`, **Live-Verified**) — Voice-to-Notes studio with custom technical vocabulary, filler cleanup, and one-click handoff to Study Studio (`1,420 ms`, billed `₹0.07`).
- **Content Studio Dubbing API** (`POST /dubbing/jobs`, **Live-Verified**) — Micro-video dubbing planner & live pipeline with hard `editor_flow: false` lock (`₹40/min/lang`) and HTTPS SSRF guards (`15s` EN→HI MP4 downloaded & verified: `303,990` B, `15.00s`).
- **Complete Document AI Lifecycle** (`/api/notes/doc-job`, **Live-Verified**) — Bounded async status polling + pure-Node Central Directory ZIP Markdown extraction with zip-bomb and path-traversal guards (`1,256 ms`).
- **Sarvam Voice Agents (Samvaad)** (**Live-Verified v3**) — **`SkillSathi Viva Tutor`** (`v3`, EN/HI/TE) via single-use server-signed WebSocket URL (`768 ms`, `wss://*.sarvam.ai`, zero permanent keys in browser) + two-way `AudioWorklet` 16 kHz PCM16 streaming (`src/lib/audio/samvaad-browser.ts`). Verified live: `48.95s` clear speech (`-19.4 dB` mean, `-1.0 dB` max), `2` barge-in interrupts, `4` transcripts, and live EN→HI code-mixed `chmod 600` explanation (`₹3.50/min`).
- **Sarvam Cowork**: Researched and intentionally skipped (no embedded learner runtime API; see [V3_PROGRESS.md](./V3_PROGRESS.md)).

## What's Included from SkillSathi 2.0 (Live-Verified)

- **7 Core Live-Verified Sarvam Products** (plus 2 supporting utilities not double-counted):
  1. **Saaras STT** (`saaras:v4`) — browser `MediaRecorder` WebM/Opus → 16 kHz mono PCM WAV speech transcription
  2. **Sarvam TTS** (env-configured latest model) — on-demand audio narration (500-char limit, 90s timeout)
  3. **Sarvam 105B** (`sarvam-105b-conversations`) — structured teach-back evaluation & grounded lesson generation
  4. **Sarvam Prism** (`/v2/systemone`) — calibrated `noul` rubric checks, `choice` misconception coaching (caught `chmod 777` at `96.5%` confidence live!), and `0–3` clarity band
  5. **Sarvam Translate** (`sarvam-translate:v1`) — code-masked (`__CODE_N__`) translation powering 8 complete Indian language packs (`ta, kn, ml, mr, bn, gu, pa, or → od-IN`)
  6. **Document AI** (`/doc-ai/v1/job/parse` → `/status` → `/download-url`) — PDF/image study note extraction (verified live E2E ZIP + Markdown)
  7. **Token Factory Embeddings** (`embeddinggemma-2`, `/v2/embeddings`) — 768-dim semantic concept search & knowledge-gap discovery
  - *Supporting utilities (not counted as separate products)*: Language ID (`/text-lid`) and Transliteration (`/transliterate`).
- **10 Indian Languages + English**:
  - Core human/verified modules: **English, Hindi (हिन्दी), Telugu (తెలుగు)**
  - Complete `146/146` string AI-translated packs (`Sarvam Translate`, clearly badged in UI): **Tamil (தமிழ்), Kannada (ಕನ್ನಡ), Malayalam (മലയാളം), Marathi (मराठी), Bengali (বাংলা), Gujarati (ગુજરાતી), Punjabi (ਪੰਜਾਬੀ), Odia (ଓଡ଼ିଆ)**
  - Script-aware Google Noto fonts, zero horizontal overflow on desktop (`1280×800`) and mobile (`390×844`), localized notice banners, quizzes, rubrics, and all 3 interactive playgrounds.
- **Study Studio Workflow**: Upload PDF/image/Markdown study notes (or try offline samples) → extract cited concepts & knowledge gaps → generate a grounded micro-lesson, 5-question quiz, and 3-part teach-back rubric. Custom untrusted rubrics (`evaluationTrust: "custom_untrusted"`) are isolated from verified built-in mastery counts.

## Core Learning Modules & Interactive Labs

1. **Linux File Permissions & `chmod`** (`rwx`, `u/g/o`, `600` secrets vs `640` team config, directory `w+x` rule) + **Interactive Linux Permission Playground**.
2. **Python Input Validation & Safe Parsing** (explicit `int()`/`ValueError`, domain bounds, allowlists, `json.loads()` vs `eval()`) + **Interactive Python Validation Simulator**.
3. **Phishing URL Recognition** (registrable domain vs subdomains, `@` userinfo trick, typosquatting, HTTPS misconception) + **Phishing URL Inspection Lab**.

## Architecture

```mermaid
flowchart LR
  Dictate["Voice Note (Sarvam Dictate)"] -->|"POST /api/dictate"| Upload["Study Notes / Built-in Labs"]
  Upload -->|"POST /api/notes/parse & GET /doc-job"| DocAI["Document AI (PDF/ZIP)"]
  DocAI -->|"POST /api/notes/analyze"| Emb["Token Factory Embeddings"]
  Emb -->|"POST /api/notes/generate-lesson"| Gen["Sarvam 105B Lesson + 5-Q Quiz"]
  Gen -->|"POST /api/translate (code-masked)"| Tr["Sarvam Translate (10 Indic + EN)"]
  Gen -->|"POST /api/dubbing (editor_flow=false)"| Dub["Content Studio Dubbing (MP4)"]
  Tr --> Teach["Teach-Back (Saaras STT + Sarvam TTS)"]
  Tr --> Viva["Viva Tutor (Samvaad Signed WSS)"]
  Teach -->|"POST /api/prism-evaluate"| Prism["Sarvam Prism (noul/choice/score)"]
  Prism --> Det["Deterministic Mastery (0/33/67/100 + Review)"]
```

## Screenshots (Desktop `1280×800` & Mobile `390×844`)

- **Dashboard & Core Flow**: [`desktop-dashboard.png`](./e2e/screenshots/desktop-dashboard.png) · [`desktop-dashboard-hi.png`](./e2e/screenshots/desktop-dashboard-hi.png) · [`desktop-dashboard-te.png`](./e2e/screenshots/desktop-dashboard-te.png) · [`mobile-dashboard.png`](./e2e/screenshots/mobile-dashboard.png) · [`desktop-lesson-playground.png`](./e2e/screenshots/desktop-lesson-playground.png) · [`desktop-quiz.png`](./e2e/screenshots/desktop-quiz.png) · [`desktop-mastery.png`](./e2e/screenshots/desktop-mastery.png)
- **SkillSathi 2.0 (Study Studio & Prism)**: [`v2-desktop-study-studio.png`](./e2e/screenshots/v2-desktop-study-studio.png) · [`v2-mobile-study-studio.png`](./e2e/screenshots/v2-mobile-study-studio.png) · [`v2-desktop-prism-tools.png`](./e2e/screenshots/v2-desktop-prism-tools.png) · [`v2-mobile-prism-tools.png`](./e2e/screenshots/v2-mobile-prism-tools.png)
- **SkillSathi 3.0 (AI Lab)**: [`v3-dictate-desktop.png`](./e2e/screenshots/v3-dictate-desktop.png) · [`v3-dictate-mobile.png`](./e2e/screenshots/v3-dictate-mobile.png) · [`v3-viva-desktop.png`](./e2e/screenshots/v3-viva-desktop.png) · [`v3-dubbing-desktop.png`](./e2e/screenshots/v3-dubbing-desktop.png) · [`v3-matrix-desktop.png`](./e2e/screenshots/v3-matrix-desktop.png) · [`v3-matrix-mobile.png`](./e2e/screenshots/v3-matrix-mobile.png)
- **11-Language Set (`22` screenshots)**: `e2e/screenshots/lang-{en,hi,te,ta,kn,ml,mr,bn,gu,pa,or}-{desktop,mobile}.png`

## Reproducible Installation

```bash
npm ci
python -m venv .venv-sarvam-tts
# Install the authorized Sarvam Python SDK matching your account access:
# Windows: .\.venv-sarvam-tts\Scripts\pip install -r requirements-tts.txt
# Linux/macOS: ./.venv-sarvam-tts/bin/pip install -r requirements-tts.txt
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). For Docker deployment, see [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md).

## Verified Evidence (SkillSathi 3.0 Local RC)

- **`119/119` automated tests passed** (`105` Vitest across `22` files + `14` Playwright desktop & mobile E2E tests; [TEST_REPORT.md](./TEST_REPORT.md))
- **10/10 distinct Sarvam products live-verified** against Indus APIs (`₹212.76` settled + `₹10.00` Dubbing pending + `₹7.00` Samvaad across 2 sessions ⇒ `~870.24 Credits left` out of `₹1,100.00` grant; zero automatic retries; `SARVAM_LIVE_ENABLED=false` restored; supporting LID & Transliteration utilities not double-counted).
- **`88/88` critical technical tokens preserved** verbatim across all 8 AI-translated packs (`1,168` strings total, zero leaked placeholders/fences)
- **Client bundle & sanitized package audit**: zero leaked secrets, confidential identifiers, or Samvaad IDs (MIT `LICENSE` preserved for original code)

## Known Limitations & Roadmap

- **Limitations**: In-memory rate limiting is single-instance (not a hard global quota in multi-instance serverless hosting); Render Free sleeps after inactivity and ephemeral disk resets file-backed counters on restart; Samvaad live voice test requires a dedicated `SARVAM_VOICE_AGENT_API_KEY` from `/samvaad/deploy/with-code`; AI-translated packs carry an honest badge and benefit from native-speaker review; review intervals (`0d / 1-3-7d / 5-14-30d`) are proposed product defaults, not scientifically validated outcomes.

## Docs

- [V3_PROGRESS.md](./V3_PROGRESS.md) — SkillSathi 3.0 10-product matrix, live verification log, Cowork verdict & 119s demo storyboard
- [RELEASE_CANDIDATE_2_0.md](./RELEASE_CANDIDATE_2_0.md) — V2 demo storyboard, Indus reconciliation & release plans
- [V2_PROGRESS.md](./V2_PROGRESS.md) — SkillSathi 2.0 milestone & live verification log
- [SUBMISSION_KIT.md](./SUBMISSION_KIT.md) — Hackathon copy & submission checklist
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) — Docker & free container hosting guide
- [SARVAM_INTEGRATION.md](./SARVAM_INTEGRATION.md) — Adapter contracts & credit protection
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System architecture & security guarantees
- [TEST_REPORT.md](./TEST_REPORT.md) — Full test & security audit report
