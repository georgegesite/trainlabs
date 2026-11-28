# Share Hour block display rules

Status: resolved
Blocked by: none

[Parent spec](../spec.md) · Stories 19–24

- Map display content once from the completed Fueling plan and use it in the desktop table and mobile card adapters.
- Preserve table semantics, quantity and total units, notes, and the partial marker. Verify fractional Cycling and Swimming examples at both viewport widths.

## Resolution

Implemented in 33a20a2 and merged in a07a41e. Chromium verified matching Hour block quantities, notes, and Session totals at mobile and desktop widths for fractional Cycling, Pool Swimming, and Open water Swimming, plus desktop headings and the mobile partial marker.
