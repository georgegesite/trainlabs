# Deepen the race-result calculation

Status: ready-for-agent
Blocked by: none

[Parent spec](../spec.md) · Stories 20–26 and 32

- Give the race-result module ownership of finish-time parsing, distance lookup, VDOT policy and pace derivation. Reject invalid clock fields and carry rounded paces across minute boundaries.
- Preserve the exact Daniels table, acceptance range, interpolation behavior, and the last submitted result when pace units change or a later submission fails.
- Verify accepted and malformed times, VDOT edges, the 5K threshold-pace regression, and switching display units with unsubmitted edits through the Pace Generator page.
