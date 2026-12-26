# SkillSathi 3.0

**Learn in your language. Prove your understanding. Master your skills.**

An open-source (MIT) multilingual AI technical learning coach for Indian students, supporting **10 Indian languages + English** (**Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia**, and **English**) with **10/10 live-verified Sarvam AI products**.

Built for the **Sarvam Year-End Hackathon 2026** (Track: *Learn a New Skill*).

- **Live App (Public Demo Mode)**: [https://skillsathi-c4zs.onrender.com](https://skillsathi-c4zs.onrender.com) (`$0/mo` Render Free, `SARVAM_LIVE_ENABLED=false`)
- **Public MIT Source**: [https://github.com/flashvenkat/SkillSathi-Public](https://github.com/flashvenkat/SkillSathi-Public)
- **Demo Video (SkillSathi 3.0)**: [https://youtu.be/heKrdbpNkB8](https://youtu.be/heKrdbpNkB8) (`119s`, `1080p`, `30 fps`, features genuine live dubbed Hindi video & Samvaad v3 EN→HI audio)

---

## 60-Second Judge Quick-Test Guide

1. **Overview** → See the 3-step guided journey, click **Start Here: Linux File Permissions**, and switch languages (`हिन्दी`, `தமிழ்`, `తెలుగు`, `മലയാളം`, `ଓଡ଼ିଆ`, etc.).
2. **1. Micro-Lesson** → Toggle permissions in the **Linux Permission Playground** (`640 → 600 → 777`). Notice real-time octal/symbolic updates, least-privilege warnings, and zero shell execution.
3. **2. Teach-Back** → Type `"Always use chmod 777 because it is safe"` and click **Prism Check** to see calibrated misconception coaching with human-readable rubric labels (no raw IDs!). Try an incomplete answer to verify the heuristic no longer blindly awards `100/100`.
4. **3. Quiz & 4. Mastery** → Submit the 5-question quiz (styled inline `` `code` `` chips) and land on **4. Mastery**, featuring real **Recommended Next Action** buttons (*Review Micro-Lesson*, *Retry Teach-Back*, *Retake Quiz*) driven strictly by local progress.
5. **AI Lab (`10/10` Sarvam Proof)** →
   - **Dictate Study Notes**: Clean spoken fillers into bulleted Markdown and send directly to **Study Studio**.
   - **Micro-Video Dubbing**: Play the **real `15s` live Sarvam dubbed Hindi MP4** embedded right in the browser!
   - **Viva Voice Tutor**: Play the **real live Samvaad v3 EN→HI/Hinglish audio clip** and inspect the unedited transcript (live calling is cleanly gated on the public demo URL — zero `HTTP 403` dead-ends!).
   - **10-Product Matrix**: Inspect all 10 distinct live-verified products, 2 supporting utilities (not double-counted), and why Sarvam Cowork was intentionally skipped.

---

## Demo Mode vs. Live Verification Disclosure

The public Render Free URL runs in **Demo Mode (`SARVAM_LIVE_ENABLED=false`)** so judges and students can use every lesson, interactive lab, quiz, 11-language pack, and revision scheduler offline at `₹0` without unexpected API errors or exposed keys. All **10 Sarvam integrations** were verified live against authorized Indus APIs under strict budgets:

| # | Sarvam Product | Public Demo Behavior | Verified Live Evidence |
| --- | --- | --- | --- |
| 1 | **Saaras STT** (`saaras:v4`) | Consent-gated mic recorder; safe typed fallback | Browser WebM/Opus → 16 kHz mono PCM WAV (`1,893–2,537 ms`) |
| 2 | **Sarvam's latest TTS model** | Boundary check (`500`-char limit) | Valid RIFF/WAVE audio via isolated Python bridge (`3.1–3.3s`) |
| 3 | **Sarvam 105B** | Strict offline rubric heuristic (`0/33/67/100`) | Live rubric eval + grounded lessons (`636–714 ms`) |
| 4 | **Sarvam Prism** (`/v2/systemone`) | Score-aware heuristic diagnostic | Live `chmod 777` misconception catch (`96.5%`, `594 ms`) |
| 5 | **Sarvam Translate** (`sarvam-translate:v1`) | All 8 Indic packs bundled offline (`146/146` each) | `88/88` critical technical tokens preserved verbatim |
| 6 | **Document AI** | Safe Markdown parser + sample notes | Async PDF → status → ZIP extraction (`1,256 ms`) |
| 7 | **Token Factory Embeddings** (`embeddinggemma-2`) | Clean-boundary lexical concept/gap matcher | `768`-dim semantic vectors (`4` chunks live) |
| 8 | **Sarvam Dictate** (`dictate-v1`) | Filler-stripping bulleted study-note cleaner | Live `POST /v2/dictate` (`1,420 ms`, `₹0.07` billed) |
| 9 | **Content Studio Dubbing** | Interactive planner + **playable `15s` live MP4** | `15s` EN→HI MP4 (`303 KB`, `1280×720`, `-21.0 dB` mean) |
| 10 | **Sarvam Voice Agents (Samvaad v3)** | Interactive Demo Viva + **playable live EN→HI MP3** | `48.95s` clear audio (`-19.4 dB`), `4` transcripts, `2` barge-ins |
| — | *LID & Transliterate* | Offline script detector | Supporting utilities (**not double-counted**) |
| — | *Sarvam Cowork* | Intentionally skipped | Hosted low-code OAuth workspace (no embedded runtime API) |

---

## Quick Local Setup

```bash
npm ci
cp .env.example .env.local   # Keeps SARVAM_LIVE_ENABLED=false by default
npm run dev                  # Open http://localhost:3000
```

To run the optional isolated Python TTS bridge or Docker container, see [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) and [SARVAM_INTEGRATION.md](./SARVAM_INTEGRATION.md).

---

## Architecture

```mermaid
flowchart LR
  Dictate["Voice Note (Sarvam Dictate)"] -->|"POST /api/dictate"| Studio["Study Studio / Built-in Labs"]
  Studio -->|"Document AI (PDF/ZIP)"| Emb["Token Factory Embeddings"]
  Emb -->|"Sarvam 105B"| Gen["Grounded Lesson + 5-Q Quiz"]
  Gen -->|"Sarvam Translate (code-masked)"| Langs["10 Indian Langs + EN"]
  Gen -->|"Content Studio Dubbing"| Dub["15s Dubbed Hindi MP4"]
  Langs --> Teach["Teach-Back (Saaras STT + TTS)"]
  Langs --> Viva["Viva Tutor (Samvaad v3 WSS)"]
  Teach -->|"Sarvam Prism"| Mastery["Deterministic Mastery + Revision"]
```

---

## Quality & Security Notes

- **Automated Verification**: Run `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, and `npm run test:e2e` (exact latest results in [TEST_REPORT.md](./TEST_REPORT.md)).
- **Security & Privacy**: `SARVAM_API_KEY` and `SARVAM_VOICE_AGENT_API_KEY` stay strictly server-side (`0` client bundle leaks). Zero raw audio or learner explanations are persisted in `localStorage` or logs. Custom Study Studio rubrics are isolated from verified built-in mastery counts.
- **Known Limitations**: In-memory/file rate limiting is best-effort on single-instance free hosting (use Redis in multi-instance production); Render Free sleeps after inactivity; 8 non-core Indic packs are AI-translated and badged pending native-speaker review; review intervals (`0d / 1-3-7d / 5-14-30d`) are proposed defaults.

---

## Documentation

- [V3_PROGRESS.md](./V3_PROGRESS.md) — 10/10 live verification log, Samvaad transcript & demo storyboard
- [TEST_REPORT.md](./TEST_REPORT.md) — Full test & confidentiality audit report
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System layout & security guarantees
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) — Docker & Render Free setup
- [SARVAM_INTEGRATION.md](./SARVAM_INTEGRATION.md) — Adapter contracts & credit protection
- [SUBMISSION_KIT.md](./SUBMISSION_KIT.md) — Hackathon copy & checklist
