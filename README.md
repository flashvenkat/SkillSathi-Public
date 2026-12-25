# SkillSathi

A multilingual AI technical learning coach for Indian students, supporting **10 Indian languages + English** (**Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia**, and **English**).

Built for the **Sarvam Year-End Hackathon 2026** (Track: *Learn a New Skill*).

- **Live Demo (Render Free — Demo Mode)**: [https://skillsathi-c4zs.onrender.com](https://skillsathi-c4zs.onrender.com) (`SARVAM_LIVE_ENABLED=false`)
- **Public Sanitized Repository**: [https://github.com/flashvenkat/SkillSathi-Public](https://github.com/flashvenkat/SkillSathi-Public) *(v1 release live; v2 release candidate prepared locally)*
- **Verified Demo Video (v1)**: [https://youtu.be/mNYuTo9sFVA](https://youtu.be/mNYuTo9sFVA) (`119.00s`, `1080p`, `30 fps`, `H.264 + AAC`)

## What's New in SkillSathi 2.0 (Release Candidate)

- **7 Distinct Live-Verified Sarvam Products** (plus 2 supporting utilities not double-counted):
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
  Upload["Study Notes / Built-in Labs"] -->|"POST /api/notes/parse"| DocAI["Document AI (PDF/Image)"]
  Upload -->|"POST /api/notes/analyze"| Emb["Token Factory Embeddings (embeddinggemma-2)"]
  Emb -->|"POST /api/notes/generate-lesson"| Gen["Sarvam 105B Grounded Lesson + 5-Q Quiz"]
  Gen -->|"POST /api/translate (code-masked)"| Tr["Sarvam Translate (10 Indic Langs + EN)"]
  Tr --> Teach["Voice Teach-Back (Saaras STT + Sarvam TTS)"]
  Teach -->|"POST /api/prism-evaluate"| Prism["Sarvam Prism (noul/choice/score)"]
  Prism --> Det["Deterministic Mastery (0/33/67/100 + Review)"]
```

## Screenshots (Desktop `1280×800` & Mobile `390×844`)

- **Dashboard & Core Flow**: [`desktop-dashboard.png`](./e2e/screenshots/desktop-dashboard.png) · [`desktop-dashboard-hi.png`](./e2e/screenshots/desktop-dashboard-hi.png) · [`desktop-dashboard-te.png`](./e2e/screenshots/desktop-dashboard-te.png) · [`mobile-dashboard.png`](./e2e/screenshots/mobile-dashboard.png) · [`desktop-lesson-playground.png`](./e2e/screenshots/desktop-lesson-playground.png) · [`desktop-quiz.png`](./e2e/screenshots/desktop-quiz.png) · [`desktop-mastery.png`](./e2e/screenshots/desktop-mastery.png)
- **SkillSathi 2.0 (Study Studio & Prism)**: [`v2-desktop-study-studio.png`](./e2e/screenshots/v2-desktop-study-studio.png) · [`v2-mobile-study-studio.png`](./e2e/screenshots/v2-mobile-study-studio.png) · [`v2-desktop-prism-tools.png`](./e2e/screenshots/v2-desktop-prism-tools.png) · [`v2-mobile-prism-tools.png`](./e2e/screenshots/v2-mobile-prism-tools.png)
- **11-Language Set (`22` screenshots)**: `e2e/screenshots/lang-{en,hi,te,ta,kn,ml,mr,bn,gu,pa,or}-{desktop,mobile}.png` (e.g., [`lang-ta-desktop.png`](./e2e/screenshots/lang-ta-desktop.png) · [`lang-ml-desktop.png`](./e2e/screenshots/lang-ml-desktop.png) · [`lang-kn-mobile.png`](./e2e/screenshots/lang-kn-mobile.png) · [`lang-bn-mobile.png`](./e2e/screenshots/lang-bn-mobile.png) · [`lang-or-desktop.png`](./e2e/screenshots/lang-or-desktop.png))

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

## Verified Evidence (SkillSathi 2.0 RC)

- **`109/109` automated tests passed** (`97` Vitest across `20` files + `12` Playwright desktop & mobile E2E tests; [TEST_REPORT.md](./TEST_REPORT.md))
- **7/7 distinct Sarvam products verified live** against Indus APIs (`₹212.59` cumulative org spend reconciled exactly to **`887.41 Credits left`** out of `₹1,100.00` grant; zero automatic retries; `SARVAM_LIVE_ENABLED=false` restored)
- **`88/88` critical technical tokens preserved** verbatim across all 8 AI-translated packs (`1,168` strings total, zero leaked placeholders/fences)
- **Client bundle & sanitized package audit**: `CLIENT_BUNDLE_HITS=0`, `AUDIT_HITS=0` (MIT `LICENSE` preserved for original code)

## Known Limitations & Roadmap

- **Limitations**: In-memory rate limiting is single-instance (not a hard global quota in multi-instance serverless hosting); Render Free sleeps after inactivity and ephemeral disk resets file-backed counters on restart; AI-translated packs carry an honest badge and benefit from native-speaker review; review intervals (`0d / 1-3-7d / 5-14-30d`) are proposed product defaults, not scientifically validated outcomes.
- **Optional 8th Product Roadmap**: **Sarvam Voice Agents (Samvaad)** real-time voice tutoring via `@sarvam/voice-agents-sdk/browser` + server-proxied WebSocket auth (see [RELEASE_CANDIDATE_2_0.md](./RELEASE_CANDIDATE_2_0.md)).

## Docs

- [RELEASE_CANDIDATE_2_0.md](./RELEASE_CANDIDATE_2_0.md) — 119s demo storyboard, Voice Agents evaluation, Indus reconciliation, public repo & Render Free update checklist
- [V2_PROGRESS.md](./V2_PROGRESS.md) — SkillSathi 2.0 milestone & live verification log
- [SUBMISSION_KIT.md](./SUBMISSION_KIT.md) — Hackathon copy & submission checklist
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) — Docker & free container hosting guide
- [SARVAM_INTEGRATION.md](./SARVAM_INTEGRATION.md) — Adapter contracts & credit protection
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System architecture & security guarantees
- [TEST_REPORT.md](./TEST_REPORT.md) — Full test & security audit report
