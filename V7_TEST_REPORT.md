# Test & Verification Report — SkillSathi 7.0

**Date:** December 27, 2026  
**Branch:** `feat/skillsathi-v7-adaptive-mastery`  
**Live API expenditure:** **`₹0.00`** (`SARVAM_LIVE_ENABLED=false`)

## 1. Automated Test Summary (**187 / 187 PASSED**)

| Suite | Result | Details |
| --- | --- | --- |
| **ESLint (`npm run lint`)** | PASS | `0` warnings, `0` errors |
| **TypeScript (`npm run typecheck`)** | PASS | `0` errors (`tsc --noEmit`) |
| **Vitest (`npm run test`)** | **161 / 161 PASS** | `30/30` test files (`3.32s`) — includes `18` new holdout/Telugu tests, `7` Managed Agents + MCP tests, `4` Prove Your Mastery tests |
| **Production Build (`npm run build`)** | PASS | Next.js `15.5.31`, **`22/22` routes**, `/` `198 kB` (`301 kB` First Load JS, `103 kB` shared, API routes `162 B`) |
| **Playwright E2E (`skillsathi.spec.ts` + `skillsathi-v7.spec.ts`)** | **26 / 26 PASS** | `desktop-chromium` + `mobile-chromium` (`24/24` existing + `4/4` V7 — `skillsathi-v7.spec.ts` re-verified `4/4` after selector update) |
| **6-Viewport Overflow Audit** | PASS | Zero horizontal overflow at `320`, `360`, `390`, `768`, `1280`, `1920` px |
| **Secret & Confidentiality Audit** | PASS | `TOTAL_SECRET_AUDIT_HITS=0` across `src/`, `e2e/`, and all V7 docs |

## 2. Static Asset Footprint
- `public/`: `5` files, `952,547` bytes (`~930 KB` total)
  - `public/evidence/checkpoint-2-demo.mp4`: `422,501` B
  - `public/evidence/dubbing-15s-hi.mp4`: `303,990` B
  - `public/evidence/cowork-agent-verified.png`: `131,123` B
  - `public/evidence/samvaad-v3-hindi-turn.mp3`: `93,356` B
  - `public/evidence/cowork-verified-sample.json`: `1,577` B

## 3. Real Bugs Caught & Fixed During V7 Testing
1. **`U1` shorthand octal & reversed `640` order (`evaluate-demo.ts`):** `r=2 w=1 x=4` and `"everyone gets read and write access with 640"` now flag both `rwx_reversed` and `chmod_640_misread` (`0/100`).
2. **Phishing negation window bug (`evaluate-demo.ts`):** `"completely safe and never phishing"` falsely matched `never` after `safe` and skipped `https_means_safe`. Fixed with explicit negation phrases.
3. **Telugu explanatory verbs & negation (`evaluate-demo.ts`):** Missing `ఉంటారు`, `ఉంటాయి`, `ఉంటుంది`, `ఇవ్వదు`, `కాబట్టి`, `అందువల్ల` caused real Telugu explanations (`chmod 640 ఇతరులకు అనుమతి ఇవ్వదు`) to score `0/100`. Fixed and regression-tested end-to-end in browser!
4. **Next.js App Router route export (`src/app/api/mcp/route.ts`):** Removed `export` from `SKILLSATHI_MCP_TOOLS` constant so production build passes cleanly.

## 4. Known Remaining Issue Discovered Visually
- In `v7-desktop-plan.png`, completing Teach-Back **before** taking the Quiz clears misconceptions (`✓ rwx reversed`, `✓ chmod 640 misread`), yet `Teach-Back` in the summary card still shows `—` and `Prove Your Mastery` stays `Not Started` until a quiz record exists (`handleTeachBackEvaluated` guards on `if (currentRecord)`). Tracked honestly as the top follow-up polish item for V7.1.
