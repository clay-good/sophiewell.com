# spec-v1845 — A figure printed on the wrong side of its own cutoff

> Status: **SHIPPED (2026-12-08)**: three tools printed a figure that contradicted the band printed beside it
> at the edge. `decimalsBeside` in `lib/num.js` is the one rule that fixes them, and
> `probe-band-edge` — gated in `test/unit/finder-ledgers.test.js` — is what found them and keeps them fixed.

## The defect

A band is read from the unrounded value and then printed rounded. Everywhere except the edge those two agree;
at the edge they disagree in public, in a single line a reader takes in at once.

| Tool | What the reader saw | The value the band was read from |
|---|---|---|
| `nafld-fibrosis` | `NAFLD Fibrosis Score 0.68: NFS between -1.455 and 0.676: indeterminate` | 0.6759 — below the 0.676 ceiling, shown above it |
| `blackburne-peel` | `index 1.000 ... above 1.00, the high cutoff` | 1.0000033 — above 1.00, shown as the cutoff itself |
| `dead-space` | `Dead-space fraction (Vd/Vt) 0.6` beside `Vd/Vt over 0.6` | 0.6004 — over 0.6, shown as 0.6 |

[spec-v1844](spec-v1844.md) could not see any of these: every one of them satisfies the line it is printed
under *as a number the tool computed*, and it is only the figure on screen that does not. Neither could a
worked-example test, which sits comfortably in the middle of a band.

`blackburne-peel` had already met this and guarded it — "a value just off a cutoff that rounds ONTO it (0.799
-> 0.80) would print a ratio its own reading contradicts; show a third decimal then" — which is the right
instinct and the wrong rule: 1.0000033 rounds onto `1.000` at three decimals too.

## The rule

`decimalsBeside(x, cutoffs, from = 2, max = 6)` answers "enough for what" rather than "how many": the
smallest precision at which the printed figure falls on the **same side of every cutoff** as the value the
band was read from. A value exactly on a cutoff prints as that cutoff, at any precision. The caller keeps its
own house precision as the floor, so nothing moves for a figure that is not at an edge — every worked example
in the catalog reads exactly as it did.

## The finder

`probe-band-edge` drives one numeric field at a time, with the others at the worked example, and records the
answer's prose against **the figure as printed** (taken from the prose, not from the result object, since
those are what disagree). Stripping the numbers out of a sentence leaves the band's identity, so sorting the
observations by figure shows where the wording changes; each bracket is then bisected on the field, to two
decimals — the finest value a reader can type — until the two figures either side of the turn are as close as
the input allows.

Each turn is then explained by the cutoff nearest it. Asking it the other way round — for each cutoff, is
there a turn there? — reports every cutoff the prose names about another band or another quantity, which was
the first run. Two rules remain:

- the nearest stated cutoff must lie inside the bracket the turn was narrowed to (within one step where the
  figure is a whole number, which is where an off-by-one hides and where "one step away" means anything);
- **the figures either side of a turn must differ at all** — a band that turns under one printed figure shows
  the reader one number given two readings, whatever the wording says. This is the rule that caught all three
  defects, and the one that holds them fixed.

Four rows before the fixes, zero after. It reads 82 turns across 61 field series — printed every run, because
a finder narrowed to nothing reports zero in exactly the way a clean catalog does. A reading that says it
cannot be read ("physiologically implausible") is not a band, and the step into one is not a turn.

Negative-tested by reverting the `nafld-fibrosis` fix: the finder reports three rows and the gate fails.
