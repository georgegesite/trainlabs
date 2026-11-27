# Deepen the race-result calculation

Status: resolved
Blocked by: none

[Parent spec](../spec.md) · Stories 20–26 and 32

- Give the race-result module ownership of finish-time parsing, distance lookup, VDOT policy and pace derivation. Reject invalid clock fields and carry rounded paces across minute boundaries.
- Preserve the exact Daniels table, acceptance range, interpolation behavior, and the last submitted result when pace units change or a later submission fails.
- Verify accepted and malformed times, VDOT edges, the 5K threshold-pace regression, and switching display units with unsubmitted edits through the Pace Generator page.

## Resolution

Implemented in `c994f11` and integrated in `1974622`. Browser checks covered malformed finish times, both VDOT range ends, endpoint paces, unit switching with unsubmitted edits, and the 5K threshold pace of `4:00` per kilometre for `20:16`. The Daniels table was verified against the baseline.
