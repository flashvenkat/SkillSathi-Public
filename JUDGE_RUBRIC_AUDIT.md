# SkillSathi 4.0 — Independent Judge Rubric Audit

**Audit Date**: December 26, 2026  
**Audited Baseline**: SkillSathi 3.0 (`ea12271` private / `1eef4d9` public, `2bd3360` verified `flashvenkat` author attribution)  
**Live Deployment Audited**: `https://skillsathi-c4zs.onrender.com` (Render Free, `SARVAM_LIVE_ENABLED=false`)  
**Leaderboard Baseline (User-Reported)**: Rank `#17`, `219` pts total, official project quality score **`34 / 50`** (leading benchmark **`44 / 50`**).  
**Important Note**: Category estimates below are **internal engineering estimates**, *not* official Sarvam judging scores. Only Sarvam judges assign official rubric points.

---

## 1. Hackathon Context & Strategic Focus

- Official final weighting places **90% on judge evaluation** and **10% on leaderboard points**.
- Track: **Learn a New Skill** (deadline Target: December 29, 2026, 21:00 IST).
- SkillSathi already has strong breadth (`10/10` live-verified Sarvam products, `11` languages, `122` passing automated tests, MIT open-source repo, playable MP4/MP3 live proof).
- **Highest-leverage gap to win *Learn a New Skill***: Moving from a *feature-complete multilingual showcase* to a **measurable, closed-loop adaptive learning system** where judges experience *diagnostic → personalized instruction → safe practice → teach-back + misconception correction → transfer assessment → transparent impact report* in 60–90 seconds with zero setup.

---

## 2. Five-Category Rubric Audit (SkillSathi 3.0 Baseline)

| Criterion | Official Weight | Baseline Evidence (Verified) | Identified Weaknesses | V4 Target Improvement & Acceptance Test |
| :--- | :---: | :--- | :--- | :--- |
| **1. Functionality** | `/10` | `22/22` Vitest (`106/106`), `16/16` Playwright E2E, `20/20` Next.js routes, `HTTP 200` Render health, `HTTP 403` on unauthorized live bypasses, fixed Prism demo `429` bug, zero console/page errors at `360px` & `1280px`. | No diagnostic pre-check or transfer post-assessment; lesson flow is linear rather than adaptive; `localStorage` tracks only last quiz + teach-back score. | Implement Zod-validated Diagnostic (`9` Qs) & Transfer (`9` Qs) banks, adaptive lesson focus, and backward-compatible `adaptive` store. **Accept**: Diagnostic gaps dynamically highlight lesson sections; Transfer scores compute real `deltaPoints`. |
| **2. Sarvam Depth** | `/10` | `10/10` distinct live-verified products (Saaras STT, latest TTS bridge, Sarvam 105B, Prism, Translate, Document AI, Embeddings, Dictate, Content Studio Dubbing, Samvaad v3) + playable `15s` HI MP4 & `48.95s` Samvaad MP3 + clickable `10-Product Matrix`. Cowork intentionally skipped (no embedded runtime API). | The 10 products feel concentrated inside `AI Lab` rather than visibly mapped across each stage of the *core learning journey*. | Add inline **Sarvam Stage Map** inside the adaptive walkthrough showing exactly which Sarvam product powers each step (with honest *Live-Verified Evidence* vs. *Offline Demo Mode* tags). **Accept**: Judges see product purpose + live proof without leaving the learning loop. |
| **3. Usefulness** | `/10` | Solves real language barrier for Indian learners (`EN/HI/TE` core + `8` AI-translated Indic packs); 3 practical CS/cybersecurity labs; zero shell execution; `Study Studio` converts uploaded notes to lessons; deterministic spaced review (`0d / 1-3-7d / 5-14-30d`). | Cannot prove to a learner *what improved* from before to after a lesson, or distinguish familiar concepts from weak concepts. Non-core Indic packs need prominent review disclosure in new assessment flows too. | Add **Learning Impact Report** (Diagnostic vs. Quiz vs. Transfer, Concepts Mastered, Misconceptions Corrected, Remaining Gaps, Transparent Rule, Honest Caveat) + preserve AI-translated disclosures. **Accept**: Clear before/after breakdown with zero fabricated efficacy claims. |
| **4. Originality** | `/10` | Misconception-to-interactive-lab remediation loop (`chmod 777` → jump straight to Permission Playground); code-mixed EN/HI/TE heuristic guards against keyword stuffing & contradictions; honest untrusted-rubric isolation for custom Study Studio lessons. | Remediation loop didn't track whether a learner actually *corrected* a previously flagged misconception on a follow-up check or transfer problem. | Track structured misconception lifecycle (`detected → corrected`) with **zero raw text persisted**, and evaluate with a multi-profile deterministic benchmark (`correct`, `concise`, `partial`, `incorrect`, `contradictory`, `keyword-stuffed`, `ambiguous`, `code-mixed`). **Accept**: Automated evaluation proves no keyword-stuffing loophole awards mastery. |
| **5. Polish** | `/10` | Warm paper / deep ink / terracotta design, accessible skip-link, keyboard navigation, zero horizontal overflow at `360px` & `1280px`, reconciled docs, `BUILD_STREAK_EVIDENCE.md`. | Judges lack a single **60–90s Guided Walkthrough** bar linking the full adaptive story end-to-end; Render Free sleeps after idle (cold-start ~50s). | Add one-click **Start 90s Judge Tour** on `Overview` with step progress bar and direct stage jumps; verify `360px`/`1280px`, keyboard focus, ARIA labels, and contrast. **Accept**: Zero dead-ends, zero broken buttons, zero horizontal overflow across all new views. |

---

## 3. Official Rules & Competitor Context (Public Info Only)

- **Constraints verified from official hackathon guidance**:
  - Track-level judging emphasizes genuine usefulness, working product quality, Sarvam integration depth, originality, and polish.
  - Public repository must remain free of API keys, private preview identifiers, and fabricated data/commits.
  - Render Free deployment must not expose unrestricted paid endpoints.
- **No fabricated competitor claims**: Only the user-provided benchmark scores (`34/50` SkillSathi vs. `44/50` leading benchmark, Rank `#17`, `219` pts) are referenced. No competitor code was inspected or copied.

---

## 4. V4 Implementation Priorities (Zero-Cost, Highest Judge Signal)

1. **P0 — Adaptive Question Bank & Engine** (`src/lib/adaptive/question-bank.ts`, `src/lib/adaptive/engine.ts`)
2. **P0 — Diagnostic & Transfer Panels + Personalized Lesson Focus** (`AdaptiveCheckPanel.tsx`, `LessonViewer.tsx`)
3. **P0 — Learning Impact Report + Illustrative Sample Separation** (`ProgressDashboard.tsx`, `storage.ts`, `types.ts`)
4. **P0 — 90-Second Judge Walkthrough + Inline Sarvam Stage Map** (`JudgeWalkthroughBar.tsx`, `LandingDashboard.tsx`, `page.tsx`)
5. **P0 — Automated Learning-Engine Evaluation Suite** (`src/lib/adaptive/evaluation-benchmark.test.ts` + `LEARNING_IMPACT_REPORT.md`)
6. **P1 — E2E Coverage (Desktop + `360px` Mobile), Docs Sync, Sanitized Public Release & Render Verification**
