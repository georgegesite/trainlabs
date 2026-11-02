# TrainLab

Athletic training calculators for runners and triathletes.

TrainLab (package name `tri-training`, v0.1.0) is a **client-side single-page web app** that puts a set of training calculators behind one dashboard. Everything is computed in the browser — there is no backend, no database, no API calls, and no persistence (state lives in React `useState` and resets on reload).

Two of the six routes are placeholders marked "Coming Soon"; four are functional.

---

## Tech stack

| Layer | Choice | Notes |
| --- | --- | --- |
| UI library | **React 18.3.1** (JSX, not TypeScript) | `StrictMode`, function components + hooks only |
| Build tool | **Vite 8.0.15** | `@vitejs/plugin-react` 5.2.0 |
| Styling | **Tailwind CSS 4.3.3** via `@tailwindcss/vite` | CSS-first config, no `tailwind.config.js`, no PostCSS |
| Routing | **react-router-dom 6.30.4** | `BrowserRouter`, `Routes`/`Route`, `NavLink` |
| Component patterns | Local primitives in `src/components/ui.jsx` | No UI library (no shadcn/MUI/etc.) |
| Fonts | Google Fonts — **Barlow Condensed** (display) + **Barlow** (body) | Loaded in `index.html` |
| Type hints | `@types/react`, `@types/react-dom` devDeps | Editor-only; no `tsc`/typecheck script |
| Tests / lint | **None** | No test runner, ESLint, or Prettier |

Entry: `index.html` → `src/main.jsx` (`BrowserRouter`) → `src/App.jsx`.

---

## Commands

```bash
npm run dev       # Vite dev server, http://localhost:5173
npm run build     # production build → dist/ (gitignored)
npm run preview   # serve the production build
```

There is **no test, lint, or typecheck setup** — don't invent or reference such commands.

---

## Project structure

```
index.html                 page shell, Google Fonts, #root
vite.config.js             plugins: [react(), tailwindcss()]
src/main.jsx               createRoot + BrowserRouter + StrictMode
src/index.css              Tailwind import, @theme tokens, base styles, .grid-texture
src/App.jsx                app shell: sidebar/drawer + NAV_ITEMS + <Routes>
src/components/ui.jsx      PageHeader, Label, Card, Field, TextInput, Select,
                           Button, ErrorMsg, SegmentedControl, Segment
src/components/ComingSoonCard.jsx
src/pages/Dashboard.jsx        hero + 5 tool cards, "Coming Soon" badges
src/pages/PaceGenerator.jsx    VDOT + Daniels training paces (live)
src/pages/HeartRateZones.jsx   5-zone HR model (live)
src/pages/TDEECalculator.jsx   BMR / TDEE / macros (live)
src/pages/TrainingPlan.jsx     placeholder
src/pages/StravaStats.jsx      placeholder
src/utils/jackDaniels.js       pace table, VDOT math, formatters, distances
```

### App shell

Fixed sidebar on `lg+`, slide-over drawer plus a fixed 56px top bar below `lg`. Two effects in `src/App.jsx`:

1. Close the drawer whenever `location.pathname` changes.
2. Lock `document.body.style.overflow` while the drawer is open.

Page content is wrapped in a `max-w-[900px]` container with `key={location.pathname}` so each navigation replays the `animate-fade-up` transition. A fixed `.grid-texture` element draws the background grid.

**Adding a page** requires exactly two edits in `src/App.jsx`: an entry in `NAV_ITEMS` and a `<Route>` inside `<Routes>`.

---

## Feature specification

### 1. Pace Generator (`/pace`) — live

Inputs:

- **Race Distance** — 1 Mile, 3K, 5K, 8K, 10K, Half Marathon, Marathon
- **Finish Time** — `mm:ss` or `h:mm:ss` (Enter submits)
- **Pace Unit** — `per km` or `per mile`

Pipeline:

1. `parseTime` converts to seconds (2 or 3 colon-separated parts, otherwise `NaN`). Non-positive or invalid input is rejected.
2. `calcVDOT(distanceM, timeSec)`:
   - `v = distance / time` (m/s)
   - `VO2 = -4.6 + 0.182258·vᵐ + 0.000104·(vᵐ)²`, where `vᵐ = v · 60`
   - `%VO2max = 0.8 + 0.1894393·e^(−0.012778·t) + 0.2989558·e^(−0.1932605·t)`, with `t` in minutes
   - `VDOT = VO2 / %VO2max`
3. Validation gate: `28 ≤ VDOT ≤ 85`, otherwise "Time seems outside realistic range."
4. `trainingPaces(vdot)` linearly interpolates between the two nearest rows of the 51-row table (VDOT 30–80, clamped) across 5 zones:
   - **E** (easy) — range
   - **M** (marathon) — single value
   - **T** (threshold) — single value
   - **I** (interval) — single value
   - **R** (repetition) — single value

   Mile paces are km × 1.60934.

Output: rounded VDOT card plus a zone table (Zone / Slow end / Fast end / Purpose), responsive — a combined pace cell on mobile.

