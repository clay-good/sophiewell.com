# spec-v1941 — the coercion was there and the defect was not

> Status: **SHIPPED**

spec-v1940 fixed a blank **number** arriving at a library as a stated zero: `makeToArgs` made the `null`
correctly and then handed it to the field's own `to` transform, and `Math.round(null * 100)` is `0`.

The same two lines run for an **enum**. A blank select is `String('')`, then `to('')`, and **89** enum
fields have a `to` that returns `0` for it — `(v) => Number(v)` on a graded select, mostly. So the
coercion is there in more than twice as many fields as the number half had.

## The defect is not

Every filled enum field in the catalog was driven blank, with everything else at the worked example:

| | |
|---|---|
| driven | **3,547** |
| refused outright | **3,523** |
| own the gap in the reading | 24 |
| answer, move the verdict, say nothing | **0** |

The enum path validates the value before anything downstream can read a coerced zero. That is why
spec-v1940's defect had no enum half, however many `to` transforms return `0` — and it is worth knowing,
because the grep that found the 89 fields looks exactly like a defect list and is not one.

## So it is gated, not reported

A property measured at zero across 3,547 fields is worth locking. It cost one drive to establish, and a
new graded select that accepted `''` would undo it silently — the catalog gains tiles weekly.

`scripts/probe-blank-enum.mjs` is wired into `test/unit/finder-ledgers.test.js` from its first run, with an
empty ledger, which is the opposite of how `probe-omitted-item` entered the world (118 open rows and a
decade of re-reading). **The reach floor is the assertion that matters**: a run that drove nothing would
report no rows just as happily, which is the lesson spec-v1934 learned by sabotaging a drive and watching
its reach line stay green.

### Sabotage-tested before it was wired

A gate that has never caught anything is an untested gate. Adding `''` to `bo-mmrc`'s `values` made the
probe report **two** tiles, not one:

    bode-index|bo-mmrc    -> BODE index 3 of 10 (quartile 3-4): ~67% approximate 4-year...
    mmrc-dyspnea|md-grade -> mMRC grade 0: breathless only with strenuous exercise.

Two, because one adapter field definition serves both tiles — so the blast radius of a single careless
`values` edit is wider than the file it is in. And `mmrc-dyspnea` reads a blank as **grade 0**, the most
favourable level on the scale, in silence. That is rule 8 and rule 9 holding at once, which is the pair
`scoring-select-probe` was built for in spec-v1118; this probe catches the same pair from the other side,
by what the tile *answers* rather than by what its control can express.

The sabotage was reverted.

## What this probe is not for

- Whether a tile's select can express "not answered" at all →
  `test/integration/scoring-select-probe.spec.js` (spec-v1118).
- Whether an **omitted** key decides the answer → `scripts/probe-omitted-item.mjs` (84 open rows).
- Whether a blank **number** reads as a zero → `scripts/probe-blank-as-zero.mjs` (382 fields where it
  does, 37 judged).

This one is only about a blank that is *sent*, which is the shape an agent echoing an empty form field
produces.

## Checked

- The exploratory drive and the committed probe agree exactly: 3,547 / 3,523 / 24 / 0.
- The sabotage above, which is the only evidence the gate works.
- The gate itself: 52 probes now, nothing stale, nothing failing.
- `probe-blank-as-zero` unchanged at 0 rows and 382, so the enum drive does not overlap it.
