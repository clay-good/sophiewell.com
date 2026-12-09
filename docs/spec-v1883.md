# spec-v1883 — The static half: every module, not only the pasted lists

> Status: **SHIPPED (2026-12-09)**: a second finder for docs/spec-v1882.md's question, reaching every module
> instead of 47 examples, and the six defects it found. `scripts/probe-exclusion-note-no-band.mjs` reports
> **zero** and is held there by `test/unit/finder-ledgers.test.js`.

## Why a second finder for the same question

docs/spec-v1882.md's probe drives worked examples, so it can only see the **47** whose input is a pasted
list. The file readers, the measures, the screens and the clocks are all out of its reach — and
docs/spec-v1867.md through docs/spec-v1874.md say the file readers are where the richest defects live.

This is the static half. It reads `lib/` for a note that **reports a dropped row** — one that counts
something, so it interpolates — and checks whether the band of the same module either carries the exclusion
in the house wording or names the thing the note counts. Reach: **1,333 lib files with a band**, 24 notes
that report a dropped row.

Both ways a static scan is approximate showed up while writing it, and both are recorded at the code:

- **It must read the whole band expression.** Reading one line called three bands fixed the day before
  unfixed, because their new clause sits on the next line.
- **A note that does not interpolate explains a rule**, not a dropped row — *"Children's hospitals are
  expressly left out of the exclusion"*. Fifteen of the first 27 rows were that.

And it names a **module, not a line**: in `stopp-start-v3` it flagged the `conditional` note while the
understated count came from `unchecked`, two lists in one function. Drive the module before fixing it.

## The six

| Tool | The band said | It left out |
|---|---|---|
| `supd-measure` | *0% (0 of 2) had a statin fill.* | a statin fill dated the year before — a Star Ratings rate reading as a plan that treated nobody |
| `partd-concurrent-use-measures` | *COB 0 of 0; Poly-ACH 0 of 0; Poly-CNS 0 of 0.* | a fill outside the measurement year, three tallies reading as a member with no fills |
| `stopp-start-v3` | *2 STOPP criteria … to review.* | a criterion not evaluated for want of an eGFR, where the count had been 3 |
| `c5-otc-sale-limit` | *60 mL remain of the 120 allowed … in 48 hours.* | a sale dated after this one — a remaining allowance against a legal limit (21 CFR 1306.26) |
| `antibiogram-builder` | *Antibiogram of 2 first isolates … 1 duplicate removed.* | a result cell that is not S, I or R, shrinking a percent-susceptible denominator |
| `pharmacy-effective-rate` | *Claims list: generic AWP - 82%.* | rows it could not place in either rate |

Every one of these exclusions is **correct**. The measures run over the measurement year; a 48-hour look-back
excludes a later sale; a criterion with no eGFR cannot be decided; a cell that is not S, I or R was not
tested. The arithmetic is untouched in all six. What changed is that each band now says what it is over.

Two deserve their own line. `supd-measure` and `stopp-start-v3` both move in the **dangerous** direction: a
quality rate of 0% and a shorter list of prescribing criteria both read as *less to do*, not as *less was
checked*. And `pharmacy-effective-rate` is the third defect found in that one file — docs/spec-v1878.md found
a blank read as $0 there, flipping a true-up verdict, and a skipped row is the same arithmetic by another
route.

## The three judged

| Module | Why the band is right to say nothing |
|---|---|
| `cost-of-dispensing` | a standing scope caveat, in **every** answer including the worked example's: it lists cost categories the tool does not ask for, and says plainly that a cost left out lowers the result |
| `pharmacy-spread-check` (two notes) | *"N of M claims priced against NADAC"* states the exclusion in the count itself, and the none-priced branch says it outright |
| `vaccine-interval-validity` | the note is the **reason** for the verdict the band already states, not a figure with rows missing |

`pharmacy-spread-check` is worth contrasting with `chair-day-planner` in docs/spec-v1882.md, which also
counted (*"2 of 3 appointments scheduled"*) and was still fixed. The difference is that the chair planner's
band already appended a reason clause for the other kind of exclusion, so the absence of one was read
against its own convention. The spread check has no such convention for its silence to contradict.

## Verification

Six modules, each driven whole, with one exclusion and with two, plus the branch that was already right (a
criterion merely unverified is still in the count; a duplicate is still reported on its own). Two of my own
test fixtures were wrong before the code was — the SUPD denominator needs two diabetes fills, and `left` is
the allowance net of earlier sales rather than of the quantity requested. 20,396 unit tests, lint's 25 gates,
495 MCP tests, a11y, data:verify, sbom, build, the finder-ledger gate. Every published example's band is
unchanged.
