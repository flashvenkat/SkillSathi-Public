# SkillSathi 9.0 — Final Championship Edition

**Learn in your language. Fix real mistakes. Prove independent mastery.**

An open-source (MIT) multilingual **adaptive** AI technical learning coach for Indian students, supporting **10 Indian languages + English** (**Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia**, and **English**) with **11 historically live-verified Sarvam AI products** (Dec 2026) — including a **programmatic Sarvam Managed Agents (Cowork) study planner** (`src/lib/sarvam/managed-agents.ts`, `/api/cowork/plan`) and a **read-only 3-tool MCP connector** (`/api/mcp`).

> **V9.0 Final Championship Release (Dec 29, 2026 IST):** Warm Indian Learning Atelier design (`Newsreader` serif + parchment/terracotta/forest palette), **compact 4-destination navigation** (`Home`, `Practice`, `Study Studio`, `Progress` — 1 clean row `320px–1920px`), **interactive `chmod 460 → 640` homepage preview**, **plain-language mistake recovery** (`"your chmod 640 owner/group swap"`), **prompt-first Teach-Back**, **accessible `44px` Fix My Mistake touch targets**, **honest Quiz-Pending mastery** (`100/100` Teach-Back alone shows `1/3 checks done` & a capped `33%` ochre bar, `0/3` Verified Mastered), and clean separation between learner practice tools and historical live proofs. Verified across **`231/231` automated tests** (`195` Vitest + `36` Playwright). Public site runs in zero-cost offline `demo` mode (`₹0`, `SARVAM_LIVE_ENABLED=false`).

Built for the **Sarvam Year-End Hackathon 2026** (Track: *Learn a New Skill*).

