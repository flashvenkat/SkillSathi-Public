# SkillSathi 6.1 — Release Notes (*Trust & Reliability Edition*)

**Date**: December 27, 2026  
**Version**: `6.1.0` (`version: "6.1-trust"` on `/api/health`)  
**Additional Sarvam Credit Spend**: **`₹0.00`** (`SARVAM_LIVE_ENABLED=false`)

## Summary of Corrective Fixes

- **C1, C2, H2, H3, H4, H5 (Teach-Back Grader Overhaul)**: Rebuilt `src/lib/evaluate-demo.ts` with clause-aware negation and contradiction detection, wrong octal value-pair detection (`r=4, w=2, x=1`), positive `chmod 777` endorsement checks, strict `EXPLANATORY_PREDICATES` (rejecting keyword stuffing with `"and"` / `"execute"`), and honest `"Keyword Coverage Check (Demo)"` labeling.
- **C3 (8 Additional Indic Languages)**: Scripts without verified offline rubric dictionaries (`ta, kn, ml, mr, bn, gu, pa, or`) return **`unsupported_language`** (*Not Graded Offline — Self-Check Only*) instead of a punitive `0/100`.
- **H1 & M5 (Misconception Lifecycle & Mastery Integrity)**: Shared `detectTeachBackMisconceptions()` across normal `Check` and `Prism Check`; repeating `chmod 777` never clears an active misconception. Low evaluated Teach-Back scores (`< 67`) block `independent_mastery` / `retained_scheduled` (unsupported offline languages exempt).
- **Rapid Demo Iteration Fix (Real UX Bug Caught by E2E)**: Offline `₹0` demo requests to `POST /api/evaluate` no longer trigger HTTP `429` cooldown blocks when learners edit and retry Teach-Back explanations immediately.
- **Cumulative Linux Lab Missions**: `secrets.env (600)`, `team-config.yaml (640)`, and `backup.sh (700)` now stay cumulatively solved (`X/3 Solved`) with a Reset Missions control.
- **Personalized 7-Day Revision Planner**: Day 1–7 titles, activities, labs, and goals genuinely adapt to diagnostic gaps, active misconceptions, hint usage, quiz misses, transfer status, and review band across UI, JSON, and Markdown exports.
- **Sarvam Credibility & Cowork Preview (`M2`, `M4`)**: Distinguished **10 programmatic REST/SDK adapters** from **1 manual Indus Cowork workflow**; fixed Cowork screenshot framing (`object-contain`, `1024×640`); reconciled Samvaad duration (`48.95s` session vs `11.55s` excerpt); updated `/api/health` TTS label to `"env-configured-sarvam-tts-bridge"`.
- **UI/UX, A11y & Security (`L1`, `L2`, `L4`)**: Moved reviewer/judge badges into a subtle bottom strip; added `poweredByHeader: false` and `Content-Security-Policy`; darkened `ink.subtle` / `ink.muted` / `ochre` for WCAG AA contrast; fixed `LanguageSelector` label mismatch and visible Teach-Back `<label>`; added smooth scroll on stage navigation.
