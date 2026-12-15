# spec-v2030 — neurology, psychiatry and HEENT audit (wave 3)

> Status: **SHIPPED**

Audited in depth against primary sources: `sits-sich`, `sds-dependence`, `ilae-surgical-outcome`,
`end-it-score`, `edss`, `nms-criteria`, `elapss`, `bat-score`, `rcvs2`, `awol`, `levodopa-equivalent-dose`,
`chair-stand-30s`, `functional-reach`, `four-stage-balance`, `engel-classification`, `onls`, `id-migraine`,
`mjoa`, `nurick`, `asia-impairment`, `sins-score`, `tokuhashi-revised`, `tomita-score`, `tlics-score`,
`slic-score`, `sixcit`, `osteoporosis-self-assessment-tool`, `evans-index`, `fohr`, `kotlow-ankyloglossia`,
`g8-geriatric`, `slums`, `hamd`, `hama`, `madrs`.

## Defects fixed

| Tool | What was wrong | Source that settles it | Fix and test |
|---|---|---|---|
| `sits-sich` | Aspirin + clopidogrel scored 2 and aspirin alone 1, so the maximum was 11. Bands printed ~5%, ~9%, ~23% (ECASS II rates from another cohort) as Mazya's. | Mazya 2012 abstract (PMID 22442178): "ranged from 0 to 12 points", 0.2% at 0 and 14.3% at 10 or more. Sung 2014 BMC Neurol 14:39, Table 1 (PMC3941257): aspirin + clopidogrel 3, aspirin 2. | Points 3 and 2; strata 0-2, 3-5, 6-8, 9-12 with only the abstract's rates. `stroke-risk-v217.test.js`; the worked example moves from 10 to 11 (also `mcp-compute.test.js`). |
| `sds-dependence` | Alcohol cutoff 4 or more, so an alcohol total of 3 read "below the cutoff". | Lawrinson 2007, Addict Behav 32:1474 (PMID 17081703), abstract: "3 or above ... optimal". | Cutoff 3. `sds-dependence.test.js`. |
| `ilae-surgical-outcome` | "Completely seizure-free" beside 50 seizure days answered class 1; "auras only" beside 10 days answered class 4; 0 days with neither box answered class 3, whose definition is one to three seizure days. | Wieser 2001 classes as reprinted in PMC8477827. | Refuses each contradiction with "Enter 0 seizure days..." or "Choose ...". `neurology-v224.test.js`. |
| `end-it-score` | Agent summary said "autoimmune-encephalitis status epilepticus"; the note gave no outcome or time point. | Gao 2016 Crit Care 20:46 (PMC4768332), abstract: convulsive SE, mRS 3-6 three months after discharge. | Summary and note corrected. `neurology-v224.test.js`. |
| `edss` | Functional-system combinations beyond the 3.5 limits (one grade 3 with three grade 2, two grade 3 with a grade 2, three grade 3, six grade 2) stayed at 3.5. | Kurtzke 1983 step definitions, reprinted in PMC8408077 Table 1: 4.0 includes "combinations of lesser grades exceeding limits of previous steps". | They now step to 4.0. `edss.test.js`. |
| `nms-criteria` | The 74-point cutoff was credited to the 2011 Delphi paper, which published only the points. | Gurrera 2017 J Clin Psychopharmacol 37:67 (PMID 28027111), abstract: "cutoff score of 74". | Citation, band citation and note credit 2017. `nms-criteria.test.js`. |

## Unverified (nothing changed)

- `elapss`: the earlier-SAH item scores "no" +1. A 2025 review (PMC12778449, Table 2) agrees; a 2025 cohort's
  medians (PMC12137055, Table 3) suggest "yes" +1. Backes 2017 Table 2 was not reachable.
- `sits-sich`: per-score SICH rates for 3-9 (Mazya Table 4) were not reachable; only the abstract endpoints are shown.
- `sds-dependence`: the cannabis cutoff of 4 (Swift 1998's abstract does not give its number; Martin 2006 is
  adolescent). The heroin cutoff of 5 was not traced to a primary source.
- `edss`: Kurtzke's converted visual and bowel/bladder grades are not applied; the conversion table was not read.
- `hamd`, `hama`, `madrs`, `ybocs`, `dhi`: severity bands are credited to the original papers, which publish none
  (HAM-D bands match Zimmerman 2013; HAM-A, MADRS, Y-BOCS and DHI bands were not traced).
- `helsinki-ct-score`: the "3 or more" dichotomy and whether two mass-lesion types both score; Raj 2014 was not reachable.
- `evans-index`: the band reads the ratio after rounding to two decimals, so 0.304 reads "borderline".
