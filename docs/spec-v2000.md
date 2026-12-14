# spec-v2000 — Hisayama ASCVD score

> Status: **SHIPPED** (`hisayama-ascvd`)

Every open spec row is now held on a source or a licence ([check-spec-status](../scripts/check-spec-status.mjs)),
so this one adds coverage instead. The catalog had European (SCORE2), US (Pooled Cohort, PREVENT, MESA) and UK
(QRISK3) risk engines but none fitted on an East Asian cohort. The Hisayama Study score is Japan's (JAS 2022
guideline), and its paper is open access.

| Source | Used for |
|---|---|
| Honda et al., J Atheroscler Thromb 2022;29:345 (PMC8894117) | Points (Supplemental Table 3, Fig. 1), non-HDL alternative (Fig. 1 footnote), formula P = 1 − 0.9696^exp((points)×0.144 − 2.4767), bands <2% / 2–<10% / ≥10%, cohort ages 40–84 without CVD |
| CRAN `Jcvrisk` 0.1.3, `hisayama()` (MIT) | The same points and formula, restated independently |

Inputs: age (refused outside 40–84), sex, systolic BP, HDL, LDL or non-HDL (chosen), diabetes, proteinuria,
smoking, regular exercise — each yes/no asked, never defaulted. The result names the factors that scored.

Not built from the same package: its Suita function leaves systolic 139 and diastolic 89 mmHg in no band, and
it has no tests, so it is not a source this catalog can lean on.

## Proof

`test/unit/hisayama-ascvd.test.js`: every band edge, the formula at two totals, the categories, the refusals.
