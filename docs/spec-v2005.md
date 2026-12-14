# spec-v2005 — Globorisk (182 countries)

> Status: **SHIPPED** (`globorisk`)

WHO's charts (spec-v2001) recalibrate to 21 regions. Globorisk recalibrates the same kind of model to each
country's own risk-factor levels and cardiovascular disease rates, for 182 countries.

| Source | What it settled |
|---|---|
| Hajifathalian 2015 and Ueda 2017, Lancet Diabetes Endocrinol | The model (cited; neither full text is open) |
| The authors' R package, github.com/boyercb/globorisk 1.0.2 (MIT) | The formula, coefficients, and per-country rates and means; the port reproduces its rendered reference output to 7 decimals |
| The authors' published country charts (hsph.harvard.edu, laboratory-based, one PDF per country) | 26 charts, 29,120 cells, at baseline year 2015 and band midpoint + 2 years: **93.1% exact, all others within 1 point except 3 cells in Bangladesh (2 points)** |

The charts and the package agree closely but not exactly. The misses fall both ways and lie at rounding
edges, which points to two data releases rather than two models. The tool follows the authors' code and data.
It uses baseline year 2015 because the published charts use it. The package also projects to 2020, but no
published chart checks those projections.

The country rates and means are about 430 KB. They load only when this tool opens (`import()` in
`views/group-v28.js`), not with the shared bundle. South Sudan is in the rate files but has no risk-factor
means, so the authors' code cannot score it either; it is left out. Country names come from CLDR via
github.com/datasets/country-codes. The office-based (BMI) version is not built yet.

## Proof

`test/unit/globorisk.test.js`: 78 printed chart cells across 26 countries, all 182 countries at ages 40 and 80,
the refusals.
