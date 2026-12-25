# SkillSathi

A multilingual technical learning coach for Indian students, supporting **English**, **Hindi (हिन्दी)**, and **Telugu (తెలుగు)**.

Built for the **Sarvam Year-End Hackathon 2026** (Track: *Learn a New Skill*).

- **Live Demo (Render Free — Demo Mode)**: [https://skillsathi-c4zs.onrender.com](https://skillsathi-c4zs.onrender.com) (`SARVAM_LIVE_ENABLED=false`)
- **Public Repository**: [https://github.com/flashvenkat/SkillSathi-Public](https://github.com/flashvenkat/SkillSathi-Public) *(clean public release; see [LICENSE](./LICENSE))*

## Feature Overview

- **3 Complete Multilingual Modules (EN / HI / TE)**:
  1. **Linux File Permissions & `chmod`** (`rwx`, `u/g/o`, symbolic & numeric notation, secret file `600` vs team config `640`, directory `w+x` rule) + **Interactive Linux Permission Playground**.
  2. **Python Input Validation & Safe Parsing** (explicit `int()`/`ValueError`, domain bounds, allowlists, `json.loads()` vs `eval()`) + **Interactive Python Validation Simulator**.
  3. **Phishing URL Recognition** (registrable domain vs subdomains, `@` userinfo trick, typosquatting, HTTPS misconception) + **Phishing URL Inspection Lab**.
- **Voice & Typed Teach-Back**: Consent-gated microphone recording (30s cap, Web Audio waveform), editable transcripts, on-demand TTS using **Sarvam's latest TTS model**, and structured 3-part rubric feedback with deterministic `0 / 33 / 67 / 100` scoring.
- **Deterministic 5-Question Quiz & Adaptive Review**: Localized explanations and proposed product-default review scheduling (`0d` relearn, `1/3/7d` consolidate, `5/14/30d` mastered).

## Architecture

```mermaid
flowchart LR
  Browser["Next.js Client (EN/HI/TE + Playgrounds + LocalStorage)"] -->|"POST /api/stt"| SttRoute["/api/stt (Zod + Rate Limit)"]
  Browser -->|"POST /api/evaluate"| EvalRoute["/api/evaluate (Zod + Rate Limit)"]
  Browser -->|"POST /api/tts"| TtsRoute["/api/tts (Zod + Rate Limit)"]
  SttRoute -->|"saaras:v4 (15s timeout)"| SarvamStt["Sarvam STT API"]
  EvalRoute -->|"sarvam-105b-conversations (20s)"| SarvamChat["Sarvam V2 Chat API"]
  EvalRoute -->|"Deterministic Rubric Scorer (0/33/67/100)"| DemoFallback["Demo Heuristic Fallback"]
  TtsRoute -->|"Bounded Spawn (max 2, 90s)"| PyBridge["scripts/tts_bridge.py (.venv)"]
  PyBridge -->|"Sarvam's latest TTS model (500-char cap)"| SarvamTts["Sarvam TTS Service"]
```

## Screenshots (Desktop `1280×800` & Mobile `390×844`)

- **Dashboard (EN / HI / TE)**: [`desktop-dashboard.png`](./e2e/screenshots/desktop-dashboard.png) · [`desktop-dashboard-hi.png`](./e2e/screenshots/desktop-dashboard-hi.png) · [`desktop-dashboard-te.png`](./e2e/screenshots/desktop-dashboard-te.png) · [`mobile-dashboard.png`](./e2e/screenshots/mobile-dashboard.png)
- **Interactive Lesson & Playground**: [`desktop-lesson-playground.png`](./e2e/screenshots/desktop-lesson-playground.png) · [`mobile-lesson-playground.png`](./e2e/screenshots/mobile-lesson-playground.png)
- **Teach-Back & Voice Tutor**: [`desktop-teachback.png`](./e2e/screenshots/desktop-teachback.png) · [`mobile-teachback.png`](./e2e/screenshots/mobile-teachback.png)
- **Quiz & Mastery Schedule**: [`desktop-quiz.png`](./e2e/screenshots/desktop-quiz.png) · [`mobile-quiz.png`](./e2e/screenshots/mobile-quiz.png) · [`desktop-mastery.png`](./e2e/screenshots/desktop-mastery.png) · [`mobile-mastery.png`](./e2e/screenshots/mobile-mastery.png)

## Reproducible Installation

```bash
npm install
python -m venv .venv-sarvam-tts
# Windows: .\.venv-sarvam-tts\Scripts\pip install -r requirements-tts.txt
# Linux/macOS: ./.venv-sarvam-tts/bin/pip install -r requirements-tts.txt
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). For Docker deployment, see [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md).

## Verified Evidence

- **50/50 Vitest unit & API tests** passed ([TEST_REPORT.md](./TEST_REPORT.md))
- **6/6 Playwright E2E tests** passed (desktop + mobile, EN/HI/TE)
- **11/11 live Sarvam API checks** passed across English, Hindi, and Telugu (zero automatic retries; `SARVAM_LIVE_ENABLED=false` restored)
- **`589 MB` non-root Docker image** (`uid=1001(nextjs)`, Docker `HEALTHCHECK` = `healthy`)

## Known Limitations & Future Roadmap

- **Current Limitations**: In-memory rate limiting is single-instance only (not a global serverless quota); technical English loanwords like `Linux` can be transcribed phonetically in HI/TE STT (mitigated by editable transcripts); review intervals are proposed product defaults, not scientifically validated outcomes; free-tier hosts sleep after inactivity.
- **Future Roadmap**: Persistent Python TTS sidecar for lower cold-start latency, Redis-backed global rate limiting, additional modules (SQL injection basics, Git workflows, HTTP status codes), and optional Tamil/Bengali/Marathi localization.

## Demo Video

- **Final Demo Video**: Prepared at `119.00s` (`1920�1080`, `30 fps`, `H.264 + AAC`) demonstrating EN/HI/TE localization, interactive labs, genuine live Sarvam STT, live TTS audio, live AI evaluation (`100/100`), 5-question quiz (`5/5`), and adaptive mastery. *(Video URL to be attached upon submission.)*
- **Verification Note**: The latest Telugu browser-to-WAV STT pipeline check used English sample audio because no local Telugu speech WAV was available on disk during the capped 3-request verification run; native Telugu speech STT accuracy was verified earlier in Phase 8.

## License & Third-Party Notices

Original SkillSathi code is licensed under the [MIT License](./LICENSE). Third-party dependencies, fonts (Noto Sans / Devanagari / Telugu), and external services remain under their own respective licenses and terms.

## Docs

- [SUBMISSION_KIT.md](./SUBMISSION_KIT.md) — Hackathon description, demo storyboard, 3-minute script & live evidence
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) — Free container hosting comparison & Docker setup
- [SARVAM_INTEGRATION.md](./SARVAM_INTEGRATION.md) — Adapter contracts & credit protection
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System layout & security guarantees
- [TEST_REPORT.md](./TEST_REPORT.md) — Verification & security audit report
