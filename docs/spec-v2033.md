# spec-v2033: orthopedics, infectious disease, oncology/radiology and dermatology audit

> Status: **SHIPPED**

Audited in depth (source fetched): `pertussis-case-def`, `measles-case-def`, `cauti-nhsn`, `c-rads`,
`oxygen-toxicity-units`, `spaulding-classification`, `patient-release-rg839`, `nuc-med-breastfeeding-interruption`,
`pediatric-administered-activity`, `iv-iron-course`, `statin-ldl-reduction`, `pauwels-femoral-neck`, `spadi`.
Audited against the code and the source's published constants: `oswestry-odi`, `neck-disability-index`, `quickdash`,
`lysholm-knee-score`, `marx-activity-rating`, `foot-posture-index`, `riosord`, `drug-burden-index`,
`anticholinergic-burden`, `anticholinergic-risk-scale`, `ffs-1996`, `cancer-cachexia`, `antivenom-repeat`,
`iad-globiad`, `skin-tear`. Every option of about 70 single-select classifications (fracture, AVN, Perthes, hip
dysplasia, spine, shoulder, hand, neurovascular, dermatology, rheumatology) was printed and read against its paper.

## Defects fixed

| Tool | What was wrong | Source that settles it | Test |
|---|---|---|---|
| `pertussis-case-def` | It applied the 2014 definition under the 2020 name. A positive PCR needed a 2-week cough, so PCR with a 1-week cough read "not met". An epidemiologic link made a case **confirmed**. Apnea counted only under one year. Now PCR or culture confirms with a cough of any duration. An epidemiologic link with one sign and a cough of any duration is **probable**. Apnea counts at any age, so the age-group field is gone. | CDC/CSTE Pertussis 2020 Case Definition, "Case Classification" (ndc.services.cdc.gov/case-definitions/pertussis-2020), read 2026-12-15 | `pertussis-case-def` (the 2014 expectations were replaced) |
| `c-rads` | C2a said "short-term" follow-up, but the table says repeat CTC in 3 years. C4 required a mass of 30 mm or more and an "urgent" colonoscopy. The table gives no size and says "colonoscopy, surgical and/or oncologic consultation". C3 left out the subepithelial lesion of 10 mm or more and the enlarged C2a polyp. C2b now names the diverticular findings and their follow-up. | ACR "C-RADS v2023 Assessment Categories for Colonic Findings", release January 2024 (acr.org PDF) | `c-rads` ("indeterminate" became "intermediate" to match the table) |
| `oxygen-toxicity-units` | The link pointed to PMC6881196. That paper proposes a power equation to replace the UPTD, and it prints neither this formula nor the 615 limit. | Hamilton RW, SPUMS J 1997;27(1):43-47: Equation 1, "A single exposure of 615 units ... 4% decrement in vital capacity", and the Repex Table 1 (850 OTU on day 1). The note now gives the Repex figures. | `dive-v257` |
| `spaulding-classification` | The source link was a Wikipedia article. | CDC Guideline for Disinfection and Sterilization, "A Rational Approach" (cdc.gov) | `spaulding-classification` |
| `oswestry-odi` | An out-of-range section was refused with "Unrecognized: , ." The code read `section.text`, but the sections carry `label`. | Internal | `oswestry` |

## Unverified (no change)

- `measles-case-def`: the 2013 definition footnotes its lab criteria as "not explained by MMR vaccination during
  the previous 6-45 days". The tool confirms on a positive IgM unless "vaccine strain identified" is ticked. Fixing
  this needs a new input. The tool's "suspect" tier is also not in the 2013 page, which says CDC does not accept
  suspect reports.
- `spadi`: the tool says the total is the mean of the two subscale percentages, and calls the sum over 130
  "wrong". The WorkSafe Queensland form prints both methods. Roach 1991's full text was not reachable.
- `cancer-cachexia`: precachexia is read as "anorexia **or** metabolic change". Fearon 2011 Fig. 1 prints
  "anorexia and metabolic change". The full text was not reached, so it is unclear whether both are required.
- `pauwels-femoral-neck`: type III is written "> 50 degrees", but PMC5154085 prints "50 degrees and more". It is a
  select, so nothing is computed from it. Left alone.
- `herring-pillar`: the B/C border text "exactly 50% height with central depression" reads as if the center were
  depressed. Herring 2004 describes the lateral pillar depressed relative to the central pillar. Not re-read.
- `cauti-nhsn`: suprapubic and costovertebral tenderness count with no "no other recognized cause" qualifier.
  The current NHSN chapter was not re-read.
