# spec-v2035 — billing, payer-rule, state-law and public-health audit (wave 4)

> Status: **SHIPPED**

Audited against primary sources (eCFR, Texas statutes, NY MHL, IRS notices, CMS manuals and files, X12 code
lists, CDC): `tetanus`, `hsa-predeductible-check`, `lace`, `hospital-score`, `x12-277-reader`, `x12-271-reader`,
`x12-999-reader`, `x12-278-reader`, `appeal-letter`, `hipaa-roa`, `rhig-dose`, `tx-emergency-detention-clock`,
`tx-protective-custody-hearing-clock`, `tx-death-cert-deadline`, `ny-mhl-hold-clock`, `restraint-timer`,
`irf-compliance-clock`, `mcsn-appeal-rights`, `med-pass-error-rate`, `nursing-home-staffing-star`,
`ltbi-regimen-dosing`, `medicaid-work-requirement-check`, `ma-criteria-check`, `part-b-or-d`, `which-appeal-path`,
`ncci-ptp`, `modifier-x-selector`, `modifier-order`, `vaccine-interval-validity`, `claims-pct-medicare`.

## Defects fixed

| Tool | What was wrong | Source that settles it | Fix and test |
|---|---|---|---|
| `tetanus` | A last dose exactly 10 years ago (clean wound) or 5 years ago (other wounds) sat on the no-vaccine branch (`<=10`, `<=5`). A fully vaccinated person with HIV or a severe immunodeficiency and a dirty wound was told "TIG: No". | CDC, Clinical Guidance for Wound Management to Prevent Tetanus: vaccinate at "10 or more years" / "5 or more years"; TIG for a dirty wound in "People with HIV" and "People with a severe immunodeficiency" (cdc.gov/tetanus/hcp/clinical-guidance, read 2026-12-15). | Branches read "10 (5) or more years" and "less than"; the dirty-wound TIG line names the exception. Tree moved to `lib/tetanus-prophylaxis.js`. `test/unit/tetanus-prophylaxis.test.js`. |
| `hsa-predeductible-check` | Male condoms were "not in a safe harbor", telling the reader the plan would lose HSA status. | IRS Notice 2024-75, A-2: male condoms are preventive care for plan years beginning on or after December 30, 2022; male sterilization stays outside. Part III.D: a continuous glucose monitor counts as a glucometer (irs.gov/pub/irs-drop/n-24-75.pdf). | New item `male-condom` (applies from 2023 plan years, depends for 2022); vasectomy item relabeled; glucometer row names CGMs. Field index regenerated. `test/unit/hsa-predeductible-check.test.js`. |
| `lace` | Length of stay is banded by equality (1, 2, 3), so 1.5 days fell to the 4-6 day band (4 points); a Charlson of 1.5 scored 5; 1.5 ED visits added 1.5 points; negative Charlson/ED counts read as 0. | van Walraven 2010 Table 3 counts whole days, whole index points and whole visits. | Fractions and negatives refused ("must be a whole number"). `test/unit/lace.test.js`. |
| `hospital-score` | 5.5 prior admissions scored 5 ("more than 5"), 1.5 scored 0. | Donze 2016: a count of admissions. | Fractions refused. `test/unit/hospital-score.test.js`. |
| `x12-277-reader` | Category A6 (rejected, missing information) read as pending, and A7 (rejected, invalid information) only in a 277CA, so a rejected claim without STC03 "U" sat in the pending list. STC09 (check/EFT number) was read as an additional status composite. | X12 code list 507, Claim Status Category Codes (x12.org/codes/claim-status-category-codes); X12 RFI 2805 (STC09 is the check/EFT number); STC01, STC10 and STC11 are the composites. | A6 and A7 classify as rejected; extras read STC10-STC11. The existing fixture had its A7 in STC09 and was moved to STC10. `test/unit/x12-277-v1515.test.js`. |
| `x12-271-reader` | EB06 labels 28-33 were shifted: a lifetime maximum (32) printed "for the benefit period", lifetime remaining (33) "for the remaining benefit period", "exceeded" (30) "for the lifetime". | X12 element 615, Time Period Qualifier: 28 Outlier, 29 Remaining, 30 Exceeded, 31 Not Exceeded, 32 Lifetime, 33 Lifetime Remaining (Optum allowed time qualifier reference; Stedi element 615). | Table corrected (adds 21, 34-36); "remaining" phrasing. `test/unit/x12-271-v1515.test.js`. |
| `appeal-letter` | The 405.944(b) completeness check called (b)(4) "the reason the party disagrees" and accepted a service with no date of service; the diagnosis row cited 405.940, which lists no content. | 42 CFR 405.944(b)(1)-(4), eCFR read 2026-12-15: (3) service(s) "and the specific date(s)", (4) "The name of the party or the representative of the party". | Checklist is the four elements, service and dates checked apart. `test/unit/regulatory.test.js`. |
| `rhig-dose` | Note said maternal blood volume "defaults to ~5000 mL when not entered from weight"; the tool refuses a blank volume and has no weight field. | The tool's own behavior. | Note states 5,000 mL as the usual assumption. `test/unit/rhig-dose.test.js`. |

Verified and unchanged: Tex. HSC 573.021(b)-(c), 574.005, 574.025(b), 193.005 (tcss.legis.texas.gov); NY MHL 9.39;
42 CFR 412.622(a)(3)-(5), 405.944, 405.1210(a)(3), 422.112(b)(8), 422.566(d), 435.551-435.554, 483.45(f),
482.13(e)(8); CMS Five-Star Technical Users' Guide Table A2 and Table 3 (same PDF hash the module records); CDC LTBI
regimen table; X12 999 IK5/AK9 and 278 HCR01 code sets.

## Unverified

- `neo-phototherapy` and `bhutani-bilirubin`: the AAP 2022 phototherapy and exchange thresholds are interpolated
  from five anchors per gestational-age band, and neurotoxicity risk factors subtract a flat 2 (or 3.5) mg/dL.
  AAP 2022 publishes separate risk-factor curves (its Figures 2-3 and supplemental tables), so the flat offset
  may misplace the line. The tables were not reachable as text; nothing changed.
- `bbp-exposure`: the "HBsAg positive" branch gives HBIG plus vaccine whatever the worker's vaccination
  response; CDC 2013 (MMWR RR-62(10)) gives no treatment to a documented responder. Needs the tree to ask the
  worker's status on that branch; not rebuilt here.
- California WIC 5150/5250/5256/5585.50 and the CA tools: leginfo.legislature.ca.gov sits behind a bot check, so
  the CA hold clocks were not re-read.
- `ncci-ptp`: the NCCI-associated modifier list was checked against memory of the Policy Manual, Chapter I, not
  re-read in the current PDF.
