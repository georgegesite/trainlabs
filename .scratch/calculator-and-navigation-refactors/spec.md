# TrainLab calculator and navigation refactors

Status: resolved

## Problem Statement

Adding a TrainLab tool requires three coordinated edits. The sidebar, route list, and Dashboard can disagree about where a tool lives. Calculator behavior is also spread across pages and the modules they call. A direct Fueling plan request can pass validation with no swim setting and mix Pool fluid targets with Open water carbohydrate targets. The Pace Generator accepts `19:60` as a finish time and can display a threshold pace of `3:60` per kilometre after a valid 5K. Keyboard submission and field labels also work inconsistently across the four calculator pages.

## Solution

Give Fueling plan generation, tool registration, race-result calculation, and calculator form behavior clear ownership. A Swimming Session uses one setting for its entire Fueling plan. Both navigation views agree with the actual routes. Athletes can submit any calculator with the keyboard, and the Pace Generator rejects malformed times and displays correctly rounded paces.

## User Stories

1. As an athlete planning a Session, I want Cycling and Running to use their own Sport and Effort rules, so that my Fueling plan matches what I entered.
2. As a pool swimmer, I want one set of Pool targets and Rest-interval feed guidance, so that the plan is consistent with feeding at the wall.
3. As an open-water swimmer, I want Open water targets and Rest-interval feed guidance, so that I can plan around feed stations.
4. As a Fueling plan caller, I want malformed Session data to produce a validation error, so that I can correct it before displaying a plan.
5. As a swimmer, I want the swim setting to apply only to Swimming, so that switching Sport never carries swimming rules into a Cycling or Running plan.
6. As an athlete entering Session duration, I want an invalid duration to produce a clear error, so that I can correct the value before trying again.
7. As an athlete without Sweat test measurements, I want the existing defaults to apply, so that I can still build a Fueling plan.
8. As an athlete with only a measured Sweat rate, I want it to override Fluid intake while the default Sweat sodium concentration applies, so that my one measurement is still useful.
9. As an athlete with only a measured Sweat sodium concentration, I want it to combine with the Sport and Effort fluid default, so that my Sodium intake target uses the measurement I have.
10. As an athlete reviewing Sodium intake, I want concentration and hourly intake shown in their own units, so that I can distinguish mg/L from mg/h.
11. As an athlete whose calculated Sodium intake exceeds the cap, I want the capped value and warning, so that I can see why the target differs from the uncapped value.
12. As an athlete with a fractional Session duration, I want a pro-rated final Hour block and totals that add up from the displayed blocks, so that I can use the plan as shown.
13. As an athlete using TrainLab on my phone, I want each Hour block to show the same targets and guidance as the desktop view, so that I can consult the plan on either device.
14. As a TrainLab visitor, I want to open every tool from either the sidebar or the Dashboard, so that both navigation views take me to the intended page.
15. As a visitor following a saved link, I want the existing tool URL to open the correct page, so that my bookmark stays useful.
16. As a visitor browsing the available tools, I want the Training Plan and Strava Stats placeholders to remain reachable and marked Coming Soon on the Dashboard, so that I can tell which tools are still in development.
17. As a sidebar user, I want the active item to reflect the current page, so that I can tell where I am.
18. As a mobile user, I want the drawer to close and page scrolling to resume after navigating, so that I can use the destination immediately.
19. As a TrainLab maintainer, I want a tool's path, title, and icon to have one owner, so that adding or updating it takes one registration edit.
20. As a runner, I want to enter a finish time using minutes and seconds or hours, minutes, and seconds, so that I can use results from short and long races.
21. As a runner who mistypes a finish time, I want invalid clock fields rejected, so that I can correct `19:60` instead of getting paces for `20:00`.
22. As a runner with a time outside the supported VDOT range, I want the existing range error, so that I know why the calculator could not produce a new result.
23. As a runner reviewing my VDOT, I want the estimate and training paces to come from the same race result, so that both displays represent the same calculation.
24. As a runner whose estimated VDOT reaches the edges of the Daniels table, I want the existing endpoint paces, so that the calculation behaves predictably there.
25. As a runner who switches between kilometres and miles, I want the displayed paces to update for the last successful calculation, so that I can compare units without re-entering my result.
26. As a runner reading a rounded pace, I want it to carry into the next minute when appropriate, so that a pace near four minutes displays as `4:00`.
27. As a keyboard user, I want Enter from calculator input fields to perform the same calculation as the submit button, so that I can submit without a mouse.
28. As a keyboard user changing a mode or opening advanced fields, I want that action to leave the form ready for a deliberate submission, so that I can finish entering data first.
29. As a screen-reader user, I want each input or select announced with its visible label and any hint, so that I know what to enter and in which units.
30. As an athlete who submits invalid data, I want the calculator's validation error announced, so that I can correct it and submit again.
31. As a Fueling Calculator user, I want an invalid resubmission to clear the previous plan, so that I avoid mistaking old targets for the current Session.
32. As a Pace Generator, Heart Rate Zones, or TDEE Calculator user, I want the last valid result to stay visible when a correction is needed, so that I can still refer to it while fixing my inputs.
33. As a calculator user, I want a successful retry to clear the error and replace the previous result, so that I can see when my correction worked.

