# Multilingual Coverage Audit — SkillSathi 7.0

All 11 platform languages (English + 10 Indian languages) audited honestly across **7 separate dimensions**:

| Language | Code | Sarvam Code | UI Strings | Lessons (3) | 5-Q Quiz | STT (Live) | TTS (Live) | Teach-Back (Offline) | 7-Day Revision Plan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **English** | `en` | `en-IN` | Full (native) | Verified native | Verified native | Supported + verified | Supported + verified | Full rubric + contradiction checks | Full + preference cap |
| **Hindi** | `hi` | `hi-IN` | Full (native) | Verified native | Verified native | Supported + verified | Supported + verified | Full rubric + contradiction checks | Full + HI guidance |
| **Telugu** | `te` | `te-IN` | Full (native) | Verified native | Verified native | Supported + verified | Supported + verified | Full rubric + contradiction checks + TE starter | Full + TE guidance |
| **Tamil** | `ta` | `ta-IN` | Full + AI-translated badge | AI-translated (`ta.json`) | AI-translated | API-supported (untested live) | API-supported (untested live) | **Honest ungraded self-check** (`unsupported_language`) | English plan + TA guidance note |
| **Kannada** | `kn` | `kn-IN` | Full + AI-translated badge | AI-translated (`kn.json`) | AI-translated | API-supported (untested live) | API-supported (untested live) | **Honest ungraded self-check** | English plan + KN guidance note |
| **Malayalam** | `ml` | `ml-IN` | Full + AI-translated badge | AI-translated (`ml.json`) | AI-translated | API-supported (untested live) | API-supported (untested live) | **Honest ungraded self-check** | English plan + ML guidance note |
| **Marathi** | `mr` | `mr-IN` | Full + AI-translated badge | AI-translated (`mr.json`) | AI-translated | API-supported (untested live) | API-supported (untested live) | **Honest ungraded self-check** | English plan + MR guidance note |
| **Bengali** | `bn` | `bn-IN` | Full + AI-translated badge | AI-translated (`bn.json`) | AI-translated | API-supported (untested live) | API-supported (untested live) | **Honest ungraded self-check** | English plan + BN guidance note |
| **Gujarati** | `gu` | `gu-IN` | Full + AI-translated badge | AI-translated (`gu.json`) | AI-translated | API-supported (untested live) | API-supported (untested live) | **Honest ungraded self-check** | English plan + GU guidance note |
| **Punjabi** | `pa` | `pa-IN` | Full + AI-translated badge | AI-translated (`pa.json`) | AI-translated | API-supported (untested live) | API-supported (untested live) | **Honest ungraded self-check** | English plan + PA guidance note |
| **Odia** | `or` | `od-IN` | Full + AI-translated badge | AI-translated (`or.json`) | AI-translated | API-supported (untested live) | API-supported (untested live) | **Honest ungraded self-check** | English plan + OR guidance note |

## Key Quality Safeguards
- **No false zeros:** Learners typing Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, or Odia offline receive `evaluationStatus: "unsupported_language"` with self-check rubrics — never a penalizing `0/100`.
- **Technical token preservation:** Commands (`chmod 640`, `eval()`, `ValueError`, `.invalid`) stay in ASCII across all translations and Cowork plans.
- **Native-review disclaimer:** The 8 Sarvam Translate-generated packs carry a visible `AI-translated` badge in the UI and have **not** yet been reviewed by native human speakers.
- **Keyboard & script fonts:** Root `<html lang>` updates dynamically on language change with script-aware CSS font classes.
