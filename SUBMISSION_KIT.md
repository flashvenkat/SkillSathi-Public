# SkillSathi — Final Hackathon Submission Kit

**Release Preserved**: `98056e9` (live on Render Free at [https://skillsathi-c4zs.onrender.com](https://skillsathi-c4zs.onrender.com) in Demo Mode, deploy `dep-dcmv5uks728c73ckss00`, `SARVAM_LIVE_ENABLED=false`)  
**Private Repository**: `https://github.com/flashvenkat/SkillSathi-Public` *(PRIVATE — do not make public until approved)*  
**Target Deadline**: December 29, 2026, 21:00 IST

---

## 1. Ready-to-Paste Submission Copy

### Project Title
**SkillSathi** — Multilingual Technical Learning Coach (English, Hindi & Telugu)

### Short Description (Tagline)
A voice-first multilingual AI learning coach helping Indian students master Linux permissions, Python input validation, and phishing URL recognition in English, Hindi, and Telugu through interactive labs, teach-back feedback, and adaptive review.

### Detailed Description
Millions of Indian students learn foundational computer science and security concepts through English-only documentation. Language barriers push learners toward rote command memorization instead of real conceptual mastery.

**SkillSathi** replaces passive reading with a calm, focused four-step mastery loop available in **English**, **Hindi (हिन्दी)**, and **Telugu (తెలుగు)**:
1. **Grounded Micro-Lesson + Safe Interactive Playground**: Concise explanations paired with zero-execution client-side simulators:
   - *Linux File Permissions & `chmod`*: Toggle `u/g/o × r/w/x` checkboxes to see real-time octal and symbolic output (e.g., `640` → `600` for secret files) and directory `w+x` traversal notes.
   - *Python Input Validation*: Trace `strip()`, `int()`, `ValueError`, and range bounds on predefined safe inputs without `eval()`.
   - *Phishing URL Recognition*: Inspect fictional, non-clickable URLs for subdomain deception, `@` userinfo tricks, and typosquatting.
2. **Teach-Back (Voice or Typed, Code-Mixing Friendly)**: Learners explain concepts in English, Hindi, Telugu, or natural code-mixing. Consent-gated 30-second voice input uses Sarvam STT (`saaras:v4`), on-demand audio playback uses **Sarvam's latest TTS model** through an isolated Python bridge with sentence-aware 500-character chunking, and rubric evaluation uses `sarvam-105b-conversations`.
3. **Deterministic 5-Question Quiz**: Localized questions and explanations verify conceptual accuracy and edge cases.
4. **Adaptive Review & Local-Only Mastery**: Numeric scores and review intervals (`0d` relearn, `1/3/7d` consolidate, `5/14/30d` mastered — proposed product defaults) persist in `localStorage` with zero user accounts, zero stored audio, and zero stored transcripts.

For public demos, SkillSathi protects API credits using server-side authentication (`timingSafeEqual` + HMAC-SHA256 `HttpOnly; SameSite=Strict` cookies), a strict 5-attempts-per-15-minute login limit, an emergency kill switch (`SARVAM_KILL_SWITCH`), bounded Python subprocess concurrency (`max 2`, `SIGKILL` cancellation), and a fail-closed global call cap—while keeping offline learning, playgrounds, and quizzes unlimited for everyone.

### Technology Stack
- **Frontend & Server**: Next.js 15 (App Router, `output: "standalone"`), React 19, TypeScript (strict + `noUncheckedIndexedAccess`), Tailwind CSS, Zod, `lucide-react`, Noto Sans / Devanagari / Telugu
- **Sarvam AI Services**:
  - STT: `saaras:v4` REST (`en-IN`, `hi-IN`, `te-IN`)
  - TTS: **Sarvam's latest TTS model** via isolated Python bridge (`scripts/tts_bridge.py`, `requirements-tts.txt`, 500-char limit, 90s timeout, `max_retries=0`)
  - Teach-Back Evaluation: `sarvam-105b-conversations` (V2 Chat API)
- **Testing & Packaging**: Vitest (**50 tests / 12 suites**), Playwright (**6 desktop & mobile E2E tests**), Docker (multi-stage Node.js 22 LTS + Python, non-root `uid=1001`, `589 MB`), Render Free

### Innovation Highlights
- **Deterministic Rubric Scoring (`0 / 33 / 67 / 100`)**: During live testing, an LLM returned `score: 3` instead of `100` for 3/3 criteria met. SkillSathi validates every expected rubric ID exactly once and computes mastery deterministically—never trusting raw model numbers.
- **Fairness for Code-Mixing & Concise Answers**: Demo and live rubrics reward conceptual accuracy in EN/HI/TE, Hinglish, and Tenglish without penalizing brevity.
- **Editable Transcripts for Real-World Technical Terms**: Round-trip live HI/TE STT transcribed `Linux` phonetically (`लिंगक्स` / `లింక్నెక్స్`), validating our editable-transcript-before-grading workflow.
- **Zero-Risk Interactive Labs**: Teaches Linux security, Python safety, and phishing defense without ever executing user shell commands or Python code.
- **Credit-Safe Protected Live Architecture**: Public visitors enjoy unlimited offline learning while live Sarvam endpoints are gated server-side with `403` bypass protection, a `5/15m` login limiter, and an instant kill switch.

### Limitations & Future Roadmap
- **Known Limitations**: File-backed global call counter resets on ephemeral container redeploys (e.g., Render Free); in-memory rate limiting is single-instance only; technical English loanwords may transcribe phonetically in HI/TE STT (mitigated by editable transcripts); review intervals are proposed product defaults, not scientifically validated outcomes; Render Free sleeps after `15 min` inactivity (`30–60s` cold start).
- **Future Roadmap**: Redis/Postgres-backed global quota, persistent Python TTS sidecar for lower latency, additional modules (SQL safety, Git workflows, HTTP fundamentals), and Tamil/Bengali/Marathi localization.

---

## 2. Complete 120-Second Demo Recording Walkthrough

> **Pre-record**: Open `https://skillsathi-c4zs.onrender.com` (or local `http://localhost:3000` if recording protected live mode) 60 seconds early so there is no cold start. Use `1280×800` or `1920×1080` at `100%` zoom, hide bookmarks (`Ctrl+Shift+B`), mute notifications.

| Timestamp | Screen / Transition | Exact Clicks & Actions | Narration (Word-for-Word) |
| --- | --- | --- | --- |
| **0:00–0:15** | **Landing Dashboard (EN)** | Start on the English dashboard showing all 3 skill cards (`Linux`, `Python`, `Phishing`) and `0 / 3` local counters. Slow subtle scroll down and back up. | "Hi! I built SkillSathi for the *Learn a New Skill* track. Most foundational tech docs—Linux permissions, Python validation, phishing URLs—are English-only, pushing students to memorize commands instead of understanding them." |
| **0:15–0:33** | **Live EN → HI → TE Switch** | Click **`हिन्दी`** (pause 3s to show Devanagari headings/cards) → Click **`తెలుగు`** (pause 3s to show Telugu headings/cards) → Click **`English`**. | "SkillSathi teaches core CS and security skills in English, Hindi, and Telugu. One tap switches every heading, example, playground, and quiz immediately using clean Devanagari and Telugu typography." |
| **0:33–0:55** | **Interactive Labs** | Click **`Start Skill`** on *Linux File Permissions & `chmod`* → Scroll to `#interactive-playground` → Uncheck **`Group (g) Read (4)`** (show `640` → `600`, `-rw-------`, and active preset switching from `640` to `600`) → Quick 3s cut to **`Overview`** → **`Python Input Validation`** (`"abc"` trace) → **`Phishing URL Lab`** (click *Suspicious / Phishing* on first URL). | "Instead of risking live shell execution, learners toggle permission checkboxes—dropping `640` to `600` to see why secrets shouldn't be group-readable. We pair that with a deterministic Python `ValueError` simulator and a non-clickable phishing URL lab using fictional domains." |
| **0:55–1:22** | **Teach-Back & Protected Voice** | Click **`2. Teach-Back`** → Point cursor over the **Demo Mode / Protected Live Mode** banner → Check the **voice consent checkbox** (show `Record Voice` unlock & 30s timer + waveform box) → Type: *"r means read, w means write, x means execute for owner, group, and others. chmod 640 gives owner rw and group read."* → Click **`Check My Explanation`** → Highlight 3-part rubric (`100/100`). *(If running local protected live mode, click `Demo Access Code` beforehand and show live `Listen` / voice transcript.)* | "Learners explain concepts in their own words—including code-mixing—or opt into 30-second voice input via Sarvam STT and Sarvam's latest TTS model. Our server validates every rubric ID and computes `0`, `33`, `67`, or `100` deterministically, keeping live calls auth-protected with an emergency kill switch and unlimited offline demo mode for public visitors." |
| **1:22–1:42** | **Quiz & Adaptive Mastery** | Click **`Continue to 5-Question Quiz →`** → Select all 5 correct answers (show progress bar reaching `100%`) → Click **`Grade Quiz`** (`5 / 5 correct`) → Click **`Update Mastery & View Schedule →`** (show skill mastery bar + `Demo-derived` badge). | "A deterministic 5-question quiz explains every answer and schedules adaptive review locally in `localStorage`—zero accounts, zero stored recordings, and zero stored transcripts." |
| **1:42–2:00** | **Proof & Close** | Switch to the `TEST_REPORT.md` or `SUBMISSION_KIT.md` evidence table (or thumbnail card). | "SkillSathi is live on Render Free with 45 unit and security tests, 4 desktop and mobile Playwright E2E tests, a 589 MB non-root Docker image, and 8/8 verified live Sarvam checks across English, Hindi, and Telugu. Thanks for watching!" |

---

## 3. Local Protected Live Sarvam Demo Setup *(Do NOT Run Until Approved)*

When you want to record a **local** protected live session without exposing live calls on Render Free:

```powershell
# 1. Generate temporary high-entropy secrets (do not commit)
$code = node -e "console.log(require('crypto').randomBytes(18).toString('base64url'))"
$secret = node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
Write-Output "Save your DEMO_ACCESS_CODE privately for the browser unlock box."

# 2. Start locally with protected live mode enabled ONLY in this shell session
$env:DEMO_ACCESS_CODE = $code
$env:DEMO_SESSION_SECRET = $secret
$env:SARVAM_MAX_GLOBAL_LIVE_CALLS = "15"
$env:SARVAM_KILL_SWITCH = "false"
$env:SARVAM_LIVE_ENABLED = "true"
# SARVAM_API_KEY is read automatically from .env.local (never printed)
npm run dev
```

In the browser (`http://localhost:3000`):
1. Open **2. Teach-Back** → click **Demo Access Code** → paste your generated `$code` → click **Unlock**.
2. Confirm the banner turns green (**Protected Live Sarvam Mode — 15/15 remaining**).
3. Record your clip, then stop `npm run dev` (`Ctrl+C`) and verify `.env.local` still has `SARVAM_LIVE_ENABLED=false`.

---

## 4. Organized Submission Assets (`submission-assets/`)

- **Final Demo Video**: `submission-assets/SkillSathi_Final_Demo.mp4` (`119.00s` / `1m 59s`, `1920×1080`, `30 fps`, `H.264 + AAC 48 kHz stereo`, `7.40 MB`) — shows EN/HI/TE switching, Linux/Python/Phishing labs, genuine live Sarvam STT, live TTS audio, live AI evaluation (`100/100`), quiz (`5/5`), and adaptive mastery. Original backup preserved at `submission-assets/SkillSathi_Final_Demo.backup.mp4`.
- **Thumbnail**: `submission-assets/skillsathi-thumbnail.png` (16:9 cover image)
- **Screenshots (`submission-assets/screenshots/`)**:
  1. `01-dashboard-en-desktop.png` — English dashboard (live Render Free)
  2. `02-dashboard-hi-desktop.png` — Hindi dashboard (live Render Free)
  3. `03-dashboard-te-desktop.png` — Telugu dashboard
  4. `04-linux-playground-desktop.png` — Interactive Linux Permission Playground (`640 → 600`)
  5. `05-quiz-results-desktop.png` — 5-question quiz results & explanations
  6. `06-mastery-dashboard-desktop.png` — Mastery & review schedule (`Demo-derived` badge)
  7. `07-dashboard-mobile.png` — Mobile responsive dashboard (`390×844`)
  8. `08-teachback-protected-mobile.png` — Mobile Teach-Back with `Demo Mode Active` protection banner

---

## 5. Verified Sarvam Integration Evidence (11/11 Live Checks, Zero Retries)

| # | Check | Language | Latency | Request ID | Verified Result |
| --- | --- | --- | --- | --- | --- |
| 1 | STT (`saaras:v4`) | `en-IN` | `1070 ms` | `20261225_8dc43e25-7265-4cf2-b3d7-6207ad135f54` | Exact transcript `"Linux file permissions."` |
| 2 | TTS (Sarvam's latest TTS model, Flash) | `en-IN` | `3111 ms` | `20261225_bf02399a-793d-405f-bb0b-998dd14f57ec` | Valid WAV (`276,524` bytes, `24000 Hz`, `5.76s`) |
| 3 | AI Eval (`sarvam-105b-conversations`) | `en-IN` | `714 ms` | `20261225_3696ac5f-3d83-48d4-b7f2-7ae751224448` | `507` tokens; all 3 rubric criteria `true` |
| 4 | TTS (Sarvam's latest TTS model, Flash) | `hi-IN` | `3265 ms` | `20261225_b2b5eada-9f13-48a7-a205-962b39a856af` | Valid WAV (`218,924` bytes) |
| 5 | TTS (Sarvam's latest TTS model, Flash) | `te-IN` | `3310 ms` | `20261225_fb10a951-06ee-43ef-a3c6-8af3ea6e5f5f` | Valid WAV (`288,044` bytes) |
| 6 | STT (`saaras:v4`) | `hi-IN` | `1834 ms` | `20261225_1e46a61e-942d-416d-9fa2-897474216f1e` | Phonetic Hindi transcript (editable in UI) |
| 7 | STT (`saaras:v4`) | `te-IN` | `2502 ms` | `20261225_136f4036-b67f-46f6-ad7e-06f466523d43` | Phonetic Telugu transcript (editable in UI) |
| 8 | AI Eval (`sarvam-105b-conversations`) | EN/HI mix | `636 ms` | `20261225_2ab5b8b5-81b2-404b-97c2-3fb040f3365d` | `553` tokens; `2/3` criteria `true` → **score `67`** |
| 9 | Browser STT → PCM WAV (`saaras:v4`) | `en-IN` | `2498 ms` | `20261225_bea39885-c95f-47c5-bbc3-2f80546dc53c` | HTTP `200`; `"Links file permissions control read, write, and execute access."` |
| 10 | Browser STT → PCM WAV (`saaras:v4`) | `te-IN` | `1893 ms` | `20261225_daee87ab-1bea-4e88-b9a5-e704ac3cbbd7` | HTTP `200`; `"Linux ఫైల్ పర్మిషన్స్."` *(used English `stt-capture.wav` sample audio to test the `te-IN` browser-to-WAV pipeline; native Telugu speech verified in #7)* |
| 11 | Normalized WebM fallback (`audio/webm`) | `en-IN` | `2537 ms` | `20261225_f9d5a644-22c3-4980-8f60-ea9bc4fe0484` | HTTP `200`; `"File permissions."` |

---

## 6. Final Recording & Submission Checklist

- [ ] Wake `https://skillsathi-c4zs.onrender.com` 60s before recording.
- [ ] Record the 120-second video using OBS Studio or Windows Game Bar (`Win + G`) at `1080p` / `30 fps`, MP4.
- [ ] Confirm **no** `.env.local`, Render secret pages, GitHub tokens, or API keys appear in any frame.
- [ ] Upload `submission-assets/skillsathi-thumbnail.png` as the video/project cover.
- [ ] Paste the title, short description, detailed description, and demo URL into the hackathon portal.
- [ ] Only make `flashvenkat/SkillSathi-Public` public (separate from private AI Bridge) if and when you approve public release.
- [ ] Submit before **December 29, 2026, 21:00 IST**.
