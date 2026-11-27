# Register each TrainLab tool once

Status: resolved
Blocked by: none

[Parent spec](../spec.md) · Stories 14–19

- Derive route matching, sidebar items, and Dashboard cards from the same tool registrations and preserve destination URLs, order, and presentation.
- Preserve the Dashboard home behavior, placeholder pages and badges, and mobile drawer closing and scroll restoration.
- Update the repository guidance for adding a page.
- Verify each tool through its direct URL and both navigation views, including a mobile drawer transition.

## Resolution

Implemented in `106f01c` and integrated in `aa1bdf1`. The sidebar, routes, and Dashboard use the same tool registrations. Browser checks covered all six destinations through both navigation views and direct URLs, the original Dashboard palette, and mobile drawer closing with scrolling restored.
