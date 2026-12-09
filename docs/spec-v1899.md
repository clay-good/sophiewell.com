# spec-v1899 — The click that was spent on a recompute

> Status: **SHIPPED (2026-12-09)**. This both fixes and **corrects** docs/spec-v1898.md, which reported this
> defect as open and named the wrong cause.

## The defect

On `itemized-bill-check`, the first click on a button inside the result did nothing. The second worked. The
copy reached the clipboard eventually, so nothing looked broken on inspection — it just took two presses, and
a reader with no reason to press twice got nothing.

## The cause

Tracing every event and every childList mutation through a single click:

```
pointerdown:BUTTON.copy-btn
mousedown:BUTTON.copy-btn
change:ibc-plan                 <-- fires HERE, on mousedown
MUTATE:q-results +0/-1  (x6)    <-- clear(results): the region is torn down
blur:ibc-plan
MUTATE:q-results +1/-0  (x6)    <-- and rebuilt
```

A text input fires its native `change` when focus **leaves** it, and that happens at **mousedown** — before
`mouseup`, and so before the `click` the reader is making. `run` is bound to that `change`, and `run` opens
with `clear(results)`. So the button is removed from the document before the click it was pressed with is
dispatched, and the click is thrown away.

This is why it looked intermittent: it only happens when the reader's previous action was editing a text
field, which is exactly what someone does before reaching for a copy button.

## The fix

A re-run over inputs that have not changed produces the same answer, so it has nothing to say and no business
replacing the DOM. `run` now compares a signature of its inputs — the bill text, the plan, the setting, the
payment, and each chosen file's name, size and modified time — and returns early when nothing has moved.

Signature-guarded, not event-guarded, deliberately: it fixes the lost click without taking a position on
which events ought to recompute. A failed parse clears the signature, so correcting a field and returning to
the same value is still answered.

## What was corrected

spec-v1898 stated that "the native `change` a text input fires **on blur** is *not* the cause", citing a test
where blurring first and waiting did not help. **That was wrong, and the reasoning was wrong.** Those runs
asserted on the `Copied ✓` label, which the button undoes 1.5s later and which is also lost when the node is
replaced. The label was failing, not the copy. The lesson is the one this repo keeps relearning: a negative
result from an instrument I have not validated is not evidence. The trace above was the instrument that
settled it.

## Scope, stated plainly

Fixed for this tool. The idiom that carries the defect — `addEventListener('change', run)` — appears
**1,121** times across `views/`, and any tool that renders a button inside its result and binds a text input
to `run` can lose a click the same way. Changing all of them is a decision about when every tool recomputes,
which is not this spec's to make. What is now true: the cause is known and written down, the fix is a small
pattern others can copy, and a test fails if this one regresses.

## Verification

`test/integration/copy-results-carries-receipt.spec.js` clicks **once** and asserts on an intercepted
`clipboard.writeText`. Removing the guard fails it with "the copy handler never ran on the first click";
removing spec-v1898's receipt fix fails it on a missing `Result SHA-256`. One test, both defects.

Full chain: 20,423 unit tests, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build, and
`example-correctness.spec.js` because `views/` changed.
