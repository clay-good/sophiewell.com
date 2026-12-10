# spec-v1942 — the line that vanished instead of going null

> Status: **SHIPPED**

`scripts/probe-omitted-item.mjs` drops one answered field at a time and asks whether the answer moved
without the tile asking for the value. Its own header names three categories, the second being **"a
dependent line that simply disappears"** — no defect, just a reading with one fewer line.

The test for that category only ever caught half the shape:

```js
const changed = Object.keys(b).filter((k) => k in a && a[k] !== b[k]);
if (changed.length && changed.every((k) => b[k] === null)) continue;  // line dropped
```

It walks the keys of the **dropped** reading. A line set to `null` is recognised. A line whose **key is
gone** is in no key list at all, so `changed` comes back empty, the filter never fires, and the row is
reported. `anion-gap` drops the albumin its own label calls *"optional; omit for the uncorrected gap"* and
`correctedAnionGap` goes from `16` to `undefined` — not to `null`.

Taking the union of both readings' keys makes the two spellings one case. **84 open rows became 53.**

## All 31 were read

A filter that clears 31 rows at once is a claim about 31 tiles, so each was driven and its gained and lost
strings compared:

| what the dropped reading does | rows |
|---|---|
| loses only vanished values, nothing else moves | 19 |
| loses a clause from a sentence | 9 |
| answers a narrower question on an explicitly optional field | 3 |

The nine that lose a clause: `ipss` drops its quality-of-life sentence, `us-antivenom-dose` drops
"Cumulative 12 vials". The three narrower answers are all on fields marked optional in their own labels —
`dropper-calibration`'s "Dose (optional)", `aat-deficiency`, and `palm-coein`, whose code goes from
`L1(SM type 2)` to `L1(SM)` rather than claiming a type nobody gave.

Nothing in the 31 states a verdict it had no value for.

## A second condition, measured and rejected

"Simply disappears" ought to mean *nothing took the line's place*, so the exemption was also given a test
that the reading gained no string. Driven, it was wrong about nearly everything it caught, and it moved
the count from 53 to 82 — **29 rows, all artefact**:

- **A sentence that loses its clause is a different string.** `ipss` reporting "IPSS 8/35 — moderate
  symptoms." without the quality-of-life sentence read as new content.
- **It flagged disclosures.** `lvh-criteria` answers a dropped RV6 with `sokolowMissingLead: "RV6"`, and
  the guard read that naming of the gap as the replacement for it.

So the guard is not in the probe; the measurement is, as a comment, so the next session does not rebuild
it. This is the trap the design-system notes already record — a chip appended inside a result line changes
`textContent`, so compare the chip-less text. **Identity of strings is not identity of claims.**

## Checked

- 53 open, 20 judged, **0 stale**: no judged reason was quietly exempted, which is the failure mode
  spec-v1935 and spec-v1938 each hit by reading printed counts instead of `STALE-LEDGER`.
- `test/unit/omitted-item-ledger.test.js` still passes on both its claims, and its header no longer says
  84. Its reach floors count the catalog, not the drive, so they were never going to notice this.
- spec-v1937's property survives untouched — not one open row flips `abnormal` from true to false — because
  the open set only shrank.
