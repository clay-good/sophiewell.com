# spec-v2037 — labs, renal and hepatic indexes agree with their own cut-offs

> Status: **SHIPPED**

Wave 4 audit, labs track (lab interpretation, renal, hepatic, endocrine, GI, hematology).

## Tools audited

saag, mentzer, r-factor, renal-failure-index, feua, fepo4, femg, npcr-pna, fractional-excretion-potassium,
whtr, calcium-phosphate-product, rpr, guci, aec, nlr, plr, lymphocyte-doubling-time, shine-lal-index,
green-king-index, percent-platelet-recovery, england-fraser-index, sirdah-index, rdw-index, srivastava-index,
ehsani-index, king-score, fips-score, amap-score, fibroq, ast-alt-ratio, ggt-platelet-ratio,
hepatic-steatosis-index, cccr, urine-calcium-cr, akin-aki, rifle-aki, dash-vte, improve-bleeding, improve-vte,
padua, crs-grade, icans-grade, cholangitis-severity, cholecystitis-severity, french-ttp, clichy, pucai, panc3,
arr, ufr-dialysis, vitamin-d-level.

## Defects fixed

| Defect | Source that settles it | Fix | Test |
|---|---|---|---|
| **AKIN** read exactly x2 as stage 2 and exactly x3 as stage 3 | Mehta 2007, Crit Care 11:R31, **Table 2**: stage 1 "150% to 200% (1.5- to 2-fold)", stage 2 "more than 200% to 300% (> 2- to 3-fold)", stage 3 "more than 300% (> 3-fold)" ([PMC2206446](https://pmc.ncbi.nlm.nih.gov/articles/PMC2206446/)) | `>` at 2 and 3; note and META band reworded | `akin-aki.test.js` (the old "x2 -> stage 2" test was wrong by the table and is corrected; one test moved from 3.0 to 3.5) |
| **RIFLE** Failure needed an acute rise "over 0.5" | Bellomo 2004, Crit Care 8:R204, **Figure 1 legend**: "an acute increase of at least 0.5 mg/dl" ([PMC522841](https://pmc.ncbi.nlm.nih.gov/articles/PMC522841/)) | `>= 0.5`; note and META band | `rifle-aki.test.js` |
| Exact multiples lost to floating point: RIFLE read 3.3/1.1 as Injury and 1.65/1.1 as "no criteria met"; SAAG read 2.9 - 1.8 (exactly 1.1) as non-portal; R-factor read 112/40 over 70/125 (exactly 5) as Mixed; Mentzer read 67.6/5.2 (exactly 13) as thalassemia | Same cut-offs the tools already state | Ratio or difference taken at 12 significant digits before grading | `rifle-aki`, `akin-aki`, `clinical-v5` tests |
| **Graded on the rounded number**: RFI, FEUA, FEPO4, FEMg, nPCR, WHtR, Ca x PO4, RPR, GUCI, AEC, NLR, PLR, LDT, Shine & Lal, Green & King, PPR, King's score, FIPS, aMAP, FibroQ, AST/ALT, GPR, CCCR, urine Ca/Cr (spot and 24 h), and the five thalassemia discriminants. Example: CCCR 0.00996 read "gray zone" instead of FHH; FEUA 11.04% read "within normal"; AEC 1499.6 read moderate eosinophilia | No cut-off changed; each tool's own cut-off | Grade the raw value; print with `dpSafe` so the shown number sits on the same side | `unrounded-grade-v2037.test.js`, `renalpulm-v249`, `fepo4`, `femg`, `npcr-pna` tests |
| **Printed on the other side of the cut-off** (graded correctly): SAAG 1.09 printed "1.1" beside "Non-portal"; Mentzer 12.96 printed "13.0"; R-factor 4.96 printed "5.0" beside "Mixed"; HSI 29.996 printed "30" beside "below 30 -- NAFLD is ruled out" | — | `dpSafe` | `clinical-v5.test.js`, `unrounded-grade-v2037.test.js` |
| FEMg band source said "Elisaf 1998"; the cited paper is Magnes Res **1997**;10(4):315-320 (PMID 9513927, Europe PMC record) | PubMed record | Year corrected | `femg.test.js` |

Every new test failed on the code before the fix and passes after.

## Checked and left alone

DASH (Tosetto 2012 abstract, PMID 22489957: age < 50, 3.1 / 6.4 / 12.3% per year, matches), IMPROVE bleeding
items (Decousus 2010 abstract, PMID 20453069), CRS and ICANS (ASTCT 2019 domains and thresholds match), TG18
cholangitis and cholecystitis grade criteria, Clichy (factor V < 20% under 30 years, < 30% at 30 and over),
French TTP, PUCAI item weights and bands, PANC 3, UFR (already graded raw), vitamin D (both frameworks).

## Unverified

- **IMPROVE-VTE** says a score of 4 or more makes a patient a candidate for extended post-discharge prophylaxis
  "per Spyropoulos 2011". The 2011 derivation may not say that (the extended-prophylaxis reading usually comes from
  later APEX/IMPROVEDD work). I could not reach the full text, so nothing changed.
- **RIFLE creatinine 4**: the Figure 1 legend says "greater than 4.0 mg/dl", while the figure graphic is usually
  reproduced as ">= 4". I left `>= 4` because the two disagree.
- The rounding fixes do not change any cut-off, so the cut-offs of those 30 indexes were not re-read against
  their primary sources in this pass.
- QUICKI, TyG, VAI, conicity and Cambridge still set `abnormal` from the rounded value. Their bands print no
  cut-off, so readers do not see a contradiction. Left alone.
- Out of slice: `std-ktv` (lib/renal-v128.js) still grades a value rounded to two decimals against 2.1 and 2.3.
