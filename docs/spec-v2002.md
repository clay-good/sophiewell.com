# spec-v2002 — WHO CVD risk without a laboratory

> Status: **SHIPPED** (`who-cvd-risk-nonlab`)

WHO prints a second chart for each region, for clinics with no cholesterol test: body-mass index takes the place of
total cholesterol and diabetes. spec-v2001 left it out because only one check was in hand. The second check is now
done.

| Source | What it settled |
|---|---|
| Kaptoge et al., Lancet Glob Health 2019;7:e1332 | The model, the same construction as the laboratory one (spec-v2001), with BMI centered at 25 kg/m² |
| CRAN `WHORiskCalculator` 1.1.0 (MIT) and the authors' Stata `whocvdrisk` | Coefficients and the GBD 2017 region recalibration; 98 Stata outputs matched to 5×10⁻¹³ |
| WHO HEARTS: risk-based CVD management, 2020 (IRIS 10665/333221), read with `pdftotext -layout` | All 21 regional non-laboratory charts, 15,400 printed cells: every one reproduced at the cell midpoints (BMI 17.5/22.5/27.5/32.5/37.5) |

The text copy WHO serves beside the PDF drops these charts; the layout-preserving extraction of the PDF keeps them.
Australasia's chart title is set with a broken hyphen ("non-laboratory based"), so a strict title match finds 20.

## Proof

`test/unit/who-cvd-risk-nonlab.test.js`: 42 printed chart cells (two per region) and the refusals.
