# spec-v1841 — Gate the undeclared-envelope finder

> Status: **SHIPPED (2026-12-01)**: `probe-undeclared-envelope` carries a JUDGED ledger of its seven
> remaining rows and runs inside `test/unit/finder-ledgers.test.js`, so a NEW field whose library enforces
> an envelope the agent surface does not declare now fails CI.

## The gap

Three gates already hold that a declaration, once made, is honest: `declared-cap-honest` (the library
accepts the declared edge), `probe-adapter-only-bounds` (the library does not answer past it), and
`probe-declared-cap-configs` (no configuration answers past it). None held the other direction — that a
field the library *does* bound gets a declaration at all. `probe-undeclared-envelope` (spec-v1822) finds
exactly those, but it was a hand-run report with an empty ledger. A new tool whose adapter omits a
library-enforced range would have printed a line into a report nobody runs between pushes, and the
page/agent divergence spec-v1743 exists to stop would have shipped unnoticed.

## Why it can be gated now

spec-v1840 drove every row the finder still reported. Two turned out declarable and were declared
(`dipss-mf` age, `chatelut-carboplatin` GFR). The remaining seven were each confirmed, by driving, to
have no answerable, every-configuration edge:

| Field | Why no static edge |
|---|---|
| `deurenberg-body-fat` BMI | both edges leave the 0–100% body-fat range the output guard enforces |
| `gmi` mean glucose | unit select rescales it (mg/dL 40–600, mmol/L 2.2–33.3) |
| `isaric-4c-mortality` urea | unit select rescales it (mmol/L ~0.36–111, BUN mg/dL 1–310) |
| `digoxin-label-dose` weight | kg/lb unit select rescales it (kg 0.2–300, lb 0.44–660) |
| `otc-child-label-dose` weight | lb/kg unit select rescales it |
| `iv-iron-course` weight | branches by regimen — fixed-dose feraheme accepts any weight |
| `pediatric-administered-activity` weight | branches by protocol — fixed-activity protocols drop the bound |

Each is in the finder's `JUDGED` ledger with that reason, so the finder prints nothing until a new row
appears.

## The gate

`finder-ledgers.test.js` runs the finder with `--all` and asserts three things, the same contract the
other 30-plus finders use: no unjudged finding row survives, no judged row names a field the finder no
longer reaches (a stale reason cannot outlive its field — so a field that later earns a declaration must
also lose its ledger entry), and every reason reads. Negative-tested by unjudging one row: the finder then
reports it and the test fails.

This makes the undeclared/declared pair symmetric: a declarable field that goes undeclared now fails CI,
just as a dishonest declaration already does.