- **Live App (Public Demo Mode, `₹0`)**: [https://skillsathi-c4zs.onrender.com](https://skillsathi-c4zs.onrender.com) (`SARVAM_LIVE_ENABLED=false`, zero sign-in/keys)
- **Public MIT Source**: [https://github.com/flashvenkat/SkillSathi-Public](https://github.com/flashvenkat/SkillSathi-Public)
- **Official V9.0 Demo Video (`110.63s`, `1080p`, `30 FPS`, narrated, Public)**: [https://youtu.be/d1KNDrrZ8jA](https://youtu.be/d1KNDrrZ8jA)
- **Previous Official Demos (Historical Evidence)**: V8.0 [https://youtu.be/pae7HUn4z_o](https://youtu.be/pae7HUn4z_o) (`114s`) · V7.1 [https://youtu.be/5s6U_TRytRo](https://youtu.be/5s6U_TRytRo) (`109s`) · V6 [https://youtu.be/YsRIRHp-Txw](https://youtu.be/YsRIRHp-Txw) (`101s`) · V5 [https://youtu.be/IsbqOQSk8MI](https://youtu.be/IsbqOQSk8MI) (`112.32s`) · V4 [https://youtu.be/YucQQGHQ_hk](https://youtu.be/YucQQGHQ_hk) (`109.02s`) · V3 [https://youtu.be/heKrdbpNkB8](https://youtu.be/heKrdbpNkB8) (`119s`)
- **Checkpoint 2 Recording (`15.00s` Genuine Hindi Dubbing, `1080p`)**: [https://skillsathi-c4zs.onrender.com/evidence/checkpoint-2-demo.mp4](https://skillsathi-c4zs.onrender.com/evidence/checkpoint-2-demo.mp4)
- **Verified Programmatic Cowork / Managed Agents Proof**: [cowork-managed-agents-v71-verified.json](./public/evidence/cowork-managed-agents-v71-verified.json) · [cowork-agent-verified.png](./public/evidence/cowork-agent-verified.png) *(earlier Indus workspace proof)*

> **Render Free Cold-Start Note & Instant Video Fallback:** The free Render instance spins down after ~15 minutes of inactivity, so the very first visit may briefly display a wake-up screen (`~30–60s`). While it wakes up — or if you prefer a zero-wait overview — watch the official V9.0 narrated walkthrough at [https://youtu.be/d1KNDrrZ8jA](https://youtu.be/d1KNDrrZ8jA) (`110.63s`), or run locally in seconds (`npm ci && npm run dev`, warm responses `< 50 ms`).

---

## 90-Second Judge Quick-Test Guide

1. **Overview → Start learning** (or **For Judges & Reviewers → Start 90s Judge Tour**) → Explore a calm student-first opening screen mapping all **11 live-verified Sarvam products** — zero sign-in, zero API keys, `₹0` cost.
2. **Telugu / Hindi / English Language Switch** → One tap switches UI, lessons, quizzes, and script fonts across **10 Indian languages + English** (commands like `chmod 640` stay in ASCII; 8 AI-translated packs are clearly badged).
3. **Interactive Zero-Execution Labs & Inline Sarvam Proof** → Toggle `640 → 600 → 777` safely in the Linux Lab, test Python validation & phishing URLs, and **play genuine historical Sarvam Hindi dubbing MP4 + Samvaad v3 EN→HI MP3 right inside the app**.
4. **Teach-Back + Selective Misconception Correction** → Try `U1` (`"chmod r=2 w=1 x=4 means everyone gets read and write access with 640."`) or click **Try Telugu example** — Teach-Back persists independently **even before the Quiz** and survives page reload!
5. **5-Q Quiz → Transfer Check → Prove Your Mastery & 7-Day Plan** → Inspect the 7-stage **Prove Your Mastery** evidence chain, generate an adjusted **7-day study plan** (`"Only 15 minutes daily"`, `"Explain today's topic in Telugu"`, `"More practice with my weak concept"`), and open **Cowork Live Evidence ↗** for the verified Managed Agents JSON trace.

---

## Demo Mode vs. Live Verification Disclosure

The public Render Free URL runs in **offline Demo Mode (`SARVAM_LIVE_ENABLED=false`)** so judges and students can use every lesson, interactive lab, quiz, 11-language pack, and revision scheduler at `₹0` without API errors or exposed keys. All **11 Sarvam products** below were verified live separately against authorized Indus APIs under strict budgets:

| # | Sarvam Product | Public Demo Behavior | Verified Live Evidence |
| --- | --- | --- | --- |
| 1 | **Saaras STT** (`saaras:v4`) | Consent-gated mic recorder; safe typed fallback | Browser WebM/Opus → 16 kHz mono PCM WAV (`1,893–2,537 ms`) |
| 2 | **Sarvam's latest TTS model** | Boundary check (`500`-char limit) | Valid RIFF/WAVE audio via isolated Python bridge (`3.1–3.3s`) |
| 3 | **Sarvam 105B** | Strict offline rubric heuristic (`0/33/67/100`) | Live rubric eval + grounded lessons (`636–714 ms`) |
| 4 | **Sarvam Prism** (`/v2/systemone`) | Score-aware heuristic diagnostic | Live `chmod 777` misconception catch (`96.5%`, `594 ms`) |
| 5 | **Sarvam Translate / Mayura** (`sarvam-translate:v1`) | All 8 Indic packs bundled offline (`146/146` each) | `88/88` critical technical tokens preserved verbatim |
| 6 | **Document AI** | Safe Markdown parser + sample notes | Async PDF → status → ZIP extraction (`1,256 ms`) |
| 7 | **Token Factory Embeddings** (`embeddinggemma-2`) | Clean-boundary lexical concept/gap matcher | `768`-dim semantic vectors (`4` chunks live) |
| 8 | **Sarvam Dictate** (`dictate-v1`) | Filler-stripping bulleted study-note cleaner | Live `POST /v2/dictate` (`1,420 ms`, `₹0.07` billed) |
| 9 | **Content Studio Dubbing** | Interactive planner + **playable `15s` live MP4** | `15s` EN→HI MP4 (`303 KB`, `1280×720`, `-21.0 dB` mean) |
| 10 | **Sarvam Voice Agents (Samvaad v3)** | Interactive Demo Viva + **playable `11.55s` live MP3 excerpt** | Full live session: `48.95s` (`-19.4 dB`), `4` transcripts, `2` barge-ins · Excerpt: `11.55s` EN→HI MP3 |
| 11 | **Sarvam Cowork / Managed Agents** | Interactive zero-PII 7-day planner + read-only `/api/mcp` (3 tools) | **Live programmatic REST API (`chat.sarvamclaw.sarvam.ai`, Dec 27)**: `7/7` HTTP, `status: "completed"`, Zod-validated `7` distinct days (`15m` cap, Telugu note, weak-concept focus, `~₹0.0283` this run / `~₹0.1483` total) — [evidence JSON](./public/evidence/cowork-managed-agents-v71-verified.json) |
| — | *LID & Transliterate* | Offline script detector | Supporting utilities (**not double-counted**) |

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

- **Documentation (SkillSathi 7.0)**:
  - [V7_FINAL_REPORT.md](./V7_FINAL_REPORT.md) — Executive summary, verified checks & pending approvals
  - [COMPETITIVE_ANALYSIS_V7.md](./COMPETITIVE_ANALYSIS_V7.md) — Read-only comparison & original design lessons
  - [COWORK_PROGRAMMATIC_INTEGRATION.md](./COWORK_PROGRAMMATIC_INTEGRATION.md) — Official Managed Agents REST client & MCP connector
  - [AI_INTEGRATION_EVIDENCE_V7.md](./AI_INTEGRATION_EVIDENCE_V7.md) — Honest 10 live-verified + 1 programmatic Cowork matrix
  - [EDUCATIONAL_GRADING_BENCHMARK_V7.md](./EDUCATIONAL_GRADING_BENCHMARK_V7.md) — `U1`, phishing negation, Telugu verbs & holdout benchmark
  - [MULTILINGUAL_COVERAGE_V7.md](./MULTILINGUAL_COVERAGE_V7.md) — 11-language × 7-dimension audit
  - [V7_TEST_REPORT.md](./V7_TEST_REPORT.md) — **`187/187`** automated tests + 6-viewport overflow verification
  - [V7_INDEPENDENT_QUALITY_REVIEW.md](./V7_INDEPENDENT_QUALITY_REVIEW.md) — Honest self-review with explicit deductions
  - [RELEASE_NOTES_V7.md](./RELEASE_NOTES_V7.md) · [FINAL_DEMO_SCRIPT_V7.md](./FINAL_DEMO_SCRIPT_V7.md) · [FINAL_SUBMISSION_KIT_V7.md](./FINAL_SUBMISSION_KIT_V7.md) · [DAY4_SOCIAL_DRAFTS.md](./DAY4_SOCIAL_DRAFTS.md)
- **Documentation (SkillSathi 6.1)**:
  - [INDEPENDENT_AUDIT_RESPONSE_V6.1.md](./INDEPENDENT_AUDIT_RESPONSE_V6.1.md) — Point-by-point response to external audits (`35/50`, `32/50`)
  - [V6.1_BUG_RESOLUTION_MATRIX.md](./V6.1_BUG_RESOLUTION_MATRIX.md) — All 17 findings (`C1–C3`, `H1–H5`, `M1–M5`, `L1–L4`)
  - [EDUCATIONAL_GRADING_BENCHMARK.md](./EDUCATIONAL_GRADING_BENCHMARK.md) — Before/after Teach-Back regression suite
  - [MULTILINGUAL_GRADING_COVERAGE.md](./MULTILINGUAL_GRADING_COVERAGE.md) — UI translation vs offline grading coverage across 11 languages
  - [SARVAM_INTEGRATION_VERIFICATION.md](./SARVAM_INTEGRATION_VERIFICATION.md) — 10 REST/SDK adapters vs 1 manual Cowork workflow
  - [TEST_REPORT_V6.1.md](./TEST_REPORT_V6.1.md) — **`154/154`** automated tests (`132` Vitest + `22` Playwright E2E)
  - [RELEASE_NOTES_V6.1.md](./RELEASE_NOTES_V6.1.md) — SkillSathi 6.0 → 6.1 fixes
  - [CHECKPOINT_3_STRANGER_TEST_REPORT.md](./CHECKPOINT_3_STRANGER_TEST_REPORT.md) — Honest pending human stranger test kit
- [RELEASE_NOTES_V6.md](./RELEASE_NOTES_V6.md) — SkillSathi 5.0 → 6.0 upgrades
- [SARVAM_INTEGRATION_MATRIX.md](./SARVAM_INTEGRATION_MATRIX.md) — Complete 11/11 live-verified Sarvam matrix
- [COWORK_INTEGRATION_REPORT.md](./COWORK_INTEGRATION_REPORT.md) — Verified Cowork agent & `skillsathi.cowork.v1` contract
- [LEARNING_IMPACT_BENCHMARK_V6.md](./LEARNING_IMPACT_BENCHMARK_V6.md) — 7-profile synthetic benchmark results
- [RELEASE_NOTES_V5.md](./RELEASE_NOTES_V5.md) — SkillSathi 4.0 → 5.0 upgrades
- [V5_EVIDENCE_MATRIX.md](./V5_EVIDENCE_MATRIX.md) — Honest per-product status separation (incl. unclaimed Cowork)
- [V5_INDEPENDENT_JUDGE_REVIEW.md](./V5_INDEPENDENT_JUDGE_REVIEW.md) — Strict self-review & remaining weaknesses
- [COWORK_FEASIBILITY_REPORT.md](./COWORK_FEASIBILITY_REPORT.md) — Zero-credit Cowork investigation
- [V5_TEST_REPORT.md](./V5_TEST_REPORT.md) — V5 verification summary (`138/138` tests, `V5_AUDIT_HITS=0`)
- [JUDGE_RUBRIC_AUDIT.md](./JUDGE_RUBRIC_AUDIT.md) — 5-criterion rubric audit
- [LEARNING_IMPACT_REPORT.md](./LEARNING_IMPACT_REPORT.md) — Automated benchmark & honest limitations
- [FINAL_SUBMISSION_CHECKLIST.md](./FINAL_SUBMISSION_CHECKLIST.md) — Pre-submission gates & verified links
- [BUILD_STREAK_EVIDENCE.md](./BUILD_STREAK_EVIDENCE.md) — Dec 25–27 commits & verified `flashvenkat` attribution
- [TEST_REPORT.md](./TEST_REPORT.md) — Full test & confidentiality audit report
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System layout & security guarantees
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) — Docker & Render Free setup
- [SARVAM_INTEGRATION.md](./SARVAM_INTEGRATION.md) — Adapter contracts & credit protection
