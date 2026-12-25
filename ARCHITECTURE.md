# SkillSathi — Architecture

## Overview

SkillSathi is a Next.js 15 App Router application (`output: "standalone"`) combining a deterministic multilingual mastery engine, interactive client-side learning labs, server-side Sarvam AI adapter boundaries, and an isolated Python TTS bridge for **Sarvam's latest TTS model**.

## Directory Structure

```text
.
├── Dockerfile                       # Multi-stage Node 22 + Python 3.12 non-root image
├── docker-compose.yml               # Local container orchestration (demo mode default)
├── requirements-tts.txt             # Pinned Python TTS SDK dependency
├── scripts/
│   ├── tts_bridge.py                # Isolated stdin/stdout Python TTS bridge (500-char, 90s, max_retries=0)
│   └── smoke-test-sarvam.ts         # Guarded 3-request live smoke-test runner (requires --confirm-live)
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── health/route.ts      # Server & Sarvam configuration status + usage counters (no secrets)
    │   │   ├── stt/route.ts         # Speech-to-text boundary (multipart/json, 5 MB / 30s limits)
    │   │   ├── evaluate/route.ts    # Teach-back evaluation boundary (Sarvam or demo fallback)
    │   │   └── tts/route.ts         # Text-to-speech boundary (Sarvam's latest TTS model, 500-char cap)
    │   ├── globals.css
    │   ├── layout.tsx               # Multilingual Google Fonts (Noto Sans / Devanagari / Telugu)
    │   └── page.tsx                 # Dashboard + 4-step mastery workflow
    ├── components/
    │   ├── LandingDashboard.tsx     # Skill cards, real local mastery stats, continue actions
    │   ├── LanguageSelector.tsx     # EN / HI / TE switcher
    │   ├── LessonViewer.tsx         # Micro-lesson + voice CTAs + embedded interactive lab
    │   ├── TeachBackPanel.tsx       # Consent-gated mic recorder, waveform, TTS, typed input
    │   ├── QuizPanel.tsx            # Progress bar + 5-question deterministic quiz
    │   ├── ProgressDashboard.tsx    # All-skills mastery breakdown (demo vs live) + reset progress
    │   └── playgrounds/
    │       ├── LinuxPermissionPlayground.tsx
    │       ├── PythonValidationSimulator.tsx
    │       └── PhishingUrlLab.tsx
    └── lib/
        ├── types.ts                 # Zod schemas & TypeScript domain types
        ├── lessons/                 # Linux, Python, and Phishing lessons + schema validator
        ├── sarvam/
        │   ├── config.ts            # Endpoints, limits (500-char / 90s TTS), env helpers
        │   ├── chunking.ts          # Sentence-aware TTS chunking (EN / HI danda / TE)
        │   ├── rate-limit.ts        # Best-effort sliding window, session budget, dedupe, counters
        │   └── adapters.ts          # Fetch/runner-injectable STT, TTS bridge & Chat Eval adapters
        ├── rubric-scoring.ts        # Deterministic 0/33/67/100 rubric ID validator & scorer
        ├── grading.ts               # Deterministic quiz grader
        ├── evaluate-demo.ts         # Multilingual stem-based demo heuristic evaluator
        ├── review.ts                # Deterministic adaptive review scheduler
        ├── storage.ts               # Safe LocalStorage persistence (numeric progress only)
        └── ui-strings.ts            # Localized EN/HI/TE UI copy
```

## Key Security & Reliability Guarantees

- **Deterministic Mastery Scoring**: `src/lib/rubric-scoring.ts` validates that every expected rubric ID appears exactly once (rejecting missing, duplicate, or unknown IDs) and computes `0 / 33 / 67 / 100` regardless of raw model numbers.
- **Credential & Privacy Isolation**: `SARVAM_API_KEY` is server-side only (never in client bundles, logs, or `localStorage`). Raw audio and teach-back text are never retained.
- **Bounded Subprocesses & Timeouts**: Python TTS execution is capped at `MAX_CONCURRENT_TTS_PROCESSES = 2` with `SIGKILL` cancellation on `AbortSignal` and a `90s` timeout.
- **Security Headers**: Configured in `next.config.ts` (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-DNS-Prefetch-Control`).
