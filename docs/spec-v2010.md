# spec-v2010 — pediatrics, neonatology and obstetrics audit: ten answers that misled at the edges

> Status: **SHIPPED**

**Audited in depth:** peds-ett, peds-weight-dose, maint-fluids, due-date, preg-dating, robinson-crl-dating,
corrected-age, peds-bmi-percentile, who-growth-zscore, mid-parental-height, pecarn-head, pecarn-iai,
pecarn-cspine, eos-calculator, bind-score, pediatric-trauma-score, bishop, bpp, afi, hadlock-efw, iom-gwg,
carpenter-coustan, iadpsg, hellp, rochester, philadelphia, boston-febrile, step-by-step, westley, pram-asthma,
pass-asthma, peds-gcs, nigrovic, clinical-dehydration-scale, koff-bladder-capacity, schwartz-egfr,
neonatal-feeding-volume, sam-emergency-fluids, vitamin-a-dose-child, apgar.

| Tool | What was wrong | Source that settles it | Fix | Test |
|---|---|---|---|---|
| peds-ett | The age/4 formula ran from birth: a newborn got a 4.0 mm uncuffed tube. | Kleinman, PALS 2010, Circulation 2010;122:S876, "Endotracheal Tube Size": uncuffed 3.5 mm under 1 yr, 4.0 mm 1 to 2; cuffed 3.0 and 3.5 mm; formulas "after age 2". | Fixed sizes under 2. | `field.test.js` |
| preg-dating | Redated at 7 / 14 / 21 days by trimester. A 6-day gap at 8 weeks and a 12-day gap at 15 weeks read "within accepted limit". | ACOG Committee Opinion 700 (2017, reaffirmed 2025), Table 1, by LMP age: >5 d to 8 6/7 wk, >7 to 15 6/7, >10 to 21 6/7, >14 to 27 6/7, >21 after. | Table rows. | `clinical-v4.test.js` |
| due-date | Gestational age compared a UTC-midnight LMP with the raw clock, so it ran a day ahead in American evenings. | Arithmetic: the reader's calendar day. | Today is the local date. | `clinical.test.js` (fails before) |
| corrected-age | Before 40 weeks the result was clamped to "Corrected age 0 months": a 1-month-old born at 24 weeks read as a term newborn. | Engle 2004 (AAP): postmenstrual age = gestational age + chronological age. | Says "not yet at term-equivalent age" and gives the postmenstrual age. | `corrected-age.test.js` |
| pecarn-head | An adult with nothing checked read "Very low risk ... CT not recommended". | Kuppermann 2009, abstract (PMID 19758692): "patients younger than 18 years". | Refuses 18 and over. | `pecarn-head.test.js` |
| eos-calculator | Accepted 22 weeks and up; 24 weeks read 999.98 per 1,000. | Puopolo 2011, abstract (PMID 22025590): "infants born at ≥34 weeks' gestation". | Refuses below 34; view and agent field minimum 34. | `eos-calculator.test.js` |
| bind-score | A blank item, or one past 3, scored 0: an empty form read "no signs". | Johnson 1999: each item 0 to 3. | Refuses blank or out-of-set items. | `pedstox-v247.test.js` |
| pediatric-trauma-score | Blank items scored 0, which no item has; +2,+2,+2,+2,+1 with one blank read 9, "lower risk". | Tepas 1987: each item -1, +1 or +2. | Same refusal. | `pedstox-v247.test.js` |
| peds-bmi-percentile | The band read the raw percentile and the text a rounded one: "95th percentile — overweight (85th to under the 95th)". | CDC cutoffs 5 / 85 / 95 (the tile's own). | Just under a cutoff the floored tenth is printed (94.6th). | `peds-bmi-percentile.test.js` |
| bishop | 30% effacement scored 1, and the derivation claimed Bishop's table said "<30". | Bishop 1964 table as reprinted in PMC8200609, Table 1: 0-30% scores 0, 40-50% scores 1. | `<= 30` scores 0. The old "just over unfavorable" test used 30%, which the table scores 0; it now uses 40%. | `scoring-v4-w34.test.js` |

## Unverified

- **bpp**: ACOG Practice Bulletin 229 says oligohydramnios warrants evaluation whatever the composite, so an 8/10
  with fluid scored 0 may be reading "normal" too kindly. The bulletin is paywalled; nothing changed.
- **afi**: the tile calls 5.0 cm low-normal and 24.0 cm normal. The 2014 NICHD/SMFM fetal imaging workshop is
  commonly quoted as "AFI ≤5 cm" and "≥24 cm". Paywalled; nothing changed.
- **preg-dating** accepts a crown-rump length up to 120 mm with no caution, where ACOG CO 700 says beyond 84 mm
  other biometry should date the pregnancy (the sibling robinson-crl-dating flags this). Not changed.
- **thompson-hie** scores a blank form 0 and calls 0 "mild (0-10)". The 1997 paper was not reachable to settle
  whether 0 is its own band.