## Implementation Decisions

- **Fueling plan module.** Own Session input interpretation, validation, and plan construction in the same module. For Swimming, require a recognized Pool or Open water setting and use that setting for Carbohydrate intake, Fluid intake, Sodium intake derived from planned fluid, and Rest-interval feed guidance. For Cycling or Running, ignore swim setting. Reject missing or unknown Sport or Effort and invalid durations or Sweat test values before selecting rules. Present one validation outcome to the calculator form and keep the existing numeric error messages.
- **Fueling contract.** Use the accepted Fueling Calculator spec for duration increments, numeric ranges, independently optional Sweat test values, calculation and rounding rules, plan notes, and warnings. The plan owns Hour block amounts and cumulative totals. Both responsive views display the resulting plan, including the Session summary, safety information, and sources.
- **Tool registration module.** Store each tool's route and shared identity once. Use the same registrations for route matching, sidebar links, and Dashboard cards, with each surface keeping its current order and presentation. Keep Dashboard as the sidebar home item with exact active matching and leave it out of the tool-card grid. Keep existing destination URLs, Dashboard card descriptions, icons, and placeholder badges. Route changes continue to close the mobile drawer and restore scrolling. Update the repository's page-addition guidance to reflect the new registration flow.
- **Race-result calculation module.** Own finish-time interpretation, distance lookup, VDOT acceptance, and the derivation of paces and display values. Allow the two existing clock forms with numeric whole-number fields, optional surrounding whitespace, and seconds and hours-form minutes between 0 and 59. Require a positive total time. Keep the current inclusive VDOT acceptance range of 28–85 and table clamping to 30–80. Interpolate from unrounded VDOT and round the displayed estimate to one decimal place. Preserve the exact Daniels table rows in seconds per kilometre. Round the final pace in the selected unit before splitting it into minutes and seconds. Changing display units uses the most recent successful calculation, independent of unsubmitted edits.
- **Calculator form module.** Reuse the shared form primitives so the four pages have one submit path each, accessible field labels and hints, and announced errors. Submit buttons and Enter from editable inputs use the same page calculation and validation. Sport, Effort, mode and unit selectors and disclosure buttons keep their own actions. Each page owns its inputs and result policy. Fueling clears the plan on failure. Pace Generator, Heart Rate Zones, and TDEE retain the last valid result. Success clears the error and shows the new result.

## Testing Decisions

- Drive most checks through the running app. Navigate by URL, sidebar, and Dashboard, then interact with calculators by their visible labels and accessible roles. Assert on the displayed heading, errors, results, and drawer behavior. Avoid assertions on helper calls, internal state, or how a registration is stored.
- For Fueling, reuse the accepted spec's worked examples and acceptance criteria. Cover Cycling and Running, both Swimming settings and their Rest-interval feed guidance, duration limits and quarter-hour increments, blank and independent Sweat test overrides, the Sodium intake cap, and the partial Hour block and cumulative totals at both viewport sizes. Exercise the Fueling plan module directly for invalid Sport, Effort, and swim setting values that the rendered form cannot produce. Assert that these yield a validation failure before a plan is returned.
- For navigation, verify that each of the six tool destinations is reachable from the sidebar and Dashboard and works via its direct URL. Check Dashboard's exact active state, placeholder pages, and mobile drawer close and scroll restoration after changing routes.
- For Pace Generator, submit both accepted time shapes and reject blank, zero, and malformed values such as `19:60` and `20:`. Exercise valid results near both interpolation endpoints and times outside the accepted VDOT range. Verify a 5K in `20:16` shows a threshold pace of `4:00` per kilometre. Switch units after a successful submission with an unsubmitted input edit present and confirm the result still describes the submitted race.
- For forms, compare Enter and button results on each calculator. Check accessible names and descriptions, including conditional fields when visible. Verify valid → invalid → valid transitions and confirm that selectors and disclosures perform their own actions without submitting the calculator.
- Use the production build and browser checks. The accepted Fueling Calculator spec supplies regression examples. TrainLab currently has no automated test runner.

## Out of Scope

- Changes to Fueling target tables, safety guidance, sources, or Sweat test measurement methods.
- Changes to the Daniels source data, VDOT formula, Heart Rate Zones formula, or TDEE formula.
- New tool routes, implementation of Training Plan or Strava Stats, deployment changes, or a redesign of the responsive shell.
- A new test framework, a repository-wide forms rewrite, or a redesign of Hour block presentation.

## Further Notes

Start with the Fueling plan module. The mixed-swim-setting defect is already reproducible at the plan interface, and the accepted Fueling Calculator spec provides examples that can verify the fix alongside the existing valid behavior. [Fueling Calculator spec](../fueling-calculator/spec.md)

## Resolution

All four implementation tickets are resolved on the integration branch. Standards and spec review findings were addressed in `4fb94d5` and integrated in `653977f`. The production build, browser checks against production preview, direct Fueling plan checks, and exact Daniels table comparison passed.
