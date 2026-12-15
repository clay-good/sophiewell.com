# spec-v2019 — infectious-disease, pharmacy-scoring and poisoning tools against their sources

> Status: **SHIPPED**

Audited in depth (lib, META, view, sources, edge cases): duke-endocarditis, pitt-bacteremia, qpitt, virsta,
handoc-score, denova-score, drip-score, shorr, thwaites, atlas-cdi, cdi-severity, increment-cpe, pen-fast,
candida-score, isaric-4c-mortality, covid-gram, vacs-index, who-severe-malaria, lyme-two-tier, loeb-minimum-criteria,
hiv-pep-occupational, who-dengue-2009, elemental-iron-ingested, lithium-extrip, methemoglobin, carboxyhemoglobin,
widmark-bac, snake-antivenom-indication, snake-neostigmine-trial, wbct20, naranjo, who-umc-causality,
cockcroft-gault, fentanyl-patch-initial-dose, methadone-label-conversion, er-opioid-label-start,
levothyroxine-start-dose, doac-periprocedural-timing, warfarin-inr-out-of-range, epinephrine-device-weight-band,
vitamin-iu-converter, relative-infant-dose.

## Defects fixed

| Tool | What was wrong | Source that settles it | Test |
|---|---|---|---|
| duke-endocarditis | Five minor criteria and no pathologic criterion. The 2023 Duke-ISCVID has seven minor criteria (adds FDG PET/CT within 3 months of prosthetic material, and new regurgitation on auscultation without echo) and pathologic criteria that are definite on their own. Fever plus the two new minor criteria read "rejected" instead of "possible"; adding one major criterion read "possible" instead of "definite". | Fowler VG, Clin Infect Dis 2023;77:518, Table 1 (I.A) and Table 2 (II.A–G), PMC10681650 | `duke-endocarditis.test.js` |
| qpitt | The 3/9/22/45/70% 28-day ladder was presented under the Gram-negative derivation; it comes from a later S. aureus cohort. The derivation's outcome was 14-day mortality. | Battle SE, J Infect 2022;84:131 (PMID 34896517, abstract); Battle SE, Infection 2019;47:571 (PMID 30737765, abstract) | `qpitt.test.js` |
| atlas-cdi | A blank item scored 0, so an empty call answered "predicted CDI cure ~100%"; the antibiotics item accepted 1, a level it does not have (0 or 2). | Miller MA, BMC Infect Dis 2013;13:148, Table 1, PMC3618004 | `woundid-v248.test.js` |
| increment-cpe | Cited the 2016 derivation but used its four-item 0–15 form without saying the derivation's fifth item (inappropriate empirical and early targeted therapy, 2 points) is left out; the 0–7/8–15 strata are from the 2017 analysis, and the band claimed "14-day mortality". | Gutiérrez-Gutiérrez B, Mayo Clin Proc 2016;91:1362 (abstract); Lancet Infect Dis 2017;17:726 (abstract, Methods) | `woundid-v248.test.js` |
| pen-fast | "Reaction within the last five years" left out that the rule counts an unknown time as recent (2 points), so an angioedema of unknown date scored 2 ("low risk, consider direct oral challenge") instead of 4. The excluded phenotypes (AIN, DILI, serum sickness, isolated drug fever) were not named. | Trubiano JA, JAMA Intern Med 2020;180:745, Figure footnotes a and b, PMC7076536 | `riskscores-v255.test.js` |
| lyme-two-tier | An IgM-only second tier with no onset date read "Negative by the algorithm" while the note beside it said it cannot be read. It now reads "Not readable yet: enter the days since symptom onset". The old test expectation was changed for that reason. | CDC two-tier algorithm (IgM interpretable only within 30 days of onset), the lib's own rule | `lyme-two-tier.test.js` |

The Duke label for fever now says "above 38.0 C (100.4 F)" (Table 2, II.B), not ">= 38 C". META citations changed for
qpitt and increment-cpe (second paper named; both stay under 300 characters). No `citationUrl` was added.

## Unverified (nothing changed)

- **elemental-iron-ingested**: ">150 mg/kg potentially lethal" is not printed by either cited source (Merck Manual,
  StatPearls NBK459224 both stop at ">60 mg/kg severe"). Other references give 150–300 mg/kg. Left as is; it only
  escalates, never reassures.
- **qpitt**: "derivation mortality 8.7% below / 57.5% at or above 2" is not in the Battle 2019 abstract; the full text
  is paywalled.
- **virsta**: item weights (5/5/4/4/3/3/2/2/1/1) not in the abstract; the full text is paywalled. Cutoff (≤2 low,
  1.1%; ≥3, 17.4%) is verified (PMID 26916042).
- **cockcroft-gault**: answers for any age from 0 (age 5 gives 84 mL/min). The equation was derived in adults
  (18–92); a pediatric refusal would change `cockcroftGault()` in `lib/clinical.js`, which `egfr-suite`, the MCP
  adapter and query-compute also call. Left for an owner decision.
