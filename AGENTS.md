# AGENTS.md

TrainLab — React SPA (Vite + Tailwind CSS v4, JSX, react-router-dom) for athletic training calculators.

## Commands

- `npm run dev` — Vite dev server (default: http://localhost:5173)
- `npm run build` / `npm run preview` — production build / serve the build
- There is no test, lint, or typecheck setup. Plain JS(X), not TypeScript. Don't invent or reference such commands.

## Styling

- Tailwind v4 via `@tailwindcss/vite` (see `vite.config.js`). There is **no** `tailwind.config.js`, no PostCSS config, and no per-page CSS — don't add them or use v3-style `@tailwind` directives.
- Theme tokens are declared in `src/index.css` under `@theme`: colors `base` / `surface` / `panel` / `line` / `ink` / `ink-2` / `ink-3` / `accent` / `accent-2` / `warn` / `danger` / `blue`, fonts `font-display` / `font-body`, and `animate-fade-up`. Prefer utilities (`bg-surface`, `text-ink-2`, `text-accent`, `font-display`) over hardcoded hex values; add new tokens to that block.
- Reusable primitives live in `src/components/ui.jsx` (`PageHeader`, `Card`, `Field`, `Label`, `Button`, `TextInput`, `Select`, `ErrorMsg`, `SegmentedControl`/`Segment`). Use them instead of re-styling form/card markup. `ComingSoonCard` is shared by TrainingPlan and StravaStats.
- `src/index.css` is the only global stylesheet: Tailwind import, base body/scrollbar styles, theme tokens, and the decorative `.grid-texture` overlay.

## Conventions

- Adding a tool page requires one entry in `TOOLS` in `src/tools.js` with its path, page component, title, icon, and Dashboard card details. Use the registered `title` prop for the page heading. Registration order controls both navigation views.
- The app shell is responsive: the desktop sidebar becomes a slide-over drawer below `lg`, with a fixed top bar. Route changes close the drawer via an effect in `App.jsx` — preserve that behavior when editing navigation.
- Routing uses `BrowserRouter` (see `src/main.jsx`), so any deployed host must serve `index.html` as a fallback for non-root paths. No `vercel.json` or similar config is checked in to guarantee this.
- Domain/lookup data lives in `src/utils/jackDaniels.js`: the Daniels training-pace table is transcribed from the book, with each row `[vdot, E_lo, E_hi, M, T, I, R]` in **seconds per km**. Treat these values as exact source data — don't compress, reformat, or "round" rows.

## Gotchas

- `npm run build` output goes to `dist/`, which is gitignored — don't commit build artifacts.
- The repo name says "vercel" but there is no Vercel/CI config in-repo; the executable sources of truth are `package.json`, `vite.config.js`, and `src/index.css`.

## Agent skills

### Issue tracker

Issues live as local markdown files under `.scratch/<feature>/` in this repo. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage roles, recorded as `Status:` lines in issue files. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
