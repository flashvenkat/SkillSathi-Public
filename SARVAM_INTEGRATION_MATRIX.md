# Sarvam Integration Matrix — SkillSathi 6.0 (`11 / 11` Live-Verified)

| # | Sarvam Product | Feature in SkillSathi | Primary Source Files | Verification Status | Public Demo Behavior | Cost Note |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Sarvam 105B** | Rubric teach-back eval & grounded lesson generation | `src/app/api/evaluate/route.ts`, `src/lib/rubric-scoring.ts` | Live-verified (historical) | Offline heuristic (`0/33/67/100`) | Prior run |
| 2 | **Token Factory** | `768`-dim embeddings for concept/gap discovery | `src/lib/sarvam/embeddings.ts`, `src/lib/study-studio.ts` | Live-verified (historical) | Lexical concept/gap matcher | Prior run (`₹2/1M` input) |
| 3 | **Sarvam Prism** | Misconception triage before final grading | `src/app/api/prism-evaluate/route.ts`, `src/lib/sarvam/prism.ts` | Live-verified (historical) | Score-aware heuristic (zero `429`) | Prior run (`₹4/1M` input) |
| 4 | **Saaras STT** | Voice teach-back transcription (WebM→PCM WAV) | `src/app/api/stt/route.ts`, `src/lib/audio/pcm-wav.ts` | Live-verified (historical) | Consent-gated mic; typed fallback | Prior run (`₹0.49/min`) |
| 5 | **Sarvam's latest TTS model** | Spoken concept summaries (`500`-char cap) | `src/app/api/tts/route.ts`, `scripts/tts_bridge.py` | Live-verified (historical) | Boundary check & demo notice | Prior run |
| 6 | **Sarvam Dictate** | Spoken notes → clean Markdown → Study Studio | `src/app/api/dictate/route.ts`, `src/lib/sarvam/dictate.ts` | Live-verified (historical) | Filler-stripping cleaner | Prior run (`₹0.50/min`) |
| 7 | **Mayura / Sarvam Translate** | 8 Indic lesson/quiz packs (`146/146` each) | `src/app/api/translate/route.ts`, `src/lib/locales/*.json` | Live-verified (historical) | All 8 packs bundled offline | Prior run (`₹2/1K` chars) |
| 8 | **Document AI** | Async PDF → ZIP Markdown extraction | `src/lib/sarvam/doc-ai.ts`, `src/lib/sarvam/doc-ai-lifecycle.ts` | Live-verified (historical) | Safe `.txt`/`.md` parser | Prior run (`₹0.5/page`) |
| 9 | **Voice Agents (Samvaad v3)** | Spoken viva exam practice | `src/app/api/voice-agent/route.ts`, `public/evidence/samvaad-v3-hindi-turn.mp3` | Live-verified (historical) | Playable `11.55s` EN→HI MP3 inline | Prior run (`₹3.50/min`) |
| 10 | **Content Studio Dubbing** | 15s EN→HI dubbed educational video | `src/app/api/dubbing/route.ts`, `public/evidence/dubbing-15s-hi.mp4` | Live-verified (historical) | Playable `15s` MP4 inline & CP2 | Prior run (`₹40/min/lang`) |
| 11 | **Sarvam Cowork** | `SkillSathi Learning Operations Agent` (`skillsathi-revision-planner`) | `src/lib/sarvam/cowork.ts`, `public/evidence/cowork-agent-verified.png`, `public/evidence/cowork-verified-sample.json` | **Live-verified (Dec 27, 2026)** | Local `skillsathi.cowork.v1` planner + verified proof | **`₹0.00`** (`included, free to use`) |
| — | *LID & Transliterate* | Script detection & transliteration | `src/app/api/lid/route.ts`, `src/app/api/transliterate/route.ts` | Supporting utilities *(not double-counted)* | Offline script heuristic | Excluded from count |
