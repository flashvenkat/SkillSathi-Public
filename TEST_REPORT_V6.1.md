# SkillSathi 6.1 — Automated Test & Security Report

**Date**: December 27, 2026 · **Version**: `skillsathi@6.1.0` · **Spend**: **`₹0.00`**

| Suite | Result | Details |
| :--- | :--- | :--- |
| **ESLint (`npm run lint`)** | **PASS (`0` warnings / `0` errors)** | Clean across all `src/` and `e2e/` |
| **TypeScript (`npm run typecheck`)** | **PASS (`0` errors)** | Strict + `noUncheckedIndexedAccess` |
| **Vitest (`npm run test`)** | **PASS (`27/27` files, `132/132` tests)** | Includes `evaluate-demo-v61.test.ts` (`C1–C3`, `H1–H5`, `M5`, personalized plans) & `v6-benchmark.test.ts` |
| **Production Build (`npm run build`)** | **PASS (`20/20` routes)** | Next.js `15.5.31` standalone, `103 kB` shared First Load JS |
| **Playwright E2E (`--workers=1`)** | **PASS (`22/22` tests, `38.8s`)** | Desktop + mobile Chromium incl. `V6.1 adversarial Teach-Back regression (C1, C2, C3) & cumulative Linux missions` |

## Real Bug Caught During E2E
- Offline `₹0` demo requests to `POST /api/evaluate` were hitting the live-API cooldown gate and returning **HTTP `429`** when learners edited and immediately retried Teach-Back answers. Fixed by bypassing rate limits in `₹0` offline demo mode (mirroring `/api/prism-evaluate`).

## Dependency Advisory Status (`L3` — Honest Disclosure)
- `npm audit`: `0` critical, `1` high (`postcss <= 8.5.22`, transitive via `next`), `1` moderate (`next 9.3.4-canary.0 – 16.3.0-preview.10`). Both point to semver-major **`next@16.5.3`**. Per audit guidance, we **did not** force a breaking major upgrade on deadline day; planned post-hackathon migration.

## Security Headers Verified (`next.config.ts`)
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), geolocation=(), microphone=(self)`
- `X-DNS-Prefetch-Control: off`
- `Content-Security-Policy` added (`default-src 'self' ... frame-ancestors 'none'`)
- `poweredByHeader: false` (`X-Powered-By` removed!)
