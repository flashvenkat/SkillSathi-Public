# Judge Review Guide — SkillSathi 9.0 (Final Championship Edition)

- **Track:** Learn a New Skill
- **Live Public Demo (`₹0`, zero sign-in, `SARVAM_LIVE_ENABLED=false`):** https://skillsathi-c4zs.onrender.com
- **Public MIT Repository:** https://github.com/flashvenkat/SkillSathi-Public
- **Health Endpoint:** https://skillsathi-c4zs.onrender.com/api/health (`version: "9.0-final-championship"`)
- **Official V9.0 Demo (`110.63s`, `1080p`, `30 FPS`, Public):** https://youtu.be/d1KNDrrZ8jA *(Historical demos: V8.0 https://youtu.be/pae7HUn4z_o · V7.1 https://youtu.be/5s6U_TRytRo · V6 https://youtu.be/YsRIRHp-Txw · V5 https://youtu.be/IsbqOQSk8MI · V4 https://youtu.be/YucQQGHQ_hk · V3 https://youtu.be/heKrdbpNkB8)*

> **Cold-Start Note:** Render Free sleeps after ~15 min idle (`~30–60s` wake-up). While waiting, inspect the public repo, demo video, or run locally (`npm ci && npm run dev`, warm latency `< 50 ms`).

---

## 90-Second Hands-On Evaluation Flow

1. **Try Before Signing In (`Home`, 0:00–0:15)**
   - Notice the calm 4-destination nav (`Home`, `Practice`, `Study Studio`, `Progress`) — 1 single row across `320px–1920px`.
   - Tap the **Owner (u)** and **Team Group (g)** cards inside `team-config.yaml` right on the homepage to flip `chmod 460 → 640` with live octal/symbolic output (zero shell execution).
2. **Fix My Mistake (`Practice` → `Fix My Mistake`, 0:15–0:35)**
   - Click **Open full lab →**, toggle the `44px` checkboxes, open **Show me how 640 works** (with Transcript & reduced-motion support), then complete the fresh `650` transfer challenge and unambiguous `650 → 640` viva question.
   - Reveal a hint on Task 2 to verify Assisted tracking persists across reload and stays separated in exported JSON/Markdown reports.
3. **Adversarial Teach-Back (`Practice` → `Lessons & Labs` → `2. Teach-Back`, 0:35–0:55)**
   - Paste this swapped paraphrase:
     > `"Read is 4, write is 2 and execute is 1. With chmod 640 the owner can only read, the group can read and write, and everyone else has no permissions."`
   - Click **Check My Explanation** → catches the **owner/group swap**, explains it in plain English, and locks mastery.
   - Click **Home** → personalized recovery prompt reads: `"Ready to fix your chmod 640 owner/group swap?"` (zero cryptic internal codes).
   - Switch to **हिन्दी** or **తెలుగు** (or any of the 8 AI-translated Indic packs) to verify script fonts, badges, and honest self-check behavior.
4. **Honest Mastery States (`Progress`, 0:55–1:10)**
   - Submit a valid `chmod 640` Teach-Back alone (`100/100`) and open **Progress**.
   - Verify it reports **`In Progress — Quiz Pending`**, **`Scheduled after Quiz`**, **`In Progress · Developing`**, **`Verified Mastered: 0/3`**, and a **capped `33%` ochre progress bar** (`1/3 checks done`) — never inflating incomplete work!
5. **Sarvam AI Lab & Historical Evidence (`Practice` → `AI Lab` → `11-Product Matrix`, 1:10–1:30)**
   - Learner practice tools (`Dictate Study Notes`, `Viva Voice Tutor`, `Micro-Video Dubbing`) are clearly separated from **Reviewer Evidence** (`11-Product Matrix`).
   - Play the real historical Hindi dubbing MP4 (`/evidence/dubbing-15s-hi.mp4`), Samvaad v3 EN→HI MP3 (`/evidence/samvaad-v3-hindi-turn.mp3`), and inspect the live Managed Agents JSON trace (`/evidence/cowork-managed-agents-v71-verified.json`).

---

## Five Judging Criteria Quick-Reference

| Criterion | Verified Evidence |
| --- | --- |
| **Functionality** | `231/231` tests (`195` Vitest + `36` Playwright), `0` lint/TS errors, `22/22` routes, reload-safe persistence with zero raw learner prose |
| **Sarvam Integration Depth** | `11/11` historically live-verified products (Dec 2026) incl. Managed Agents REST API (`/api/cowork/plan`) + read-only `/api/mcp` — clearly separated from public offline mode |
| **Usefulness** | Zero-risk labs for Indian CS/cybersecurity learners, mother-tongue starter frames, plain-language feedback, 7-day personalized revision planner |
| **Originality** | Mathematical `chmod` role/action/mode/negation verifier, `Fix My Mistake` loop, Warm Indian Learning Atelier UI, capped Quiz-Pending honesty |
| **Polish** | `Newsreader` serif editorial system, `320px–1920px` single-row nav, `61px` mobile header, `44px` targets, WCAG-aligned warm contrast, zero console errors |

---

## Honest Limitations & Disclosures
- Public Render Free deployment runs in **offline demo mode** (`SARVAM_LIVE_ENABLED=false`) to protect API credits (`₹0` visitor cost).
- Offline keyword/role checks cover **EN, HI, TE & code-mix**; the other **8 Indic packs** are AI-translated and badged pending native-speaker review, showing ungraded self-check rubrics instead of false penalties.
- Review intervals (`0d / 1-3-7d / 5-14-30d`) are proposed product defaults, not scientifically validated learning-outcome claims.
- Real human learner cohort pilot (`n > 0`) is planned post-hackathon.
