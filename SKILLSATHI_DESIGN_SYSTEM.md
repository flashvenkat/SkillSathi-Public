# SkillSathi Design System — "Warm Indian Learning Atelier"

## 1. Visual Direction Selection
| Option | Summary | Decision |
| --- | --- | --- |
| A. Minimalist Monochrome | Stark B&W Swiss layout | Rejected — too cold for multilingual first-time learners |
| **B. Warm Indian Learning Atelier** | Sunlit parchment `#F8F4EC`, pure white sheets `#FFFFFF`, deep indigo-charcoal ink `#181D27`, terracotta saffron `#B94624`, botanical forest `#1D5B43`, editorial serif **`Newsreader`** + `Noto Sans` Indic scripts | **CHOSEN** — warm, trustworthy, unmistakably human, low regression risk |
| C. Dark Developer Console | Terminal-dark workspace | Rejected — intimidating for beginners & non-CS learners |

## 2. Core Tokens (`tailwind.config.ts`)
- **Canvas & Surfaces:** `paper` `#F8F4EC` · `paper-card` `#FFFFFF` · `paper-muted` `#F1EAE0` · `paper-border` `#E4DBCC` (hairlines only — never nested 4-deep boxes!)
- **Text & Ink (WCAG AA+):** `ink` `#181D27` (ratio `> 14:1`) · `ink-muted` `#4B505C` (`> 7:1`) · `ink-subtle` `#5B606B` (`> 5.5:1`)
- **Accents:** `terracotta` `#B94624` (hover `#9C381B`, soft `#FBF0EC`) · `forest` `#1D5B43` (soft `#EDF6F1`) · `ochre` `#7F4F0D` (soft `#FDF5E6`)
- **Typography:** Display headings `font-display` (`Newsreader`, Georgia fallback + all 9 Indic `Noto Sans` script fonts) · UI/Body `font-sans` (`Noto Sans` + Indic fonts) · Code/Commands `font-mono` (`JetBrains Mono` — technical commands always stay ASCII!)
- **Spacing & Elevation:** Open canvas (`space-y-10` on Home), pure `#FFFFFF` sheets with `shadow-sm` (no redundant `border` when elevated on `#F8F4EC`!), `rounded-2xl` sheets, `rounded-xl` primary controls, `border-b` hairline underline tabs on desktop.
- **Touch & Motion:** `min-h-[36px–44px]` targets, `prefers-reduced-motion` static fallbacks, visible `2px solid #B94624` `:focus-visible` outlines.
