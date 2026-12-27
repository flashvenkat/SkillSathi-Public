# Competitive Analysis — SkillSathi 7.0

**Date:** December 27, 2026  
**Baseline leaderboard check (Dec 27, 2026, 2:35 PM IST):**
- **SkillSathi:** Rank `#57`, `259` pts (`Building 30`, `10` products `65`, `3 days` streak `15`, assets `45`, `Project score: 34/50`, `15` approved posts `60`, feedback `10`)
- **Top benchmark:** `274` pts (`shambhavi .` / `RedPen`, `Aditya Vikram Singh`, `Bollavaram Sandeep Kumar` / `beram`, `VEERABABU JAKKULA`), followed closely by `273` pts (`Paramvir Singh`).

> **Scope & integrity:** Competitor repositories were inspected **read-only** for architecture, UX, and Sarvam integration patterns only. No competitor code, prompts, assets, or copy were copied or executed.

---

## 1. Repository Comparison Matrix

| Dimension | `ShambhaviCode/RedPen` | `webneco/shutter` | `sandeepbollavaram/beram` | SkillSathi 6.1 (Baseline) | SkillSathi 7.0 (Target) |
| --- | --- | --- | --- | --- | --- |
| **Domain / Track** | Bill checking & money coach | Shopkeeper short-video creator | Counter voice billing for kirana | Multilingual AI technical skill coach (`Learn a New Skill`) | Multilingual AI technical skill coach (`Learn a New Skill`) |
| **Cowork / Managed Agents** | Programmatic REST (`chat.sarvamclaw.sarvam.ai`, `Authorization: Bearer`, `X-Panja-Origin: managed_agents`), `output` validated against deterministic facts | Programmatic TS SDK (`AgentSpec`, `sarvam-105b`, multi-turn plan changes) + Streamable HTTP MCP connector (`/api/mcp`) | 4 programmatic Cowork agents (`market`, `examiner`, `reader`, `judge`) with strict schemas & deterministic validation | Manual Indus Cowork workspace workflow only (**not credited** on `#points` rule: *"a feature in your code really uses"*) | Programmatic REST client (`src/lib/sarvam/managed-agents.ts`), `/api/cowork/plan` with modification turns & deterministic fallback, plus read-only `/api/mcp` connector |
| **Deterministic Truth Gate** | Every number in agent reply must exist in bill facts; rules do all sums | Grounding check verifies customer doubts reference owner's spoken words; dates require search | Rules first, model second; every bill number/ID verified; impossible quantities rejected | Deterministic rubric scoring (`0/33/67/100`), quiz & transfer checks, hint tracking — **1 known shorthand bug (`U1`)** | Fix `U1` (`r=2 w=1 x=4` + reversed `640`), add `"Unable to assess reliably"` honesty path, expand independent holdout test suite, validate all Cowork plan IDs/days |
| **Flagship Core Experience** | Upload/paste bill → circled findings → message/letter → call Asha | Speak goods → AI customer doubts → 2 voice turns → vertical MP4 | Speak bargaining dialogue → live bill & UPI slip → ask box | 3 built-in lessons + 3 labs + Study Studio + 10 Sarvam adapters | Calm `"Start learning"` → `"Explain it in your own words."` voice/text teach-back → `"Prove Your Mastery"` unseen challenge → adaptive 7-day Cowork study plan |
| **Multilingual Scope** | UI in 97 languages; TTS/voice in 10 Indic + EN | 11 languages (10 Indic + EN) with own-script checks | 11 languages (10 Indic + EN) with native-script validation | 11 languages (10 Indic + EN); offline rubric verified for EN/HI/TE, honest ungraded notice for other 8 | Same honest 11-language architecture + explicit 7-dimension coverage audit (`UI`, `Lesson`, `Quiz`, `STT`, `TTS`, `Teach-Back`, `Revision Plan`) |
| **Independent Testing** | 153 tests + mock Sarvam + live verification script | Unit tests covering grounding, dub slicing, 3D, MCP connector | 291 tests + 1,835 utterance corpus + adversarial bargaining & crash tests | 154 tests (132 Vitest + 22 Playwright) | 190+ tests including `U1`, 35+ holdout grading cases, Managed Agents schema/fallback/idempotency, MCP connector, and 6-viewport overflow audit |
| **First-Time UX & README** | Strong visual grid, plain language, 60-second judge guide, clear honesty section | Calm single-box hero, closed Cowork drawer, honest limits | Clear interactive demo line-by-line, strong "Honest" section | Slightly technical hero & reviewer jargon visible early; V6.1 score `34/50` | Calm `"Start learning"` primary CTA, reviewer tools separated, concise README with architecture & verification matrix |

---

## 2. Key Lessons Adopted (Original Engineering Only)

1. **Close the real programmatic Cowork gap:** Official Sarvam Managed Agents docs confirm REST access at `https://chat.sarvamclaw.sarvam.ai` using `Authorization: Bearer <SARVAM_API_KEY>` and `X-Panja-Origin: managed_agents` (*not* `api-subscription-key`). Implementing a real server-side Managed Agents planner (`skillsathi-adaptive-mentor`) with idempotent agent lookup, strict `output_schema`, zero built-in tools, bounded polling, and deterministic validation directly satisfies *"a feature in your code really uses."*
2. **Validate AI plans against deterministic learner truth:** Just as `RedPen` refuses invented bill amounts and `Beram` refuses unknown product IDs, SkillSathi's Cowork adapter rejects any unknown `lessonId`, out-of-range `day`, or score-tampering claim, and falls back honestly to local deterministic planning.
3. **Read-only MCP interoperability:** A small, stateless Streamable HTTP MCP route (`/api/mcp`) with 3 strictly read-only, zero-PII tools (`list_skills`, `get_lesson_summary`, `build_study_plan`) lets Sarvam Cowork workspaces inspect SkillSathi curriculum and generate study plans cleanly.
4. **Harder independent grading tests:** `Beram`'s unseen utterance testing highlights why SkillSathi needs an explicit holdout suite (`src/lib/evaluate-holdout-v7.test.ts`) catching shorthand errors like `U1` (`r=2 w=1 x=4`), negation inversions, keyword stuffing, ambiguous answers, and code-mixed phrasing.
5. **Calm, student-first opening screen:** All three top projects put **one clear action** at the top and push technical details, matrices, and honest limitations into clean secondary sections.

---

## 3. What Remains Uniquely SkillSathi

- **Closed-loop mastery verification (`Prove Your Mastery`):** None of the three commerce/finance apps model **pre-diagnostic → misconception detection → interactive safe lab → teach-back → unseen practical transfer challenge → independent vs assisted mastery → spaced review**.
- **Safe cybersecurity & systems education:** Browser-only simulations for Linux file permissions (`chmod`), Python input validation, and fictional `.invalid` phishing URL inspection — zero arbitrary shell execution, zero unsafe URL navigation.
- **Radical grading honesty:** Never rewards keyword stuffing, never fabricates offline Indic grading certainty, separates verified built-in mastery from custom Study Studio lessons, and explicitly tags live vs cached vs offline plans.
