# SkillSathi 4.0 — Learning Impact & Evaluation Report

**Release**: SkillSathi 4.0 — Learning Impact Edition  
**Date**: December 26, 2026  
**Track**: Sarvam Year-End Hackathon 2026 — *Learn a New Skill*  
**Important Disclosure**: No human-participant efficacy study has been conducted for this release. All evaluation numbers below come strictly from **deterministic automated benchmarks** and **non-sensitive local-session software logic**, not fabricated user studies or scientific claims.

---

## 1. The Educational Problem

Indian engineering and CS students often learn core technical skills (Linux permissions, secure Python validation, phishing defense) in a second or third language. Two failure modes dominate:

1. **Passive consumption**: Reading static English documentation or watching tutorials creates an *illusion of competence*.
2. **Brittle automated grading**: Simple keyword matchers reward buzzword lists (`read write execute owner group 640`) or fail to catch dangerous misconceptions (`chmod 777 is safe`, `eval() is safe`, `HTTPS guarantees a safe site`).

---

## 2. Closed-Loop Adaptive Architecture (SkillSathi 4.0)

SkillSathi 4.0 upgrades the linear 3.0 flow into a measurable **8-stage adaptive loop** where each stage influences the next:

```text
1. Diagnostic Pre-Check (3 Qs, foundational/applied)
     ↓  flags missed concepts → highlights matching lesson sections
2. Personalized Micro-Lesson + Playgrounds (zero shell execution)
     ↓
3. Teach-Back (Voice STT / Typed, EN/HI/TE + 8 Indic packs)
     ↓
4. Misconception Correction (Sarvam Prism / heuristic guard)
     ↓  one-click jump to interactive lab; tracks detected → corrected
5. Deterministic 5-Question Mastery Quiz
     ↓
6. Transfer Post-Assessment (3 NEW real-world scenarios)
     ↓
7. Transparent Learning Impact Report (Pre → Post delta + gaps)
     ↓
8. Spaced Revision Schedule (0d / 1-3-7d / 5-14-30d product defaults)
```

---

## 3. Non-Overlapping Assessment Design

- **3 built-in core topics**: `linux-permissions-01`, `python-validation-01`, `phishing-urls-01`.
- **18 new adaptive questions** (`9` Diagnostic + `9` Transfer) plus **15 existing lesson quiz questions** = **33 deterministic questions** total.
- Automated schema verification guarantees:
  - Zero ID or English-prompt overlap across Diagnostic, Lesson Quiz, and Transfer sets.
  - Every adaptive question maps to an existing `linkedSectionId` and rubric `conceptId`.
  - Complete `en`, `hi`, and `te` translations preserving technical tokens verbatim (`chmod`, `640`, `eval()`, `https://`, etc.).
- **Multilingual disclosure**: Core `en`, `hi`, `te` content is authored directly; the 8 additional Indic packs (`ta, kn, ml, mr, bn, gu, pa, or`) are Sarvam Translate outputs clearly badged as AI-translated pending native-speaker review.

---

## 4. Automated Learning-Engine Benchmark (`evaluation-benchmark.test.ts`)

Tested deterministically across representative learner profiles (exact suite pass counts recorded in [TEST_REPORT.md](./TEST_REPORT.md)):

| Learner Profile | Input Example | Expected Behavior | Verified Outcome |
| :--- | :--- | :--- | :--- |
| **Keyword stuffing** | `"read write execute owner group others 640 chmod"` | Reject buzzword list without explanatory phrasing | `score = 0` (blocked) |
| **Linux contradiction** | `"chmod 777 is safe and recommended for private files..."` | Cap score & flag least-privilege violation | `score <= 33` + misconception warning |
| **Python contradiction** | `"You should use eval() because it is safe for untrusted user input..."` | Cap score & reject arbitrary code execution advice | `score <= 33` + warning |
| **Phishing contradiction** | `"HTTPS padlock always guarantees a website is safe and never phishing."` | Cap score & correct encryption-vs-identity myth | `score <= 33` + warning |
| **Ambiguous fragment** | `"permissions are important"` | Do not award partial mastery | `score = 0` |
| **Concise correct (EN)** | `"Read, write, execute control owner, group, and others; chmod 640 follows least privilege."` | Reward concise correct reasoning | `score = 100` |
| **Partial explanation** | `"Owner gets read and write permissions on the file."` | Credit only covered concept, never inflate to 100 | `score < 100` |
| **Hinglish code-mix** | `"rwx ka matlab read write execute hai, aur owner group others ko chmod 640 se least privilege dete hain."` | Do not penalize natural code-mixing | `score = 100` |
| **Telenglish code-mix** | `"read write execute permissions owner group others ki untayi, chmod 640 valla least privilege untundi."` | Do not penalize natural code-mixing | `score = 100` |
| **Diagnostic → Lesson** | `dx-linux-2-ugo` missed (`67%`) | Highlight `who-ugo` section only | `prioritySectionIds = ["who-ugo"]` |
| **Transfer clears gap** | `33%` Pre → `100%` Post | Compute `deltaPoints = +67`, clear open gaps | Verified |
| **Sample fixture isolation** | Judge clicks *Preview Illustrative Sample* | Must visibly warn *"NOT real student data"* | Badge + caveat enforced |

---

## 5. Honest Limitations & Future Human Validation

1. **No human study yet**: No student participants, retention surveys, or A/B trials have been run yet. Next step after the hackathon is a small consented pilot (10–20 undergraduate learners) tracking real pre/post gains and native-speaker review of the 8 Indic packs.
2. **Heuristic demo mode**: On the public Render URL (`SARVAM_LIVE_ENABLED=false`), Prism and 105B run deterministic/heuristic offline approximations; live Sarvam API calls remain restricted to protect credits.
3. **Default review intervals**: `0d / 1-3-7d / 5-14-30d` are proposed product defaults, not scientifically validated spacing curves.
4. **Privacy-by-design**: Zero raw transcripts, audio blobs, or learner prose are stored in `localStorage`; only numeric scores, concept IDs, misconception flag labels, and timestamps persist.
