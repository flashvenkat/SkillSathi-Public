# Programmatic Cowork (Managed Agents) Integration — SkillSathi 7.0

**Status:** Implemented & unit/route/E2E verified offline (`SARVAM_LIVE_ENABLED=false`, `₹0.00` spent).  
**Live verification status:** Pending explicit owner spending approval for one bounded Managed Agents test call. Never claimed as live-verified until executed.

---

## 1. Official API Contract Verified

Fetched read-only from `https://docs.sarvam.ai/managed-agents/`:
- **Base URL:** `https://chat.sarvamclaw.sarvam.ai` (overrideable via `SARVAM_MANAGED_AGENTS_URL`)
- **Required Headers:**
  - `Authorization: Bearer <SARVAM_API_KEY>` (*Managed Agents does NOT accept `api-subscription-key`.*)
  - `X-Panja-Origin: managed_agents`
  - `Content-Type: application/json` (for POST requests)
- **Lifecycle endpoints used:**
  1. `GET /v2/agents?limit=100` — idempotent lookup by content-hashed agent name (`skillsathi-adaptive-mentor-<6-char-sha256>`) to avoid creating duplicates.
  2. `POST /v2/agents` — creates agent with strict `output_schema`, `model: "sarvam-105b"`, `reasoning: "none"`, `temperature: 0.2`, `builtin_tools` all disabled.
  3. `POST /v2/agents/{agentId}/versions` — saves version (`409` unchanged tolerated).
  4. `POST /v2/agents/{agentId}/deploy` — deploys version if not live.
  5. `POST /v1/conversations` — starts session (or reuses `sessionId` for follow-up modifications).
  6. `POST /v1/responses` (`stream: false`) — submits anonymized learner JSON or follow-up preference.
  7. `GET /v1/conversations/{sessionId}/responses/{responseId}/status` — bounded polling (`45s` max wait, zero automatic retries).
  8. `GET /v1/conversations/{sessionId}/responses/{responseId}` — extracts `structured_output` (or JSON text fallback).

---

## 2. Source Files

- [`src/lib/sarvam/managed-agents.ts`](./src/lib/sarvam/managed-agents.ts) — `SKILL_SATHI_MENTOR_SPEC`, official REST client, idempotent resolver, LRU cache (`50` entries), strict Zod validator (`validateManagedAgentPlanOutput`), and deterministic offline fallback (`buildDeterministicManagedPlan`).
- [`src/app/api/cowork/plan/route.ts`](./src/app/api/cowork/plan/route.ts) — Protected API endpoint gating live calls behind `SARVAM_LIVE_ENABLED`, `SARVAM_API_KEY`, `demo-auth`, `SARVAM_KILL_SWITCH`, rate limiter, and global live budget.
- [`src/app/api/mcp/route.ts`](./src/app/api/mcp/route.ts) — Stateless read-only Streamable HTTP MCP connector exposing 3 zero-PII tools:
  - `list_skills`
  - `get_lesson_summary`
  - `build_study_plan`
- [`src/components/ProgressDashboard.tsx`](./src/components/ProgressDashboard.tsx) — Learner-facing `"Generate my personalized study plan"` button, quick modification chips (`"Only 15 minutes daily"`, `"Explain today's topic in Telugu"`, `"More practice with my weak concept"`), free-text customization, and transparent source badge (`Offline Deterministic Plan` / `Managed Agents (Cached)` / `Sarvam Managed Agents (Live)`).

---

## 3. Safety, Privacy & Truthfulness Guarantees

- **Zero PII sent upstream:** Payload carries only `lessonId`, `language`, numeric `diagnosticScore`/`transferScore`, `weakConcepts`, `activeMisconceptions`, `hintsUsed`, and learner scheduling preference (`<= 180` chars). Zero names, emails, audio, or raw learner prose.
- **Zero score tampering:** The agent's JSON schema has no mastery-override fields; deterministic rubric, quiz, and transfer scores stay strictly controlled by local verified logic.
- **Curriculum validation:** Rejects any upstream response with mismatched `lessonId`, missing/reordered days (must be `[1,2,3,4,5,6,7]`), or invalid schema, falling back honestly to `local_deterministic` (`isLive: false`).
- **Zero built-in tools:** `web_search`, `sandbox`, `code_mode`, `todo`, `schedules`, `clarify`, and `subagents` are all explicitly set to `false`.
- **Optional pinning:** Set `SARVAM_COWORK_AGENT_ID` in `.env.local` to reuse an existing agent without listing/creating.

---

## 4. Proposed Bounded Live Verification (NOT Executed — Awaits Approval)

| Step | API Endpoint | Est. Calls | Estimated Cost |
| --- | --- | --- | --- |
| Resolve/create + deploy `skillsathi-adaptive-mentor` | `/v2/agents`, `/versions`, `/deploy` | 1–3 | `₹0.00` (metadata) |
| Initial 7-day plan generation | `/v1/conversations` + `/v1/responses` + status/get | 4–8 | `~₹0.50–₹1.50` |
| Follow-up modification (`"Only 15 minutes daily"`) | `/v1/responses` + status/get | 3–6 | `~₹0.50–₹1.50` |
| **Total proposed ceiling** | — | **<= 17 HTTP** | **<= `₹5.00` (well under `₹15` cap)** |

Zero live calls have been made during V7 development.
