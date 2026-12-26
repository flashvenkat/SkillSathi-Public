# SkillSathi 4.0 — Learning Impact Edition

**Learn in your language. Prove your understanding. Measure real transfer.**

An open-source (MIT) multilingual **adaptive** AI technical learning coach for Indian students, supporting **10 Indian languages + English** (**Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia**, and **English**) with **10/10 live-verified Sarvam AI products**.

Built for the **Sarvam Year-End Hackathon 2026** (Track: *Learn a New Skill*).

- **Live App (Public Demo Mode)**: [https://skillsathi-c4zs.onrender.com](https://skillsathi-c4zs.onrender.com) (`$0/mo` Render Free, `SARVAM_LIVE_ENABLED=false`)
- **Public MIT Source**: [https://github.com/flashvenkat/SkillSathi-Public](https://github.com/flashvenkat/SkillSathi-Public)
- **Demo Video (Official SkillSathi 4.0)**: [https://youtu.be/YucQQGHQ_hk](https://youtu.be/YucQQGHQ_hk) (`109.02s`, `1080p`, `30 FPS`, live Render app + genuine historical Sarvam dubbed Hindi MP4 & Samvaad v3 EN→HI audio)
- **Previous V3 Demo (Historical Evidence)**: [https://youtu.be/heKrdbpNkB8](https://youtu.be/heKrdbpNkB8) (`119s`, `1080p`, `30 FPS`)

---

## 90-Second Judge Quick-Test Guide

1. **Overview → Start 90s Judge Tour** → Launches the inline **Judge Walkthrough Bar** mapping all **10 Sarvam products** to each stage — zero sign-in, zero API keys, `₹0` cost.
2. **Diagnostic Pre-Check (3 Qs)** → Intentionally miss a question (e.g., *Owner / Group / Others*) to watch SkillSathi flag the gap.
3. **Personalized Micro-Lesson & Safe Lab** → Missed concepts display **Focus First (Diagnostic Gap)** highlights. Toggle `640 → 600 → 777` in the zero-execution Linux Lab.
4. **Teach-Back + Prism Misconception Loop** → Try `"Always use chmod 777 because it is safe"` and click **Prism Check** to see calibrated misconception coaching and jump straight to lab remediation (no keyword-stuffing loophole!).
5. **5-Q Quiz → Transfer Check → Learning Impact Report** → Answer **3 new transfer scenarios** and inspect **Diagnostic → Quiz → Transfer** delta, *Concepts Mastered*, *Misconceptions Corrected*, *Remaining Gaps*, and the transparent scoring rule. Toggle **Preview Illustrative Sample** to see the explicit *Not Real Learner Data* disclosure.
6. **AI Lab (`10/10` Sarvam Proof)** → Play the real `15s` live Sarvam dubbed Hindi MP4 and real `48.95s` Samvaad v3 EN→HI MP3, inspect the 10-Product Matrix, and test Dictate → Study Studio.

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

- [JUDGE_RUBRIC_AUDIT.md](./JUDGE_RUBRIC_AUDIT.md) — Independent 5-criterion audit & V4 acceptance tests
- [LEARNING_IMPACT_REPORT.md](./LEARNING_IMPACT_REPORT.md) — Closed-loop design, automated benchmark & honest limitations
- [RELEASE_NOTES_V4.md](./RELEASE_NOTES_V4.md) — SkillSathi 3.0 → 4.0 diff & impact-focused storyboard
- [FINAL_SUBMISSION_CHECKLIST.md](./FINAL_SUBMISSION_CHECKLIST.md) — Pre-submission gates & verified links
- [BUILD_STREAK_EVIDENCE.md](./BUILD_STREAK_EVIDENCE.md) — Dec 25–26 commits & verified `flashvenkat` attribution
- [V3_PROGRESS.md](./V3_PROGRESS.md) — 10/10 live verification log & Samvaad transcript
- [TEST_REPORT.md](./TEST_REPORT.md) — Full test & confidentiality audit report
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System layout & security guarantees
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) — Docker & Render Free setup
- [SARVAM_INTEGRATION.md](./SARVAM_INTEGRATION.md) — Adapter contracts & credit protection
- [SUBMISSION_KIT.md](./SUBMISSION_KIT.md) — Hackathon copy & checklist
