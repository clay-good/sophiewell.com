# spec-v1846 — Reaching the instruments the band-edge finder could not see

> Status: **SHIPPED (2026-12-08)**: `probe-band-edge` now reads 105 series and 149 turns, up from 61 and 82,
> by walking a staircase across every field as well as each field on its own. Still zero findings, with one
> judged row.

## The gap

[spec-v1845](spec-v1845.md)'s finder drove one numeric field at a time. That is the right shape for a cutoff
on a measured quantity, and the wrong one for a **score**: moving one item of an instrument moves its total by
a point or two, and the band does not change. So the finder reached 61 series in a catalog of 2,392, and every
item-scored instrument there is — Vesikari, PCDAI, the MRC sum score, CaPTHUS, the Eckardt score — sat outside
it entirely. Those are exactly the tools whose answers are nothing but a figure and the band it fell in.

## What changed

- **Picklists count.** An `enum` field is driven across its own options.
- **A staircase across every field.** Every field starts at its low end — an enum's first option, a number's
  declared floor — and one field is raised one step at a time to its high end. The score walks its whole
  range and crosses every band it has, and each pair of neighbouring steps is one item apart.

## Two rules it taught, both narrowing

The widened sweep reported eight rows and none was a defect. Both rules below came out of reading them:

**A printed code is not a band.** The band's identity is its sentence with the numbers stripped out, and
`AO Spine A4 N3 M1, TL AOSIS 10` against `AO Spine B1 N3 M1, TL AOSIS 10` is one reading of one score with a
different morphology code printed in it. Any token carrying both a letter and a digit is now stripped as well.

**A cutoff is only placed against a bracket the finder can narrow.** Over a picklist or the staircase a
bracket is as wide as an item step, and on an item-scored instrument every turn then has *some other band's*
cutoff sitting one point away: five of the eight rows were that. An instrument that prints its score and not
its edges — the Eckardt stages, the MESS risk bands — is not wrong for doing so. The cutoff rule is therefore
limited to a single-number series, bisected to a hundredth of an input, where it has never produced a false
row. The **same-figure** rule needs no cutoff at all and runs on every series; it is the rule that found all
three spec-v1845 defects.

## The one judged row

`pc-ptsd5` prints two different readings at a score of 0: no traumatic event reported, where the five symptom
items are not asked, and an event reported with no symptoms. Both say which they are, the screen is not banded
on the figure there, and the gate is a different field. It is in the finder's `JUDGED` ledger with that reason,
so `finder-ledgers.test.js` fails if the row stops appearing as well as if a new one does.

Negative-tested by reverting the `dead-space` fix: two rows, gate fails.
