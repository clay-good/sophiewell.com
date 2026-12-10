# spec-v1937 — the note it threw away was the ask

> Status: **SHIPPED**

spec-v1936 closed the vocabulary vein on `scripts/probe-omitted-item.mjs` and said the remaining rows
needed tiles read one at a time. Reading them turned up a defect in the **finder**, which is where three
of the last four chunks have ended up.

## The triage first, because it is what made the chunk small

No tile family in the 93 open rows had more than three. So instead of picking a family, split them by
**direction**: this repo's rule 13 says a score that can only rise rules in from a subset, so a row whose
verdict can only move toward alarm is judgeable on direction, and only a row that moves toward
**reassurance** can be the defect "an incomplete score must not rule out".

Of 93 rows, **two** flipped `abnormal` from true to false. That is the whole candidate list, and it is
worth having measured rather than assumed.

(The first attempt at this triage was wrong twice, which is the usual rate: it re-derived rows with a
shallow `texts()` instead of the probe's recursive one, and its row regex truncated `pc-leiomyomaSecondary`
at the capital S, so a refusing row looked like a broken reading. The probe's own output is the
authoritative row list; a sweep that re-derives it is a second implementation of the finder.)

## `osha-lead-airborne-pel-shift` was asking in a string nobody read

Drop the measured TWA and the tile says:

    note: "Enter the measured TWA for the day to compare it with the limit
           and the 30 µg/m³ action level."

That is a plain ask, in `ASKING`. The probe could not see it, because `texts()` skips the top-level `note`.

That exclusion is right, and it was expensive to learn: spec-v1075 found a gate passing while a real defect
was live on three calculators, because `four-ts-hit`'s **static** note says "where key information is
missing the Society advises erring towards a higher score", the word `missing` is in `ASKING`, and the gate
read a footnote and excused the tile. Thirteen fields came out of fixing it.

But that reason is about **prose that was already there**, and the exclusion was written unconditionally.
So it also discards a note that *is* the disclosure. The movement rule separates the two exactly — the rule
`ownsAGapKey` and `probe-static-exemption` already run on:

```js
if (got.result?.note && got.result.note !== full.result?.note) parts.push(got.result.note);
```

A string identical in the full reading cannot be a statement about a gap the full reading did not have.

### Eight rows, and `allowed-amount` is why the gate is on movement

| Row | What the moved note says |
|---|---|
| `osha-lead-airborne-pel-shift\|olp-measured` | "Enter the measured TWA for the day…" |
| `era-balance\|era-co`, `\|era-pr` | "OUT OF BALANCE by $50.00 … a posting line is missing). Do not post until…" |
| `drg-payment\|drg-cap` | "The capital standardized amount was not entered, so this is the OPERATING base" |
| `nsa-cost-share\|nsa-charge` | "The provider billed charge is not entered…" |
| `sequestration-adjust\|seq-patient` | "The beneficiary deductible and coinsurance were not entered…" |
| `allowed-amount\|aa-coins`, `\|aa-ded` | "The **coinsurance** and copay were not entered, so none is applied" |

`allowed-amount` is the one to look at twice. Its **full** note already reads "The copay was not entered" —
a different field the worked example also omits. So the vocabulary matched that note *before* anything was
dropped, and an unconditional note read would have exempted both rows on text that predates the drop. What
earns the exemption is that the sentence **grew to name the dropped field**: "The coinsurance and copay were
not entered". That is the movement rule doing the work it was written for.

## The parity the change would have broken

`probe-static-exemption` keeps its own copy of the `note` exclusion, and its comment says "same top-level
`note` exclusion as the sibling probes". That probe is the **auditor** of exactly these exemptions: it
reports a row exempted only by text that was already there.

Changing one probe and not it would have left the two disagreeing about one field, which is the case this
repo has already learned to distrust — and the disagreement would have been the useless direction. The
auditor would have gone on reporting **0** static exemptions while being structurally unable to see the
eight new ones. A clean zero from a check that cannot reach the rows is the same shape of mistake as
spec-v1934's reach line: a number that moves for no one.

So the rule is mirrored there, and only then does the measurement mean anything:

| | Before | After |
|---|---|---|
| `probe-omitted-item` | 93 fields / 71 calculators | **84 / 63** (8 by the note, 1 judged) |
| `probe-static-exemption`, exemptions reached | 930 | **939** |
| `probe-static-exemption`, resting on pre-existing text | 0 | **0** |
| `probe-omitted-field-decides` | 0, 0, 108, 5 | unchanged |
| `probe-half-guarded` | 0 | 0 |

The 939 is the point. Nine exemptions came into the auditor's view and none of them rests on prose that
predates the drop — which is a measured answer to "are these eight earned?", where my reading of three
notes by hand was only an opinion.

## The one judged row

`ischemia-time-clock|itc-limit` was the second flip and is judged, not fixed. `itc-limit` is an optional
limit to compare the interval against. `totalMinutes` is 735 either way and the band still states
"Cross-clamp to Reperfusion: 12 h 15 min"; what disappears is the breach sentence, because with no limit
entered there is nothing to be past. `abnormal: false` is the **absence of a breach claim**, not a claim of
none — the tile never says the interval is acceptable, and the OPTN definitions it declines to apply are
named in its own citation. That is the "reading only LOST a clause" category of spec-v1091.

## Where the ledger stands

118 open before spec-v1934, 103, 95, 93, **84 now: 20 judged, 0 stale.**

And one measured property of the remainder, which is the useful thing to carry forward: across all 84 open
rows, **no row flips `abnormal` from true to false.** Every one of them moves a number or drops a clause.
None of them turns an alarming reading into a reassuring one, which is the property the whole report exists
to protect.

## Checked

- All eight cleared rows read by hand before trusting the exemption — an exemption needs reading as much as
  a finding does, and three of the eight could not be judged from the first 150 characters.
- The direction triage re-run over the new row set: **0** reassuring flips, 0 unparsed field names.
- The whole unit suite, 51 ledgers, nothing stale. Nothing asserts the exemption count, so 930 → 939 breaks
  no gate; `grep` confirmed it is reported, not pinned.
- The four sibling probes that share this vocabulary, each driven.
- The other four scripts carrying the same `note` exclusion (`probe-omitted-field-decides`,
  `probe-note-lost-in-a-branch`, `probe-blank-as-zero`, `probe-half-guarded`) are **not** changed here.
  Each needs its own drive and its own count, and a codemod across six finders is the shape of change this
  repo's gates have caught four times. `probe-omitted-field-decides` is the next one worth measuring.
