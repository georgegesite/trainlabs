# Fueling Calculator

**Status:** accepted
**Date:** 2026-11-03
**Route:** `/fueling`

## Problem

TrainLab tells athletes how much to eat per day (TDEE), but not how much carbohydrate, sodium and fluid to take **during** a session. Generic advice is hard to apply, and sodium guidance is routinely confused between concentration (mg/L) and rate (mg/h).

## Goal

Given a Sport, session duration, Effort and optional sweat-test values, produce a Fueling plan: a carbohydrate, sodium and fluid target for each Hour block, derived energy, and cumulative session totals.

## Vocabulary

Uses the terms defined in `GLOSSARY.md`: **Session**, **Sport**, **Effort**, **Fueling plan**, **Hour block**, **Carbohydrate intake**, **Sodium intake**, **Fluid intake**, **Rest-interval feed**, **Sweat rate**, **Sweat sodium concentration**, **Sweat sodium loss**.

Two distinctions the UI must never blur:

- **Sodium is not salt.** The calculator reports milligrams of sodium. 1 g of salt contains about 393 mg of sodium.
- **mg/L is a concentration; mg/h is a rate.** The plan shows both, and the sodium rate is derived from the planned fluid volume.

## Scope

### In scope

- Sports: Cycling, Running, Swimming (Pool and Open water).
- Duration: 0.25–12 hours, in 0.25-hour steps.
- Effort: Easy, Moderate, Hard.
- Optional sweat-test overrides: Sweat rate (L/h) and Sweat sodium concentration (mg/L).
- Hour-by-hour plan, cumulative totals, plan notes, safety guidance and sources.

### Out of scope

- Heart-rate, pace, power or Strava integration.
- Body weight, daily calories or macro splits.
- Pre-session meal quantities in grams.
- Heat or humidity multipliers.
- Automatic split between drink, food and capsules.
- 120 g/h carbohydrate protocols.
- Persistence, accounts or imperial units.
- Brand or food examples.

## Inputs

| Field | Type | Required | Validation | Notes |
|---|---|---|---|---|
| Sport | `cycling` \| `running` \| `swimming` | Yes | enum | Segmented control |
| Swim setting | `pool` \| `open-water` | Only when swimming | enum | Hidden for other sports |
| Duration | Decimal hours | Yes | 0.25–12, step 0.25 | `1.5` = 1 h 30 min |
| Effort | `easy` \| `moderate` \| `hard` | Yes | enum | Default `moderate` |
| Sweat rate | Number, L/h | No | 0.2–3.0 | Advanced panel |
| Sweat sodium concentration | Number, mg/L | No | 200–2000 | Advanced panel |

Blank Advanced values fall back to defaults independently.

## Algorithm

### 1. Carbohydrate intake

Base bands (guideline ranges):

| Duration | Guideline band |
|---|---|
| Under 45 min | 0 g/h |
| 45–60 min | 0–30 g/h |
| 1–2.5 h | 30–60 g/h |
| 2.5–3 h | 60–90 g/h |
| 3 h+ | 60–90 g/h |

The source guidance lists 45–75 min and 1–2.5 h as overlapping rows. This spec gives the longer-session band precedence from 1 h, so the 0–30 g/h band is applied to 45–60 min. Band values are unchanged; only the overlap boundary is resolved.

**Effort position inside the band:**

| Sport | Easy | Moderate | Hard |
|---|---|---|---|
| Cycling | 0% | 50% | 100% |
| Open-water swimming | 0% | 50% | 100% |
| Running | 0% | 25% | 50% |

Band-derived targets are rounded to the nearest 5 g/h.

**Resulting targets (g/h):**

| Duration | Cycling E / M / H | Running E / M / H | Open water E / M / H |
|---|---|---|---|
| Under 45 min | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 |
| 45–60 min | 0 / 15 / 30 | 0 / 10 / 15 | 0 / 15 / 30 |
| 1–2.5 h | 30 / 45 / 60 | 30 / 40 / 45 | 30 / 45 / 60 |
| 2.5–3 h | 60 / 75 / 90 | 60 / 70 / 75 | 60 / 75 / 90 |
| 3 h+ | 60 / 75 / 90 | 60 / 70 / 75 | 60 / 75 / 90 |

**Pool swimming** gets its own in-session table:

| Duration | Guideline band | Easy / Moderate / Hard |
|---|---|---|
| Under 1 h | 0 g/h | 0 / 0 / 0 |
| 1 h+ | 0–30 g/h | 0 / 15 / 30 |

Pool carbohydrate is taken as a Rest-interval feed at the wall. No intake happens while swimming.

**Energy:** `kcal/h = carbohydrate g/h × 4`.

### 2. Fluid intake

Population defaults (ml/h):

| Sport | Easy | Moderate | Hard |
|---|---|---|---|
| Cycling | 400 | 600 | 800 |
| Running | 400 | 550 | 700 |
| Swimming — pool | 300 | 400 | 500 |
| Swimming — open water | 400 | 600 | 800 |

If a Sweat rate is supplied, it replaces the default entirely: `fluid ml/h = Sweat rate (L/h) × 1000`.

