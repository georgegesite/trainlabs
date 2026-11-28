# Deepen TDEE result calculation

Status: resolved
Blocked by: none

[Parent spec](../spec.md) · Stories 1–9

- Give the TDEE result module ownership of input interpretation, goal rules, target validity, and macro amounts and shares.
- Reject nonpositive targets while preserving valid calculation behavior and the page's last-valid-result policy.
- Verify the calculation directly and exercise submit, error announcement, and retry through the existing form.

## Resolution

Implemented in 120afd8 and merged in 7ac18d2. Direct checks covered all goals, equivalent units, exact rounding, field errors, and zero and negative targets. Chromium verified Enter and button submission, error announcement, prior-result retention, and successful retry.
