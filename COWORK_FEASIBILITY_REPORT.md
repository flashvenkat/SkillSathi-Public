# Sarvam Cowork Feasibility Report

**Date**: December 26, 2026  
**Cost Spent**: `₹0.00` (research only — zero API calls, zero OAuth grants, zero workspace activations)

## Official Capabilities Checked
- **Docs**: `https://docs.sarvam.ai/cowork/overview` · **Workspace**: `https://indus.sarvam.ai`
- Sarvam Cowork (Indus Cowork) is a **hosted agentic workspace** combining chat, reusable AI teammates, scheduled tasks, uploaded Knowledge Bases, and third-party connectors (e.g., Gmail, Slack, Calendar, Notion, GitHub via Composio).
- Built on Sarvam sovereign models with Indian data residency.

## Fit & Zero-Credit Constraint Evaluation
| Criterion | Result |
| :--- | :--- |
| Embedded runtime API for public zero-auth learners | **Not available** — Cowork runs inside the hosted authenticated Indus workspace (`indus.sarvam.ai`), not as a stateless zero-credit public endpoint for anonymous students. |
| Zero-credit guarantee | **Unverified / Blocked** — cannot verify zero-credit consumption or workspace connector entitlement without live execution/OAuth approval. |
| Public repository reproducibility | **Limited** — a judge opening SkillSathi cannot execute a private Cowork workspace without account credentials. |
| Privacy impact | Sending learner names/emails/recordings is unacceptable; only anonymized gap concepts + 7-day plan JSON would ever be appropriate. |

## Decision
1. **Do NOT claim Cowork as the 11th verified Sarvam product.** SkillSathi honestly remains **`10 / 10` live-verified Sarvam products**.
2. **Build the genuinely useful feature locally at `₹0`:** **SkillSathi Personal 7-Day Revision Planner** — takes a learner's actual diagnostic/transfer gaps and produces a privacy-preserving, day-by-day study plan (weak concepts, recommended micro-lesson, practice lab task, daily objective, follow-up check, mastery milestone), printable/exportable locally.
3. **Optional integration boundary**: Export a minimal anonymized JSON plan payload (no name, email, recordings, or raw prose) ready for any future authorized Cowork connector — **disabled and unclaimed** until zero-credit entitlement and explicit owner approval exist.
