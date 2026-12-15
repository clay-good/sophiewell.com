# spec-v2029 — labs, renal, hepatic, endocrine and GI audit (wave 3)

> Status: **SHIPPED**

Audited in depth against primary sources: `dka-resolution`, `effective-osmolality`, `furosemide-stress-test`,
`std-ktv`, `rockall`, `polyp-surveillance`, `transfusion-threshold`, `periop-bridging`, `salazar-corcoran`,
`epvs`, `fe-bicarbonate`, `mcmahon-rhabdo`, `oakland`, `hypoglycemia-level`, `diabetes-diagnosis`,
`who-anemia-hb`, `lvp-albumin`, `kings-college-nonapap`, `sbp-ascitic-fluid`, `hys-law`, `hrs-aki`,
`four-ts-hit`, `forns-index`, `fatty-liver-index`, `lok-index`, `bard-score`, `ipmn-fukuoka`, `herdoo2`,
`burch-wartofsky`, `cosyntropin-stim`, `dexamethasone-suppression`, `haps`, `stool-osmotic-gap`, `cci-platelet`,
`watson-tbw`.

## Defects fixed

| Tool | What was wrong | Source that settles it | Test |
|---|---|---|---|
| `dka-resolution` | Applied the superseded 2009 rule (glucose < 200 with two of bicarbonate >= 15, pH > 7.30, anion gap <= 12) and taught that the anion gap tracks the ketosis. Glucose 180, bicarbonate 16, pH 7.28, gap 10 read "Resolved" with no ketone measured. Now: blood ketone < 0.6 mmol/L **and** venous pH >= 7.3 **or** bicarbonate >= 18; glucose ideally < 200 but not deciding; anion gap field removed; ketone required. | Umpierrez GE, et al. Diabetes Care 2024;47(8):1257-1275, "Criteria for Resolution of DKA and HHS" ("The anion gap should not be used as a criterion"). https://pmc.ncbi.nlm.nih.gov/articles/PMC11272983/ | `test/unit/dka-resolution.test.js` (rewritten) |
| `effective-osmolality` | Named > 320 mOsm/kg as the HHS criterion (2009); 301-320 read only "elevated". | Same consensus, Figure 2B: "Calculated effective serum osmolality >300 mOsm/kg ... OR total serum osmolality >320". | `test/unit/effective-osmolality.test.js` |
| `furosemide-stress-test` | Flagged exactly 200 mL as progression and named KDIGO. | Chawla LS, et al. Crit Care 2013;17:R207, abstract: "a urine volume of less than 200mls"; endpoint AKIN stage III. https://doi.org/10.1186/cc13015 | `test/unit/nephrology-v226.test.js` |
| `std-ktv` | Called 2.1/week the KDOQI "target"; it is the minimum, and 2.3 the target. | KDOQI 2015 guideline 3.3, as reprinted in Indian J Nephrol 2021 (PMC8240937): "Target standard Kt/V of 2.3 per week, with a minimum of 2.1". | `test/unit/std-ktv.test.js` |
| `rockall` | Complete-score bands quoted 5.3-11.2% (3-4) and 24.6-39.6% (5-7): the initial score's column. Pre-endoscopy result cited a NICE CG141 endorsement that does not exist. | Rockall TA, et al. Gut 1996;38:316-321, p 319, Table IV(B) "Deaths (total)": 0, 0, 0.2, 2.9, 5.3, 10.8, 17.3, 27.0, 41.1%; Table IV(A) for the initial score. NICE CG141 1.1.1: Blatchford at first assessment, full Rockall after endoscopy. | `test/unit/rockall.test.js` |
| `polyp-surveillance` | One tubular adenoma with the size blank answered "7 to 10 years"; a 10 mm+ adenoma is 3 years. Now asks for the size unless count > 10, villous or high-grade dysplasia already decides. | Gupta S, et al. Gastroenterology 2020;158:1131-1153 (USMSTF table, as the lib header lists). | `test/unit/polyp-surveillance.test.js` |

`dka-resolution`'s field set changed (`dr-bhb` added, `dr-aniongap` removed); the field index and search corpus were
regenerated. `citationUrl` changed (not added) on `dka-resolution` and `effective-osmolality`, to the 2024 consensus DOI.

## Found outside this slice (not edited)

- `dka-hhs` (citation says "reconciled to the 2024 consensus") still prints HHS as effective osmolality > 320; the
  2024 Figure 2B criterion is > 300 effective (or > 320 total).

## Unverified (no change)

- `watson-tbw`: male age coefficient 0.09156 here; secondary calculators print 0.09516. Primary abstract hides the
  equation ("formula (see text)"); full text not reachable.
- `four-ts-hit`: the tool asserts a day 5-14 timing window and calls 5-10 wrong. Lo 2006 is paywalled and the ASH 2018
  guideline (PMC6258919) does not print the 4Ts table; it says typical onset is "5 to 14 days".
- `stool-osmotic-gap`: Eherer & Fordtran 1992's abstract supports one cut at 50 mOsm/kg; the > 100 osmotic band is not
  in the abstract. Full text not reachable.
- `cci-platelet`: applies the 7,500 cut at any timing; the 18-24 hour cut is lower. AABB Technical Manual paywalled.
- `clif-c-ad`: bands < 50 / 50-59 / >= 60; the reviews read used 45 and 60. Jalan 2015 full text not reachable.
- `ipmn-fukuoka`: matches Fukuoka 2017; the 2024 Kyoto revision exists and was not read.
- `aims65`: prints 24.5% at a score of 5 "per Saltzman 2011 Table 4"; the abstract gives 31.8% for all five factors in
  the derivation cohort. The tool's figures may be the validation cohort's; Table 4 is paywalled.
