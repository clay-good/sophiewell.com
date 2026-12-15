# spec-v2018 — oncology, radiology and transfusion audit: eleven answers that misread their source

> Status: **SHIPPED**

**Audited in depth:** lung-rads, li-rads, o-rads, bi-rads, cad-rads, ni-rads, acr-tirads, adrenal-ct-washout,
bosniak, ct-effective-dose, bed-eqd2, gadolinium-nsf, taco-trali, anc, khorana, mascc, cisne, tls-cairo-bishop,
talcott-febrile-neutropenia, imdc-rcc, mskcc-rcc, recist, irecist, glasgow-prognostic-score, figo-gtn,
compass-cat, grim-score, lipi, onkotev-score, protecht-score, naples-prognostic-score, igcccg, katagiri,
bauer-score, leibovich-rcc, uiss-rcc, malt-ipi, carg-toxicity, deauville-score, nottingham-prognostic-index,
ecog-karnofsky.

| Tool | What was wrong | Source that settles it | Fix | Test |
|---|---|---|---|---|
| lung-rads | 4A/4B said "PET or CT may be considered", offering a plain CT; 4B added "comorbidities". | ACR Lung-RADS v2022 table, reproduced in PMC12425691 Table 3: "PET/CT may be considered if there is a ≥ 8 mm solid nodule or solid component"; 4B management "depends on clinical evaluation, patient preference, and the probability of malignancy". | Table wording. | `lung-rads.test.js` |
| li-rads | LR-NC had no clock; LR-1/LR-2 lost the 6-month interval; LR-4 offered "treatment". | ACR CT/MRI LI-RADS v2018 Core management, reproduced in PMC13526276: LR-NC "within ≤ 3 months", LR-1/2 "in 6 months", LR-4 "tailored workup; may include biopsy". | Table wording. | `li-rads.test.js` |
| o-rads | O-RADS 4 offered "a gynecologist or gynecologic oncologist", so a gynecologist alone read as enough. Citation pages 48-57. | Andreotti 2020, Radiology 294:168-185, p.180: O-RADS 4 warrants "consultation with gynecologic oncology prior to removal or referral"; O-RADS 3 "managed by a general gynecologist". | Wording; pages 168-185. | `o-rads.test.js` |
| mskcc-rcc | Factor set is Motzer 2002 (diagnosis to treatment < 1 year) but cited Motzer 1999 (absence of nephrectomy) and printed its 20 / 10 / 4 months. | Motzer 2002, J Clin Oncol 20:289-296, abstract (PMID 11773181): 30 / 14 / 5 months. | Citation and medians. | `mskcc-rcc.test.js` |
| imdc-rcc | 43.2 / 22.5 / 7.8 months attributed to Heng 2009, which reported not reached / 27 / 8.8. | Heng 2013, Lancet Oncol 14:141-148, abstract (PMID 23312463). | Medians labeled "2013 validation"; note names both. | `imdc-rcc.test.js` |
| recist | PR and PD were decided on the % rounded to a tenth: 247 → 173 mm (29.96%) read "Partial response: 30% decrease". | Eisenhauer 2009 RECIST 1.1: "at least a 30% decrease", "at least a 20% increase". | Decide on the exact change; print with `dpSafe`. | `recist.test.js` |
| lipi | dNLR rounded to 2 places before "> 3": 3.004 printed "dNLR 3" and scored 0. | Mezquita 2018 (the tile's own cut-off). | Decide on the exact ratio. | `risk-scores-v215.test.js` |
| compass-cat | "+5 Cardiovascular risk factors" and "Recent hospitalization" named neither threshold, so one risk factor scored +5. | Gerotziafas 2017, PMC5634762, model equation: "at least two cardiovascular risk factors or comorbidities"; hospitalization "< 3 months". | Labels (view, agent, lib). | `compass-cat.test.js` |
| taco-trali | Used 6 hours for both; an event 6 to 12 hours after transfusion read "Neither definition is reached". | ISBT/IHN/AABB TACO definition 2018 (web March 2019), "TACO reporting criteria": "during or up to 12 hours after transfusion". TRALI stays at 6 (Vlaar 2019). | New "6 to 12 hours" input keeps overload open, closes lung injury. Old "six-hour window" test expectation reworded. | `taco-trali.test.js` |
| igcccg | 2021 survival printed as 92-94 / 80-83 / 71 (nonseminoma) and seminoma "unchanged" at 86 / 72, with a test asserting so. | Gillessen 2021 (PMID 33822655): 96 / 89 / 67. Beyer 2021, J Clin Oncol 39:1553-1562 (PMID 33729863): seminoma 95 / 88. | Figures; the "unchanged" test now asserts the change. | `igcccg.test.js` |
| katagiri | Critical bilirubin item printed a bare "1.4". | Katagiri 2014, PMC4302686, Methods: "total bilirubin ≥1.4 mg/dL". | Unit added. | `katagiri.test.js` |

No `citationUrl` was added. The mskcc-rcc `citationUrl` changed to the 2002 paper's DOI (the count is unchanged).

## Unverified (nothing changed)

- **gadolinium-nsf** lists gadoxetate as ACR group III. The 2024 ACR Manual changed the Eovist row of Table 1;
  the manual was not reachable to see whether it moved to group II.
- **ct-effective-dose** offers "abdomen" and "pelvis" alone at k 0.015. AAPM Report 96, Table 3 (p.13) prints only
  "Abdomen & pelvis 0.015"; EUR 16262 is often quoted at 0.019 for pelvis, but it was not reachable.
- **figo-gtn** follows FIGO 2000/2002. The FIGO 2026 report (PMC13505264, Table 5) drops the prior-chemotherapy row
  and moves tumor size to "3–5" / "> 5" cm. Adopting a new edition is an owner decision.
- **acr-tirads** maps 1 point to TR2; the ACR chart lists TR1 "0 points" and TR2 "2 points". Not settled.
- **talcott-febrile-neutropenia** opens on group IV (low risk) with every box unticked; a three-state control would
  stop an empty form reassuring. Left as checkboxes, as the catalog treats unticked as "no".
- **cad-rads** maps a bare "4" to 4A, the less severe subcategory, on the agent surface; CAD-RADS 2.0 has no bare 4.
