# spec-v2027 — billing, coding and payer tools: four money and file defects

> Status: **SHIPPED**

Wave 3 audit of the billing, coding, payer and operations slice, triaged by what a patient or clinic would over-
or under-pay and by missed deadlines. Every rule was read in its primary source on 2026-12-15.

## Audited in depth

nsa-cost-share, cob-calc, allowed-amount, medicaid-ura, era-balance, npi-validate, mbi-validate, icd10-validate,
partd-coverage-clock, partd-appeal-ladder, ma-org-determination-clock, ma-appeal-ladder, erisa-claim-clock,
aca-external-review-clock, medicaid-appeal-clock, qio-discharge-appeal-clock, agb-percentage, fap-collection-clock,
fap-discount, gfe-deadline, ppdr-eligibility, moon-deadline, nomnc-deadline, im-notice-timing,
home-health-cert-clock, dme-rental-clock, breach-clock, ndc-convert, em-mdm, denial-next-step, appeal-worklist,
x12-835-reader, x12-837-check, extra-help-msp-screen, medicare-enrollment-window, aca-sep-window, dpc-hsa-check,
pbj-case-mix-adjusted-hours.

## Defects fixed

| Tool | What was wrong | Source that settles it | Test |
|---|---|---|---|
| nsa-cost-share | The protected cost-share always ran on the QPA. When the billed charge was below the QPA, the patient's coinsurance was figured on money nobody billed: 20% of an $800 QPA ($160) on a $500 bill, instead of $100. The browser also sent a blank charge as $0. | 45 CFR 149.30, "Recognized amount" (2): with no specified State law, "the lesser of" the QPA and "the amount billed" (eCFR, read 2026-12-15). | `billing-v82.test.js` |
| medicaid-ura | The pre-2024 cap of 100% of AMP skipped generics and reached back before 2010 for brands. A 2015-2023 generic with a large inflation rebate showed a URA above AMP. | 42 U.S.C. 1396r-8(c)(2)(D) (brands, "after December 31, 2009, and before January 1, 2024"); (c)(3)(C)(ii)(IV)-(V) (generics, with "December 31, 2014") (law.cornell.edu, read 2026-12-15). The fix also corrects the 340B ceiling price, which uses the same function. | `drug-pricing-v1510.test.js` |
| x12-835-reader (and underpayment-check, which uses it) | An amount without its leading zero (".5" for fifty cents) was refused, so a compliant remittance file would not load. | X12 RFI 2653, quoting TR3 Appendix B.1.1.3.1.2: "Leading zeros must be suppressed unless necessary to satisfy a minimum length requirement" (x12.org). | `x12-835-v1515.test.js` |
| x12-837-check | The same rule for claim and line charges. | Same as above. | `x12-837-v1515.test.js` |

Each test fails on the old code and passes on the new.

## Checked and correct

Part D and MA timeframes and the 5-day receipt presumption (42 CFR 423.568, 423.572, 423.2002, 422.568, 422.572,
422.582, 422.590, 422.602). The QIO request deadlines (405.1202(b)(1), 405.1206(b)). The IM timing
(405.1205(b)(1)). The MSP secondary-payment rule against the worked example in 42 CFR 411.33(b). The 501(r) ECA
and application windows (26 CFR 1.501(r)-6(c)(3)-(4)). Extra Help and MSP income limits, which reproduce the POMS
2026 table. The MBI position grammar.

## Not fixed (out of scope or unverified)

- **appeal-deadline** (outside this slice): the denial routes' "Open next" links send a coordination-of-benefits
  denial to the ROI request generator (`tile: 'roi'`) and a duplicate-claim denial to the NDC converter
  (`tile: 'ndc-convert'`), in `DENIAL_ROUTES` in `lib/coding-v5.js`.
- **fap-collection-clock**: the application period ends on the deadline printed in the written notice (1.501(r)-1(b)(3)(i)).
  The tool uses the earliest deadline the rule allows (notice + 30 days) because it does not ask for the printed
  date. A later printed deadline would extend the period. This only matters when the notice comes after day 210.
- **x12 trailing decimal point** ("5."): the TR3 says this is optional, but I could not read that text in a
  public primary source, so it is still refused.
