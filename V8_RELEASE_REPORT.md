# SkillSathi 8.0 — Fix My Mistake Release Report

**Release Date (IST):** December 28, 2026 (Day 4 — final deadline **Dec 30, 12:00 AM IST**)  
**Official V8.0 Demo Video:** [https://youtu.be/pae7HUn4z_o](https://youtu.be/pae7HUn4z_o) (`114s`, Public, `PLAYABILITY=OK`) — previous V7.1 demo preserved: [https://youtu.be/5s6U_TRytRo](https://youtu.be/5s6U_TRytRo)  
**Additional Sarvam Spend:** **`₹0.00`** (`SARVAM_LIVE_ENABLED=false`; cumulative V7.1 spend remains `~₹0.1483` vs `₹15.00` ceiling)  
**Live Deployment:** Render Free `dep-dcoltjflk1mc73fb4nug` (`c3c806d`, `/api/health` = `8.0-fix-my-mistake`, `SARVAM_LIVE_ENABLED=false`) · Public repo `a182973` (MIT)

---

## 1. P0 Defect — Reproduced RED First & Fixed Mathematically

| Case | Input | V7.1 (Before) | V8.0 (After) |
| --- | --- | --- | --- |
| **Answer A (Valid)** | `"Read is 4, write is 2 and execute is 1. With chmod 640 the owner can read and write, the group can only read, and everyone else has no permissions. Giving everyone full access with 777 is unsafe."` | `100/100`, `[]` | **`100/100`, `[]`** |
| **Answer B (Owner/Group Swap)** | `"Read is 4, write is 2 and execute is 1. With chmod 640 the owner can only read, the group can read and write, and everyone else has no permissions. Giving everyone full access with 777 is unsafe."` | **`100/100`, `[]` (BUG!)** | **`33/100`, `["mode_role_mismatch"]`, mastery BLOCKED** |

- **Exact correction returned for B:** *"For chmod 640, owner gets 6 (rw-: read and write) — your claim (read only) incorrectly omits/denies write. For chmod 640, group gets 4 (r--: read only) — your claim (can read and write) incorrectly grants write."*
- **Zero hard-coded sentence matching:** Single source of truth [`src/lib/linux-permissions-model.ts`](file:///c:/Users/mrush/SkillSathi/src/lib/linux-permissions-model.ts) + actor/action/mode/negation/exclusivity verifier [`src/lib/permission-claim-verifier.ts`](file:///c:/Users/mrush/SkillSathi/src/lib/permission-claim-verifier.ts) works across ANY 3-digit octal mode (`640`, `650`, `600`, `644`, `755`, `777`, etc.) in **English, Hindi (`और`), and Telugu (`మరియు`)**.
- **Stale response protection:** `evalRequestIdRef` + `AbortController` in [`src/components/TeachBackPanel.tsx`](file:///c:/Users/mrush/SkillSathi/src/components/TeachBackPanel.tsx).
- **Coverage vs Correctness separated:** Explicit red banner **`Accuracy / Role Check: Failed (mode_role_mismatch) — Mastery blocked until corrected.`**

---

## 2. P1 Feature — `"Fix My Mistake"` Signature Learning Loop
- **One-click hero goal:** `"Share a team file safely"` in [`src/components/LandingDashboard.tsx`](file:///c:/Users/mrush/SkillSathi/src/components/LandingDashboard.tsx) + dedicated **`Fix My Mistake`** tab in [`src/app/page.tsx`](file:///c:/Users/mrush/SkillSathi/src/app/page.tsx).
- **Step 1 (`team-config.yaml`, `460 → 640`):** Starts with the exact swapped `460` setup, highlights the 2 wrong cells (`[data-cell-wrong="true"]`), shows one concrete consequence sentence, offers a **replayable worked example** (`Pause`, `Replay`, `Transcript`, `prefers-reduced-motion`).
- **Step 2 (Fresh Transfer `team-report.sh`, `640 → 650`):** Different executable file without revealing the answer; hints tracked separately as `assisted`.
- **Step 3 (Offline Viva Check):** *"Which permission does the group lose when chmod 650 changes to 640?"* (Answer: **execute permission; read remains**) — EN/HI/TE offline deterministic check honestly labeled **`Local Deterministic Rule (Not Live Sarvam)`**, rejecting read/write/owner/all-access/reversed answers.
- **Reload Persistence (Zero Raw Prose):** `fixMyMistake` saved inside Zod-validated `LocalProgressStore` (`src/lib/storage.ts`), preserving Task 1 (`640`), Task 2 (`650`), hint flags (`assisted` vs `independent`), Viva pass/fail status, and Python check category across full page reloads.
- **Assisted vs Independent Separation in Exports:** JSON & Markdown 7-day plan exports now include explicit `achievementSummary` (`status`, `label`, `assisted`, `independent`, `masteryTier`, `hintsUsed`).
- **Bonus Python Boundary Case:** Unseen range check (`150` out of `1–100`, `" 42 "` whitespace trim, `eval()` blocked, zero execution).
- **Honest Learning Record:** Driven strictly by real session events (`Not attempted` for missing evidence, zero invented percentage gains).

---

## 3. Baseline vs Final Automated Verification (**224 / 224 PASS**)

| Check | V7.1 Baseline | V8.0 Final |
| --- | :---: | :---: |
| ESLint | `0` warnings / errors | **`0` warnings / errors** |
| TypeScript (`tsc --noEmit`) | `0` errors | **`0` errors** |
| Vitest | `31` files / `168` tests | **`34` files / `190` tests PASS (`0` failed, `0` skipped)** |
| Next.js `15.5.31` Build | `22` routes (`302 kB` JS) | **`22` routes (`310 kB` JS, `103 kB` shared)** |
| Playwright E2E | `26` tests | **`34` tests PASS (`0` failed, `0` skipped, `0` console errors)** |
| Responsive Overflow | `320–1920px` | **Single-row nav at `1280px`; zero overflow at `320`, `390`, `768`, `1280`, `1440`, `1920` px** |
| Privacy & Secret Scan | `0` hits | **`V8_PRIVACY_HITS=0`** |

## 4. Remaining Honest Gaps & Unverified Items
- Human usability testing (`USABILITY_PROTOCOL_V8.md`): **`n = 0`** willing participants tested so far (automated checks kept strictly separate).
- 8 non-core Indic language packs remain AI-translated pending native-speaker review (offline Teach-Back stays honestly ungraded).
- Deferred build-time `postcss` advisory nested inside `next@15.5.31` (LOW runtime risk; major `next@16` intentionally deferred).
- Final hackathon submission form: **not yet posted** on `/faq` or `#update` (watch Discord before Dec 30, 12:00 AM IST).
- Cold-start note: Render Free sleeps after inactivity; warm local requests respond in `< 50 ms`, while Render Free cold start is typically ~30–60s (documented honestly with README quick-try fallback).

## 5. Earned Points Snapshot (Separate From Forecasts)
- **Currently credited (Dec 27, 11:17 PM IST):** **`276` pts, Rank `#38` (tied with `#1–#37`), `46/50` project quality, `11/11` Sarvam products, `3` streak days, `15` approved posts.**
- **Upcoming legitimate opportunities (not guaranteed):** Dec 28 up to `+25` (`5` streak + `20` posts), Dec 29 up to `+40` (`5` streak + `15` five-day bonus + `20` posts), `Shipped` `+20` over `Building`, Project score `0–4` more pts possible.
