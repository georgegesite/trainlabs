# TrainLab TDEE, mobile navigation, and Fueling plan display

Status: resolved

## Problem Statement

An athlete can submit accepted TDEE inputs that produce a zero or negative energy target. A zero target displays undefined macro shares as percentages, and a negative target can display negative amounts. A visitor using the mobile layout can Tab into a closed drawer, cannot dismiss an open drawer with Escape, and can lose desktop scrolling by widening the viewport while the drawer is open. An athlete can currently read the same Hour block quantities on mobile and desktop, but the two layouts independently map quantities, notes, and totals. A change to what an Hour block shows must be made in both places to preserve that agreement.

## Solution

Give each behavior one owner. The TDEE result module validates the calculated energy target and supplies the complete result for display. The responsive navigation module coordinates visibility, focus, dismissal, and scrolling across route and viewport changes. The Fueling plan display module supplies shared Hour block and Session total content to the desktop table and mobile card adapters.

## User Stories

1. As an athlete using TDEE, I want valid inputs to show BMR, estimated TDEE, the goal-adjusted target, and a macro breakdown so that I can interpret the estimate.
2. As an athlete who switches between metric and imperial measurements, I want equivalent inputs to produce equivalent estimates so that my choice of units does not change the outcome.
3. As an athlete selecting Cut, Maintain, Bulk, or Performance, I want the selected goal to determine the adjustment and macro ratios so that the displayed breakdown corresponds to my selection.
4. As an athlete checking my macro breakdown, I want percentages and bars to represent the displayed quantities under the existing rounding rules so that they agree with the same target.
5. As an athlete whose inputs produce a zero or negative target, I want a clear validation error so that I can revise my inputs or goal.
6. As an athlete who enters invalid dimensions or age, I want the existing field-specific messages so that I can correct the relevant input.
7. As an athlete correcting a TDEE submission, I want to keep my last valid result visible so that I can still refer to it.
8. As an athlete retrying a TDEE calculation, I want success to clear the error and replace the previous result so that I can see my correction worked.
9. As a keyboard user, I want Enter and the TDEE submit button to give the same outcome so that I can use either.
10. As a mobile keyboard user, I want Tab to skip the closed drawer so that focus stays on visible controls.
11. As a mobile keyboard user who opens the drawer, I want focus to enter it and remain there while it is open so that I can browse the tools.
12. As a mobile keyboard user, I want Escape to dismiss the drawer and restore focus to its opener so that I can resume where I started.
13. As a mobile visitor, I want the close button and backdrop to dismiss the drawer and unlock scrolling so that I can return to the page.
14. As a mobile visitor opening a tool, I want the drawer to close and the destination to be ready to use so that I can start using it immediately.
15. As a mobile visitor using browser history, I want a route change to dismiss the drawer so that it does not cover the destination.
16. As a visitor widening the viewport with the drawer open, I want the desktop sidebar and normal page scrolling so that I can use the wider layout.
17. As a visitor returning to mobile width from desktop, I want the drawer to start closed so that a previous mobile interaction does not reopen it.
18. As a desktop visitor, I want the existing tool links and active indication so that I can see where I am and navigate as before.
19. As an athlete reading a Fueling plan, I want each Hour block to show consistent Carbohydrate intake, Sodium intake, Fluid intake, and guidance at either viewport width so that I can follow the same plan on either device.
20. As an athlete with a fractional Session duration, I want the last Hour block to show its time range, pro-rated amounts, and note so that I can prepare for the remaining part of the Session.
21. As an athlete viewing a Swimming Session, I want Rest-interval feed guidance from the selected swim setting in both layouts so that the guidance is available on either device.
22. As an athlete reviewing Session totals, I want both layouts to show the same amounts in their existing units so that I can prepare supplies for the whole Session.
23. As a screen-reader user on desktop, I want to navigate the Hour blocks as a table with column headings so that I can associate each quantity with its label.
24. As a TrainLab maintainer, I want one place to change shared Hour block content so that changes reach both responsive layouts.

## Implementation Decisions

