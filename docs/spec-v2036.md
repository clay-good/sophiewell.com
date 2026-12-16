# spec-v2036 — cardiology, pulmonology and urology audit (wave 4): PREVENT's equation, cut-offs read after rounding

> Status: **SHIPPED**

An audit of cardiology, pulmonology and urology tools no earlier spec covered. Each tool's lib, META entry
and view were read, edges were driven in node (blank, 0, negative, each side of every cut), and numbers were
checked against the primary source or a verified reprint where one was reachable (read December 15, 2026).

## Audited

`prevent`, `ascvd`, `score2`, `score2-op`, `score2-diabetes`, `mesa-chd`, `framingham-cvd`, `maggic`,
`hcm-risk-scd`, `charge-af`, `c2hest`, `lvh-criteria`, `ecg-axis`, `interchest`, `rapid-pleural`, `lent-score`,
`ado-index`, `dose-index`, `sacs-osa`, `gap-ipf`, `ahi-odi-severity`, `feno`, `methacholine`, `jones-criteria`,
`framingham-hf-criteria`, `epworth`, `berlin-osa`, `atherogenic-index-of-plasma`, `tpe-qt-ratio`,
`corrected-timi-frame-count`, `rate-pressure-product`, `sleep-efficiency`.

## Defects fixed

| Tool | What was wrong | What settles it | Fix | Test |
|---|---|---|---|---|
| `prevent` | The coefficient table was not PREVENT's base total-CVD equation: no age interactions, BMI terms (zero in the total-CVD model; BMI is only in the HF equation), an antihypertensive coefficient in neither sex's equation (0.193 / 0.175 vs 0.315 / 0.289), no treated-SBP interaction, no statin term. The reference woman (50, SBP 160 treated, TC 200, HDL 45, diabetic, eGFR 90) read 13.0% instead of 14.7%; the man 14.8% instead of 16.3%. | Khan 2024 (Circulation 149:430), Supplemental Table S12, base 10-year total CVD, as carried by CRAN `preventr` (`sysdata.rda`, `beta_coefficients$base_10yr`, read byte-for-byte) and its test suite (14.7% / 16.3%, `tests/testthat/test-estimate_risk.R`). | Full base equation; BMI field removed (lib, view, adapter, META example); "On a statin" checkbox added; citation now names the terms used. | `scoring-v4-w56.test.js` (reference case, hand-computed age-75 case with and without statin, BMI-independence); `record-concepts` count 74 to 73 (BMI tag gone) |
| `score2`, `score2-op` | ESC category graded on the one-decimal print: a raw 4.96% at 55 printed "5%" and read high; a raw 7.49% at 75 read high. | 2021 ESC prevention guideline lines (2.5/7.5, 5/10, 7.5/15). | Graded raw; printed with `dpSafe`. | `score2.test.js`, `score2-op.test.js` |
| `hcm-risk-scd` | Tier graded on the two-decimal print: raw 3.996% printed "4%", intermediate. | ESC 2014: < 4% low. | Same. | `hcm-risk-scd.test.js` |
| `charge-af` | Raw 4.997% printed "5%" and flagged elevated. | The tool's own ≥ 5% line. | Same. | `charge-af.test.js` |
| `ahi-odi-severity` | AHI 14.96 printed "15" and read moderate (the CPAP-coverage line); 4.96 read mild. | AASM: moderate 15 to < 30. | Same, AHI and ODI. | `ahi-odi-severity.test.js` |
| `tpe-qt-ratio`, `atherogenic-index-of-plasma`, `corrected-timi-frame-count` | 101/400 = 0.2525 printed "0.25", not increased; AIP 0.2148 printed "0.21", intermediate; cTFC 27.003 normal. | Each tool's own line. | Same. | `cardiometab-v251.test.js` |
| `sleep-efficiency` | 84.96% printed "85%" and read normal. | The tool's own 85% line. | Same. | `entsleep-v243.test.js` |
| `ascvd`, `prevent` (view) | `toFixed(1)` printed 4.96% as "5.0%" beside "Low (<5%)". | Band from raw. | Printed with `dpSafe` against 5 / 7.5 / 20. | (view only; `dpSafe` has its own tests) |
| `rapid-pleural` | Urea bands only in mmol/L, which US labs report as BUN in mg/dL. | Urea mmol/L x 2.8 = BUN mg/dL (5 = 14, 8 = 22.4). | Option text gives BUN equivalents. | copy only |

## Unverified

- `prevent` bands: the lib bands < 5 / 5-7.5 / 7.5-20 / ≥ 20 (PCE's), META's `sourceQuoted` bands say 5-9.9 / 10-19.9.
  Khan 2024 full text was not reachable; neither set was changed. Model ranges (preventr: TC 130-320, HDL 20-100,
  SBP 90-180, eGFR 15-140) are not enforced.
- `berlin-osa`: the common scoring sheet gives the witnessed-apnea item 2 points (Category 1 positive from it alone);
  the lib gives 1. Reprints disagree (PSJH form: 2 points; PMC8576511 table: 1) and Netzer 1999 was not read.
- `hcm-risk-scd`: the lib's own text says the model domain is wall thickness < 35 mm, but 35 is accepted.
  O'Mahony 2014 full text was not reachable.
- `gap-ipf`: stage II 2-year mortality printed 29.3%; recalled as 29.9%. Ley 2012 abstract gives 1-year figures only.
- `rapid-pleural`: albumin is taken in g/L, so a US reader typing 3.5 (g/dL) always scores the < 27 g/L point. A label
  hint ("g/dL x 10") confused the unit finders (they read the unit from the label), so it was left out; a view-level
  hint or a unit select is the fix. The 1.5 / 17 / 47% tier mortalities are not in the Rahman 2014 abstract. The urea select
  opens on the most favorable row (< 5 mmol/L).
- `framingham-hf-criteria`: omits McKee 1971's venous pressure > 16 cm H2O, circulation time and vital-capacity
  criteria; "heart rate over 120" vs "≥ 120" not checked against the NEJM text.
- `methacholine`: ERS 2017 splits < 25 µg into moderate (6-25) and marked (< 6); the tool reports one band.
- `ecg-axis` grades the rounded degree on purpose (documented); left alone.
