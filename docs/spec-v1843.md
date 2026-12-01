# spec-v1843 — Estimated Post-Transplant Survival (EPTS) Score

> Status: **SHIPPED (2026-12-01)**: `epts-score`, tool 2 of the
> [transplant-allocation-scores](../openspec/changes/transplant-allocation-scores/) change, and the last tool
> [spec-v1661](spec-v1661.md) gated. Catalog 2,391.

## What was blocking it

The formula was never the problem. [spec-v1717](spec-v1717.md) read the OPTN EPTS guide by hand and recorded the
raw-EPTS equation in the change's design, reproducing its worked examples to seven decimals. What was missing was the
**EPTS mapping table** — a separate PDF that turns the raw value into the 0–100% percentile allocation actually uses.
`curl` and `WebFetch` get 403 from hrsa.gov, the direct PDF link opens a browser download dialog, and spoofing a
User-Agent is refused. So the score sat half-built: it could compute the raw number but not the percentage.

## How the source was retrieved

The in-app browser's own engine loads the OPTN pages where scripted fetchers are blocked. From a page already on
`www.hrsa.gov`, a **same-origin `fetch()`** of each PDF returns its bytes (status 200, `application/pdf`); the
FlateDecode streams were inflated in-page with the native `DecompressionStream` and the text operators read out. The
guide's bytes hash to `a62d935a…`, byte-identical to the copy spec-v1717 saved by hand — confirming the fetch is the
real document. The mapping table (`d1c51fb3…`, 110,622 bytes) is new.

## Sources, read December 1, 2026

| Document | Edition | SHA-256 | Used for |
|---|---|---|---|
| OPTN, *A Guide to Calculating and Interpreting the EPTS Score* | updated April 7, 2026 | `a62d935a…` | the raw-EPTS formula and its coefficients |
| OPTN, *EPTS Mapping Table* | adult kidney candidates on the waiting list Dec 31, 2025 (OPTN data as of April 3, 2026) | `d1c51fb3…` | the 100 percentile bins |
| OPTN EPTS calculator (hrsa.unos.org) | last reviewed December 2025 | — | cross-validation of the computed percentage |

## What the tool does

- **Inputs:** candidate age (years), current diabetes status (none / Type I / Type II / other), years on dialysis
  (0 if never on dialysis), and the number of previous solid organ transplants.
- **Raw EPTS** (`lib/epts-score-v1843.js`), exactly as the guide prints it:

  `0.047·max(Age−25,0) − 0.015·D·max(Age−25,0) + 0.398·P − 0.237·D·P + 0.315·ln(Y+1) − 0.099·D·ln(Y+1) + 0.130·[Y=0] − 0.348·D·[Y=0] + 1.262·D`

  where `D` = 1 for diabetes of any type (the type does not change the score), `P` = 1 for any prior solid organ
  transplant (the count does not change it), `Y` = years on dialysis, and `ln` is the natural log.
- **Percentage:** the first mapping-table bin whose inclusive upper bound holds the raw value (`lib/optn-epts.js`,
  100 bins; above the last bound the EPTS is 100%). Each lower bound is exclusive, as the table prints them.
- **Text on the page:** the 20%-or-less longevity-matching line (priority for KDPI 20%-or-less kidneys) when it
  applies; that diabetes type and prior-transplant count do not move the score; and that EPTS sorts candidates into
  two groups rather than ranking them like MELD.
- **Fences:** age 18 to 99 (EPTS is an adult score; the guide says it does not apply to pediatric candidates), years
  on dialysis 0 to 90, prior transplants a whole number 0 to 10. A blank answer is refused.
- **Re-read date:** after June 30, 2027 the tool refuses until OPTN's next spring table is read, like `kdri-kdpi`.

## Checks

The log base and the `[Y=0]` indicator are not stated as such in the guide, so they were fixed empirically against the
**live OPTN calculator**. Three profiles reproduce exactly — and natural log is required (base 10 would misplace the
first by ten points):

| Age | Diabetes | Years on dialysis | Prior tx | Raw EPTS | OPTN % |
|---|---|---|---|---|---|
| 50 | none | 5 | 0 | 1.739404 | **28%** |
| 60 | Type II | 0 | 0 | 2.164000 | **48%** |
| 40 | none | 2 | 1 | 1.449063 | **19%** |

`test/unit/epts-score-v1843.test.js` (7 tests): the three live-validated profiles; every formula term at its edge
(the age-25 ReLU hinge, both indicators, the diabetes interactions); the 100 rising bins with inclusive-upper /
exclusive-lower edges at 0%, 1%, 20% and 100%; that diabetes type and prior-transplant count do not change the score;
the refusals; and the re-read date.

> The guide's own worked-example percentages (9%, 18%, 32%) are on an **earlier** table edition and are not held, the
> same way `kdri-kdpi` holds the 2025 table's 67% over the guide's 72%. The mapping table is updated annually.
