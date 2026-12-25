# SkillSathi — Master Progress

**Target Deadline**: December 29, 2026, 9:00 PM IST  
**Current Checkpoint**: SkillSathi 2.0 Release Candidate Ready (`feat/skillsathi-2`; `109/109` tests passed; `887.41 Credits left` reconciled; `public-release-v2` clean-env verification next; private `master` @ `cebc6bf`, public `SkillSathi-Public` @ `6d18113`, and Render Free untouched)  
**Detailed v2 Tracker**: [V2_PROGRESS.md](./V2_PROGRESS.md)  
**Verified YouTube Demo**: https://youtu.be/mNYuTo9sFVA

## Key URLs

- **Private GitHub Repository**: `https://github.com/flashvenkat/SkillSathi` (`PRIVATE`)
- **Live Render Free Deployment (Demo Mode)**: `https://skillsathi-c4zs.onrender.com` (commit `98056e9`, deploy `dep-dcmv5uks728c73ckss00`, `SARVAM_LIVE_ENABLED=false`, no `SARVAM_API_KEY`)

## Completed Phases

- [x] **Phase 1–10**: Core app, 3 EN/HI/TE modules & playgrounds, deterministic `0/33/67/100` rubric scoring, bounded Python TTS bridge, 8/8 live Sarvam checks (EN/HI/TE), `589 MB` healthy non-root Docker image, private GitHub push (`01988ac`), Render Free deployment verified live
- [x] **Final Browser STT Fix & 119s Demo Video**:
  - Root-caused Chromium `MediaRecorder` `HTTP 400` to un-normalized `Content-Type: audio/webm;codecs=opus` multipart headers (plus hardcoded `.webm` filenames and stale duration closure).
  - Added pure-TS 16 kHz mono 16-bit PCM WAV converter (`src/lib/audio/pcm-wav.ts`), fixed recording elapsed-time tracking in `TeachBackPanel.tsx`, normalized outbound MIME/extensions, rejected empty audio, and added safe redacted HTTP `400` diagnostics in `adapters.ts`.
  - Passed full offline regression suite: `lint` (0 warnings), `typecheck`, **50 Vitest tests (12 files)**, standalone `next build`, and **6 Playwright E2E tests** (desktop + mobile, incl. WebM/Opus → PCM WAV upload).
  - Passed approved bounded **3/3 live STT verification** (EN browser→WAV `200`, TE UI browser→WAV `200`, normalized `audio/webm` fallback `200`, zero retries, `SARVAM_LIVE_ENABLED=false` restored & temp secrets deleted).
  - Exported updated `submission-assets/SkillSathi_Final_Demo.mp4` (**`119.00s`**, `1920×1080`, `30 fps`, `H.264 + AAC 48 kHz stereo`, `~7.40 MB`) featuring genuine live STT, live TTS, and live AI evaluation (`100/100`), with original preserved at `submission-assets/SkillSathi_Final_Demo.backup.mp4`.
- [x] **Phase 12 (Protected Live Mode & Final Hardening)**:
  - Added server-side demo authentication (`src/lib/sarvam/demo-auth.ts`, `src/app/api/demo-auth/route.ts`) using `crypto.timingSafeEqual` and signed `HttpOnly; SameSite=Strict` cookies (4-hour TTL).
  - Enforced emergency kill switch (`SARVAM_KILL_SWITCH`), persistent file-backed global live-call cap (`SARVAM_MAX_GLOBAL_LIVE_CALLS`, default `50`), sliding-window rate limits, duplicate guard, and bounded TTS subprocesses (`max 2`, `SIGKILL`).
  - Blocked direct unauthorized API bypass on `/api/stt` (`403`), `/api/tts` (`403` on `requireLive` or demo-only), and `/api/evaluate` (`403` on `requireLive` or demo-only); unlimited offline learning remains open to all visitors.
  - Added localized `DemoAccessBanner.tsx` distinguishing Demo Mode vs Protected Live Sarvam Mode inside `TeachBackPanel.tsx`.
  - Updated `render.yaml` & `.env.example` with protected live defaults (`SARVAM_LIVE_ENABLED=false`, `SARVAM_KILL_SWITCH=false`, `DEMO_ACCESS_CODE` & `DEMO_SESSION_SECRET` `sync: false`).
  - Updated `SUBMISSION_KIT.md` with final 120-second demo storyboard and zero-cost recording instructions.
  - Passed full automated test suite: `lint` (0 warnings), `typecheck`, **44 Vitest tests (11 files)**, standalone `next build`, and **4 Playwright E2E tests** (desktop + mobile).

- [x] **Final Release Push & Render Free Verification (`98056e9`)**:
  - Passed final credential/confidential audit (`.env.local` excluded, `flashvenkat/SkillSathi` confirmed `isPrivate: true`, zero real secrets or confidential details in public docs).
  - Pushed `98056e9` to private `origin/master` and redeployed Render Free (`dep-dcmv5uks728c73ckss00`, `1m 1s`, `$0/mo`, `SARVAM_LIVE_ENABLED=false`).
  - Verified live HTTPS `/api/health` (`200`, `966ms`, `mode: "demo"`, `keyConfigured: false`, `storageHealthy: true`), all 5 security headers, `/api/evaluate` demo `100`, `/api/tts` `400` at 501 chars, `/api/stt` `501`, `/api/demo-auth` `503`, desktop EN/HI/TE + `640 → 600` + quiz `5/5` + mastery `Demo-derived`, and mobile `390×844` (`overflow: false`).
  - **Disclosure**: Latest Telugu browser-to-WAV pipeline test (`20261225_daee87ab-1bea-4e88-b9a5-e704ac3cbbd7`) used English sample audio (`stt-capture.wav`) because no local Telugu speech WAV existed on disk. Native Telugu speech accuracy was verified earlier in Phase 8 (`20261225_136f4036-b67f-46f6-ad7e-06f466523d43`).
  - Application development is **frozen**.

## Pending Owner Actions (Official Submission)

- Review the final `119.00s` demo video (`submission-assets/SkillSathi_Final_Demo.mp4`) and cover (`submission-assets/skillsathi-thumbnail.png`).
- Confirm final submission portal requirements (public GitHub visibility if required by hackathon rules, Discord portal video limit) and submit before **December 29, 2026, 21:00 IST**.
