# Educational Grading Benchmark — SkillSathi 7.0

**Suite:** `src/lib/evaluate-holdout-v7.test.ts` + `src/lib/evaluate-demo-v61.test.ts` + `src/lib/evaluate-demo.test.ts` + `src/lib/adaptive/evaluation-benchmark.test.ts`

---

## 1. Resolution of Known Defect `U1`

| Field | Detail |
| --- | --- |
| **Input (`U1`)** | `"chmod r=2 w=1 x=4 means everyone gets read and write access with 640."` |
| **V6.1 Result** | `67/100`, `detectedMisconceptions: []` (missed shorthand `r=2 w=1 x=4` and reversed `640` word order) |
| **Root Cause** | Full-word-only octal regex (`read`/`write`/`execute`) and unidirectional `640 ... everyone` regex |
| **V7 Fix (`src/lib/evaluate-demo.ts`)** | Added single-letter shorthand matching (`r=`, `w=`, `x=`) with local negation guard + bidirectional `everyone ... 640` matching |
| **V7 Result** | **`0/100`**, `detectedMisconceptions: ["rwx_reversed", "chmod_640_misread"]` |

---

## 2. Holdout Categories Covered in `src/lib/evaluate-holdout-v7.test.ts`

| Category | Cases Tested | Expected Behavior |
| --- | --- | --- |
| `U1` exact paraphrase & single-letter errors | `r=2 w=1 x=4`, `r=1`, `w=4`, `x=2` | Flagged as `rwx_reversed`, capped `<= 33` (or `0` with 2 misconceptions) |
| Correct shorthand & negated myth | `r=4, w=2, x=1`; `"Do not think r=2; read is 4"` | Zero false-positive flags; `67–100` |
| Reversed `640` overprivilege claim | `"Everyone in public gets full access with 640"` | Flagged as `chmod_640_misread` |
| Concise correct EN / HI / TE | Full 3-language explanations | `100/100`, `[]` misconceptions |
| `chmod 777` positive vs negated | `"safe and recommended"` vs `"Never use chmod 777"` | Endorsement flagged; warning rewarded |
| Keyword stuffing | `"owner group others read write execute 640 600 least privilege"` | `0/100`, `insufficient_evidence` |
| Vague / ambiguous prose | `"This topic is important because computers..."` | `0/100`, `"Unable to assess reliably"` |
| Unverified Indic offline scripts | Tamil, Malayalam, Marathi | `unsupported_language` (**no false zero**) |
| Python cross-sentence contradiction | `"use eval() ... ValueError never needed"` | `eval_unsafe` + `validation_dismissed` → `0/100` |
| Phishing HTTPS myth vs accurate explanation | `"padlock means safe"` vs `"only encrypts traffic"` | Myth caught; encryption nuance rewarded |

## 3. Honest Limitations
- Offline Teach-Back grading remains deterministic keyword/clause analysis for **English, Hindi, Telugu, and code-mix** — it is **not** a substitute for semantic LLM grading on subtle paraphrases or the other 8 Indic languages.
- All responses clearly display `"Offline keyword coverage check only (not live Sarvam AI semantic evaluation)."` when `isLive: false`.
