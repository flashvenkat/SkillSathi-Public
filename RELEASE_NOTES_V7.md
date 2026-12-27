# Release Notes — SkillSathi 7.0 (Adaptive Mastery Edition)

**Branch:** `feat/skillsathi-v7-adaptive-mastery` (based on `master` @ `29105ab`)  
**Date:** December 27, 2026  
**Cost spent:** `₹0.00` (`SARVAM_LIVE_ENABLED=false`)

## Highlights
1. **Real Programmatic Sarvam Managed Agents (Cowork) Integration:**
   - Added [`src/lib/sarvam/managed-agents.ts`](./src/lib/sarvam/managed-agents.ts) against the official REST endpoint `https://chat.sarvamclaw.sarvam.ai` (`Authorization: Bearer` + `X-Panja-Origin: managed_agents`).
   - Added protected route [`src/app/api/cowork/plan/route.ts`](./src/app/api/cowork/plan/route.ts) with idempotent agent resolution, LRU caching, strict Zod schema validation, zero built-in tools, and transparent `local_deterministic` fallback.
   - Added interactive `"Generate my personalized study plan"` UI with one-click adjustments (`"Only 15 minutes daily"`, `"Explain today's topic in Telugu"`, `"More practice with my weak concept"`).
2. **Read-Only MCP Connector (`/api/mcp`):**
   - Stateless Streamable HTTP MCP server exposing `list_skills`, `get_lesson_summary`, and `build_study_plan` — strictly read-only, zero PII, zero code execution.
3. **Fixed `U1` Shorthand Grading Bug & Added Holdout Suite:**
   - Catches `r=2 w=1 x=4` and reversed `"everyone gets read and write access with 640"` claims while preserving negated warnings and `r=4 w=2 x=1`.
   - Added explicit `"Unable to assess reliably"` honesty path for ambiguous explanations.
   - Added 16 new independent holdout tests in `src/lib/evaluate-holdout-v7.test.ts`.
4. **`"Prove Your Mastery"` Evidence Chain & Flagship Voice Flow:**
   - Added [`src/lib/adaptive/mastery-evidence.ts`](./src/lib/adaptive/mastery-evidence.ts) and UI panel connecting all 7 mastery stages (`Diagnostic` → `Lab` → `Teach-Back` → `5-Q Quiz` → `Unseen Transfer` → `Independent vs Assisted Verdict` → `7-Day Study Plan`).
   - Added `"Explain it in your own words."` prompt focus plus Telugu & Hindi quick-start examples in `TeachBackPanel.tsx`.
5. **Calm First-Time Student UX:**
   - Simplified primary hero CTA to `"Start learning"` when unstarted; reviewer details stay cleanly separated at the bottom.
6. **Honest Health & Attribution:**
   - `/api/health` reports `version: "7.0-adaptive"`, keeps **10** historically live-verified products in `liveVerified`, and marks programmatic Cowork Managed Agents accurately as `offlineReadyPendingLive`.
