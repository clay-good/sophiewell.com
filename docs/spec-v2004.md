# spec-v2004 — SMART2 recurrent cardiovascular risk

> Status: **SHIPPED** (`smart2`)

Every cardiovascular risk tool in the catalog is for primary prevention. SMART2 is the model the 2021 ESC
prevention guideline uses for people who already have atherosclerotic disease: their 10-year risk of a
recurrent event, recalibrated to nine world regions.

| Source | What it settled |
|---|---|
| Hageman et al., Eur Heart J 2022;43:1715 (PMC9312860), Supplementary Table 2 (via Europe PMC) | Coefficients, the yearly baseline risks, the mean linear predictor, the 9 regional expected/observed ratios, and the formula 1 − (1 − base₁₀)^exp(LP − LPmean − ln E/O) (restated as step 4 of Supplementary Table 3) |
| The paper's Table 2 hazard ratios | Every binary coefficient (e.g. exp(0.2877) = 1.33 for male sex) and the eGFR quadratic across its quartiles |
| The authors' worked patient (github.com/JorisHolt/extended_SMART2, rendered) | 25% before recalibration; the tool gives 25.0% |

**The supplement prints the SBP coefficient per 10 mmHg (0.018913154).** Read per mmHg it would give the worked
patient 95.6% and an HR of 1.21 per 10 mmHg. The paper's Table 2 (HR 1.02 per 10 mmHg) and the authors' own code
use 0.0018913154 per mmHg, as the tool does.

Units, from the authors' code: natural logs, non-HDL cholesterol in mmol/L, hsCRP in mg/L. PMC's copy of
the supplement answered with a bot check and was not used; Europe PMC served the same file.

## Proof

`test/unit/smart2.test.js`: the worked patient, the regional ordering, the SBP scale, the refusals.