### 2. Heart Rate Zones (`/heart-rate`) — live

Two input modes via segmented control:

- **Estimate from age** — `HRmax = round(211 − 0.64 × age)` (Nes/HUNT formula), age 10–100.
- **Direct HRmax** — 100–230 bpm.

Zones (fractions of HRmax, rounded to whole bpm):

| Zone | Name | % HRmax | Training purpose |
| --- | --- | --- | --- |
| 1 | Easy | 68–73% | Active recovery, warm-up, cool-down |
| 2 | Steady | 73–80% | Fat-burning, conversational aerobic base |
| 3 | Moderately Hard | 80–87% | Tempo / marathon-pace effort |
| 4 | Hard | 87–93% | Lactate threshold, 10K–half marathon race pace |
| 5 | Max Effort | 93–100% | Short intervals, VO2max and neuromuscular work |

Renders one row per zone with a colour-coded left border, proportional range bar, bpm range, and description. Zone colours: `#60a5fa`, `#34d399`, `#fbbf24`, `#fb923c`, `#f87171`.

### 3. TDEE Calculator (`/tdee`) — live

Inputs: unit system (metric kg/cm ↔ imperial lbs/in, converted with ×0.453592 and ×2.54), weight (30–300 kg), height (100–250 cm), age (15–100), biological sex, activity level, goal.

- **BMR — Mifflin-St Jeor**: `10w + 6.25h − 5a + 5` (male) / `− 161` (female)
- **TDEE** = `round(BMR × multiplier)`; multipliers: 1.2 sedentary, 1.375 light, 1.55 moderate, 1.725 very active, 1.9 extra active
- **Target calories** = TDEE + goal adjustment: cut −500, maintain 0, bulk +300, performance +200 kcal
- **Macros** by goal ratio (P/F/C):

  | Goal | Protein | Fat | Carbs |
  | --- | --- | --- | --- |
  | Cut | 35% | 25% | 40% |
  | Maintain | 25% | 25% | 50% |
  | Bulk | 25% | 25% | 50% |
  | Performance | 20% | 25% | 55% |

  Grams = kcal share ÷ 4 (protein, carbs) or ÷ 9 (fat).

Output: BMR / TDEE / Target cards plus a macro bar chart with grams and percentages.

### 4. Dashboard (`/`) — live

Static hero ("TrainLab Training Hub") plus 5 linked tool cards. Each card has an icon, accent colour, description, hover lift/top-line, and a "Coming Soon" pill on Training Plan and Strava Stats.

### 5. Placeholders (`/training`, `/strava`)

`PageHeader` + shared `ComingSoonCard` listing planned features.

- **Training Plan** — goal-race selector (5K → 70.3), fitness assessment, auto-generated periodised weeks, VDOT/HR-zone integration, PDF export.
- **Strava Stats** — OAuth2 connect, load charts, pace trends, CTL/ATL fitness-fatigue model, PRs. This implies a future backend/OAuth layer that does not exist yet.

---

## Design system

Tokens are declared in `src/index.css` under `@theme` (dark-only, `color-scheme: dark`):

- **Surfaces** — `base #0b0e13`, `surface #121720`, `panel #1a2030`, `line #252e42`
- **Text** — `ink #e8edf5`, `ink-2 #8a97b0`, `ink-3 #4a5568`
- **Accents** — `accent #00e5a0` (mint), `accent-2 #00b87a`, `warn #f59e0b`, `danger #ef4444`, `blue #3b82f6`
- **Fonts** — `font-display` (Barlow Condensed), `font-body` (Barlow); base body 15px / 1.6
- **Motion** — `animate-fade-up` = 0.35s translateY(12px) → 0

Rules:

- Use the `ui.jsx` primitives instead of re-styling form/card markup.
- Prefer token utilities (`bg-surface`, `text-ink-2`, `text-accent`, `font-display`) over hex values; add new tokens to the `@theme` block.
- Tailwind utilities only — no per-page CSS, no `tailwind.config.js`, no PostCSS config.
- Cards are `rounded-2xl border border-line bg-surface` (default) or `rounded-lg bg-panel` (`inset`).

---

## Notes and known constraints

- **No tests, lint, or typecheck** — don't reference such commands.
- **`BrowserRouter`** means any deployed host must rewrite unknown paths to `index.html`. The repo name says "vercel" but **no `vercel.json`/CI config exists**, so deep links (`/pace`, `/tdee`) will 404 on a static host without a rewrite rule.
- **No catch-all `*` route** — an unknown URL renders the shell with an empty content area.
- **`PACE_TABLE` in `src/utils/jackDaniels.js` is verbatim source data** — never compress, reformat, or round it.
- **No shared state** — Pace Generator's VDOT and Heart Rate Zones are independent; the "integrates with your VDOT and HR zones" item in Training Plan is unbuilt.
- Edge cases: VDOT is validated to 28–85 but table interpolation clamps to 30–80; at VDOT 80 the R pace is `0` s/km and `fmtPace` renders `—`.
- `npm run build` writes to `dist/`, which is gitignored — don't commit build artifacts.
