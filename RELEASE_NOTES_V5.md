# SkillSathi 5.0 — Release Notes (*Multilingual Mastery Edition*)

**Date**: December 26, 2026  
**Branch**: `feat/skillsathi-v5-multilingual-mastery` → `master`  
**Sarvam API Spend**: **`₹0.00`** (`SARVAM_LIVE_ENABLED=false`)

---

## Core Upgrades (SkillSathi 4.0 → 5.0)

| Area | SkillSathi 4.0 | SkillSathi 5.0 (*Multilingual Mastery Edition*) |
| :--- | :--- | :--- |
| **Misconception Lifecycle** | Clearing Prism `"none"` cleared *all* historical misconceptions | **Selective concept-linked clearing** (`active → corrected` ONLY when meaningful explanation `>= 20` chars meets the linked rubric ID, or Transfer passes that concept; `repeatCount` tracked) |
| **Session Isolation** | Retaking Diagnostic retained stale `transferScore` | **Unique `sessionId`** per Diagnostic run; old attempts archived to `history[]` (max 20) and stale Transfer scores invalidated |
| **Mastery Transparency** | Single score + review band | **6 Mastery Tiers**: *Not Started → Diagnosed → Developing → Assisted (Hints Used) → Independent Mastery → Retained (Scheduled)* |
| **Hints Tracking** | No pre/post hint support | Toggleable **Concept Hints** on Diagnostic & Transfer questions tracked honestly as `hintsUsed` |
| **Revision Planning** | Next review date only | **7-Day Personal Revision Planner** (local deterministic, zero PII, printable PDF + Markdown + anonymized JSON export; Cowork explicitly unclaimed/disabled) |
| **Sarvam Proof Inside Lesson** | Playable proof only inside `AI Lab` | **Inline Recorded Live Sarvam Proof** (`dubbing-15s-hi.mp4` + `samvaad-v3-hindi-turn.mp3`) embedded directly inside `LessonViewer` |
| **Language Accuracy** | Minor `"11 Indian languages"` phrasing | Corrected to **`10 Indian languages + English`** with explicit fallback disclosure for core EN/HI/TE Diagnostic/Transfer banks |
| **Accessibility & Print** | Standard dark/light CSS | Added `prefers-reduced-motion`, clean `@media print` PDF export styles, and `320px / 360px / 1920px` E2E verification |
| **Checkpoint 2 Package** | Not created | Built & verified **`15.000s` `1920×1080` `30 FPS`** Checkpoint 2 MP4 + live `/evidence/checkpoint-2-demo.mp4` asset |
