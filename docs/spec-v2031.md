# spec-v2031 — pharmacy practice audit (wave 3): a sixth C-III/IV refill no longer reads as allowed

> Status: **SHIPPED**

An audit of 49 pharmacy-practice tools: compounding arithmetic, label-based dosing and switches, contraception
timing, controlled-substance rules, Part D costs and radiopharmacy limits. Each source named in the table below
was fetched and read on December 15, 2026, unless the row says otherwise. One defect was found and fixed.

## Defect fixed

**`cs-refill-validity` read a refill past the federal limit as ordinary.** On a Schedule III or IV
prescription with more than five refills already dispensed (8 authorized, 7 dispensed), the band said
"No refills left: 7 of the 5 allowed have been dispensed." That is not a warning: it does not say that refills
6 and 7 were dispensed past the limit. 21 CFR 1306.22(a) (eCFR, current December 1, 2026) says such a
prescription may not "be refilled more than five times".

The band now says "No refills left: 7 refills dispensed is more than the 5 the federal rule allows; the 2 after
the fifth were over the limit (21 CFR 1306.22(a))". The label reads "Past the federal limit", and the result is
marked as a warning. Exactly five dispensed keeps its old sentence. The expired-prescription branch still comes
first.

Proof: `test/unit/cs-dispensing-v1511.test.js`, new case. It failed before the fix (`abnormal` was undefined)
and passes after.

## Audited, no defect found

| Tools | Checked against |
|---|---|
| `buprenorphine-oud-product-switch` | DailyMed SPL XML: Sublocade v43 sec. 2.3; Brixadi Table 1 and the weekly/monthly table; Zubsolv corresponding strengths |
| `ppi-omeprazole-equivalent`, `antidepressant-fluoxetine-equivalent` | PubMed abstracts 18925391 and 25911132 (every potency and equivalent dose) |
| `contraceptive-missed-pill`, `contraception-start-backup`, `emergency-contraception-window` | CDC SPR 2024 (PMC11340200): Figure 1 and Figure 5 images; "Need for Back-Up Contraception" for each method; EC vomiting and 3-week test text |
| `nrt-step-schedule`, `depot-injection-window`, `out-of-fridge-discard-date` | DailyMed: NicoDerm CQ, Nicorette gum and lozenge Directions; Depo-Provera CI and depo-subQ provera 104 sec. 2; Lantus, Toujeo, Basaglar, Enbrel and Wegovy storage text |
| `otp-take-home-limit` | 42 CFR 8.12(h)(3)(ii) and (i) (eCFR) |
| `cs-refill-validity`, `c2-fill-deadlines`, `c2-multiple-rx-series`, `refill-eligible-date`, `cmea-sales-limit`, `c5-otc-sale-limit`, `cs-five-percent-rule`, `cs-theft-loss-clock`, `dea-number-check` | 21 CFR 1306.22 (eCFR). The other sections were checked only against the text quoted in each lib, not fetched again. Federal holidays for 2026 and 2027 were driven through the code |
| `unit-dose-repack-expiry` | FDA guidance, July 2020 (PDF), section III |
| `irmaa`, `partd-year-cost`, `m3p-monthly-bill` | CMS 2027 Parts A and B fact sheet (Part B and Part D IRMAA tables); Medicare.gov Part D costs (2027 deductible) |
| `generator-breakthrough-check`, `rad-package-label-category` | 10 CFR 35.204(a); 49 CFR 172.403(b), (c) (eCFR) |
| `serial-dilution`, `min-weighable-quantity`, `aliquot-method`, `specific-gravity`, `api-potency-adjust`, `tablet-powder-source`, `buffer-ph`, `percent-ionized`, `dropper-calibration`, `suppository-displacement`, `capsule-fill`, `salt-base-factor`, `molecular-weight`, `admixture-concentration`, `isotonicity-freezing-point`, `hlb-blend`, `ethanol-proof`, `apothecary-household-measures` | Algebra re-derived; edge cases driven (blank, 0, negative, limits, unit switches) |
| `ddi-basic-screen`, `cyp2d6-activity-score`, `pdc-star`, `med-admin-window`, `taper-calendar`, `label-formulation-switch` | Formulas and pairs re-derived; CPIC fixture driven; the PDC rounding at 80% was searched for every denominator from 91 to 366 days and never flips a result |

A generated sweep of the examples for every tool in this slice, with each numeric field set to 0, -1, 0.0001,
1e9, 2.5 and 100 and each choice field set to each of its values, printed no NaN, Infinity, undefined or null.

## Unverified

- `ipledge-dispense-window`: for a patient who cannot get pregnant, the tool closes the window 30 days after
  the office visit (visit + 30). The isotretinoin label (Absorica, DailyMed) states only the 7-day window, and
  the iPLEDGE Pharmacist Guide could not be fetched. It is not known whether the office visit counts as day 1,
  which would make the last day visit + 29. Nothing was changed.
- ICH M12 Table 6 kdeg values and the apothecary constants in NIST Handbook 44 were not fetched again. Both
  are under the weekly page watch.