### 3. Sodium intake

Sodium is modelled **concentration-first**:

1. Choose Sweat sodium concentration. Default `900 mg/L`; typical range 500–1000 mg/L.
2. Compute `sodium mg/h = (fluid ml/h / 1000) × concentration mg/L`.
3. Cap the result at `1500 mg/h`.
4. Display both the concentration and the rate.

If a Sweat sodium concentration is supplied, it replaces the 900 mg/L default. If only one Advanced value is supplied, the other keeps its default.

Additional rules:

- Drink concentration guidance: keep drinks at or below `1000 mg/L` for palatability and tolerance.
- If the measured concentration exceeds 1000 mg/L, show a note that the remaining sodium must come from food or capsules; do not compute the split in v1.
- Do not plan fluid above a measured Sweat rate.

### 4. Hour blocks

- Produce `ceil(duration)` rows.
- Each full hour uses the hourly target; the final partial hour is pro-rated.
- Per block: `target × block hours`.
- Rounding per block: carbohydrate nearest 1 g, sodium nearest 10 mg, fluid nearest 10 ml.
- Session totals are the **sum of the rounded blocks**, so the table always adds up.
- Each block gets a time range (`0:00–1:00`) and an optional note.
- Block notes cover: first-hour prompt (cycling/running), partial hour, zero carbohydrate, pool/open-water feed location, and multiple transportable carbohydrates at 60 g/h or more.

### 5. Notes and warnings

**Plan notes** (always available with results):

- Sport-specific practicality (bottles/solids, gels/chews, wall feeds, pontoon feeds).
- Pre-session food is not included in hourly totals.
- Multiple transportable carbohydrates at 60 g/h or more.
- Personalization from sweat-test values.
- High sweat sodium note when concentration exceeds 1000 mg/L.

**Warnings** (only when triggered):

- Duration over 6 h: ultra-distance, test the plan in training.
- Sodium capped at 1500 mg/h.
- Carbohydrate at 90 g/h: consensus ceiling, requires gut training.
- Swimming: never compromise breathing or safety to eat or drink.

The results summary always carries: *"Starting estimates, not a prescription. Test this plan in training."*

### 6. Worked examples

| Input | Carbs | Sodium | Fluid | Session totals |
|---|---|---|---|---|
| Cycling, 2 h, Moderate | 45 g/h | 540 mg/h | 600 ml/h | 90 g, 1080 mg, 1200 ml |
| Running, 2 h, Moderate | 40 g/h | 500 mg/h | 550 ml/h | 80 g, 1000 mg, 1100 ml |
| Swimming pool, 1.5 h, Moderate | 15 g/h | 360 mg/h | 400 ml/h | 23 g, 540 mg, 600 ml |
| Open water, 1.5 h, Moderate | 45 g/h | 540 mg/h | 600 ml/h | 68 g, 810 mg, 900 ml |
| Cycling, 0.5 h, Hard | 0 g/h | 720 mg/h | 800 ml/h | 0 g, 360 mg, 400 ml |
| Cycling, 2 h, Moderate, 1.2 L/h + 1200 mg/L | 45 g/h | 1440 mg/h | 1200 ml/h | 90 g, 2880 mg, 2400 ml |
| Cycling, 2 h, Moderate, 2.0 L/h + 1200 mg/L | 45 g/h | 1500 mg/h (capped) | 2000 ml/h | 90 g, 3000 mg, 4000 ml |

## UI

### Input card

1. Sport segmented control: Cycling / Running / Swimming.
2. Swim setting segmented control when Swimming is selected: Pool / Open water.
3. Duration field with hint: "Decimal hours, e.g. 1.5 = 1 h 30 min."
4. Effort segmented control with hint: "Easy = conversational, Moderate = steady, Hard = race effort."
5. Collapsed **Advanced: personal sweat data** panel:
   - Sweat rate (L/h), hint explaining weigh-in/weigh-out.
   - Sweat sodium concentration (mg/L), hint explaining lab test and the 900 default.
6. **Build Fueling Plan** button. Results only appear after it is pressed.

### Results

1. Session summary card: sport, swim setting, formatted duration, effort, disclaimer.
2. Three headline cards:
   - **Carbohydrate:** g/h, guideline band, kcal/h, session total.
   - **Sodium:** mg/h, `concentration × fluid`, session total, capped flag.
   - **Fluid:** ml/h, litres total, source (default or sweat test).
3. Warnings card when triggered.
4. **Hour-by-hour plan** card:
   - Desktop: table with Hour, Carbs, Sodium, Fluid, Notes, and a session-total footer.
   - Mobile: one card per Hour block, plus a session-total card.
5. **Plan notes** card.
6. Collapsible **Safety** card covering hyponatremia, symptoms, salt capsules, contraindications and GI distress.
7. Collapsible **Sources** card with the evidence list.

### Styling

- Reuse `PageHeader`, `Card`, `Field`, `Label`, `Button`, `TextInput`, `ErrorMsg`, `SegmentedControl` and `Segment` from `src/components/ui.jsx`.
- Theme tokens only; no new CSS or hardcoded page styles.
- Carbs use `text-accent`, sodium `text-warn`, fluid `text-blue`.
- Mobile-first, consistent with the existing pages.

