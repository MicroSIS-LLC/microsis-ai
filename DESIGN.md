# MicroSIS.ai · Design Direction & Fluid Interface Specification (`DESIGN.md`)

> Codifies the **Apple Fluid Interface** (WWDC 2018 *"Designing Fluid Interfaces"*) and **Anti-Slop v3.2.26** (`R-01`..`R-40`) engineering standards for MicroSIS LLC (`https://github.com/MicroSIS-LLC/microsis-ai`).

---

## 1. Aesthetic Direction & Liveliness Dials (`R-36`, `R-37`)

- **Persona**: Institutional Applied Intelligence Infrastructure (Apple Hardware Spec Precision × Stripe/Linear Documentation Rigor).
- **Liveliness Dials**:
  - `ENERGY: 2` — High-precision restraint; zero decorative neon particles or floating stock illustrations. Visual excitement comes exclusively from interactive proof-of-capability instruments (1:1 X-Ray Loupe, Live 7-Node OpenClaw Consensus Trace, Direct-Manipulation Stage).
  - `RHYTHM: 3` — Asymmetric editorial hierarchy (`1.35fr : 1fr` splits, 5-tile asymmetric Bento grid with 2-column flagship hero card, alternating `#FBFBFD` / `#F5F5F7` section surfaces).
  - `MOTION: 2` — Physics-governed springs (`FluidSpring` with `damping` + `response`), velocity handoff (`project(v, d)`), rubber-banding (`rubberband(x, d, 0.55)`), and full `prefers-reduced-motion: reduce` compliance (`R-33`).

---

## 2. WCAG AA Verified Color Tokens (`R-16`, `R-25`)

Every text and interactive token is verified using `contrast-check.py` (WCAG 2.x relative luminance) to meet or exceed **4.5:1** for normal text:

### Light Appearance (`[data-theme="light"]`, Default)
| Token | Hex / Value | Background | Contrast Ratio | WCAG AA Status |
| :--- | :--- | :--- | :--- | :--- |
| `--canvas` | `#FBFBFD` | — | — | Primary Page Canvas |
| `--surface-alt` | `#F5F5F7` | — | — | Secondary Section Canvas |
| `--surface-card` | `#FFFFFF` | — | — | Elevated Card Surface |
| `--ink-primary` | `#1D1D1F` | `#FBFBFD` | **16.28:1** | PASS (AAA) |
| `--ink-secondary` | `#515154` | `#FBFBFD` | **7.65:1** | PASS (AAA) |
| `--ink-tertiary` | `#636366` | `#FBFBFD` | **5.79:1** | PASS (AA Normal) |
| `--accent` | `#0066CC` | `#FBFBFD` | **5.39:1** | PASS (AA Normal) |

### Dark Appearance (`[data-theme="dark"]`)
| Token | Hex / Value | Background | Contrast Ratio | WCAG AA Status |
| :--- | :--- | :--- | :--- | :--- |
| `--canvas` | `#000000` | — | — | OLED True Black Canvas |
| `--surface-card` | `#161618` | — | — | Elevated Dark Surface |
| `--ink-primary` | `#F5F5F7` | `#000000` | **19.29:1** | PASS (AAA) |
| `--ink-secondary` | `#A1A1A6` | `#161618` | **7.03:1** | PASS (AAA) |
| `--ink-tertiary` | `#98989D` | `#161618` | **6.29:1** | PASS (AA Normal) |
| `--accent` | `#2997FF` | `#000000` | **6.96:1** | PASS (AA Normal) |

---

## 3. Typography & Optical Discipline (`R-15`)

- **Primary UI & Display Stack**: `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif`
- **Technical / Telemetry Stack**: `ui-monospace, "SF Mono", SFMono-Regular, Menlo, monospace` with `font-variant-numeric: tabular-nums` on all counters, latency readouts, SHA-256 digests, and financial estimators.
- **Optical Tracking**:
  - `.display-xl`: `clamp(2.65rem, 5.2vw, 4.5rem)`, `letter-spacing: -0.034em`, `line-height: 1.04`
  - `.display-lg`: `clamp(2rem, 3.6vw, 3.125rem)`, `letter-spacing: -0.028em`, `line-height: 1.08`
  - `.lead-lg`: `max-width: 64ch`, `line-height: 1.55`

---

## 4. Fluid Interface Physics (`script.js`)

1. **Zero-Latency Press Response**: `.pressable:active` responds immediately on `pointerdown` (`scale(0.97)`).
2. **Interruptible Damped Harmonic Oscillator (`FluidSpring`)**:
   - Segmented pills & spatial transitions: `damping = 1.0`, `response = 0.34s` (critically damped, zero distracting overshoot).
   - Momentum card flicks & sheets: `damping = 0.82`, `response = 0.38s` (absorbs gesture release velocity `px/s`).
3. **Momentum Projection**: `project(v, 0.998) = (v / 1000) * d / (1 - d)` selects the natural snap target from flick velocity.
4. **Rubber-Banding**: `rubberband(overshoot, dim, 0.55)` resists progressively at boundaries.
5. **Origin-Anchored Sheets**: Deep-dive product sheets compute `transform-origin` directly from the clicked trigger's bounding box and support 1:1 vertical drag-to-dismiss.

---

## 5. Anti-Slop Guardrails (`R-01` .. `R-40`)

- **`R-01` (No AI Buzzwords)**: Never use *"delve"*, *"tapestry"*, *"seamlessly"*, *"revolutionary"*, *"game-changing"*, *"unlock the power"*, or *"supercharge"*. State deterministic metrics (`p99 < 140ms`, `99.4% extraction recall`, `SHA-256 coordinate provenance`).
- **`R-02` (No Em Dashes in UI Copy)**: Use middots (`·`), colons (`:`), or parentheses instead of `—` in headings, labels, and body copy.
- **`R-32` (Keyboard Focus Indicators)**: Never apply `outline: none` without a paired `:focus-visible` ring (`outline: 2px solid var(--accent)` or `box-shadow: 0 0 0 3px var(--accent-subtle)`).
- **`R-40` (Zero CLS Media)**: Every `<img>` element must declare explicit `width` and `height` attributes.