- **TDEE result calculation.** Put input interpretation, unit conversion, validation, BMR, estimated TDEE, goal adjustment, and macro calculation behind the TDEE result module's interface. Keep each goal's adjustment and macro ratios together. The calculation owns the derived share values and returns the complete displayable result or a validation outcome. The page owns form interaction, error announcement, and the last successful result.
- **TDEE result validity.** Reject a calculated goal-adjusted target of zero or below before deriving the macro breakdown. Display a validation message that explains the target is nonpositive and points the athlete to their inputs or goal. Treat this as a failed submission and retain any previous valid result. Preserve current formulas, conversion factors, accepted input rules, activity multipliers, goal adjustments, and rounding for positive results, including percentages derived from rounded grams.
- **Mobile drawer lifecycle.** Keep visibility and the opener's expanded state tied to the active mobile drawer. Prevent focus from reaching the drawer while closed on mobile. On open, move focus inside and keep background content out of the tab order while the drawer is active. Escape, the close button, and the backdrop close the drawer and return focus to the opener. When a path change closes the drawer, let the destination receive focus without sending it back to the opener. If widening hides the currently focused mobile control, move focus to a visible navigation control. Preserve the existing layout breakpoint, destination paths, registry, active link behavior, and route-change dismissal.
- **Scroll locking.** Lock document scrolling only while the mobile drawer is active. Restore scrolling on dismissal, path change, transition to desktop, or removal of the drawer. Return to a closed drawer when crossing back to mobile.
- **Fueling plan display.** Map Hour block labels, time ranges, quantities and units, notes, and Session totals once from the completed Fueling plan. The table and card adapters consume that shared display content and keep their responsive layouts. Preserve the mobile partial marker, the desktop table semantics, the existing fallback for an absent note, and the current treatment of Fluid intake totals in millilitres and litres. Use the Fueling plan's existing amounts and totals, without recomputing them in the display module.

## Testing Decisions

- Verify observable results and interaction through the existing browser surfaces. Extend the prior calculator and navigation refactor's practice of checking the production build and serving it for browser verification. Assert on labels, visible values, focus, route, and scroll behavior.
- Check the TDEE result module directly for the calculation invariants. Cover equivalent metric and imperial measurements at the existing display precision, each goal, invalid inputs, zero and negative targets, and positive outputs with existing rounding. For the browser regression, use 45.3 kg, 100 cm, age 100, Female, Sedentary, and Cut. The existing calculation yields 500 kcal estimated TDEE and a zero goal-adjusted target. Verify the announced error, no invalid macro output, retention of a prior valid result, and replacement after a successful retry. Check Enter and the submit button.
- Drive the drawer through its rendered navigation at mobile and desktop widths. Verify that closed mobile controls are skipped, open focus stays inside on Tab and Shift+Tab, Escape and the visible close control restore focus, and the backdrop dismisses. Check navigation by link and browser history, then resize from an open mobile drawer to desktop and back. Verify that the desktop sidebar stays usable, body scrolling resumes, and mobile returns closed.
- Use the accepted Fueling Calculator examples for responsive checks. At both widths, compare displayed quantities, notes, and Session totals for a fractional Cycling Session and a Swimming Session with Rest-interval feed guidance. For a 1.5-hour Moderate Cycling Session with default Sweat test inputs, the second Hour block shows 23 g carbohydrate, 270 mg sodium, 300 ml fluid, and the pro-rated note. Verify the desktop table's headings and the mobile partial marker through the rendered result.

## Out of Scope

- Changes to TDEE estimates, goal offsets, macro ratios, physiological guidance, or a minimum positive target.
- General numeric input reform, changes to the shared calculator form, or changes to the Pace Generator and Heart Rate Zones calculations.
- New tools, changes to the tool registry or URLs, deployment changes, or responsive redesign.
- Changes to Fueling plan calculations, Sport or Effort rules, Sweat test defaults, safety guidance, or sources.
- Adding a test framework.

## Further Notes

The three changes can be delivered independently. The architecture review recommends TDEE first because it has a reproducible output defect and a calculation seam that can be checked directly.

## Resolution

All three implementation tickets are resolved on the integration branch. The standards and spec review findings were addressed in e3ac667 and merged in 878f4a8. The production build, direct TDEE calculation checks, and Chromium checks against production preview passed.
