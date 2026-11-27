# Centralize calculator form behavior

Status: resolved
Blocked by: 01, 03

[Parent spec](../spec.md) · Stories 27–33

- Use the shared form primitives for accessible labels and hints, a common path for Enter and click submission, and announced validation errors across all four calculator pages.
- Keep Sport, Effort, selectors, and disclosures independent of submission. Preserve each page's invalid-result policy and successful retry behavior.
- Verify labels, hints, Enter and click parity, unrelated controls, and valid → invalid → valid sequences through the rendered calculators.

## Resolution

Implemented in `008d32e` and integrated in `fc875f8`. Browser checks covered labels and hints, Enter and click submission, malformed optional Sweat input, independent selectors and disclosures, and each calculator’s error and result policy. The shared live region refreshes on repeated invalid submissions.