## Validation and errors

| Condition | Message |
|---|---|
| Duration missing, NaN, < 0.25, > 12, or not a 0.25 step | "Enter a duration between 0.25 and 12 hours in 0.25-hour steps." |
| Sweat rate outside 0.2–3.0 | "Sweat rate must be between 0.2 and 3.0 L/h, or left blank." |
| Sweat sodium outside 200–2000 | "Sweat sodium must be between 200 and 2000 mg/L, or left blank." |

On validation failure, clear previous results and show `ErrorMsg`.

## Safety copy

- Do not drink beyond thirst to the point of gaining weight during exercise; that is the main warning sign of exercise-associated hyponatremia.
- Seek urgent medical care for headache, nausea, bloating, confusion or seizure during or after exercise.
- Salt capsules and tablets do not prevent hyponatremia and can encourage over-drinking.
- Kidney or heart disease, high blood pressure, pregnancy, or medication affecting sodium/fluid balance: talk to a clinician before a high-sodium plan.
- GI distress: reduce concentration and volume, then step carbohydrate down.

## Evidence and sources

- Thomas DT, Erdman KA, Burke LM. Nutrition and Athletic Performance (ACSM/AND/DC). *Med Sci Sports Exerc.* 2016. <https://doi.org/10.1249/MSS.0000000000000852>
- Sawka MN, et al. Exercise and Fluid Replacement (ACSM position stand). *Med Sci Sports Exerc.* 2007. <https://pubmed.ncbi.nlm.nih.gov/17277604/>
- Jeukendrup AE. A Step Towards Personalized Sports Nutrition. *Sports Med.* 2014. <https://pmc.ncbi.nlm.nih.gov/articles/PMC4008807/>
- Podlogar T, Wallis GA. New Horizons in Carbohydrate Research. *Sports Med.* 2022. <https://doi.org/10.1007/s40279-022-01757-1>
- Baker LB. Sweating Rate and Sweat Sodium Concentration in Athletes. *Sports Med.* 2017. <https://pmc.ncbi.nlm.nih.gov/articles/PMC5371639/>
- Baker LB, et al. Normative data for sweating rate and sweat sodium. *J Sports Sci.* 2019. <https://doi.org/10.1080/02640414.2019.1633159>
- Lara B, et al. Interindividual variability in sweat electrolyte concentration in marathoners. *J Int Soc Sports Nutr.* 2016. <https://doi.org/10.1186/s12970-016-0141-z>
- Pfeiffer B, et al. Nutritional intake and gastrointestinal problems during competitive endurance events. *Med Sci Sports Exerc.* 2012. <https://doi.org/10.1249/MSS.0b013e31822dc809>
- Shaw G, et al. Nutrition for Swimming. *Int J Sport Nutr Exerc Metab.* 2014. <https://doi.org/10.1123/ijsnem.2014-0015>
- Hew-Butler T, et al. Second International Exercise-Associated Hyponatremia Consensus. *Clin J Sport Med.* 2008. <https://journals.lww.com/cjsportsmed/fulltext/2008/03000/statement_of_the_second_international.2.aspx>

## Acceptance criteria

- [ ] `/fueling` renders and is reachable from the sidebar and the dashboard.
- [ ] Cycling 2 h Moderate returns 45 g/h, 540 mg/h, 600 ml/h and totals 90 g / 1080 mg / 1200 ml.
- [ ] Running 2 h Moderate returns 40 g/h, 500 mg/h, 550 ml/h.
- [ ] Swimming pool 1.5 h Moderate returns 15 g/h and 400 ml/h.
- [ ] Open water 1.5 h Moderate returns 45 g/h and 600 ml/h.
- [ ] Any session under 45 min returns 0 g/h carbohydrate.
- [ ] A 1.5 h session produces two Hour blocks with the second pro-rated.
- [ ] Sweat rate 1.2 L/h + 1200 mg/L overrides fluid and sodium and does not trigger the cap.
- [ ] Sweat rate 2.0 L/h + 1200 mg/L triggers the 1500 mg/h sodium cap and a warning.
- [ ] Blank Advanced values fall back to defaults.
- [ ] Invalid duration or Advanced values show the specified error and clear results.
- [ ] Desktop table and mobile hour cards both show carbs, sodium, fluid and notes.
- [ ] Safety and Sources sections expand and collapse.
- [ ] `npm run build` succeeds.
- [ ] No new global CSS, no `tailwind.config.js`, no test framework.

## Implementation notes

- `src/utils/fueling.js` — data tables, sources, `validateFuelingInput()`, `buildFuelingPlan()`, `formatDuration()` and label maps.
- `src/pages/FuelingCalculator.jsx` — state, validation call, results layout.
- `src/App.jsx` — `NAV_ITEMS` entry and `<Route>`.
- `src/pages/Dashboard.jsx` — `TOOLS` card.
- `GLOSSARY.md` — domain terms already recorded.
- Verification: `npm run build` plus a manual pass at mobile and desktop widths. The repo has no test, lint or typecheck setup, so none is added.
