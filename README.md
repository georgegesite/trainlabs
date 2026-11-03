# TrainLab

Athletic training calculators for runners and triathletes.

TrainLab (package name `tri-training`, v0.1.0) is a **client-side single-page web app** that puts a set of training calculators behind one dashboard. Everything is computed in the browser — there is no backend, no database, no API calls, and no persistence (state lives in React `useState` and resets on reload).

Two of the seven routes are placeholders marked "Coming Soon"; five are functional.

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
src/pages/Dashboard.jsx        hero + 6 tool cards, "Coming Soon" badges
src/pages/PaceGenerator.jsx    VDOT + Daniels training paces (live)
src/pages/HeartRateZones.jsx   5-zone HR model (live)
src/pages/TDEECalculator.jsx   BMR / TDEE / macros (live)
src/pages/FuelingCalculator.jsx hourly carbs / sodium / fluid plan (live)
src/pages/TrainingPlan.jsx     placeholder
src/pages/StravaStats.jsx      placeholder
src/utils/jackDaniels.js       pace table, VDOT math, formatters, distances
src/utils/fueling.js           carb bands, fluid/sodium model, sweat overrides
```