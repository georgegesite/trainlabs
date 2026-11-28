# Unify the mobile drawer lifecycle

Status: resolved
Blocked by: none

[Parent spec](../spec.md) · Stories 10–18

- Give responsive navigation one owner for visibility, focus, dismissal, and scroll locking.
- Verify keyboard, pointer, route, history, and breakpoint behavior while keeping the desktop sidebar and registry behavior.

## Resolution

Implemented in 76b5362 and merged in 238bc27. Review fixes in e3ac667 cover selecting the current tool, revealing a newly selected tool from a scrolled page, and robust focus wrapping. Chromium verified focus, dismissal, route and history changes, scrolling, and a desktop resize followed by return to mobile.
