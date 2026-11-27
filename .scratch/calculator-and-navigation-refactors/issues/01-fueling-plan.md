# Make the Fueling plan own Session interpretation

Status: ready-for-agent
Blocked by: none

[Parent spec](../spec.md) · Stories 1–13 and 31

- Give the Fueling plan module one validation and construction path. Let the calculator show its validation outcome and clear stale plans on failure.
- Require a valid Sport, Effort, and, for Swimming, a valid swim setting. Apply the same setting to targets and Rest-interval feed guidance, and ignore the setting for Cycling and Running.
- Preserve the numeric error messages, accepted Fueling rules, independent Sweat test overrides, and responsive plan rendering.
- Verify valid cases from the accepted Fueling Calculator spec through the page and exercise invalid combinations directly through the plan interface.
