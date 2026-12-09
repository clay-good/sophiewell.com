# spec-v1902 — The deferral had to earn it

> Status: **SHIPPED (2026-12-09)**. Corrects a risk docs/spec-v1900.md introduced, and records what the same
> mechanism does to a receipt.

## The flaw in spec-v1900

spec-v1900 defers a recompute while a reader is pressing a button inside a result, so the press is not spent
rebuilding the thing being pressed. Its safety argument was that the recompute is redundant, because **935**
of the 938 views bind `input` to `run` as well as `change`, so typing has already recomputed and the screen
is current.

That argument was right about 935 views and silent about the other three. `carin-eob-reader`'s coinsurance
box is one of them: `views/group-v1602.js:88` binds `change` only, so after an edit the figures on screen are
**stale** until the change lands. Deferring that recompute past the press means the reader copies **the
previous answer** — a wrong number, quietly, with a receipt attached to it. That is plainly worse than a
press that has to be repeated, and spec-v1900 shipped it.

## The fix: measure the condition instead of assuming it

The deferral now applies only where the result is observed to have rebuilt in response to the typing. That
rebuild is the proof that the view recomputes live — and therefore that the pending `change` has nothing new
to say. Where no rebuild followed the typing, the recompute goes through untouched and the press is lost
exactly as before.

| view binds | screen after an edit | deferral | the press |
|---|---|---|---|
| `input` **and** `change` (935) | current | applies | lands first time |
| `change` only (3) | stale | does not apply | lost, answer correct |

Measured, not reasoned: on `carin-eob-reader`, editing the coinsurance and pressing copy now records **0**
clipboard writes and **2** rebuilds — the recompute goes through and nothing is copied off a stale screen.
On `recist`, `midas` and `ipass-handoff` the first press still copies.

## What the same mechanism does to a receipt, and why that is left alone

A receipt is a `details`, and its `summary` loses its toggle to the same rebuild. On `carin-eob-reader` the
receipt opens on the first click untouched, and stays shut if the reader edited the coinsurance first.

That is **not** fixed, and should not be: the edit earns a genuinely new answer, and a receipt describing the
previous one has no business staying open across it. The toggle is lost because the result legitimately
changed, which is a different thing from spec-v1900's defect, where it was destroyed to rebuild identical
output.

A widening of the guard to `a[href]`, `summary` and `[role="button"]` was written, measured, and **reverted**:
it fixed nothing here, and of 36 sampled tools only one has a link in its result and none a form control. The
guard stays on `button`, which is what 31 of those 36 actually render.

## Verification

`test/integration/first-click-is-not-spent-on-a-recompute.spec.js` now holds both arms: the three
input-bound tools copy on the first press, and a fourth test fails if the deferral is ever widened to apply
where the screen is not already current.

Full chain: 20,424 unit tests, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build, 68 e2e tests
across the copy, receipt and file-intake suites, and `example-correctness.spec.js` (5 shards, 9.1m) because
`app.js` changed.
