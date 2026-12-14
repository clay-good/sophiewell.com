# spec-v1998 — Gail model (NCI BCRAT)

> Status: **SHIPPED** (`gail-bcrat`)

Parked since [spec-v141](spec-v141.md) §2.6 because its rate tables "ship only as binary `.rda`" in NCI's BCRA
package, and a subtly wrong cancer-risk percentage is a real harm. Both reasons were tested, not assumed:

| Concern | What was found |
|---|---|
| Tables only binary | The same constants are plain text in the package's R source (`R/absolute.risk.R`, `R/relative.risk.R`, BCRA 2.1.2 on CRAN). They are copied into `lib/gail-bcrat-data.js` by script, not by hand. |
| A subtly wrong % | NCI's calculator (bcrisktool.cancer.gov) answers a form post with the four figures it shows. 60 cases, 5 for each of the 12 race options, with every answer category, match it to the decimal: 5-year, 5-year average, lifetime, lifetime average. |

## The tool

- Inputs as NCI asks them: history of breast cancer, DCIS, LCIS, or chest radiation; BRCA mutation or hereditary
  syndrome; age 35–85; race/ethnicity (12 options, Hispanic by birthplace, Asian American by group); biopsies,
  their count and atypical hyperplasia; age at first period; age at first live birth; first-degree relatives.
- A history or a mutation refuses: the model does not apply.
- Unknown answers are read as NCI reads them and named in the result.
- Race-specific models as NCI runs them: Gail (white, other), CARE (Black), SFBCS (Hispanic), AABCS (Asian American).

## Proof

`test/unit/gail-bcrat.test.js` pins 12 of the NCI-checked cases (one per race option) and the refusals.
