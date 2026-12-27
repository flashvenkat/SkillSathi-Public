# SkillSathi 6.1 — Sarvam Integration Verification & Honesty Matrix

**Strict Distinction**: *Programmatic REST/SDK adapters* vs. *Manual Indus Cowork Workflow* vs. *Public Offline Demo* vs. *Supporting Utilities*.  
**Additional Day 3 / V6.1 Spend**: **`₹0.00`** (`880.24` credits preserved on Indus Pay As You Go).  
**Public Deployment Mode**: `SARVAM_LIVE_ENABLED=false` (zero exposed API keys; zero live calls from public URL).

| # | Sarvam Product | Integration Type | Source File(s) | Public Demo Behavior | Historical Live Evidence | Leaderboard Status (Dec 27, 11:52 AM) |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Saaras STT** (`saaras:v4`) | Programmatic REST | `src/lib/sarvam/adapters.ts`, `src/app/api/stt/route.ts` | Consent-gated mic recorder; typed fallback | Browser WebM/Opus → 16 kHz mono PCM WAV (`1,893–2,537 ms`) | **Approved** |
| 2 | **Sarvam TTS** *(latest model)* | Programmatic Python bridge (`env`-configured) | `scripts/tts_bridge.py`, `src/app/api/tts/route.ts` | Boundary check (`500`-char cap) | Valid RIFF/WAVE audio (`3.1–3.3s`; private model ID redacted in public files) | **Approved** |
| 3 | **Sarvam 105B** (`sarvam-105b-conversations`) | Programmatic REST | `src/lib/sarvam/adapters.ts`, `src/app/api/evaluate/route.ts` | Clause-aware keyword coverage & contradiction checker | Live rubric eval + grounded lessons (`636–714 ms`) | **Approved** |
| 4 | **Sarvam Prism** (`/v2/systemone`) | Programmatic REST | `src/lib/sarvam/prism.ts`, `src/app/api/prism-evaluate/route.ts` | Shared clause-aware misconception detector | Live `chmod 777` catch (`96.5%`, `594 ms`) | **Approved** |
| 5 | **Sarvam Translate** (`sarvam-translate:v1`) | Programmatic REST | `src/lib/sarvam/translate.ts`, `src/app/api/translate/route.ts` | 8 pre-translated packs (`146/146` strings each) | `88/88` code tokens preserved verbatim | **Approved** |
| 6 | **Document AI** | Programmatic REST (async ZIP) | `src/lib/sarvam/doc-ai.ts`, `doc-ai-lifecycle.ts` | Safe Markdown parser + sample notes | Async PDF → status → ZIP extraction (`1,256 ms`) | **Approved** |
| 7 | **Token Factory Embeddings** (`embeddinggemma-2`) | Programmatic REST | `src/lib/sarvam/embeddings.ts` | Lexical concept/gap matcher | `768`-dim vectors (`4` chunks live) | **Approved** |
| 8 | **Sarvam Dictate** (`dictate-v1`) | Programmatic REST | `src/lib/sarvam/dictate.ts`, `src/app/api/dictate/route.ts` | Local filler-word cleaner | Live `POST /v2/dictate` (`1,420 ms`, `₹0.07` billed) | **Approved** |
| 9 | **Content Studio Dubbing** | Programmatic REST (async jobs) | `src/lib/sarvam/dubbing.ts`, `src/app/api/dubbing/route.ts` | Cost planner + **playable `15.00s` live MP4** | `public/evidence/dubbing-15s-hi.mp4` (`303,990 B`, `1280×720`) | **Approved** |
| 10 | **Voice Agents (Samvaad v3)** | Programmatic server-signed WSS | `src/lib/sarvam/voice-agents.ts`, `src/app/api/voice-agent/route.ts` | Demo Viva + **playable `11.55s` live MP3 excerpt** | **Full session: `48.95s`** (`4` transcripts, `2` barge-ins) · **Committed excerpt: `11.55s` EN→HI MP3** (`samvaad-v3-hindi-turn.mp3`) | **Approved** |
| 11 | **Sarvam Cowork** | **Manual Indus Playground Workflow** *(NOT a live REST API)* | `src/lib/sarvam/cowork.ts` (local Zod schema validator) | Local deterministic planner matching `skillsathi.cowork.v1` | `public/evidence/cowork-agent-verified.png` (`1024×640`) + `cowork-verified-sample.json` (`₹0.00` consumed, Dec 27) | **Pending review** *(not approved yet on leaderboard)* |
| — | *LID & Transliterate* | Supporting utilities | `src/lib/sarvam/text-tools.ts` | Offline script detector | **NOT double-counted** as separate products | `0` pts (utility) |

## Corrections Made in V6.1
- **M2 (Samvaad duration reconciled)**: Explicitly separated full live session (`48.95s`) from committed replay clip (`11.55s`).
- **M4 (TTS model ID reconciled)**: `/api/health` now returns `"env-configured-sarvam-tts-bridge"` instead of placeholder-looking `"sarvam-latest-tts"` while keeping confidential preview identifiers private.
- **Cowork honesty & preview**: Clearly labelled `"Manual Workflow"` inside `V3LabPanel.tsx` and `/api/health` (`programmaticRestOrSdk`: 10 items, `manualWorkflowVerified`: `["cowork"]`). Replaced `object-cover` with `object-contain` + explicit `1024×640` dimensions and `<figure>`/`<figcaption>`.
