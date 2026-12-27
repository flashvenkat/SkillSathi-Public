# SkillSathi 6.0 — Hackathon Submission Kit

**Current Public Release**: [https://github.com/flashvenkat/SkillSathi-Public](https://github.com/flashvenkat/SkillSathi-Public) (MIT License)  
**Live App (Public Demo Mode)**: [https://skillsathi-c4zs.onrender.com](https://skillsathi-c4zs.onrender.com) (Render Free `$0/mo`, `SARVAM_LIVE_ENABLED=false`)  
**Official V6 Demo Video (`101s`, `1080p`, `30 FPS`, Public)**: [https://youtu.be/YsRIRHp-Txw](https://youtu.be/YsRIRHp-Txw) *(Historical: V5 [https://youtu.be/IsbqOQSk8MI](https://youtu.be/IsbqOQSk8MI) · V4 [https://youtu.be/YucQQGHQ_hk](https://youtu.be/YucQQGHQ_hk) · V3 [https://youtu.be/heKrdbpNkB8](https://youtu.be/heKrdbpNkB8))*  
**Official Deadline**: December 30, 2026, 00:00 IST

---

## 1. Ready-to-Paste Submission Copy

### Project Title
**SkillSathi 6.0 — Championship Edition** (Multilingual Adaptive Technical Learning Coach)

### Short Description (Tagline)
An open-source (MIT) multilingual AI learning coach helping Indian students master Linux permissions, Python input validation, and phishing defense across 10 Indian languages plus English, powered by 11/11 live-verified Sarvam AI products (incl. Cowork at `₹0.00`), zero-execution mission labs, teach-back, and a 7-profile synthetic benchmark.

### Detailed Description
Millions of Indian students learn foundational computer science and security concepts from English-only documentation, pushing them toward rote memorization instead of conceptual understanding.

**SkillSathi 3.0** delivers a calm, accessible mastery loop across **English** and **10 Indian languages** (**Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, and Odia**):
1. **Guided Onboarding & Safe Interactive Labs**: A 3-step start strip routes learners into zero-execution simulators:
   - *Linux File Permissions & `chmod`*: Real-time `u/g/o × r/w/x` matrix, octal/symbolic conversion, least-privilege warnings (`600` secrets vs `640` team config vs `777`), and directory `w+x` traversal notes.
   - *Python Input Validation*: Safe trace of `strip()`, `int()`, `ValueError`, bounds, and allowlists without `eval()`.
   - *Phishing URL Recognition*: Non-clickable fictional domains exposing subdomains, `@` userinfo deception, and HTTPS misconceptions.
2. **Voice-First Study Studio (Dictate → Document AI → Embeddings → 105B)**: Clean spoken filler words with **Sarvam Dictate**, parse PDFs/images with **Document AI** (async ZIP Markdown extractor), discover cited concept gaps with **Token Factory Embeddings**, and build grounded custom micro-lessons with **Sarvam 105B**. Custom rubrics are isolated from verified built-in mastery counts.
3. **Teach-Back & Calibrated Misconception Remediation**: Learners explain concepts in English, Hindi, Telugu, or code-mixed text/voice (**Saaras STT** + **Sarvam's latest TTS model**). **Sarvam Prism** flags misconceptions (`chmod 777`, `eval()`, HTTPS myths) and links straight back to the exact lesson section or interactive lab for remediation.
4. **Deterministic Quiz & Personalized Revision**: Inline-formatted 5-question quizzes drive spaced review intervals (`0d`, `1/3/7d`, `5/14/30d` — proposed product defaults) stored locally in `localStorage` with one-click **Review Micro-Lesson**, **Retry Teach-Back**, and **Retake Quiz** actions. Zero accounts, zero stored audio, zero stored transcripts.
5. **Multilingual Video Dubbing & Live Viva Tutoring**: **Content Studio Dubbing** generated a real `15s` EN→HI micro-video (`public/evidence/dubbing-15s-hi.mp4`), and **Sarvam Voice Agents (Samvaad v3)** powered a live EN→HI/Hinglish oral tutoring session (`public/evidence/samvaad-v3-hindi-turn.mp3`) via single-use server-signed WebSocket URLs — both playable right inside the public demo app at `₹0`.

### Technology Stack
- **Frontend & Server**: Next.js 15 (App Router, `output: "standalone"`), React 19, TypeScript (strict + `noUncheckedIndexedAccess`), Tailwind CSS, Zod, `lucide-react`, script-aware Google Noto fonts (11 scripts)
- **Sarvam AI Products (11/11 Distinct, Live-Verified)**:
  1. Saaras STT (`saaras:v4`) — browser WebM/Opus → 16 kHz mono PCM WAV
  2. Sarvam's latest TTS model — isolated Python bridge (`500`-char cap, `90s` timeout, `max_retries=0`)
  3. Sarvam 105B (`sarvam-105b-conversations`) — rubric eval & grounded lesson generation
  4. Sarvam Prism (`/v2/systemone`) — calibrated `noul`/`choice`/`score` misconception detection
  5. Sarvam Translate (`sarvam-translate:v1`) — code-masked (`__CODE_N__`) translation across 8 Indic packs
  6. Document AI — full async PDF parse → status → Central Directory ZIP Markdown extraction
  7. Token Factory Embeddings (`embeddinggemma-2`) — `768`-dim semantic concept & gap matching
  8. Sarvam Dictate (`dictate-v1`) — voice-to-notes cleanup with custom technical vocabulary
  9. Content Studio Dubbing (`POST /dubbing/jobs`) — live `15s` EN→HI micro-video (`editor_flow=false`)
  10. Sarvam Voice Agents (Samvaad v3) — live two-way EN→HI/Hinglish Viva Tutor via server-signed WSS
  11. **Sarvam Cowork** (`skillsathi.cowork.v1`) — `SkillSathi Learning Operations Agent` + custom skill `skillsathi-revision-planner`, live-verified Dec 27, 2026 at **`₹0.00`** consumed (zero PII)
  - *Supporting utilities (not double-counted)*: Language ID (`/text-lid`), Transliteration (`/transliterate`)
- **Quality & Deployment**: Vitest + Playwright desktop/mobile E2E (see [TEST_REPORT.md](./TEST_REPORT.md) for exact verified counts), multi-stage non-root Docker (`node:22-bookworm-slim` + Python 3), Render Free (`$0/mo`, `SARVAM_LIVE_ENABLED=false`)

---

## 2. 90-Second Judge Walkthrough

1. Open [https://skillsathi-c4zs.onrender.com](https://skillsathi-c4zs.onrender.com) (`Overview`) → inspect the 3-step onboarding strip and click **Start Here: Linux File Permissions**.
2. Switch language to `हिन्दी`, `தமிழ்`, `తెలుగు`, or `ଓଡ଼ିଆ` to verify typography and preserved technical tokens (`chmod`, `eval()`, URLs).
3. In **1. Micro-Lesson**, toggle `640 → 600 → 777` in the **Linux Permission Playground** (zero shell execution).
4. In **2. Teach-Back**, test `"Always use chmod 777 because it is safe"` with **Prism Check** (misconception coaching + direct remediation button), then test an incomplete answer missing Group/Others (`67/100`, not `100/100`).
5. In **3. Quiz**, answer the 5 questions (inline code chips) → land on **4. Mastery** with personalized **Recommended Next Action** buttons.
6. In **AI Lab**, play the real **`15s` live dubbed Hindi MP4** (`Micro-Video Dubbing`), play the real **live Samvaad v3 Hindi/Hinglish MP3** (`Viva Voice Tutor`), and inspect the **10-Product Evidence Matrix**.

---

## 3. Verified Live Sarvam Evidence Summary (Historical Runs — Zero New Calls)

| Product | Latency / Output | Reference / Artifact |
| --- | --- | --- |
| Saaras STT (`saaras:v4`) | `1,070–2,537 ms` (EN/HI/TE + browser WAV) | `20261225_8dc43e25...`, `20261225_bea39885...`, `20261225_daee87ab...` |
| Sarvam's latest TTS model | `3,111–3,310 ms` (EN/HI/TE WAV) | `20261225_bf02399a...`, `20261225_b2b5eada...`, `20261225_fb10a951...` |
| Sarvam 105B | `636–714 ms` (deterministic `0/33/67/100`) | `20261225_3696ac5f...`, `20261225_2ab5b8b5...` |
| Sarvam Prism | `594 ms` (`chmod 777` at `96.5%` confidence) | Verified in V2 Stage A (`smoke-test-v2.ts`) |
| Sarvam Translate | `8` packs × `146` strings (`88/88` tokens) | `src/lib/locales/{ta,kn,ml,mr,bn,gu,pa,or}.json` |
| Document AI | `1,256 ms` ZIP → Markdown extraction | Job `01a2acf1-5a4f-73b3-a5f4-63320e5fa435` |
| Token Factory Embeddings | `4 × 768`-dim vectors live | Verified in V2 Stage A (`embeddinggemma-2`) |
| Sarvam Dictate | `1,420 ms` (`dictate-v1-2026-11-11`, `₹0.07`) | `20261225_f4002f7b-c244-4f4e-808d-19e375cd9abb` |
| Content Studio Dubbing | `15.00s` EN→HI MP4 (`303,990` B, `-21.0 dB`) | `public/evidence/dubbing-15s-hi.mp4` |
| Sarvam Voice Agents (Samvaad v3) | `48.95s` audio (`-19.4 dB`), `4` transcripts, EN→HI | `public/evidence/samvaad-v3-hindi-turn.mp3` · `ref: 8dfa6ceb-ec40-439e` |

*Public deployment keeps `SARVAM_LIVE_ENABLED=false` to protect API credits; zero credentials or confidential preview identifiers are included in public files.*

---

## 4. Honest Limitations & Roadmap

- Public Render Free demo runs offline (sleeps after inactivity; `~20–45s` cold start); live Sarvam APIs were verified separately under strict budgets.
- In-memory/file rate limiting is single-instance only (Redis recommended for multi-instance production).
- 8 non-core Indic packs (`ta, kn, ml, mr, bn, gu, pa, or`) are AI-translated via Sarvam Translate and clearly badged pending native-speaker review.
- Review intervals (`0d / 1-3-7d / 5-14-30d`) are proposed defaults, not scientifically validated learning outcomes.
- Future roadmap: native-speaker translation review, Study Studio/AI Lab chrome localization across all 11 languages, Redis-backed quotas, and additional CS/security modules (SQL safety, Git, HTTP).
