# spec-v1935 — the word that was already in the list four times

> Status: **SHIPPED**

spec-v1934 gave `scripts/probe-omitted-item.mjs` a ledger so a judgment would stop evaporating between
sessions. This is the first chunk that spends it: 103 open rows down to 95, four of them by fixing a
vocabulary gap and four by judging a shape that should not be taught to the vocabulary at all.

## `truelove-witts` was disclosing perfectly, in a key nobody read

Drop the temperature from Truelove & Witts and the tile returns

    unmeasuredSystemic: [ "a temperature" ],
    outstanding:        [ "a temperature" ],

and keeps its verdict. That is the tile owning the gap exactly, which is what spec-v1821 built
`ownsAGapKey` for: the meaning is in the KEY, because the sentence is only the field's name. It knew eleven
key names and recognised neither of these.

`unmeasured` is now a ninth word in `GAP_WORDS`, beside `unassessed`, `unrated`, `unscored` and
`unadministered` — a plain synonym of four words already there. It names the gap in `unmeasuredSystemic`
and in `unmeasuredCriteria` (the SBT readiness check in `lib/scoring-v4.js`), and both lists are built the
way the other eleven are: an item whose value is not finite has its name pushed.

Measured before adding, as `test/lib/asking-language.js` requires:

| Probe | Before | After |
|---|---|---|
| `probe-omitted-item` | 103 fields / 73 calculators | **99 / 72** |
| `probe-omitted-field-decides` | 0, 0, 108, 5 | unchanged |
| `probe-half-guarded` | 0 | 0 |
| `probe-static-exemption` | 0 rows, 930 exemptions | 0 rows, 930 exemptions |

The last row is the one that matters: these four move on a **key**, not on text, so the vocabulary's
exemption count does not budge — they cannot be resting on prose that was there before a field was dropped.

### `outstanding` looked like the better word and was left out

`outstanding:` is a list of what a tile is still owed, and it appears in **12** library files against
`unmeasured`'s 2. Driven on its own, it moves **exactly the same four rows**: `truelove-witts` carries both
keys, so either word alone exempts it, and neither reaches anything the other does not.

Adding both would mean one of them exempting nothing measurable while widening the list across twelve files
nobody has driven — rule 1 of that file, in reverse. The breadth that makes `outstanding` look stronger is
the reason to leave it out until a row needs it. **A synonym that changes no count is an untested
exemption, not a fix.**

## `tls-cairo-bishop` owns its gap in the shape that must not be taught

Dropping one of the four laboratory values lowers `metCount` and leaves the verdict standing — laboratory
TLS needs ≥ 2 of 4 and the worked example meets all four, so the reading stays "clinical TLS, grade II",
the alarming verdict rather than a reassuring one. The tile does own the gap, in `criteriaAssessed`
(`{ ua: false }`) and in `criteria` (`{ uaMet: null }`).

But it owns it in an **object of booleans**, not a list that gained a name, and teaching `ownsAGapKey` to
read objects is not a safe widening: a boolean going `true → false` means "criterion not met" at least as
often as it means "not assessed", and `criteriaMet` sits in the very same reading as the counter-example.
So the four rows are judged on the direction instead, each with its reason.

## The measurement was wrong, and another ledger caught it

The table above says `probe-omitted-field-decides` was "unchanged in all four sections". That was true and
it was not the question. Adding the gap word made a *different* finder stop reaching three rows it had
already judged — `truelove-witts|tw-hr`, `|tw-hgb` and `|tw-esr`, held since spec-v1239 on the band
enumerating the criteria it met. This probe is now satisfied before it ever asks the question those reasons
answered.

Its section counts could not show that, **because a judged row is not counted in them**. What failed was
`STALE-LEDGER` in `test/unit/finder-ledgers.test.js`, on exactly its stated contract: a reason cannot
outlive what it describes. The three reasons are retired, with a line saying why.

So the lesson is about the measuring, not the word: **comparing the counts a probe prints is not comparing
what it reaches.** The printed counts are the open rows; the judged ones are invisible there, and a change
that quietly exempts them moves no number at all. Only a ledger makes that visible — the same conclusion
spec-v1934 reached from the other direction, where the judged rows turned out to be the only reach
assertion a sabotaged drive could not satisfy.

## Where the ledger stands

118 open rows before spec-v1934, 103 after it, 95 now: **19 judged, 0 stale.** The remaining 95 are
unread, and the gate holds the two claims that do not depend on them.

## Checked

- Each candidate word driven **alone**, which is what showed the two to be redundant. Driving them together
  would have reported a clean four-row movement and hidden that one of them was doing nothing.
- The whole unit suite, which is what caught the stale reasons in `probe-omitted-field-decides`. The
  four-probe table above had already reported that finder "unchanged".
- `probe-static-exemption` still reports 0 rows with its 930 exemptions unchanged, and `probe-half-guarded`
  still 0.
- The ledger's three directions and the gate's two still hold (docs/spec-v1934.md); the judged floor stays
  at fifteen rather than tracking the count, because a judged row is meant to leave the ledger when its
  tile is fixed.
