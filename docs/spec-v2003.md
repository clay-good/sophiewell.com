# spec-v2003 — VA women CVD risk score

> Status: **SHIPPED** (`va-women-cvd`)

The pooled cohort equations were fitted on women aged 40 to 79 and under-predict for younger and minority women
veterans. Jeon-Slaughter et al. fitted race-stratified models on 69,574 women veterans and service members aged
30 to 79, with major depression as a risk factor.

| Source | What it settled |
|---|---|
| Jeon-Slaughter et al., J Am Heart Assoc 2021;10:e019217 (PMC8174271) | Table 3 coefficients, Table 1 means, Table 5 S(10); Methods: treated SBP is the interaction of antihypertensive use with SBP |
| CRAN `vaRiskScore` 2.0.0, by the same authors (GPL-3; read, not copied) | The same numbers to the last digit, and that only the continuous terms are centered |
| Table 5 worked risks (ages 38 and 55, with and without depression) | All 8 White and Hispanic risks reproduce exactly |

**The Black cells of Table 5 disagree with the paper's own coefficients.** The formula gives 4.5, 5.7, 9.5 and
11.8%; the paper prints 4.4, 5.7, 9.2 and 11.4%. The printed 4.4 and 5.7 cannot both come from one model: their
ratio implies a depression effect that the Table 3 coefficient (0.231) does not give. The tile follows the
coefficients, which the authors' own package uses too.

Not built: the package's later additions for active-duty and civilian women (JACC Adv 2025), and Asian and
American Indian women, which the 2021 paper did not model. The treated-BP branch has no printed worked value to
check against; it follows the paper's stated definition and the authors' code.

## Proof

`test/unit/va-women-cvd.test.js`: the Table 5 risks, the treated branch, the refusals.
