# spec-v1934 — a report where a judgment had nowhere to go

> Status: **SHIPPED**

`scripts/probe-omitted-item.mjs` asks a good question and has asked it since spec-v1073: drop one answered
field from a calculator's worked example, and see whether the agent's answer moves without the tile asking
for the value or saying it was missing. It is **driven**, not grepped — 5,199 number and 4,129 enum fields,
one at a time — so it does the expensive half well.

Its header ended "Asserts nothing; prints a report." That sentence is the defect. Reading a row bought
nothing: the next session ran the probe, saw the same count, and started again. Four sessions had read rows
and the count only ever moved when the exemption vocabulary widened.

## What was actually wrong, and what wasn't

Checked first, because the obvious story was wrong twice:

- **It is not drifting.** Its history reads 144 → 143 → 133 → 131 → 118, and *every* step is recorded, in
  `test/lib/asking-language.js` and in the spec that caused it. The discipline held.
- **It is not an ungated finder anyone forgot.** Of the five probes outside
  `test/unit/finder-ledgers.test.js`, `probe-spec-id-alias` is a per-id lookup, `probe-build-gates` and
  `probe-source-block-stale` have dedicated tests, and `probe-blank-coercions` is explicitly superseded by
  the gated, driven `probe-blank-as-zero`.

What was missing is the mechanism spec-v1932 built for `probe-unguarded-sibling`: a `JUDGED` ledger, so a row
that has been driven and reasoned about **leaves** the report with its reason attached, and a judged row the
drive no longer reaches is printed as `STALE-LEDGER` so a reason cannot outlive what it describes.

## The fifteen rows

| Rows | Tiles | Judgment |
|---|---|---|
| 8 | `silness-loe-plaque-index`, `loe-silness-gingival-index` | Each field is a **count** of surfaces at one score, `required: false`. A blank count means none were seen at that score — a real reading. The answer also prints the denominator it divided by ("Mean of 80 surface scores"), so a clinician who scored 100 surfaces sees the discrepancy. |
| 4 | `icdas-caries` | Reads **up to six** surfaces by design and enumerates what it used ("3 surfaces: 1 sound, 1 initial, 1 moderate"). Three scored surfaces is a complete exam; "most severe of what was examined" is the instrument's semantics. |
| 3 | `modified-marshall` | All three are the **organ-failure** branch, which names what it assessed and reports the alarming verdict. The score is the worst of three systems, so a system nobody assessed can only **raise** it — dropping one cannot turn organ failure into a false reassurance. The reassuring branch, the direction that would matter, already carries the house disclosure in full and is exempt on it. |

118 open rows became 103, with 15 judged and 0 stale.

### The vocabulary was the wrong tool here

The probe's own header suggests the fix for `modified-marshall`: "a disclosure this script's vocabulary does
not recognise … 'assessed: renal 2' … matches nothing in DISCLOSING." Adding it was measured first, as
`test/lib/asking-language.js` requires, and the measurement said no. `not assessed:` appears in 31 library
files and is *already* in DISCLOSING; the positive `assessed:` is prose in exactly one file, and
"Mean of ${total} surface scores" in two. That is one tile family's wording, not a house hand, and this
vocabulary exists for house drift — a phrase added for one tile exempts every tile that ever phrases a
rule-out that way (spec-v1039). So the rows are judged, and the vocabulary is left alone.

## It is not a gate, and should not be yet

103 rows are still unread. `finder-ledgers.test.js` requires every finding to be zero-or-judged, so adding
this probe there today would mean weakening that harness to fit one finder. Instead
`test/unit/omitted-item-ledger.test.js` holds the two claims that do not depend on the open rows: no judged
reason describes a row the drive no longer reaches, and the drive is still walking.

## The reach line cannot see a broken drive

Writing that second assertion taught something worth keeping. The probe counts its reach in a loop of its
own, over the catalog's fields — not over what it dropped. So it prints 5,199 and 4,129 whether or not a
single field was driven: a reach **met by a run that examined nothing**, which is the exact trap
`finder-ledgers.test.js` records against the band probe.

Sabotaging the drive to skip every field left the reach floor **green**. What failed was the judged count:
fifteen rows are known reachable, so a run reporting fewer has stopped reading tiles whatever its reach line
says. The ledger turns out to be the reach assertion — judged rows are the only part of the output that a
run which walked nothing cannot produce.

## Checked

- Three directions on the probe: `--all` prints exactly the 15 judged rows; a bogus key prints
  `STALE-LEDGER`; removing a judged row returns it to the open report by name (103 → 104, 15 → 14).
- Two directions on the gate: the bogus key fails the stale test, and a drive that skips every field fails
  the judged-count test — the reach floor caught neither on its own.
