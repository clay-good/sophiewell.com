# spec-v1881 — A zero inside a pasted line

> Status: **SHIPPED (2026-12-09)**: the defect docs/spec-v1880.md named, the finder it named, and the two
> defects that finder found. `scripts/probe-zero-in-a-pasted-line.mjs` reports **zero** and is held there by
> `test/unit/finder-ledgers.test.js`.

## What a wrong zero looks like

docs/spec-v1879.md built the probe for a **blank** inside a pasted line. A blank is a value nobody gave, and
a tool can refuse it. A zero is a value somebody typed: it is a number, and it passes every "finite and
non-negative" check ever written. The cap and envelope sweeps from docs/spec-v1777.md onward asked this of
**calculator fields**, through `mcp/fields.js`, which cannot see a value inside a textarea.

What makes a zero wrong is not that it is small. It is a zero the tool treats like a **large** value while
treating 1 differently — a boundary written `> 0`, with nothing below it:

```
therapeutic-infusion, 60    96367, an infusion
therapeutic-infusion, 1     96375, reclassified to an IV push   <- 1 to 15 minutes is a push
therapeutic-infusion, 0     96367, AN INFUSION                  <- the shortest, treated as the strongest
```

So the probe drives each quantity at 0, at 1, and at its own value, and reports a row when **0 reaches the
verdict the real value reaches and 1 does not**. It compares verdicts — band label, pass, codes,
classifications — not arithmetic: every figure moves when an input moves, and the first run of this probe
compared raw tokens and printed sentence fragments as though they were findings.

Reach: 47 pasted-list examples, 245 quantities above 1, each driven twice.

## 1. The zero-minute infusion (named by docs/spec-v1880.md)

`infusionHierarchy` now refuses an infusion of 0 minutes, by line and by the kind entered: *"administration 2
(therapeutic-infusion) is given over time, so its duration must be more than 0 minutes. An administration
given over no time at all is an IV push."* A push over no time is untouched — that is what a push is — and
the 1-to-15-minute reclassification is untouched.

## 2. A calibration level assigned 0 was counted as a level that passed

42 CFR 493.1255(b)(2)(ii) asks for a minimal **or zero** level, so a level assigned 0 belongs in this tool,
and its recovery is `measured / 0`. The module has always declined to compute it and said so in a note. The
band counted it anyway:

| Four levels, the first assigned 0 | Before | After |
|---|---|---|
| band | *All **4** levels within ±3% recovery.* | *All **3** levels within ±3% recovery. A level assigned 0 has no defined recovery and is not counted here.* |
| band label | *Within the limit* | unchanged — a zero level is expected, not a failure |

The zero level still enters the least-squares line, which is how a zero is verified; what was wrong was the
count. The failing branch counts the same way (*1 of 3*, not *1 of 4*).

## 3. An outbreak's strongest exposure was left out of the band

The exposures are sorted by risk ratio, and the sort reads a **missing** ratio as `-1` — below every real
one, below a protective exposure. A missing ratio is not a low one, and the three ways it goes missing are
not alike: no unexposed counts at all, nobody unexposed, or no ill person in one of the two groups. That last
one covers a food where **every case ate it and no non-eater fell ill** — the strongest association a table
like this can hold, and the one the module declines to put a number on.

With `Ham, 10, 50, 0, 50` beside `Potato salad, 30, 99, 5, 100`, the band presented potato salad, risk ratio
6.06, as the investigation's lead, and left ham in a note. Ranking ham would mean inventing a statistic the
tool declines to compute, so the band now says the lead was chosen from part of the table and names the rest:
*"One exposure has no risk ratio, so it is not ranked here: Ham."* When **every** exposure is unranked the
band is already one of their lines, which says why, and nothing is appended.

**Named, not fixed:** an exposure with no ill person among the *exposed* has a risk ratio of 0, which is
computable, and the module declines that one too. Changing it would change a reported statistic rather than
a headline, so it is left as it stands.

## The pattern, three times in two days

docs/spec-v1872.md (a voided claim), docs/spec-v1879.md (an unreadable resident), and both defects here: the
module knew, the notes said so, and **the band — the line a reader reads first — spoke for the whole input
while the verdict had been reached over part of it.** Each fix is the same sentence in a different tool.

## Verification

`test/unit/billing-v81.test.js`, `lab-quality-v1658.test.js`, `infection-prevention-v1655.test.js`: every
infusion kind at 0, both push kinds, the reclassification boundary, a zero calibration level in the passing
and failing branches and two of them, and all three ways a risk ratio goes missing plus the all-unranked
case. 20,384 unit tests, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build, and the
finder-ledger gate. Both published examples are unchanged.
