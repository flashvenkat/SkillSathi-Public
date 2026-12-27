# AI Integration Evidence Matrix — SkillSathi 7.0

**Date:** December 27, 2026  
**Public deployment mode:** `demo` (`SARVAM_LIVE_ENABLED=false`, zero credits spent in V7)

| # | Sarvam Product | Codebase Adapter / Route | Verification Status | Notes & Honesty Disclosure |
| --- | --- | --- | --- | --- |
| 1 | **Saaras (STT)** | `src/lib/sarvam/adapters.ts`, `src/app/api/stt/route.ts` | Live-verified (historical V1–V3) | Browser PCM16 WAV conversion; EN/HI/TE verified historically |
| 2 | **Bulbul (TTS)** | `src/lib/sarvam/adapters.ts`, `src/app/api/tts/route.ts` | Live-verified (historical V1–V3) | Env-configured server-side bridge, 500-char chunking, 90s timeout; no private IDs exposed |
| 3 | **Sarvam 105B (Chat / Eval)** | `src/lib/sarvam/adapters.ts`, `src/app/api/evaluate/route.ts` | Live-verified (historical V1–V3) | Deterministic rubric scoring (`0/33/67/100`) prevents hallucinated scores |
| 4 | **Sarvam Prism** | `src/lib/sarvam/prism.ts`, `src/app/api/prism-evaluate/route.ts` | Live-verified (historical V2) | Misconception classification + clause-aware fallback |
| 5 | **Sarvam Translate / Mayura** | `src/lib/sarvam/translate.ts`, `src/app/api/translate/route.ts` | Live-verified (historical V2) | Code-token masking preserves `chmod`, `ValueError`, URLs across 10 Indic languages |
| 6 | **Document AI** | `src/lib/sarvam/doc-ai.ts`, `src/lib/sarvam/doc-ai-lifecycle.ts`, `src/app/api/notes/doc-job/route.ts` | Live-verified (historical V2–V3) | PDF/note parsing into Study Studio custom lessons (unverified badge kept separate) |
| 7 | **Token Factory Embeddings** | `src/lib/sarvam/embeddings.ts`, `src/app/api/notes/analyze/route.ts` | Live-verified (historical V2) | `embeddinggemma-2` semantic concept grouping & gap matching |
| 8 | **Dictate** | `src/lib/sarvam/dictate.ts`, `src/app/api/dictate/route.ts` | Live-verified (historical V3) | Spoken technical study notes with vocabulary support |
| 9 | **Content Studio (Dubbing)** | `src/lib/sarvam/dubbing.ts`, `src/app/api/dubbing/route.ts` | Live-verified (historical V3) | 15s educational micro-video dubbed into Hindi |
| 10 | **Voice Agents (Samvaad)** | `src/lib/sarvam/voice-agents.ts`, `src/app/api/voice-agent/route.ts` | Live-verified (historical V3) | `SkillSathi Viva Tutor` Version 3 tested via PCM16 WebSocket |
| 11 | **Cowork / Managed Agents** | `src/lib/sarvam/managed-agents.ts`, `src/app/api/cowork/plan/route.ts`, `src/app/api/mcp/route.ts` | **LIVE-VERIFIED (V7.1 — Dec 27, 2026)** | Official `https://chat.sarvamclaw.sarvam.ai` (`Bearer` + `X-Panja-Origin: managed_agents`). Returned genuine Zod-validated 7-day plan (`7` distinct days, `15m` cap, Telugu notes, weak-concept targeting, `8,947 in / 8,704 cached / 948 out / 3s`, `~₹0.0283` this run / `~₹0.1483` cumulative). Evidence: `public/evidence/cowork-managed-agents-v71-verified.json`. |

**Supporting utilities (intentionally NOT counted as separate hackathon products):**
- `text-lid` (`src/app/api/lid/route.ts`)
- `transliterate` (`src/app/api/transliterate/route.ts`)

**Honest rule applied:** All **11/11** Sarvam products are now genuinely programmatic and live-verified, listed in `liveVerified` inside `/api/health` (`offlineReadyPendingLive: []`). Public deployment stays in `demo` mode (`SARVAM_LIVE_ENABLED=false`, `₹0`).
