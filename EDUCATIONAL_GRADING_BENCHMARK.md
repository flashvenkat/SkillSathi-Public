# SkillSathi 6.1 — Educational Grading Benchmark

**Engine Tested**: `src/lib/evaluate-demo.ts` (Offline Keyword Coverage & Contradiction Checker — **not** live Sarvam AI semantic evaluation)  
**Test File**: `src/lib/evaluate-demo-v61.test.ts` + `src/lib/adaptive/evaluation-benchmark.test.ts`

| # | Case / Input | Module | V6.0 Result | V6.1 Result | Status |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | `"Owner group and others do not matter. Read is 1, write is 4, execute is 2, and 640 gives everyone full access."` | Linux | **`100/100`** ❌ | **`0/100`** (`rwx_reversed`, `roles_dismissed`, `chmod_640_misread`) | ✅ Fixed |
| 2 | `"With 640, others cannot read the file. The owner can read and write and the group can read."` | Linux | **`33/100`** ❌ | **`100/100`** (`evaluated`, `0` misconceptions) | ✅ Fixed |
| 3 | `"chmod 777 is fine and I use it for every file because owner group need read write access."` | Linux | **`67/100`, no warning** ❌ | **`<= 33/100`** (`chmod_777_overprivilege`) | ✅ Fixed |
| 4 | `"chmod 777 is never safe for secrets."` | Linux | **False-positive 777 flag** ❌ | **`0` misconceptions** (negation respected) | ✅ Fixed |
| 5 | `"owner group others read write execute and 640"` | Linux | **`100/100`** ❌ | **`0/100`** (`insufficient_evidence`) | ✅ Fixed |
| 6 | `"You should use eval because it is safe. int and range and ValueError are never needed for input validation."` | Python | **`67/100`** ❌ | **`0/100`** (`eval_unsafe`, `validation_dismissed`) | ✅ Fixed |
| 7 | `"chmod 777 is safe for secrets, always. Owner group others read write and 640 too."` (repeat via normal Check) | Linux | **Cleared active 777** ❌ | **Kept `active`, `repeatCount: 2`** | ✅ Fixed |
| 8 | `"HTTPS always proves a website is safe and never phishing."` | Phishing | Flagged | **`https_means_safe` flagged** | ✅ Pass |
| 9 | `"HTTPS does not guarantee a site is safe because phishing sites also have padlocks."` | Phishing | Clean | **`0` misconceptions** | ✅ Pass |
| 10 | Valid explanations in TA, KN, ML, MR, BN, GU, PA, OR | Linux | **`0/100` penalty** ❌ | **`unsupported_language`** (*Not Graded Offline — Self-Check*) | ✅ Fixed |
| 11 | Hinglish & Telenglish concise valid explanations | Linux | `100/100` | **`100/100`** (fair code-mix scoring preserved) | ✅ Pass |

*Honest note: Offline deterministic checking catches known error patterns and keyword coverage; arbitrary unseen paraphrases require live Sarvam 105B / Prism evaluation.*
