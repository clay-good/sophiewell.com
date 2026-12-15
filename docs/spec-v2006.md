# spec-v2006 — pharmacy dosing audit, group Q: alligation units and escalation times past midnight

> Status: **SHIPPED**

An audit of weight-based, pediatric, infusion-rate and compounding tools in group Q. Each tool's lib, META
entry and worked example were read, its edges were driven in node, and its label rows were checked against
the current DailyMed SPL text (fetched December 15, 2026). Two defects were found and fixed. Every label row
re-read matched the tool.

## Audited

`pn-micronutrient-volume`, `lipid-emulsion-dose-check`, `pn-amino-acid-order`, `pn-order-summary`,
`pn-calcium-phosphate-check`, `pn-aluminum-load`, `premixed-pn-rate-check`, `iv-phosphate-order-check`,
`iv-label-rate-check`, `reconstitution-concentration`, `vial-rounding`, `rate-escalation-schedule`,
`dose-calendar`, `surgical-prophylaxis-redose`, `otc-child-label-dose`, `otc-daily-max-check`,
`oral-suspension-course`, `days-supply`, `quantity-to-dispense`, `topical-quantity-ftu`, `esa-conversion`,
`basal-insulin-switch`, `lamotrigine-titration-calendar`, `anticoag-switch-clock`,
`opioid-cyp2d6-pediatric-check`, `siponimod-cyp2c9-dose`, `alligation`, `dilution-c1v1`, `meq-mmol-mg`,
`isotonicity-e-value`, `compounding-bud`, `radioactive-decay`, `radiopharm-dispense-volume`.

Label rows re-read and matched: Intralipid 20%, SMOFlipid and Clinolipid Table 1 (maximum g/kg/day by age, 0.75
and 0.5 mL/kg/hour); potassium phosphates Tables 1 to 3 and the ECG thresholds; potassium chloride (10 and 40
mEq/hour, 40 mEq/L, 200 and 400 mEq a day); magnesium sulfate (150 mg/minute, 20%); Clinimix E and Clinimix
Table 2 (adult maximum mL/kg/hour); Mircera Table 2 (pediatric); Children's Tylenol and Children's Motrin
chewable charts. HOPA's 10% rounding threshold was read in the abstract (PMID 29400987).

## Defects fixed

| Tool | What was wrong | What settles it | Fix | Test |
|---|---|---|---|---|
| `alligation` | A strength in mg/mL was accepted with quantities in grams (and mg/g with mL). 25 g of 50 mg/mL with 75 g of 10 mg/mL was answered "100 g at 20 mg/mL", true only if both liquids weigh 1 g per mL. | Dimensional analysis: the tool's own mass balance multiplies strength by quantity, and mg/mL × g is not mg. The sibling `dilution-c1v1` already refuses cross-basis pairs. | mg/mL takes mL, mg/g takes g; the mismatched pair is refused with a sentence. A percent (w/w, w/v or v/v) still takes either. | `test/unit/alligation.test.js`, "the quantity unit must be what the strength is per" |
| `rate-escalation-schedule` | With a start time, a schedule that ran past midnight printed "finishing at 1:30 am" for a 10 pm start, the words a finish on the start day would get. | The reader entered a date and time; the answer dropped the date. | A clock time on a later day than the start reads "1:30 am on October 6", in the band and in each step. | `test/unit/rate-escalation-v1512.test.js`, "a finish after midnight carries its date" |

## Unverified

- `lai-antipsychotic-start`, `lai-antipsychotic-missed-dose`, `eliglustat-cyp2d6-dose`, `transplant-formulation-switch`
  and `aed-formulation-switch` were not audited (the slice is larger than one pass).
- `topical-quantity-ftu` gram weights (0.49 g and 0.43 g) rest on a restatement in PMC5874822; the 1991 paper's
  full text was not read, as the lib already says.
- Views in groups v1630, v1633 and v1639 build their own select and number fields instead of `unitField` and
  `segmentedFromSelect`. That is a design-system gap, not a reader-facing defect, and was left alone.
