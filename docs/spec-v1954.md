# spec-v1954 — field-triage opens on its example

> Status: **SHIPPED**

The trauma triage tool opened with its example box ("GCS <= 13") unticked. The page read "Recommendation:
Closest appropriate facility (No triage criteria met.)" directly above "Expected: Highest-level trauma
center (Step 1)." Pressing "Reset to example" gave the right answer, which is how a sweep comparing each
tool's opening answer with its answer after a reset found it.

The cause is in `valueTook` in `app.js`. That check is how the example fill knows whether a value has
landed in a field that the tool builds after a fetch. For a checkbox it answered "yes" as soon as the box
existed, ticked or not. field-triage builds its boxes once its guideline file loads, after the first fill
has already run, so the retry saw nothing outstanding and stood down. The check now compares the box's
state with the value asked for (`'1'` or `true` means ticked), the same rule the fill and the link use.

## Proof

- `example-fills.spec.js` skipped checkboxes. It now checks them too, across every tool with an example.
  On the previous `app.js` it fails on exactly one: `field-triage: ft-gcs-le-13 is not ticked, example
  says ticked`.
- The reset sweep over every tool with an example: field-triage no longer differs, and no tool newly does.
