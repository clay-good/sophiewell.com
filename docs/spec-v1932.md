# spec-v1932 — a suspect is not a finding

`scripts/probe-unguarded-sibling.mjs` has asked the same question since spec-v1202: a module is written by
one hand at one sitting, so when one of its exported functions refuses an impossible measurement and its
neighbour does not, that is rarely a considered difference. It found five real defects when it was written,
and it has been a **report** ever since — never a gate — because a row was a suspect and each one needed
judgment.

It printed 14 modules and 18 functions. Twelve of the eighteen were wrong.

## The name list drifted a fourth time

The probe decides "guards" by looking for one of seven helper names, plus a direct `BOUNDS.<key>.max`
comparison. Its own header already records three corrections to that list, and the lesson it drew from them:

> a list of NAMES drifts from the thing it is a list of.

It drifted again. `mrs` in `lib/neuro-v95.js` refuses a grade of 99 outright:

```js
if (g == null || !Number.isInteger(g) || g < 0 || g > 6) return { valid: false, ... };
```

There is no helper to grep for. The guard is three comparisons written by hand — and the same was true for
eleven of the eighteen rows. A fifth version of the name list would have been wrong too.

## So the suspects are driven

The static half still finds the suspects. Each one is then driven at `999999` in every number field of its
own worked example, through the tool that computes it, and a row is a field that was **answered**. That is
what makes this a gate: a suspect needed judgment, a tool that answers an impossible value does not.

| | |
|---|---|
| Siblings of a guarded function compared | 485 |
| Suspects driven | 18 |
| Refused every number field | 11 |
| Answered an impossible value | 6 |
| Could not be asked | 1 |

The six that answer are the six quantities the probe's notes already accounted for. Each is now a `JUDGED`
row with the search behind it, so `test/unit/finder-ledgers.test.js` fails on a new one and a reason cannot
outlive what it describes.

| Function | Quantity | Why there is no ceiling |
|---|---|---|
| `cardio-v90.js:ecgAxis` | net QRS deflection, mm | The one real exposure. 999999 reads as "NORMAL axis"; a fence needs the highest R-wave amplitude at standard calibration, searched for in spec-v1826 and not found. |
| `neuro-v117.js:ichVolumeAbc2` | three ABC/2 diameters, cm | Prints an impossible volume, not a wrong band. The literature gives ICH thresholds and no maximum; the intracranial volume is where to start. |
| `peds-growth-v141.js:correctedAge` | chronological age in months | `BOUNDS.ageYears × 12` is an envelope for a different quantity — an obfuscated literal, not a bound (spec-v1797). |
| `pulm-v91.js:goldSpirometry` | FEV1 percent predicted | Needs no fence: every instrument reading it has an open-ended top band, so there is no wrong answer to fix. |
| `pulmnod-v115.js:fleischner2017` | nodule diameter, mm | A scope question, not an envelope one. The nodule/mass boundary is in the Fleischner Society glossary, not in the statement the tile cites. |
| `nephro-fluids-v204.js:urineCalcium` | spot urine creatinine | **New.** `BOUNDS.urineCreatinine` exists (1–2,000 mg/dL, CDC NHANES) and cannot be applied: the field carries no unit — both sides are "the same mass unit as" the other — so a mg/dL ceiling would refuse a legitimate mg/L entry. |

## Two things the mapping must not assume

What gets driven is the tool, not the function, so the two are tied together by reading
`mcp/adapters/<module>.js` rather than by guessing from the name.

- **The import namespace is not always `F`.** `cardio-v90.js` is `C`, `neuro-v118.js` is `N`,
  `pulm-v91.js` is `P`. The first version read only `F.`, and five suspects came back as "no tool computes
  it" when four of them have one and answer an impossible value.
- **Three ids match their function by no rule at all**: `cardShock` is `cardshock-score`, `urineCalcium` is
  `urine-calcium-cr`, `universityTexasDfu` is `ut-diabetic-foot`.

## Left for the owner

`suites-v155.js:universityTexasDfu` is the one suspect that cannot be asked: **no tool computes it.** The
`ut-diabetic-foot` tile is served by `lib/ut-diabetic-foot-v612.js`, a separate module, and nothing in the
repository outside its own definition references the `suites-v155.js` copy — no adapter, no view, no test.
It looks like a superseded duplicate. It is reported, not removed.

## Negative-tested

In three directions, each one failing as it should: a judged row removed (it prints as a finding), a bogus
judged row added (`STALE-LEDGER`), and the reach line renamed (the floor of 350 compared siblings). The
restored file passes.
