# spec-v1996 — the Poisoning Severity Score

> Status: **SHIPPED**

`poisoning-severity-score` was parked by [spec-v162](spec-v162.md) §3 (and listed in spec-v157 §3) as
"implementable but low-frequency, pending a request". It was not blocked: WHO publishes the IPCS/EAPCCT chart
(cdn.who.int, 4 pages, sha256 `a0e7de61…59ed4`), which states the five grades, the rule and, for 12 organ
systems, example signs for minor, moderate and severe. The grades it restates agree with two open papers that
use it (PMC13101304, PMC13493372).

## As built

| Input | Values |
|---|---|
| Died of the poisoning | required; yes is grade 4 whatever else |
| Each of 12 organ systems | not assessed, 0, or 1–3 with the chart's examples (shortened) on each option |

The case takes the highest grade ("determined by the most severe symptom(s) or sign(s) observed"), and the
result names the systems that set it. Systems left "not assessed" are listed by name; while the grade is below
3 it reads "at least", because any of them could raise it. An empty form refuses.

The chart's instructions are kept in the note: grade observed signs only, never the amount taken or a drug
level, and over the whole course (a grade on admission should be reported as one).

## The page printed another tool's grades

The first build of the tool page showed "2 - moderate, significant impairment without major disability" for
the nervous system. That is a chronic-GVHD grade. The page builder resolves option text it cannot read from a
view by searching every library's exported option lists, and used the one list that covered `na, 0, 1, 2, 3`,
from `lib/cgvhd-severity-v911.js`. The same pool was printing a vitiligo grade ("The depigmented area exceeds
the pigmented area") on all 19 Copenhagen Burnout Inventory example rows, and another tool's wording on six
Pirani clubfoot rows.

`scripts/lib/option-labels.mjs` now reads a list only from the library module that exports the tool's own
compute function. Another library may lend only the same word, differently capitalized ("Male" for `male`).
Across the catalog, 133 example rows on 20 pages changed; raw-value rows fell from 39 to 30, and example values
resolved to option text rose from 1,947 to 2,367 (the ratchet in `tool-page-option-labels.test.js` moved with
them, with a new test that CBI and PSS print no borrowed wording).

## Proof

`test/unit/poisoning-severity-score.test.js`: the highest grade and its systems, ties, grade 0, death as 4,
the floor wording and the refusals.
