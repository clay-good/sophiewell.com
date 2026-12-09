# spec-v1874 — The same bound, written the HL7 way

> Status: **SHIPPED (2026-12-09)**: docs/spec-v1873.md named this and left it. A C-CDA result bounded with an
> `IVL_PQ` was not read, not counted, and not mentioned — it left the record on the way in.

## Two spellings of one fact

FHIR says *this is a bound, not a value* with `Quantity.comparator`. HL7 says it with an `IVL_PQ` whose
`low` or `high` element carries the figure. `record-ccda` searched the observation for a value element of
`xsi:type="PQ"` and, finding none, moved on — so an `IVL_PQ` result vanished with nothing said about it.

| The C-CDA value element | Before | After |
|---|---|---|
| `PQ value="97"` | creatinine 97 µmol/L | unchanged |
| `IVL_PQ` with `high value="18"` | **gone, uncounted** | not used: *The lab reported it as at most 18 umol/L, which is a bound, not a value.* |
| `IVL_PQ` with `low value="200"` | **gone, uncounted** | the same, with "at least" |
| `IVL_PQ` with both `low` and `high` | **gone, uncounted** | counted as a value that could not be read |
| `IVL_PQ` with neither | **gone, uncounted** | counted the same way |
| `IVL_PQ nullFlavor="NI"` | gone | absent, and **nothing reported** — the file said there is no value |

One edge is a bound this repo can say out loud, so it goes to the picker as `<=` or `>=` and comes out in
the laboratory's own words through the path spec-v1873 built. Both edges, or neither, states no single
result: that is a value the file meant to give and did not, which is what the `unreadable` count is for
(docs/spec-v1867.md). A `nullFlavor` says there is no value, which is absent and not something the reader
failed to read — the distinction docs/spec-v1868.md drew for a blank attribute.

## One care worth noting

`<low>` and `<high>` also appear inside `effectiveTime`, so the search for an edge is scoped to the inside of
the `IVL_PQ` element rather than run over the whole observation. The date reader a few lines below has always
had to do the same thing, for the same reason.

## Verification

`test/unit/record-readers.test.js` drives the fixture's creatinine through all six spellings: the published
`PQ` still reads with no comparator; each single-edge bound reaches the picker with the right comparator and
unit, fills no tool, is **not** counted as unreadable, and is explained in the laboratory's terms; both-edges
and no-edge are counted; and a `nullFlavor` interval reports nothing. 20,357 unit tests, lint's 25 gates, and
`records.spec.js` on chromium.
