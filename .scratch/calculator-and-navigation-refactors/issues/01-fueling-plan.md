# Make the Fueling plan own Session interpretation

Status: resolved
Blocked by: none

[Parent spec](../spec.md) · Stories 1–13 and 31

- Give the Fueling plan module one validation and construction path. Let the calculator show its validation outcome and clear stale plans on failure.
- Require a valid Sport, Effort, and, for Swimming, a valid swim setting. Apply the same setting to targets and Rest-interval feed guidance, and ignore the setting for Cycling and Running.
- Preserve the numeric error messages, accepted Fueling rules, independent Sweat test overrides, and responsive plan rendering.
- Verify valid cases from the accepted Fueling Calculator spec through the page and exercise invalid combinations directly through the plan interface.

## Resolution

Implemented in `cfddb4f` and integrated in `8c50a38`. The plan validates the Session before selecting its rules and applies one swim setting to targets and guidance. Browser checks covered both swim settings, Sweat test overrides, capped Sodium intake, and exact responsive Hour block totals. Direct checks rejected malformed Sessions and matched 4,032 supported Sessions to the baseline.
