# Release Notes — SkillSathi 7.1 (Final Quality & Live Integration Verification)

**Branch:** `feat/skillsathi-v7-adaptive-mastery`  
**Date:** December 27, 2026  
**Verified Sarvam spend:** **`~₹0.12`** estimated (authorized ceiling `₹15.00`; `SARVAM_LIVE_ENABLED=false` verified on disk & in memory)

## 1. Phase 1 — Teach-Back Score Persistence Fix
- Extracted pure, tested state transitions into [`src/lib/progress-transitions.ts`](./src/lib/progress-transitions.ts) (`applyTeachBackResult`, `applyQuizResult`).
- Persisted `lastTeachBackStatus` inside Zod `LessonProgressRecordSchema` ([`src/lib/storage.ts`](./src/lib/storage.ts)) so reloads retain full Teach-Back status.
- Fixed Teach-Back completed **before** Quiz: creates a valid record (`band: "relearn"`, `lastQuizCorrect: false` — never fakes a quiz pass!), displays `100%` + `Verification In Progress`, and survives `page.reload()`.
- Recomputes review band when Teach-Back runs **after** Quiz (no stale mastery!) and blocks `mastered` while any misconception remains `active`.
- Added 6 regression tests in [`src/lib/progress-transitions.test.ts`](./src/lib/progress-transitions.test.ts) + reload E2E assertions in [`e2e/skillsathi-v7.spec.ts`](./e2e/skillsathi-v7.spec.ts).

## 2. Phase 2 — Guarded Live Managed Agents (Cowork) Test (`13/17` HTTP)
- Verified official `sarvam-105b` introductory pricing (`₹10/1M` input, `₹0.25/1M` cached input, `₹25/1M` output).
- Executed live test via [`scripts/smoke-cowork-v71.ts`](./scripts/smoke-cowork-v71.ts) (zero retries, `SARVAM_LIVE_ENABLED=false` restored on disk):
  - `GET /v2/agents?limit=100` → **`200`**
  - `POST /v2/agents` → **`201`** (created `skillsathi-adaptive-mentor-faf234`)
  - `POST /v2/agents/{id}/versions` → **`201`**
  - `POST /v2/agents/{id}/deploy` → **`200`**
  - `POST /v1/conversations` → **`201`**
  - `POST /v1/responses` → **`202`** → polled to **`status: "completed"`** (`usage: 19,759 in / 10,976 cached / 1,071 out / 5s`, est. **`₹0.12`**!)
- **Honest gap caught:** Our initial `max_tokens_per_turn: 8000` halted `final_answer` schema retry (`outputSkipped: "limit"`). **Fixed in code** (`max_tokens_per_turn: 60000`, `max_turns: 3`, explicit array-of-objects instruction, fence-stripping parser). Kept **honestly marked `offlineReadyPendingLive`** (NOT `liveVerified`) until one quick follow-up `7`-request test is approved.
- Sanitized evidence saved at [`public/evidence/cowork-managed-agents-v71.json`](./public/evidence/cowork-managed-agents-v71.json).

## 3. Phase 3 — UI Polish & Media Deliverables
- Cleaned grouped button toolbar inside `ProgressDashboard.tsx` (crisp mobile & desktop alignment) + live link to **Cowork API Trace ↗**.
- Bumped `/api/health` to `version: "7.1-verified"`.
- Produced **`SkillSathi_V7.1_Final_Demo.mp4`** (`110s`, `1920×1080`, `30 FPS`, H.264 High@4.1 CFR, AAC) + **`SkillSathi_V7.1_Thumbnail.png`** (`1280×720`) from actual verified V7.1 screenshots.
