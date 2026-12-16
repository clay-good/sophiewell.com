# spec-v2040 — pediatrics, obstetrics and nursing audit (wave 4)

> Status: **SHIPPED**

Audit of the w4-peds-nursing slice (131 tools). Weight-based and pediatric math came first. About 60 tools were
checked against their primary sources, and 11 had defects. The fixes are below.

## Tools audited in depth

Defects found: guss, sepsis-obstetrics-score, phoenix-sepsis, fluid-balance, ponderal-index, gait-speed, agr,
ventilation-index, aom-criteria, mis-c.

No defect found: oxytocin-titration, cerebral-perfusion-pressure, minute-ventilation, f100-rutf-amount,
sam-weight-gain, chalice, blood-lead, acog-severe-pre, sflt1-plgf, braden-q, wat-1, sos, ich-score,
hunt-hess-wfns, four-score, aldrete-padss, cpss, katz-adl, lawton-iadl, barthel, cssrs, charlson, carpreg-ii,
malinas-score, pearl-index, flamm-vbac, iota-simple-rules, rotterdam-pcos, popq-staging, rdai-tal, glim, nugent,
amsel, ferriman-gallwey, pbac, menopause-rating-scale, kupperman, erez-dic, mapi-asthma, childhood-act, crafft,
pipp, vesikari, puqe24, ebv-mabl, corrected-phenytoin, phq2-gad2, audit-full, pph-who-2025, tug, pack-years,
cpsss, fast-ed, opioid-risk-tool, triple-i.

## Defects

| Tool | What was wrong | Source | Fix | Test |
|---|---|---|---|---|
| guss | A score of 10-14 said "NPO liquids". | Teuschl, Trapl et al. PLoS One 2018;13(2):e0192142, Table 4 note c (PMC5794132): pureed diet, all liquids thickened | Band text now thickens liquids instead of withholding them | guss.test.js |
| sepsis-obstetrics-score | Nine point cells were one column off (for example, SBP < 70 scored +3, not +4). | Shah S et al. J Clin Diagn Res 2024;18(12):QC06-09, Table/Fig-2; Texas Children's PFW Sepsis Checklist 6.23 v9, back page (cells placed by PDF column position) | Point tables, option labels and example corrected | respiratory-maternal-v263.test.js (the old expectations were wrong per these sources) |
| phoenix-sepsis | An adult aged 18 or over (216 months or more) was scored on the 12-17-year MAP row. | Schlapbach LJ et al. JAMA 2024;331(8):665-674, abstract: "children younger than 18 years" | Refuses with "Enter an age less than 216 months"; adapter max 216, exclusive | phoenix-sepsis.test.js |
| fluid-balance | The 10% overload flag was graded on a rounded percentage, so 9.96% printed as 10.0% with the flag set. | Cutoff unchanged (grading only) | Graded on the raw percentage, printed with dpSafe | fluid-balance.test.js |
| ponderal-index | The 2.0 and 3.0 bands were graded on a rounded index. | Cutoffs unchanged | Same fix | ponderal-index.test.js |
| gait-speed, agr, ventilation-index | Bands were graded on rounded values (gait speed 0.6/0.8/1.0, A/G ratio 1, VI 40). | Cutoffs unchanged | Same fix | gait-speed, proteins-v274, ventilation-index tests |
| aom-criteria | A mild AOM diagnosed on otorrhea read "observation is an option". | Lieberthal AS et al. Pediatrics 2013;131(3):e964, Table 4: antibiotics for "Otorrhea With AOM" at every age; observation only "Without Otorrhea" | Otorrhea routes to antibiotics | aom-criteria.test.js |
| aom-criteria | A 15-year-old was given the guideline's management route. | Same guideline, abstract: "children from 6 months through 12 years" | At 156 months or more, management is out of scope, as it already was below 6 months | aom-criteria.test.js |
| mis-c | Never asked about hospitalization, so a child sent home met the definition. Close contact without a positive test, which is a probable case, read "not met". | CSTE/CDC MMWR Recomm Rep 2022;71(4) (cdc.gov/mmwr/volumes/71/rr/rr7104a1.htm): clinical criteria include "Clinical severity requiring hospitalization or resulting in death"; probable = clinical + epidemiologic linkage | Adds a hospitalization checkbox and a close-contact checkbox; reports confirmed or probable | mis-c.test.js (fixtures now include hospitalization) |

## Found outside this slice

None.

## Unverified (unchanged)

- **oxytocin-titration**: the note's low-dose and high-dose regimen figures were not checked against ACOG PB 107 (paywalled).
- **acog-severe-pre**: whether the 4-hour blood-pressure item omits PB 222's antihypertensive-therapy proviso. The AAFP summary says severe readings may be confirmed within minutes. The full text is paywalled.
- **popq-staging**: stage 0 requires both C and D; Bump 1996 may say "either point C or D". Paywalled.
- **puqe24**: Birkeland 2015 bands match the tool (3-6, 7-12, ≥13), but the note's claim that they are "identical in every source" was not checked against RCOG.
- **rdai-tal**: the severe (≥9) and moderate (6-8) cutoffs have no cited source.
- **katz-adl, lawton-iadl**: the middle bands are not in the original papers.
- **pack-years**: prints 19.95 as 20.0. The tool states no 20 pack-year cutoff, so nothing was changed.
- **sflt1-plgf**: the ≤38 rule-out is answered outside the 24+0 to 36+6 week cohort.
- **ponderal-index**: the source for the 2.0-3.0 normal range was not read.
- **malinas-score**: the gap in labor duration between 5 and 6 hours was not checked against the source.
- **audit-full**: the library accepts 1 or 3 on items 9 and 10 (allowed values are 0, 2 and 4). Both surfaces already refuse these.
