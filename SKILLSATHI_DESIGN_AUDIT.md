# SkillSathi 8.0 — Brutally Honest Design Audit (Why It Looked AI-Generated)

**Before Screenshots Archived:** `submission-assets/ux-audit/before/` (`home-desktop.png`, `home-mobile.png`, `fix-desktop.png`, `fix-mobile.png`, `teachback-desktop.png`, `mastery-desktop.png`, `mastery-mobile.png`, `ailab-desktop.png`, `lesson-desktop.png`, `lesson-mobile.png`, `hi-desktop.png`, `te-desktop.png`)

## Observed Visual Defects (Strictly Verified in Before Screenshots)
1. **Excessive Nested Borders ("Box Soup"):**
   - `home-desktop.png`: Outer `rounded-2xl` bordered card → bordered 3-step strip → bordered spotlight card → 3 bordered stat boxes → 3 bordered lesson cards → bordered reviewer bar (**5+ nested border layers**).
   - `teachback-desktop.png`: Outer card → bordered privacy strip → bordered voice box → bordered waveform → bordered textarea → bordered Indic tools bar → bordered result card → bordered red banner → 3 bordered rubric items.
   - `mastery-desktop.png`: **29 visible rounded borders** on a single scrolled page!
2. **Weak Typographic Hierarchy (Generic SaaS Look):** Every heading, label, body paragraph, and button used `Noto Sans`. Adding a warm editorial display serif (**`Newsreader`** via `next/font/google` for Latin headings while keeping `Noto Sans` for Indic scripts) creates immediate brand distinction.
3. **Too Many Competing CTAs & Empty Dashboard Metrics on Home:** A first-time visitor saw **3 loud buttons** + **3 numeric boxes (`3`, `0`, `0/3`)** communicating zero progress instead of inviting one calm first win.
4. **Hackathon Pill Next to Brand Wordmark:** `Demo Prototype • Sarvam Hackathon 2026` sat right beside `SkillSathi` inside `<header>`, feeling like a contest entry rather than a trusted educational product.
5. **Boxy 8-Tab Navigation Strip:** All 8 tabs rendered as separate outlined rectangles instead of a calm editorial underline rail.
6. **Triple-Repeated Copy on Teach-Back:** `"Explain in Your Own Words"` appeared 3 times vertically (`<h2>`, uppercase eyebrow, and `<label>`).
7. **2-Line Wrapped Status Pills in AI Lab:** `REST/SDK Verified` wrapped awkwardly onto two lines inside narrow rounded ovals in `ailab-desktop.png`.
8. **Missing `Uchaarit`-Inspired Warmth:** No inline **`"Stuck? Explain in your language"`** scaffold drawer inside Teach-Back, and no **personalized misconception/assisted retry prompt** surfaced straight onto the Home hero.

*(Unchanged strengths preserved: WCAG AA+ contrast, crisp single-row `1280px` nav, `36px+` mobile tap targets, zero overflow `320–1920px`, `prefers-reduced-motion`, `aria-live`, keyboard focus outlines, honest offline vs live labeling.)*
