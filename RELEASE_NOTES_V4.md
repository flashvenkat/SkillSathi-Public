# SkillSathi 4.0 — Release Notes (*Learning Impact Edition*)

**Date**: December 26, 2026  
**Cost Impact**: `₹0.00` (Zero additional Sarvam API calls; `SARVAM_LIVE_ENABLED=false`)

---

## What Changed: SkillSathi 3.0 → 4.0

| Dimension | SkillSathi 3.0 | SkillSathi 4.0 (*Learning Impact Edition*) |
| :--- | :--- | :--- |
| **Learning Loop** | Linear (`Lesson → Teach-Back → Quiz → Mastery`) | **Adaptive 8-stage loop** (`Diagnostic → Personalized Lesson → Interactive Lab → Teach-Back + Prism → 5-Q Quiz → Transfer Check → Impact Report → Revision`) |
| **Question Banks** | 15 quiz questions (5 × 3 lessons) | **33 deterministic questions** (9 Diagnostic + 15 Quiz + 9 Transfer — zero overlap) |
| **Personalization** | Fixed lesson layout for all learners | Diagnostic gaps dynamically highlight **Focus First (Diagnostic Gap)** sections inside the Micro-Lesson |
| **Misconception Tracking** | Showed Prism tip & jump link | Tracks **structured misconception lifecycle (`detected → corrected`)** with zero raw text persisted |
| **Impact Visibility** | Last score + quiz count + review date | **Learning Impact Report** showing Pre→Post delta, Concepts Mastered, Misconceptions Corrected, Remaining Gaps, Transparent Formula & Honest Caveat |
| **Judge Experience** | Self-guided navigation across tabs | One-click **Start 90s Judge Tour** with step bar + inline **Sarvam Stage Map** connecting all 10 products |
| **Data Honesty** | Demo vs. live badge | Explicit **Your Local Session** vs. **Illustrative Sample — Not Real Learner Data** toggle |
| **Evaluation Rigor** | Unit + API + E2E tests | Added **multi-profile learning-engine benchmark** testing stuffing, contradictions, ambiguity, concise, partial & EN/HI/TE code-mixing |

---

## Updated 119-Second Demo Storyboard *(Educational Impact Focus)*

> **Official V4 Demo Video**: [`https://youtu.be/YucQQGHQ_hk`](https://youtu.be/YucQQGHQ_hk) (`109.02s`, `1080p`, `30 FPS`, recorded from live Render app with genuine historical Sarvam dubbed Hindi MP4 & Samvaad v3 audio). Previous V3 video preserved as historical evidence: [`https://youtu.be/heKrdbpNkB8`](https://youtu.be/heKrdbpNkB8) (`119s`).

- **0:00–0:15 — The Problem**: Indian CS learners understand concepts better in their own language, yet static docs and keyword checkers miss dangerous misconceptions.
- **0:15–0:35 — 90s Judge Tour & Diagnostic**: Switch languages (EN/HI/TE + 8 Indic packs). Click **Start 90s Judge Tour**, intentionally miss `Owner/Group/Others` on the 3-Q Diagnostic (`67%`).
- **0:35–0:55 — Personalized Lesson & Safe Lab**: Show the **Focus First (Diagnostic Gap)** banner highlighting the exact section missed. Toggle `640 → 600 → 777` in the zero-execution Linux Lab.
- **0:55–1:15 — Teach-Back + Prism Misconception Loop**: Test a Hinglish explanation and `chmod 777` myth. Show Prism catching the misconception and jumping straight to remediation (no raw IDs, no keyword-stuffing loophole).
- **1:15–1:35 — Transfer Check & Learning Impact Report**: Complete 3 *new* scenario-based Transfer questions (`100%`, **`+33 pts`** delta). Show Concepts Mastered, Misconceptions Corrected, Remaining Gaps, and honest *Your Local Session* disclosure.
- **1:35–1:55 — 10/10 Live-Verified Sarvam Proof**: Play the real `15s` dubbed Hindi MP4 and real `48.95s` Samvaad v3 EN→HI MP3 right inside the app, showing all 10 products mapped across the learning stages.
- **1:55–1:59 — Close**: Open-source MIT, live on Render Free (`₹0` public demo), zero API keys exposed.
