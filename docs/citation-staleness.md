# Citation staleness ledger (spec-v54 §4.2)

This is the auditable answer to "is Sophie current?" One row per
guideline-derived tile (and the foundational instruments reviewed alongside
them), naming the **edition shipped**, the **latest known edition**, the
**accessed** date the shipped text was last verified against the live source,
and a **justification** whenever the shipped edition is behind the latest.

The `scripts/check-citations.mjs` gate (wired into `npm run lint`) keeps this
file in sync with `lib/meta.js`: any tile whose `META[id].citation` matches the
guideline-issuer pattern (CDC, KDIGO, AGS, ACC, AHA, ATS, IDSA, ESC, WHO, AAP,
ACOG, Joint Commission, SAMHSA, NICE) must carry an `accessed` date **and** a
row here, or CI fails. Foundational-instrument rows are documentation only
(those tiles do not match the issuer pattern) and record that the instrument
was reviewed and deliberately retained, not missed.

`accessed` records human verification of the citation text against the source —
distinct from the dataset `curatedAt` in `data/*/manifest.json`. v54 does not
fetch any URL at build time (spec-v54 §7). No clinical formula or threshold
changes here.

Liveness was left to the quarterly source pull until spec-v943 measured it and
found **66 of 1,556 source links reaching nothing** — dead DOIs, retired
publisher pages, and links that opened a search rather than the paper. Run
`node scripts/check-citation-links.mjs` at the source pull (and after any batch
of new citations) to check every link on the network.

Resolving is not the same as being right. spec-v945 then compared every linked
record's own year, first page and first author against the citation it sits
under, and found **49 links that resolved perfectly and opened a different
paper** -- `pipkin-femoral-head` opened an elbow electromyography study.
`node scripts/check-citation-agreement.mjs` is the check for that, and belongs
in the same pass. It stays out of
`npm run lint` on purpose: a publisher outage should not fail an unrelated
change in CI.

## Guideline-derived tiles (gate-enforced)

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| preg-dating | ACOG pregnancy redating thresholds | ACOG Committee Opinion 700 (2017, reaffirmed) | same | 2026-06-05 | current — redating thresholds (7/14/21 d) unchanged |
| peds-dose | AAP / DailyMed weight-based dosing reference | AAP guidance + current FDA drug labels | same | 2026-06-05 | current — reference table; the governing source is the live drug label, not a fixed edition |
| opioid-mme | CDC opioid prescribing / MME factors | CDC 2022 Clinical Practice Guideline (MMWR 2022;71(3)) | same | 2026-06-05 | current — the 2022 guideline superseded the 2016 version; no newer edition |
| taper-calendar | CDC opioid guideline, Recommendation 5 (taper ranges); ASAM joint guideline on benzodiazepine tapering | CDC 2022 Clinical Practice Guideline (MMWR 2022;71(3)); J Gen Intern Med 2025;40:2814 | same | 2026-10-11 | current — both read on PMC (PMC9639433, PMC12463801); the two label ranges are on the methadone tablet label's watched edition |
| hf-gdmt-target-percent | Target total daily doses of the drugs used for heart failure with reduced ejection fraction (Table 14) | 2022 AHA/ACC/HFSA Guideline for the Management of Heart Failure (Circulation 2022;145(18):e895-e1032) | same | 2026-10-11 | current — Table 14 re-read in the copublished J Am Coll Cardiol text; PubMed lists three errata (2022, 2022, 2023) and no later guideline or focused update replacing it. The errata texts sit behind the publisher's bot check and were not read. Review on publication of the next AHA/ACC heart failure guideline or focused update |
| peds-heparin-nomogram | Pediatric heparin loading dose, starting rate and aPTT adjustment table | CHEST 9th edition, Monagle 2012 (Chest 2012;141(2 Suppl):e737S-e801S), Table 3 | same | 2026-10-11 | current as cited — Table 3 re-read on PubMed Central. Whether CHEST or another body has since published a different pediatric heparin protocol was not searched; the tool names the 2012 edition on every result and defers to a local protocol. Documentation-only row |
| warfarin-inr-out-of-range | Recommendations 3.1, 3.2, 9.1 and 9.3 on INR testing interval, a single out-of-range INR, vitamin K and major bleeding | CHEST 9th edition, Holbrook 2012 (Chest 2012;141(2 Suppl):e152S-e184S) | same | 2026-10-11 | current as cited — the summary of recommendations re-read on PubMed Central. Whether a later CHEST edition reissued this chapter was not searched; the tool names the 2012 edition on every result. Documentation-only row |
| ascvd | ACC/AHA Pooled Cohort Equations | 2013 ACC/AHA PCE (Circulation 2014;129) | 2024 AHA PREVENT (race-free) | 2026-06-05 | behind, justified — the 2013 PCE is retained as the still-widely-charted instrument; the 2024 model ships separately as the `prevent` tile |
| prevent | AHA PREVENT equations | 2024 (Circulation 2024;149(6)) | same | 2026-06-05 | current |
| bronchodilator-response | ERS/ATS bronchodilator responsiveness criterion | 2022 ERS/ATS technical standard (Eur Respir J 2022;60:2101499) | same | 2026-07-04 | current — the > 10% of predicted criterion is the 2022 standard |
| field-triage | National Field Triage Guideline | 2021 ACS-COT/CDC National Guideline, published as Newgard, J Trauma Acute Care Surg 2022;93(2):e49-e60 | same | 2026-06-05 | current — pinned from "current edition" to the 2021 edition (supersedes CDC MMWR 2011;61(RR-1)) |
| naloxone | FDA naloxone labeling + CDC overdose guidance | FDA label + standing CDC guidance | same | 2026-06-05 | current — drug label plus standing agency guidance; no fixed edition |
| tetanus | CDC/ACIP tetanus prophylaxis | ACIP MMWR 2020;69(3) | same | 2026-06-05 | current — pinned from "current edition" to the 2020 ACIP edition |
| rabies-pep | CDC/ACIP rabies post-exposure prophylaxis | ACIP MMWR 2010;59(RR-2) | 2022 ACIP update (pre-exposure only) | 2026-06-05 | behind on document year only, justified — the 4-dose PEP schedule is unchanged from 2010; the 2022 ACIP update revised pre-exposure, not post-exposure, prophylaxis |
| bbp-exposure | CDC/USPHS occupational + non-occupational PEP | USPHS 2013 (updated 2018) occupational PEP; CDC 2016 nPEP | same | 2026-06-05 | current |
| tb-testing | CDC TST / IGRA interpretation | CDC TST cutoffs + 2017 ATS/IDSA/CDC LTBI guideline | same | 2026-06-05 | current |
| cdi-severity | IDSA/SHEA CDI severity classification (non-severe / severe / fulminant) | 2017 IDSA/SHEA update (McDonald 2018, Clin Infect Dis 66(7)) | 2021 IDSA/SHEA focused update | 2026-07-15 | current — the severity definitions (WBC >= 15,000; creatinine >= 1.5; fulminant = hypotension/ileus/megacolon) are unchanged; the 2021 focused update revised treatment, not the severity criteria |
| sti-screening | CDC STI Treatment Guidelines | CDC STI Guidelines 2021 (MMWR 2021;70(4)) | same | 2026-06-05 | current |
| syphilis-serology-sequence | CDC syphilis laboratory recommendations (traditional and reverse sequence) | CDC 2024 (MMWR Recomm Rep 2024;73(1)) | same | 2026-09-18 | current |
| congenital-syphilis-scenario | CDC congenital syphilis evaluation and treatment scenarios | CDC STI Guidelines 2021 (MMWR 2021;70(4)) | same | 2026-09-18 | current |
| hbv-serology | CDC hepatitis B serology interpretation + screening | CDC 2023 (MMWR Recomm Rep 2023;72(1)) | same | 2026-09-18 | current |
| hcv-test-sequence | CDC HCV testing sequence + adult screening | CDC 2013 (MMWR 2013;62(18)) and CDC 2020 (MMWR Recomm Rep 2020;69(2)) | same | 2026-09-18 | current |
| ltbi-regimen-dosing | NTCA/CDC latent TB treatment regimens | NTCA/CDC 2020 (MMWR Recomm Rep 2020;69(1)) | same | 2026-09-18 | current |
| peds-weight-conv | AAP infant weight bands + lb↔kg constant | AAP bands (stable) | same | 2026-06-05 | current — physical constant plus stable reference bands |
| peds-vitals | AHA PALS age-banded normal vitals + hypotension SBP | AHA PALS Provider Manual 2020 | same | 2026-06-20 | current — the 2020 PALS normal ranges and the < 70 + 2×age hypotension definition are unchanged; tracked on the next PALS guideline revision |
| kdigo-aki | KDIGO AKI staging | KDIGO AKI 2012 (Kidney Int Suppl 2012;2) | 2024 KDIGO CKD guideline | 2026-06-05 | behind on the org's newest document, justified — AKI staging is unchanged from KDIGO AKI 2012; the 2024 update governs CKD evaluation, not AKI staging |
| acog-severe-pre | ACOG severe-feature preeclampsia criteria | ACOG 2013, reaffirmed PB 222 (2020) | same | 2026-06-05 | current |
| crrt-dose | KDIGO CRRT effluent dose | KDIGO AKI 2012 (rec. 5.8.4, deliver 20-25 mL/kg/h) | 2024 KDIGO CKD guideline | 2026-10-09 | behind on the org's newest document, justified — the CRRT effluent-dose target is unchanged from KDIGO AKI 2012; the 2024 update does not revise CRRT dosing |
| device-day-counter | CDC catheter indications and removal recommendations | CDC/HICPAC CAUTI guideline 2009 (Table 2A); CDC/HICPAC intravascular catheter guideline 2011 | none announced | 2026-10-09 | current — the indication list was re-read against Table 2A on 2026-10-09; the tile counts elapsed time, not NHSN device days |
| beers-check | AGS Beers Criteria | AGS 2023 (J Am Geriatr Soc 2023;71(7)) | same (next AGS update expected ~2026) | 2026-06-05 | current — 2023 is the latest AGS Beers edition; data embedded in `lib/medication-v4.js` (see docs/data-sources.md) |
| lab-interpret | Reference ranges (multi-source) | ADA 2024 / ACC-AHA 2018 cholesterol / ATA 2014 | ADA refreshed annually | 2026-06-05 | current — charted reference ranges unchanged; the ADA-sourced bands carry the spec-v60 §4 REFRESH discipline |
| tsat | KDIGO anemia-in-CKD / AGA-ACG iron guidance | KDIGO Anemia 2012 + AGA 2020 iron-deficiency guideline | same | 2026-06-05 | current — TSAT = iron/TIBC is a stable definition; the <20% threshold is unchanged across editions (spec-v55) |
| oxygenation-index | PALICC-2 pediatric ARDS severity | PALICC-2 (Emeriaud 2023, Pediatr Crit Care Med) | same | 2026-06-05 | current — 2023 is the latest PALICC consensus; OI/OSI bands as published (spec-v55) |
| vanc-auc | ASHP/IDSA/PIDS/SIDP vancomycin AUC consensus | Rybak 2020 (Am J Health-Syst Pharm 2020;77(11)) | same | 2026-06-06 | current — 2020 is the latest consensus; AUC24/MIC 400-600 target unchanged (spec-v56) |
| vanc-initial-dose | ASHP/IDSA/PIDS/SIDP vancomycin consensus guideline: loading, maintenance, pediatric and neonatal doses | Rybak 2020 (Am J Health-Syst Pharm 2020;77:835-864) | same | 2026-10-11 | current — 2020 is the latest consensus; the ASHP PDF was re-read (spec-v1631) |
| vanc-hd-dose | ASHP/IDSA/PIDS/SIDP vancomycin consensus guideline: hemodialysis, hybrid dialysis and CRRT doses | Rybak 2020 (Am J Health-Syst Pharm 2020;77:835-864) | same | 2026-10-11 | current — 2020 is the latest consensus; the ASHP PDF was re-read (spec-v1631) |
| vanc-continuous-infusion | ASHP/IDSA/PIDS/SIDP vancomycin consensus guideline: continuous infusion | Rybak 2020 (Am J Health-Syst Pharm 2020;77:835-864) | same | 2026-10-11 | current — 2020 is the latest consensus; the ASHP PDF was re-read (spec-v1631) |
| digoxin | ACC/AHA/HFSA Heart Failure guideline (digoxin level target) | Heidenreich 2022 (Circulation 2022;145(18)) | same | 2026-06-06 | current — 2022 is the latest ACC/AHA/HFSA HF guideline; HF target 0.5-0.9 ng/mL unchanged (spec-v56) |
| mgso4-preeclampsia | ACOG magnesium-sulfate seizure prophylaxis | ACOG Practice Bulletin 222 (2020) + Magpie (Lancet 2002) | same | 2026-06-06 | current — PB 222 is the latest ACOG preeclampsia bulletin; 4-6 g load / 1-2 g/h dosing unchanged (spec-v56) |
| peds-resus | AHA PALS resuscitation bolus | PALS 2020 (Circulation 2020;142(16 suppl 2)) | same | 2026-06-06 | current — 2020 is the latest PALS edition; 10-20 mL/kg isotonic bolus unchanged (spec-v56) |
| peds-ett | AHA PALS endotracheal tube size (fixed sizes under 2, age/4 formulas from 2) | PALS 2010, Part 14 (Circulation 2010;122(18 suppl 3):S876) | AHA 2025 guidelines | 2026-12-15 | behind, unconfirmed — the 2010 text was read for the sizes (spec-v2010); whether the 2020 or 2025 PALS text restates or changes them was not checked. Review at the next PALS pull |
| audit-full | WHO AUDIT alcohol-use screen | Saunders 1993 + WHO AUDIT Manual (2001) | same | 2026-06-06 | current — 2001 WHO manual is the governing edition; 8/16/20 risk zones unchanged (spec-v57) |
| feverpain | NICE NG84-endorsed FeverPAIN score | Little 2013 (BMJ 347:f5806); NICE NG84 (2018) | same | 2026-06-06 | current — NG84 remains the endorsing guideline; FeverPAIN items/bands unchanged (spec-v57) |
| bhutani-bilirubin | AAP hyperbilirubinemia phototherapy thresholds | Bhutani 1999 (nomogram) + AAP CPG Kemper 2022 (Pediatrics 150(3)) | same | 2026-06-06 | current — 2022 AAP CPG is the latest edition; hour-specific zones and phototherapy lines as published (spec-v58) |
| qbl-pph | ACOG / AIM / CMQCC obstetric-hemorrhage bundle | ACOG Practice Bulletin 183 + AIM/CMQCC Obstetric Hemorrhage bundle | same | 2026-06-06 | current — PB 183 remains the governing ACOG hemorrhage bulletin; >=1000 mL QBL threshold and risk tiers unchanged (spec-v58) |

## Foundational instruments (documentation only)

These tiles cite a foundational paper and do **not** match the guideline-issuer
pattern, so the gate does not require a row; the rows are recorded so a
maintainer can see the instrument was reviewed and deliberately retained.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| acute-pericarditis | pericardial disease diagnostic criteria | 2015 ESC pericardial diseases guideline (Eur Heart J 2015;36(42):2921) | same | 2026-08-26 | current — no newer edition of the pericardial-disease guideline; the two-of-four diagnostic criteria and the acute/incessant/recurrent/chronic definitions are unchanged |
| mis-c | MIS-C surveillance case definition | 2023 CSTE/CDC definition (MMWR Recomm Rep 2022;71(4)) | same | 2026-08-26 | current — the 2023 definition superseded the 2020 one; no newer revision |
| hf-stages-abcd | AHA/ACC/HFSA heart failure stages | AHA/ACC 2022 (Circulation 2022;145(18):e895) | same | 2026-08-27 | current - the 2022 guideline is the latest; it added the biomarker route into stage B |
| bp-categories | ACC/AHA adult blood pressure categories | AHA/ACC 2025 (Circulation 2025;152:e114) | same | 2026-08-28 | current - the 2025 guideline is the latest; it retained the 2017 categories and the 130/80 diagnostic threshold, and renamed hypertensive urgency to severe hypertension |
| aortic-stenosis-stage | ACC/AHA aortic stenosis stages | ACC/AHA 2020 (Circulation 2021;143(5):e72) | same | 2026-08-28 | current - the 2020 valvular heart disease guideline is the latest; the stage A to D criteria and the D1/D2/D3 low-gradient subtypes are unchanged |
| mitral-stenosis-stage | ACC/AHA mitral stenosis stages | ACC/AHA 2020 (Circulation 2021;143(5):e72) | same | 2026-08-28 | current - the 2020 valvular heart disease guideline is the latest; the severe threshold of a valve area of 1.5 square cm or less with a half-time of 150 ms or more is unchanged |
| aortic-regurgitation-stage | ACC/AHA aortic regurgitation stages | ACC/AHA 2020 (Circulation 2021;143(5):e72) | same | 2026-08-28 | current - the 2020 valvular heart disease guideline is the latest; the C1 and C2 split on ejection fraction and end-systolic diameter is unchanged |
| mitral-regurgitation-stage | ACC/AHA primary mitral regurgitation stages | ACC/AHA 2020 (Circulation 2021;143(5):e72) | same | 2026-08-28 | current - the 2020 valvular heart disease guideline is the latest; the C1 and C2 split at an ejection fraction of 60 percent and a dimension of 40 mm is unchanged |
| tricuspid-regurgitation-stage | ACC/AHA tricuspid regurgitation stages | ACC/AHA 2020 (Circulation 2021;143(5):e72) | same | 2026-08-28 | current - the 2020 valvular heart disease guideline is the latest; the severe thresholds of a 45 mL volume and a 0.40 square cm orifice are unchanged |
| secondary-mitral-regurgitation-stage | ACC/AHA secondary mitral regurgitation stages | ACC/AHA 2020 (Circulation 2021;143(5):e72) | same | 2026-08-29 | current - the 2020 valvular heart disease guideline is the latest; the severe thresholds of a 0.40 square cm orifice and a 60 mL volume were set by the 2017 focused update and carried forward unchanged |
| aom-criteria | AAP acute otitis media diagnosis and the observation option | AAP 2013 (Pediatrics 2013;131(3):e964) | same | 2026-08-29 | current - the 2013 clinical practice guideline is the latest; the bulging-plus-effusion criteria and the 6-to-23-month laterality rule are unchanged |
| daly | WHO simplified DALY (YLL + YLD) | WHO Global Health Estimates Technical Paper GHE/2026.3 (September 2026), sections 2 to 2.3 and Table 2.1 | same | 2026-11-07 | current - the September 2026 edition is the latest, read from cdn.who.int on November 7, 2026. It covers 2000 to 2023 and carries the standard loss function this tile uses (frontier 2050 life expectancy, 92.7 years at birth). WATCH: the loss function is re-tabulated at each edition, so a new technical paper moves every years-lost figure; Table 2.1's WHO GHE cell for 75-79 is printed "17,19" with a comma for the decimal point and is entered as 17.19, which is the only reading consistent with the column |
| hand-hygiene-compliance | WHO hand hygiene compliance formula | WHO Hand Hygiene Technical Reference Manual (2009), section III.7 | same | 2026-11-07 | current - read from WHO IRIS on November 7, 2026. The 2009 manual is still the governing reference for the observation method; the compliance formula (performed actions over opportunities), the five reporting rules of section III.7 and the 200-opportunity principle are unchanged. The manual sets no target rate and neither does the tile |
| who-surgical-checklist | WHO Surgical Safety Checklist | WHO Guidelines for Safe Surgery (2009) | same | 2026-08-30 | current - the 2009 edition is still the governing one; the three phases, their moments and their items are unchanged |
| who-umc-causality | WHO-UMC causality categories | Uppsala Monitoring Centre, The use of the WHO-UMC system for standardised case causality assessment (Table 2) | same | 2026-10-17 | current - the document on the WHO site is the governing statement of the six categories; re-read October 17, 2026 |
| who-hearing-grade | WHO grades of hearing loss | WHO 2021 (World report on hearing) | same | 2026-08-29 | current - the 2021 report is the latest grading; it moved mild from 26 to 20 dB and added the separate one-ear category, and both are unchanged since |
| hf-ef-classification | universal definition of heart failure | HFSA/ESC-HFA/JHFS 2021 (Eur J Heart Fail 2021;23(3):352) | same | 2026-08-27 | current - the 2021 universal definition is the latest; it introduced HFimpEF and the 41-49 percent mildly-reduced band |
| af-stages-2023 | ACC/AHA/ACCP/HRS atrial fibrillation staging | ACC/AHA 2023 (Circulation 2024;149(1):e1) | same | 2026-08-27 | current - the 2023 guideline is the latest; it replaced the duration-based classification with the stage 1 to 4 continuum |
| aat-deficiency | ATS/ERS alpha-1 antitrypsin standards | ATS/ERS 2003 (Am J Respir Crit Care Med 2003;168(7):818) | superseded in part | 2026-08-26 | the 11 micromol/L protective threshold from this statement was REFUTED as a COPD-risk predictor by Eur Respir J 2022;59(2):2101410; the tile reports that rather than the original claim |
| ohs-diagnosis | ATS obesity hypoventilation syndrome guideline | ATS 2019 (Am J Respir Crit Care Med 2019;200(3):e6) | same | 2026-08-26 | current - the 2019 guideline is the latest; the BMI 30, PaCO2 45 and bicarbonate 27 thresholds are unchanged from it |
| ntm-pulmonary | ATS/ERS/ESCMID/IDSA NTM pulmonary disease criteria | ATS/IDSA 2020 (Clin Infect Dis 2020;71(4):905) | same | 2026-08-26 | current - the 2020 guideline is the latest; Table 2 carries forward the earlier ATS/IDSA diagnostic criteria unchanged |
| ph-hemodynamics-2022 | 2022 ESC/ERS pulmonary hypertension definitions | ESC/ERS 2022 (Eur Heart J 2022;43(38):3618) | same | 2026-08-26 | current - the 2022 guideline is the latest; it lowered mPAP from 25 to above 20 mmHg and the PVR cut from 3 to 2 Wood units |
| systemic-mastocytosis | WHO criteria for systemic mastocytosis | WHO 5th edition (Leukemia 2022;36(7):1703) | same | 2026-08-26 | current - the 2022 edition is the latest; it admitted CD30 as an aberrant marker and widened the KIT criterion beyond codon 816 |
| nen-who-grade | WHO classification of neuroendocrine neoplasms | WHO 2022, 5th edition (Endocr Pathol 2022;33(1):115) | same | 2026-08-26 | current — the 2022 classification is the latest; the Ki-67 and mitotic thresholds are unchanged from it |
| wells-pe | Wells score for PE | Wells 2000 (Thromb Haemost 2000;83) | 2019 ESC PE guideline / YEARS algorithm | 2026-06-05 | foundational instrument retained; later work (ESC 2019, YEARS) is an alternative pathway, not a revised Wells score |
| egfr | CKD-EPI creatinine eGFR | CKD-EPI 2021 race-free (NEJM 2021;385) | same | 2026-06-05 | current — the 2021 race-free equation is the latest CKD-EPI |
| nihss | NIH Stroke Scale | Brott 1989 (Stroke 1989;20) | same | 2026-06-05 | foundational instrument, no superseding edition (NIH/NINDS-maintained, public domain) |
| gcs | Glasgow Coma Scale | Teasdale & Jennett 1974 (Lancet 1974) | same | 2026-06-05 | foundational instrument, no superseding edition |
| mini-cog | Mini-Cog | Borson 2000 (Int J Geriatr Psychiatry 2000;15) | same | 2026-06-05 | foundational instrument, no superseding edition |
| lemon | LEMON airway assessment | Reed 2005 (Emerg Med J 2005;22) | same | 2026-06-05 | foundational instrument, no superseding edition |
| fib4 | FIB-4 fibrosis index | Sterling 2006 (Hepatology 2006;43) | same | 2026-06-05 | foundational instrument; DOI added in v54 |
| apri | APRI fibrosis index | Wai 2003 (Hepatology 2003;38) | WHO 2014 HCV endorsement | 2026-06-05 | foundational instrument; WHO 2014 endorses use in resource-limited settings, cutoffs unchanged |
| rox | ROX index | Roca 2019 (AJRCCM 2019;199) | same | 2026-06-05 | foundational instrument, no superseding edition |
| vis | Vasoactive-Inotropic Score | Gaies 2010 (Pediatr Crit Care Med 2010;11) | same | 2026-06-05 | foundational instrument; extends the older Inotropic Score (Wernovsky 1995), attribution split inline in v54 |
| insulin-correction | ADA inpatient glycemic goals (the 1800/1500 ISF rules are rules of thumb, not ADA) | ADA Standards of Care 2024, ch. 16 (Diabetes Care 2024;47(Suppl 1):S295-S306) | ADA Standards of Care 2025 (Diabetes Care 2025;48(Suppl 1)) | 2026-06-06 | REFRESH reviewed (spec-v60 §4): the 2025 annual edition leaves the hospital glycemic targets (140-180 mg/dL general ward; 110-180 mg/dL ICU) and the insulin-sensitivity-factor rules unchanged from the cited 2024 chapter; the fully-paginated 2024 citation is retained over a less-precise 2025 reference per the no-degrade-precision rule. Re-pin pagination at the next quarterly source pull. |
| lab-interpret | mixed reference ranges (ADA 2024; 2018 ACC/AHA cholesterol; ATA 2014) | ADA Standards of Care 2024 | ADA Standards of Care 2025 (Diabetes Care 2025;48(Suppl 1)) | 2026-06-06 | REFRESH reviewed (spec-v60 §4): the ADA-sourced glucose/A1c interpretation bands are unchanged in the 2025 edition; the 2018 cholesterol and ATA 2014 thyroid ranges remain current. No band moves; citation retained. |

## spec-v61 bedside tiles (added 2026-06-06)

`urine-output` matches the guideline-issuer pattern (KDIGO) and is therefore
gate-enforced; the remaining rows are documentation only (their citations are
foundational/society papers that do not match the issuer acronym set), recorded
so a maintainer can see the source was reviewed and deliberately retained.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| urine-output | KDIGO AKI urine-output staging | KDIGO AKI 2012 (Kidney Int Suppl 2012;2) | 2024 KDIGO CKD guideline | 2026-06-06 | current for AKI — the urine-output thresholds (0.5 / 0.3 mL/kg/hr) are unchanged from KDIGO AKI 2012; the 2024 update governs CKD, not AKI staging (same rationale as the kdigo-aki row) |
| gir | Glucose infusion rate target band | Kalhan 1999 (Eur J Clin Nutr 1999;53 Suppl 1) | same | 2026-06-06 | foundational physiologic target; the 4-8 mg/kg/min neonatal band is stable |
| ebv-mabl | Gross maximum allowable blood loss | Gross 1983 (Anesthesiology 1983;58) | same | 2026-06-06 | foundational formula, no superseding edition |
| potassium-deficit | Kruse-Carlson KCl repletion | Kruse 1990 (Arch Intern Med 1990;150) | same | 2026-06-06 | foundational; presented as a coarse planning estimate with the standard repletion-rate caveats |
| magnesium-replacement | Tong-Rude Mg repletion bands | Tong & Rude 2005 (J Intensive Care Med 2005;20) | same | 2026-06-06 | foundational review; banded dose ranges stable |
| calcium-replacement | AHA ACLS calcium for hyperkalemia + elemental Ca content | AHA ACLS 2020 (Panchal, Circulation 2020;142:S366) + USP/product labeling | same | 2026-06-10 | current — the 2020 ACLS hyperkalemia calcium recommendation is unchanged in the 2023 focused update; the 10% gluconate (93 mg/g) vs chloride (273 mg/g) elemental-calcium content is a fixed pharmacology fact |
| rhig-dose | AABB RhIG / FMH dosing | AABB Technical Manual; Sandler 2015 (Transfusion 2015;55) | current AABB Technical Manual | 2026-06-06 | the 30 mL fetal-whole-blood-per-vial and round-up-plus-one conventions are unchanged across AABB editions |
| peds-transfusion-volume | BCSH/New neonatal-pediatric transfusion | New 2016 (Br J Haematol 2016;175) | same | 2026-06-06 | foundational guideline; weight-based volume formula stable |
| iv-osmolarity | ASPEN PN safe-practices osmolarity | Boullata 2014 (JPEN 2014;38) | ASPEN PN Safe Practices (current) | 2026-06-06 | the macronutrient/electrolyte osmolarity estimation and ~900 mOsm/L central-line threshold are unchanged in current ASPEN guidance |
| burn-uop-target | ABA burn-shock resuscitation UOP target | Pham 2008 (J Burn Care Res 2008;29) | same | 2026-06-06 | foundational ABA practice guideline; the 0.5 / 1.0 mL/kg/hr targets are unchanged |
| fluid-balance | Malbrain fluid stewardship overload flag | Malbrain 2018 (Ann Intensive Care 2018;8) | same | 2026-06-06 | foundational; the >10%-of-body-weight cumulative-overload flag is stable |
| carb-insulin-bolus | ADA carbohydrate-counting insulin dosing | ADA Standards of Care 2025 (Diabetes Care 2025;48 Suppl 1) | same | 2026-06-06 | current annual edition; meal-bolus / correction-factor method unchanged. Carries the spec-v60 §4 REFRESH discipline for the next annual update |

## spec-v62 bedside tiles (added 2026-06-09)

`neonatal-feeding-volume` (AAP) and `oxytocin-titration` (ACOG) match the
guideline-issuer pattern and are gate-enforced; the remaining v62 wave-1 tiles
cite ASPEN/SCCM, the FDA label, ISMP safe-practice framing, the enoxaparin US
PI/CHEST, or the Neurocritical Care Society guideline, none of which matches the
issuer acronym set, so they are documentation only. The two converted tiles
(`peds-dose`, `anticoag-reversal`) keep their existing rows above.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| neonatal-feeding-volume | AAP Pediatric Nutrition feeding volume | AAP Pediatric Nutrition (Kleinman & Greer, eds.) | same | 2026-06-09 | current — the 120-180 mL/kg/day term-newborn requirement is stable across editions |
| oxytocin-titration | ACOG Induction of Labor oxytocin titration | ACOG Practice Bulletin (Induction of Labor) | same | 2026-06-09 | current — standard low-dose / high-dose titration regimens unchanged; the tile's core output is a unit conversion, not a dose recommendation |
| icu-nutrition-target | ASPEN/SCCM adult critical-care nutrition | McClave 2016 (JPEN 2016;40(2)) | same | 2026-06-09 | foundational guideline; 25-30 kcal/kg and 1.2-2.0 g/kg targets unchanged (documentation only — does not match the issuer pattern) |
| vte-prophylaxis-dose | Enoxaparin US PI | Lovenox US PI, DailyMed version 33 (May 29, 2026) | same | 2026-10-10 | label re-read (sections 2.2, 2.3 Table 1, 8.9): every dose on the page is the label's, so CHEST 2012 is no longer cited beside it; each result names its section (spec-v1641 row 20) |
| enteral-free-water | ASPEN enteral-nutrition safe practices | Boullata 2017 (JPEN 2017;41(1)) | same | 2026-06-09 | foundational; free-water-fraction arithmetic is stable (documentation only) |

## spec-v62 Part B wave 2 (added 2026-06-10)

`neo-phototherapy` cites the AAP 2022 hyperbilirubinemia CPG and matches the
guideline-issuer pattern, so it is gate-enforced and carries the spec-v60 §4
REFRESH discipline for the next AAP edition. `norepi-equiv` cites the Kotani
2023 / Goradia 2021 scoping reviews (Crit Care / J Crit Care), which do not
match the issuer acronym set, so it is documentation only.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| neo-phototherapy | AAP hyperbilirubinemia phototherapy + exchange thresholds | AAP CPG Kemper 2022 (Pediatrics 150(3)) | same | 2026-06-10 | current — 2022 AAP CPG is the latest edition; phototherapy and exchange-transfusion curves anchored from the published figures (spec-v62 §3.3). Carries the spec-v60 §4 REFRESH discipline for the next AAP edition |
| norepi-equiv | Kotani norepinephrine-equivalent (NEE) score | Kotani 2023 (Crit Care 2023;27:29); Goradia 2021 (J Crit Care 2021;61) | same | 2026-06-10 | proposed-standard conversion factors stable since 2023 (documentation only — does not match the issuer pattern) |

## spec-v86 toxicology decision rules (added 2026-06-16)

First feature spec of the spec-v85 Advanced Clinical Calculators program. The
three sources do not match the guideline-issuer acronym set (EXTRIP, AACT, QJM,
JAMA, Ann Emerg Med are not in the pattern), so these rows are documentation
only, recording that each revisable recommendation (Class B per spec-v85 §6.3)
was reviewed and the edition in force was pinned. `serotonin-toxicity` is a
fixed published decision rule (Class A) with no calendar revision.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| serotonin-toxicity | Hunter Serotonin Toxicity Criteria | Dunkley 2003 (QJM 96(9):635-642) | same | 2026-06-16 | current — fixed published decision rule (Class A); no calendar revision (documentation only — does not match the issuer pattern) |
| salicylate-toxicity | EXTRIP salicylate hemodialysis recommendation | EXTRIP Workgroup 2015 (Ann Emerg Med 66(2):165-181) | same | 2026-06-16 | current — 2015 EXTRIP recommendations are the latest; review on next EXTRIP publication (documentation only — does not match the issuer pattern) |
| toxic-alcohol | AACT methanol / ethylene-glycol fomepizole indication | Barceloux methanol 2002 / ethylene glycol 1999 (J Toxicol Clin Toxicol) | same | 2026-06-16 | current — AACT practice guidelines; osmolar-gap arithmetic (Smithline 1976) is a stable formula (documentation only — does not match the issuer pattern) |

## spec-v87 hemodynamics & ICU physiology (added 2026-06-16)

Second feature spec of the spec-v85 Advanced Clinical Calculators program. Only
`hemodynamic-suite` cites a guideline issuer in the pattern set (ESC), and its
revisable value is the **Class B** ESC/ERS 2022 PVR threshold (PVR > 2 Wood
units defines pre-capillary pulmonary hypertension); review on the next ESC/ERS
pulmonary-hypertension guideline edition. The Swan-Ganz resistance arithmetic
itself is a fixed formula (Class A). `mechanical-power` (Gattinoni 2016 /
Serpa Neto 2018) and `dead-space` (Bohr-Enghoff / Nuckton 2002) are fixed
published equations with no issuer-pattern acronym (Class A; documentation
only) and are recorded here for completeness.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| hemodynamic-suite | ESC/ERS PVR threshold (> 2 Wood units) | 2022 ESC/ERS PH guideline (Eur Heart J 43(38):3618-3731) | same | 2026-06-16 | current — 2022 ESC/ERS is the latest edition; Class B, review on the next ESC/ERS PH guideline. Swan-Ganz resistance arithmetic is a stable formula (Class A) |
| mechanical-power | Gattinoni mechanical-power equation + Serpa Neto 17 J/min association | Gattinoni 2016 (Intensive Care Med 42(10)) / Serpa Neto 2018 (44(11)) | same | 2026-06-16 | current — fixed published equation (Class A); no calendar revision (documentation only — does not match the issuer pattern) |
| dead-space | Bohr-Enghoff Vd/Vt + Nuckton 0.6 ARDS threshold | Nuckton 2002 (N Engl J Med 346(17):1281-1287) | same | 2026-06-16 | current — fixed published equation (Class A); no calendar revision (documentation only — does not match the issuer pattern) |

## spec-v88 endocrine & oncologic emergencies (added 2026-06-16)

Third feature spec of the spec-v85 Advanced Clinical Calculators program. None
of the three citations names a guideline issuer in the check-citations issuer
pattern, so these rows are documentation-only. Two carry revisable thresholds
(Class B per spec-v85 §6.3): the ADA hyperglycemic-crisis diagnostic thresholds
(reconciled to the 2024 ADA/EASD consensus) behind `dka-hhs`, and the FDA
estimated-GFR cap (125 mL/min) behind `calvert-carboplatin`. `tls-cairo-bishop`
is the fixed 2004 Cairo-Bishop definition (Class A). The underlying arithmetic
(effective osmolality, anion gap, the Calvert formula, corrected calcium) is
stable formula in every case.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| dka-hhs | ADA hyperglycemic-crisis diagnostic & DKA-severity thresholds | Kitabchi 2009 (Diabetes Care 32(7)) + 2024 ADA/EASD consensus | same | 2026-06-16 | current — 2024 consensus is the latest; Class B, review on the next ADA/EASD hyperglycemic-crises statement. Osmolality and anion-gap arithmetic are stable formula (Class A) |
| calvert-carboplatin | FDA estimated-GFR cap (125 mL/min) for carboplatin dosing | FDA recommendation 2010 | same | 2026-06-16 | current — the FDA cap recommendation stands; Class B, review on the next FDA carboplatin-labeling update. The Calvert formula (J Clin Oncol 1989;7(11):1748-1756) is a fixed equation (Class A) |
| tls-cairo-bishop | Cairo-Bishop tumor-lysis-syndrome definition & grading | Cairo-Bishop 2004 (Br J Haematol 127(1):3-11) | same | 2026-06-16 | current — fixed published definition (Class A); no calendar revision (documentation only — does not match the issuer pattern) |

## spec-v89 rheumatology, hepatology & perioperative (added 2026-06-16)

Fourth and final feature spec of the spec-v85 Advanced Clinical Calculators
program, closing it (366 -> 379, +13). None of the four citations names a
guideline issuer in the check-citations issuer pattern, so these rows are
documentation-only. Two carry revisable thresholds (Class B per spec-v85 §6.3):
the EULAR DAS28 disease-activity cutoffs behind `das28`, and the ASA Physical
Status 2020 definitions behind `asa-ps`. `kings-college` (O'Grady 1989 + Bernal
2002) and `surgical-apgar` (Gawande 2007) are fixed published rules (Class A).
The underlying arithmetic (the DAS28 formula, the King's College thresholds, the
Surgical Apgar point bands) is stable formula in every case.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| das28 | EULAR DAS28 disease-activity cutoffs (remission/low/moderate/high) | EULAR cutoffs over Prevoo 1995 (Arthritis Rheum 38(1)) / Wells 2009 (Ann Rheum Dis 68(6)) | same | 2026-06-16 | current — EULAR remission < 2.6 / low 3.2 / moderate 5.1 cutoffs stand; Class B, review on the next EULAR RA management update. The DAS28 formula is a fixed equation (Class A) |
| asa-ps | ASA Physical Status definitions & approved examples | ASA 2020 amendment | same | 2026-06-16 | current — the 2020 amendment is the latest; Class B, review on the next ASA Physical Status statement. The descriptor->class mapping and E-modifier rule are stable (Class A) |
| kings-college | King's College Criteria (acetaminophen pathway) + Bernal lactate modification | O'Grady 1989 (Gastroenterology 97(2)) + Bernal 2002 (Lancet 359(9306)) | same | 2026-06-16 | current — fixed published rule (Class A); no calendar revision (documentation only — does not match the issuer pattern) |
| surgical-apgar | Surgical Apgar Score point bands & risk gradient | Gawande 2007 (J Am Coll Surg 204(2)) + Regenbogen 2009 (Arch Surg 144(1)) | same | 2026-06-16 | current — fixed published score (Class A); no calendar revision (documentation only — does not match the issuer pattern) |

## spec-v90 cardiology & ECG (added 2026-06-16)

First feature spec of Wave 2 of the spec-v85 Advanced Clinical Calculators
program (catalog 379 to 385, +6). Five of the six computations are Class A
fixed instruments whose citations do not match the check-citations issuer
pattern and carry no row: `ecg-axis` (hexaxial geometry), `lvh-criteria`
(Sokolow-Lyon 1949 + Cornell 1985 voltage thresholds), `timi-stemi` (Morrow
2000 point weights / mortality bands), `duke-treadmill` (Mark 1987 coefficients
/ bands), and `cardiac-power-output` (the fixed conversion divisor 451 watts).
One computation is Class B: the
`aortic-valve-area` severity cutoffs follow the revisable ASE/EACVI 2017
echo-assessment recommendations and the 2020 ACC/AHA valvular guideline, so it
carries the row below (its citation also matches the ACC/AHA issuer pattern, so
the row is gate-required). Cadence is on-publication: re-verify when the next
ASE/EACVI echo-assessment update or ACC/AHA valvular guideline publishes.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| aortic-valve-area | Aortic-stenosis severity cutoffs (mild/moderate/severe AVA + dimensionless index) | ASE/EACVI 2017 (J Am Soc Echocardiogr 30(4)) + 2020 ACC/AHA valvular guideline (Circulation 2021;143(5)) | same | 2026-06-16 | current — the 2017 ASE/EACVI recommendations and the 2020 ACC/AHA guideline are the latest; Class B, review on-publication of the next echo-assessment update. The continuity equation (pi.(d/2)^2.VTI ratio) is fixed formula (Class A) |

## spec-v91 pulmonary function & chronic respiratory disease (added 2026-06-16)

Wave 2 of the spec-v85 Advanced Clinical Calculators program adds five pulmonary
computations. Three are Class A fixed instruments whose citations do not match
the check-citations issuer pattern and carry no row: `bode-index` (Celli 2004
point weights / 4-year survival quartiles), `gap-ipf` (Ley 2012 point weights /
stage mortality), and `mmrc-dyspnea` (the Bestall 1999 five-grade scale). Two are
Class B revisable-guideline thresholds and carry the rows below for the §6.3
cadence job (`scripts/check-citation-cadence.mjs`), which warns -- never blocks --
when an `accessed` date ages past the stated cadence. `gold-spirometry` cites the
GOLD report, which republishes annually; `predicted-spirometry` cites GLI-2012,
whose next edition is event-driven (on-publication). Neither citation matches the
gate-required issuer pattern, so the rows are maintenance-driven, not gate-forced.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| gold-spirometry | GOLD spirometric classification of COPD (FEV1/FVC < 0.70 + FEV1 %predicted grade cut-points) | GOLD 2024 Report | same | 2026-06-16 | current -- the 2024 Report is the latest; Class B, review annual (GOLD republishes each year). The < 0.70 fixed ratio and the 80/50/30 grade edges are stable across recent editions |
| gold-abe | GOLD ABE assessment tool (mMRC >= 2 / CAT >= 10 symptom split; >= 2 moderate or >= 1 hospitalized exacerbation -> group E) | GOLD 2025 Report | same | 2026-07-15 | current -- Class B, review annual (GOLD republishes each year). The ABE tool and its cut-points have been stable across the 2023 (which introduced it), 2024, and 2025 Reports; GOLD is not in the check-citations issuer pattern, so this row is maintenance-driven, not gate-forced |
| predicted-spirometry | GLI-2012 spirometry reference equations (predicted FEV1/FVC/ratio + LLN) | GLI-2012 (Quanjer ERJ 40(6)) | same | 2026-06-16 | current -- GLI-2012 is the reference standard; Class B, review on-publication of the next GLI reference-equation update. The LMS model form is fixed (Class A) |

## spec-v92 nephrology (added 2026-06-16)

Wave 2 of the spec-v85 Advanced Clinical Calculators program adds five nephrology
computations. Four are Class A fixed instruments whose citations do not match the
check-citations issuer pattern and carry no row: `uacr-upcr` (the ratio math and
the albuminuria cutoffs, which reference the `ckd-staging` row below rather than
duplicating it), `ktv-urr` (the Daugirdas second-generation Kt/V and the URR
percentage), `mehran-cin` (the 2004 Mehran point weights and bands), and
`ckd-epi-cystatin` (the fixed 2021 CKD-EPI coefficients). One is a Class B
revisable-guideline threshold and carries the row below for the §6.3 cadence job
(`scripts/check-citation-cadence.mjs`), which warns -- never blocks -- when an
`accessed` date ages past the stated cadence. `ckd-staging` cites the KDIGO CKD
guideline; its citation also matches the gate-required issuer pattern (KDIGO), so
the row is gate-required. Cadence is on-publication: re-verify when the next KDIGO
CKD edition publishes.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| ckd-staging | KDIGO CKD G x A risk classification (GFR G1-G5 x albuminuria A1-A3 heat-map cells) | KDIGO 2024 CKD guideline (Kidney Int 105(4S)) | same | 2026-06-16 | current -- the 2024 edition is the latest; Class B, review on-publication of the next KDIGO CKD guideline. The G/A category cut-points are stable across the 2012 and 2024 editions |

## spec-v98 pediatrics (added 2026-06-17)

Wave 2 of the spec-v85 Advanced Clinical Calculators program adds four pediatric
decision rules. Three are Class A fixed instruments whose citations do not match
the check-citations issuer pattern and carry no row: `kocher-criteria` (the Kocher
1999 four-predictor probabilities), `pim3` (the Straney 2013 logistic
coefficients), and `catch-head` (the CATCH high/medium-risk factor lists). One is
Class B and carries the row below for the §6.3 cadence job
(`scripts/check-citation-cadence.mjs`), which warns -- never blocks -- when an
`accessed` date ages past the stated cadence. `kawasaki-criteria` cites the AHA
scientific statement; cadence is on-publication: re-verify when the next AHA
Kawasaki statement publishes.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| kawasaki-criteria | Kawasaki disease diagnostic criteria (classic + incomplete-Kawasaki algorithm) | AHA scientific statement (McCrindle 2017, Circulation 135(17)) | same | 2026-06-17 | current -- the 2017 AHA statement is the latest; Class B, review on-publication of the next AHA Kawasaki statement. The classic 5-feature criteria and the incomplete-KD algorithm branches are stable |

## spec-v99 ID, critical-care & burns (added 2026-06-17)

Final feature spec of Wave 2 of the spec-v85 Advanced Clinical Calculators
program. Three are Class A fixed instruments whose citations do not match the
check-citations issuer pattern and carry no row: `pitt-bacteremia` (the Paterson
2004 point form), `saps-ii` (the Le Gall 1993 band table and logistic constants),
and `lund-browder` (the 1944 age-adjusted region table). Two are Class B and carry
the rows below for the §6.3 cadence job. `duke-endocarditis` cites the 2023
Duke-ISCVID criteria; `refeeding-risk` cites NICE CG32, whose citation also matches
the gate-required issuer pattern (NICE), so that row is gate-required. Both cadences
are on-publication.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| duke-endocarditis | Modified Duke criteria for infective endocarditis (definite/possible/rejected thresholds) | 2023 Duke-ISCVID (Fowler 2023, Clin Infect Dis 77(4)) | same | 2026-06-17 | current -- the 2023 Duke-ISCVID revision is the latest; Class B, review on-publication of the next Duke-ISCVID update. The major/minor counting thresholds are stable |
| refeeding-risk | NICE refeeding-syndrome risk stratification (major/minor criteria) | NICE CG32 (2006, updated 2017) | same | 2026-06-17 | current -- CG32 with the 2017 update is the latest; Class B, review on-publication of the next NICE nutrition-support update. The BMI / weight-loss / intake / electrolyte criteria are stable |
| jones-criteria | AHA revised Jones criteria for acute rheumatic fever (risk-stratified major/minor; initial/recurrent thresholds) | 2015 AHA (Gewitz 2015, Circulation 131(20)) | same | 2026-07-15 | current -- the 2015 AHA revision is the latest; Class B, review on-publication of the next AHA Jones-criteria update. The risk-tier major/minor definitions and 2-major / 1-major-plus-2-minor thresholds are stable |

## spec-v101 AF stroke-risk & QT-prolongation (added 2026-06-18)

First feature spec of Wave 1 of the spec-v100 MDCalc Parity Completion program.
Three are Class A fixed instruments whose citations name the journal and authors
(not a society) and do not match the check-citations issuer pattern, so they carry
no row: `chads2` (the Gage 2001 point weights and NRAF stroke-rate table),
`atria-stroke` (the Singer 2013 dual age-column point table), and `tisdale-qtc`
(the Tisdale 2013 risk-factor weights). Two are Class B and carry the rows below
for the §6.3 cadence job (`scripts/check-citation-cadence.mjs`). `cha2ds2-va` cites
the 2024 ESC AF guideline, whose citation also matches the gate-required issuer
pattern (ESC), so that row is gate-required; `chads-65` cites the 2020 CCS/CHRS AF
guideline. Both cadences are on-publication.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| cha2ds2-va | CHA2DS2-VA atrial-fibrillation stroke-risk score (sex point removed) | 2024 ESC AF guideline (Van Gelder 2024, Eur Heart J 45(36)) | same | 2026-06-18 | current -- the 2024 ESC AF guideline is the latest; Class B, review on-publication of the next ESC AF guideline. The component weights and the score >= 2 anticoagulation framing are stable |
| chads-65 | CHADS-65 Canadian anticoagulation pathway (sequential age-65 gate) | 2020 CCS/CHRS AF guideline (Andrade 2020, Can J Cardiol 36(12)) | same | 2026-06-18 | current -- the 2020 CCS comprehensive AF guideline is the latest; Class B, review on-publication of the next CCS AF guideline update. The age-65 and CHADS2-factor gate sequence is stable |

## spec-v102 heart failure & cardiogenic shock (added 2026-06-18)

First Wave-1 HF feature spec of the spec-v100 MDCalc Parity Completion program.
Three are Class A fixed instruments whose citations name the journal and authors
(not a society) and do not match the check-citations issuer pattern, so they carry
no row: `maggic` (the Pocock 2013 integer-point tables and 0-50 mortality lookup),
`h2fpef` (the Reddy 2018 six-item point model), and `cardshock-score` (the Harjola
2015 nine-point model and band mortality rates). One is Class B and carries the row
below for the §6.3 cadence job: `hfa-peff` cites the 2019 ESC Heart Failure
Association HFA-PEFF algorithm, whose citation also matches the gate-required issuer
pattern (ESC). Cadence is on-publication. (The fifth proposed tile, `gwtg-hf`, is
DEFERRED -- its per-band point table could not be verified from a primary source;
see docs/spec-v102.md -- so it carries neither a tile nor a row yet.)

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| hfa-peff | HFA-PEFF diagnostic score for HFpEF (functional / morphological / biomarker domains) | 2019 ESC HFA algorithm (Pieske 2019, Eur Heart J 40(40)) | same | 2026-06-18 | current -- the 2019 HFA-PEFF consensus is the latest; Class B, review on-publication of the next ESC Heart Failure Association HFpEF-diagnosis update. The domain criteria and the 5/2-4/1 verdict thresholds are stable |

## spec-v103 CV risk & prevention engines (added 2026-06-18)

First Wave-1 cardiovascular-risk feature spec of the spec-v100 MDCalc Parity
Completion program. Four are Class A fixed-coefficient / fixed-identity
instruments whose citations name the journal and authors (not a society) and do
not match the check-citations issuer pattern, so they carry no row: `mesa-chd`
(the McClelland 2015 penalized-Cox betas and baseline survivals), `framingham-cvd`
(the D'Agostino 2008 sex-specific Cox coefficients + vascular-age reference
profile), `reynolds-risk` (the Ridker 2007/2008 women's and men's coefficients),
and `non-hdl-remnant` (the Varbo 2013 arithmetic identity). Two are Class B and
carry the rows below for the §6.3 cadence job: `score2` and `score2-op` cite the
2021 ESC SCORE2 / SCORE2-OP algorithms, whose region calibration tables are
recalibrated on a calendar and whose citations match the gate-required issuer
pattern (ESC). Cadence is on-publication (region recalibration).

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| score2 | SCORE2 10-year cardiovascular-risk algorithm (age 40-69, four European risk regions) | 2021 ESC SCORE2 (SCORE2 working group, Eur Heart J 42(25):2439) | same | 2026-06-18 | current -- the 2021 ESC SCORE2 algorithm is the latest; Class B, review on-publication of the next ESC region recalibration. The sex-specific betas, baseline survivals, and per-region scale1/scale2 pairs are the published values |
| score2-op | SCORE2-OP 10-year cardiovascular-risk algorithm (age >= 70, four European risk regions) | 2021 ESC SCORE2-OP (SCORE2-OP working group, Eur Heart J 42(25):2455) | same | 2026-06-18 | current -- the 2021 ESC SCORE2-OP algorithm is the latest; Class B, review on-publication of the next ESC region recalibration. The sex-specific betas, baseline survivals/means, and per-region scale1/scale2 pairs are the published values |
| score2-diabetes | SCORE2-Diabetes 10-year cardiovascular-risk algorithm (type 2 diabetes, age 40-69, four European risk regions) | 2023 ESC SCORE2-Diabetes (SCORE2-Diabetes working group, Eur Heart J 44(28):2544) | same | 2026-12-14 | current -- the 2023 ESC SCORE2-Diabetes algorithm is the latest; coefficients from the authors' calculator spreadsheet (spec-v1988); Class B, review on-publication of the next ESC diabetes recalibration. |
| who-cvd-risk | WHO cardiovascular disease risk, laboratory-based model (21 GBD regions, ages 40-80) | 2019 WHO CVD risk charts (WHO CVD Risk Chart Working Group, Lancet Glob Health 7(10):e1332), GBD 2017 region recalibration as in the 2020 HEARTS risk-based CVD management charts | same | 2026-12-14 | current -- the 2019 model with the authors' GBD 2017 recalibration is the latest WHO has published; reproduces all 21 printed laboratory charts (spec-v2001); Class B, review on-publication of a WHO recalibration. |
| who-cvd-risk-nonlab | WHO cardiovascular disease risk, non-laboratory-based model (BMI; 21 GBD regions, ages 40-80) | 2019 WHO CVD risk charts (WHO CVD Risk Chart Working Group, Lancet Glob Health 7(10):e1332), GBD 2017 region recalibration as in the 2020 HEARTS risk-based CVD management charts | same | 2026-12-14 | current -- the 2019 model with the authors' GBD 2017 recalibration is the latest WHO has published; reproduces all 21 printed non-laboratory charts (spec-v2002); Class B, review on-publication of a WHO recalibration. |

## spec-v105 vascular & cardiac-surgery instruments (added 2026-06-18)

Closing Wave-1 feature spec of the spec-v100 MDCalc Parity Completion program.
Two of the four tiles are Class A fixed-coefficient instruments whose citations
name the journal and authors (not a society) and do not match the check-citations
issuer pattern, so they carry no row: `abi` (the Aboyans 2012 ratio + fixed PAD
bands) and `euroscore2` (the Nashef 2012 EJCTS Table 6 multivariate logistic
coefficients). The two below are Class B reporting/classification standards from
the Society for Vascular Surgery; neither citation matches the issuer acronym set,
so the rows are documentation only, but both are cadence-tracked (on-publication)
for the §6.3 job. They record that the edition in force was reviewed and
deliberately retained, not missed.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| rutherford-fontaine | Rutherford category / Fontaine stage PAD classification | Rutherford 1997 revised reporting standards (J Vasc Surg 26(3):517-538) | same | 2026-06-18 | current -- the 1997 revised reporting standards are the canonical Rutherford/Fontaine mapping; Class B, review on-publication of the next SVS reporting-standards revision. The category 0-6 and stage I-IV definitions are stable (documentation only -- does not match the issuer pattern) |
| wifi | SVS WIfI lower-extremity threatened-limb classification (Wound / Ischemia / foot Infection) | Mills 2014 expert-panel amputation-risk table (J Vasc Surg 59(1):220-234) | same | 2026-06-18 | current -- the 2014 Mills WIfI consensus is the latest; Class B, review on-publication of the next SVS WIfI update. The 64-cell amputation-risk stage grid is the published expert-panel table (documentation only -- does not match the issuer pattern) |

## spec-v109 trauma-classification & soft-tissue-infection instruments (added 2026-06-18)

Fourth Wave-2 feature spec of the spec-v100 MDCalc Parity Completion program.
Three of the five tiles are Class A fixed-criteria instruments whose citations
name the journal and authors and do not match the check-citations issuer pattern,
so they carry no row: `mangled-extremity` (the Johansen 1990 MESS point set),
`lrinec` (the Wong 2004 6-lab bands), and `alt-70` (the Raff 2017 4-item score).
The two below are Class B classification standards. Neither citation matches the
issuer acronym set (J Trauma Acute Care Surg, named authors / the AAST committee),
so the rows are documentation only, but both are cadence-tracked (on-publication)
for the §6.3 job. They record that the edition in force was reviewed and
deliberately retained, not missed.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| denver-bcvi | Expanded Denver Criteria for blunt-cerebrovascular-injury (BCVI) CT-angiography screening | Burlew 2012 expanded screening criteria (J Trauma Acute Care Surg 72(2):330-337) | same | 2026-06-18 | current -- the 2012 Burlew expanded Denver criteria are the canonical BCVI screening set; Class B, review on-publication of the next EAST/society screening-criteria revision. The six signs/symptoms and six high-energy-mechanism risk factors are the published items (documentation only -- does not match the issuer pattern) |
| aast-organ-injury | AAST solid-organ injury scale (spleen / liver / kidney), 2018 revision | Kozar 2018 OIS update (J Trauma Acute Care Surg 85(6):1119-1122) | same | 2026-06-18 | current -- the 2018 AAST update is the latest spleen/liver/kidney OIS; Class B, review on-publication of the next AAST revision. The grade I-V thresholds and the 2018 contained-vs-extending vascular rule are the published Tables 1-3 values (documentation only -- does not match the issuer pattern) |

## spec-v110 toxicology dosing & dialysis-decision tools (added 2026-06-18)

Fifth Wave-2 feature spec of the spec-v100 MDCalc Parity Completion program.
Four of the five tiles are Class A fixed-formula dosing instruments whose
citations name the journal and authors and do not match the check-citations
issuer pattern, so they carry no row: `digifab-dosing` (the Smith 1982 /
product-label body-burden vial formulas), `nac-dosing` (the Prescott 1979 /
Bateman 2014 weight-based bag doses), `hiet-dosing` (the Engebretsen 2011
bolus + infusion), and `tca-bicarbonate` (the Boehnert 1985 QRS thresholds and
the 1-2 mEq/kg bicarbonate target). The tile below is Class B: the EXTRIP
workgroup recommendations are revisable, so the row records the edition in force
and an on-publication review cadence for the check-citation-cadence warn-job.
The citation names the journal and authors and does not match the issuer
acronym set, so the row is documentation only, not gate-forced.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| lithium-extrip | Lithium extracorporeal-treatment (ECTR / dialysis) decision tree | Decker 2015 EXTRIP workgroup recommendations (Clin J Am Soc Nephrol 10(5):875-887) | same | 2026-06-18 | current -- the 2015 EXTRIP lithium recommendations are the latest workgroup consensus; Class B, review on-publication of the next EXTRIP update. The recommended / suggested decision limbs (life-threatening features, renal impairment with level above 4.0, level above 5.0, confusion, slow clearance) are the published recommendations (documentation only -- does not match the issuer pattern) |
| szpilman-drowning | Szpilman drowning severity classification (grades 1-6 plus rescue / dead) | Szpilman 1997 classification (Chest 112(3):660-665, from 1,831 cases) | same | 2026-06-19 | current -- the 1997 Szpilman classification remains the reference drowning-severity grading; Class B, review on-publication of the next revision. The grade decision limbs (cough, auscultation, pulmonary edema, hypotension, respiratory / cardiac arrest) and the original-series mortality are the published classification (documentation only -- does not match the issuer pattern) |

## spec-v114 COPD/bronchiectasis exacerbation & sleep (added 2026-06-19)

Third feature spec of Wave 3 of the spec-v100 MDCalc Parity Completion program.
Five of the six tiles are Class A fixed-point-weight instruments whose citations
name the journal and authors (not a society) and do not match the check-citations
issuer pattern, so they carry no row: `decaf-score` (the Steer 2012 five-item
table and band mortality), `bap-65` (the Tabak 2009 class-from-count structure
and per-class outcomes), `bronchiectasis-bsi` (the Chalmers 2014 nine-item
weighted table), `faced-bronchiectasis` (the Martinez-Garcia 2014 five-item
score), and `nosas-score` (the Marti-Soler 2016 point table). The tile below is
Class B: the AASM apnea-hypopnea severity criteria are revisable, so the row
records the edition in force and an on-publication review cadence for the
check-citation-cadence warn-job. The citation names the society and the journal
but does not match the issuer acronym set (AASM is not in the pattern), so the
row is documentation only, not gate-forced.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| ahi-odi-severity | AASM apnea-hypopnea-index obstructive-sleep-apnea severity bands (normal/mild/moderate/severe) + 3%-vs-4% ODI desaturation criterion | 1999 AASM Task Force "Chicago Criteria" (Sleep 22(5):667-689); AASM scoring-manual v2.0 (2012) recommended-hypopnea revision | same | 2026-06-19 | current -- the 1999 AASM severity bands remain the reference OSA classification and the 2012 v2.0 manual's 3%-or-arousal recommended hypopnea rule (vs the 4% CMS-acceptable rule) is the latest scoring revision; Class B, review on-publication of the next AASM scoring-manual update. The < 5 / 5-15 / 15-30 / >= 30 events-per-hour cut-points are stable (documentation only -- does not match the issuer pattern) |
| fleischner-2017 | Fleischner Society follow-up matrix for incidental pulmonary nodules (solid / part-solid / ground-glass x size x single-or-multiple x risk) | 2017 Fleischner Society guidelines (MacMahon H, et al, Radiology 284(1):228-243) | same | 2026-06-19 | current -- the 2017 edition is the in-force Fleischner Society guidance for incidental nodules; Class B, review on-publication of the next Fleischner Society update. The citation names the society and the journal but does not match the issuer acronym set (Fleischner is not in the pattern), so the row is documentation only, not gate-forced |
| aspects | Alberta Stroke Program Early CT Score: 10 MCA-territory regions (caudate, lentiform, internal capsule, insula, M1-M6), one point subtracted per region with early ischemic change, dichotomized at <= 7 | Barber PA, et al, Lancet 2000;355(9216):1670-1674 (the 10-region topographic convention) | same | 2026-06-19 | current -- the 10-region ASPECTS read remains the reference topographic CT score for hyperacute MCA-territory ischemia; the reperfusion-eligibility threshold applied to the score is set by evolving reperfusion guidelines, not by the score itself, so the tile reports the score and its source dichotomy only. Class B, review on-publication of the next reperfusion-guideline revision. The citation names the journal and authors but does not match the issuer acronym set, so the row is documentation only, not gate-forced |

## spec-v119 prehospital LVO triage & cerebrovascular diagnosis (added 2026-06-19)

`cpsss`, `fast-ed`, and `cvt-risk` are Class A (fixed point weights; each citation
names the journal and authors, not an issuing society, so none matches the issuer
pattern) and carry no row. `boston-caa` (the Boston Criteria version 2.0 for
cerebral amyloid angiopathy) is Class B -- a revisable consensus diagnostic
definition -- so it records the version in force (v2.0, 2022), the accessed date,
and an on-publication review cadence for the check-citation-cadence warn-job. The
citation names the journal but does not match the issuer acronym set (Boston is
not in the pattern), so the row is documentation only, not gate-forced.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| boston-caa | Boston Criteria for cerebral amyloid angiopathy diagnostic certainty (definite / probable-with-pathology / probable / possible), with the v2.0 non-hemorrhagic white-matter features (centrum-semiovale enlarged perivascular spaces, white-matter-hyperintensity multispot) | version 2.0 (Charidimou A, et al, Lancet Neurol 2022;21(8):714-725) | same | 2026-06-19 | current -- version 2.0 is the in-force Boston criteria edition and the first to add the non-hemorrhagic white-matter features; Class B, review on-publication of the next Boston-criteria revision. The citation names the journal and authors but does not match the issuer acronym set, so the row is documentation only, not gate-forced |

## spec-v126 GI disease activity & pancreatitis severity (added 2026-06-20)

The five activity/severity instruments (cdai-crohns, uceis, ses-cd, haps,
ctsi-balthazar) are Class A fixed published weights/scales and are documentation
only via their own audit logs (their citations name journals + authors, not an
issuer acronym). The one Class B tile is `modified-marshall`: the Revised Atlanta
organ-failure definition is a revisable international-consensus standard, so it
records the version in force (2012 Revised Atlanta), the accessed date, and an
on-publication review cadence for the check-citation-cadence warn-job. The citation
names the working group and journal but does not match the issuer acronym set
(Atlanta Working Group is not in the pattern), so the row is documentation only, not
gate-forced.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| modified-marshall | Modified Marshall organ-dysfunction score (respiratory / renal / cardiovascular, each 0-4; organ failure at >= 2) used in the Revised Atlanta acute-pancreatitis severity classification | 2012 Revised Atlanta (Banks PA, et al, Gut 2013;62(1):102-111) | same | 2026-06-20 | current -- the 2012 Revised Atlanta classification is the in-force definition of organ failure in acute pancreatitis; Class B, review on-publication of the next Atlanta-classification revision. The per-organ thresholds (PaO2/FiO2, creatinine, SBP/fluid/pH) are stable; the citation names the working group and journal but does not match the issuer acronym set, so the row is documentation only, not gate-forced |
| myeloma-r-iss | Revised International Staging System (R-ISS) for multiple myeloma — ISS stage + serum LDH + high-risk iFISH (del(17p), t(4;14), t(14;16)) → stage I-III | 2015 R-ISS (Palumbo A, et al; International Myeloma Working Group, J Clin Oncol 2015;33(26):2863-2869) | same | 2026-06-20 | current — the 2015 R-ISS is the in-force IMWG staging definition; Class B, review on-publication of the next IMWG staging revision (e.g. wider R2-ISS adoption). The citation names the working group and journal but does not match the issuer acronym set, so the row is documentation only, not gate-forced |

## spec-v136 endocrine & metabolic indices (added 2026-06-21)

The three insulin-resistance surrogates (homa-ir, quicki, tyg-index) and the
osteoporosis DXA pre-screen (osteoporosis-prescreen) are Class A fixed published
formulas / point tables, documentation only via their own audit logs (their
citations name journals + authors, not an issuer acronym). The one Class B tile is
`metabolic-syndrome`: the Harmonized 2009 / IDF 2006 definitions are revisable
international-consensus statements, so it records the editions in force, the accessed
date, and an on-publication review cadence for the check-citation-cadence warn-job.
The citation names *Circulation* + authors and the IDF; "IDF" is not in the
check-citations issuer acronym set (which carries IDSA, not IDF), so the row is
documentation only, not gate-forced.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| metabolic-syndrome | Metabolic syndrome diagnostic criteria — elevated waist (population/sex cut-point), TG >= 150, HDL < 40 (M)/< 50 (F), BP >= 130/85, glucose >= 100 (each or-on-treatment); Harmonized = any 3 of 5, IDF = central obesity + any 2 | 2009 Harmonized joint interim statement (Alberti KGMM, et al, Circulation 2009;120(16):1640-1645) + IDF 2006 | same | 2026-06-21 | current — the 2009 Harmonized statement reconciling ATP III / IDF / AHA-NHLBI is the in-force consensus definition; Class B, review on-publication of the next harmonizing statement or IDF revision. The five thresholds and the any-3-of-5 / central-obesity-required rules are stable; the citation names the journal + authors and the IDF, which is not in the issuer acronym set, so the row is documentation only, not gate-forced |

## spec-v138 obstetrics & maternal-fetal medicine (added 2026-06-22)

Four of the six Wave-7-opener tiles are Class A fixed published models /
coefficients, documentation only via their own audit logs (their citations name
journals + authors, not an issuer acronym): `hadlock-efw` (Hadlock 1985 four-
parameter regression), `fullpiers` (von Dadelszen 2011 logistic model),
`minipiers` (Payne 2014 logistic model), and `barnhart-hcg` (Barnhart 2004
minimal-rise threshold). The two Class B tiles are `afi` and `iom-gwg`: their
clinical thresholds / ranges are ACOG-aligned and revisable, so each records the
edition in force, the accessed date, and an on-publication review cadence for the
check-citation-cadence warn-job. Both citations name ACOG, which is in the
check-citations issuer acronym set, so these rows are gate-forced.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| afi | Amniotic Fluid Index oligo/poly thresholds — oligohydramnios < 5 cm, polyhydramnios > 24 cm over the four-quadrant deepest-vertical-pocket sum | Moore & Cayle 1990 method (Am J Obstet Gynecol 162(5):1168-1173) + current ACOG oligo/poly cut-points | same | 2026-06-22 | current — the < 5 cm oligohydramnios and > 24 cm polyhydramnios cut-points are the in-force ACOG-aligned thresholds (some references use > 25 cm for polyhydramnios, noted in the tile); Class B, review on-publication of the next ACOG antenatal-surveillance update. The four-quadrant summation method is fixed |
| iom-gwg | IOM gestational weight-gain ranges by pre-pregnancy BMI category (singleton + provisional twin) and 2nd/3rd-trimester weekly rates | IOM 2009 "Weight Gain During Pregnancy: Reexamining the Guidelines" (carried in ACOG Committee Opinion 548) | same | 2026-06-22 | current — the 2009 IOM ranges (underweight 28-40, normal 25-35, overweight 15-25, obese 11-20 lb singleton) remain the in-force recommendation carried by ACOG CO 548; Class B, review on-publication of the next IOM/ACOG revision |

## spec-v139 gynecology decision rules (added 2026-06-22)

Four of the six Wave-7 gynecology tiles are Class A fixed published models /
coefficients, documentation only via their own audit logs: `flamm-vbac` (Flamm &
Geiger 1997 admission point weights and success bands), `rmi-ovarian` (the Jacobs
1990 / Tingulstad U×M×CA-125 scaling), `iota-simple-rules` (the Timmerman 2008
B/M descriptor set), and `popq-staging` (the Bump 1996 leading-edge stage rule).
The two Class B tiles are `roma-ovarian` and `rotterdam-pcos`: their cut-point /
diagnostic-criteria definitions are revisable, so each records the edition in
force, the accessed date, and an on-publication review cadence for the
check-citation-cadence warn-job. Their citations name a journal + authors and the
ESHRE/ASRM consensus group, none of which is in the check-citations issuer
acronym set, so these two rows are documentation only, not gate-forced.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| roma-ovarian | ROMA high-risk cut-points — about 13.1% premenopausal and 27.7% postmenopausal — over the Moore 2009 logistic predictive index (PI with ln(HE4) + ln(CA-125) terms) | Moore 2009 (Gynecol Oncol 112(1):40-46), Architect-platform cut-points | same | 2026-06-22 | current — the predictive-index coefficients are fixed (Moore 2009); the high-risk cut-point is assay-platform dependent and the tile says so, so Class B, review on-publication of the next platform-specific cut-point validation. The logistic form is fixed |
| rotterdam-pcos | Rotterdam two-of-three PCOS criteria — oligo/anovulation, hyperandrogenism, polycystic ovarian morphology — after exclusion of mimics | 2003 Rotterdam ESHRE/ASRM consensus (Hum Reprod 2004;19(1):41-47) | same | 2026-06-22 | current — the revised 2003 Rotterdam criteria remain the in-force consensus definition carried by ESHRE/ASRM; Class B, review on-publication of the next ESHRE/ASRM PCOS consensus revision. The two-of-three rule and the three features are stable |

## spec-v141 pediatric growth z-scores (added 2026-06-23)

Both growth-percentile instruments added this wave are **Class A** — their L/M/S tables are
**fixed, frozen historical reference standards** (the CDC 2000 growth charts and
the WHO 2006 Child Growth Standards), transcribed verbatim into
`lib/growth-lms-data.js`. No revision is expected: the CDC 2000 set is the
published U.S. reference and the WHO 2006 standard is the published international
standard; neither is reissued on a cadence. These rows exist only because the
citations name "CDC" / "WHO", which the check-citations issuer-acronym set
matches (gate-forced, like the v138 ACOG rows) — they are documentation, not a
signal that the coefficients drift. The other two v141 instruments, `mid-parental-height`
(Tanner 1970) and `corrected-age` (AAP/Engle 2004), carry no issuer acronym and
need no row.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| peds-bmi-percentile | CDC BMI-for-age L/M/S table (ages 24-240.5 mo, by sex) feeding the z = ((BMI/M)^L − 1)/(L·S) transform | 2000 CDC growth charts (Kuczmarski 2002, Vital Health Stat 11(246)), CDC NCHS LMS data files | same | 2026-06-23 | current — the 2000 CDC LMS coefficients are a fixed historical reference standard, not reissued on a cadence; Class A, no update expected. Row is gate-forced by the "CDC" acronym in the citation, not by any drift risk |
| who-growth-zscore | WHO weight-for-age and length-for-age L/M/S tables (birth-24 mo, by sex) feeding the LMS z-transform (length uses L = 1) | WHO 2006 Child Growth Standards (WHO MGRS, Acta Paediatr Suppl 2006;450), CDC NCHS WHO data files | same | 2026-06-23 | current — the WHO 2006 LMS coefficients are a fixed international reference standard, not reissued on a cadence; Class A, no update expected. Row is gate-forced by the "WHO" acronym in the citation, not by any drift risk |
| cdc-stature-for-age | CDC stature-for-age L/M/S table (ages 24-240 mo, by sex) feeding the z = ((height/M)^L − 1)/(L·S) transform | 2000 CDC growth charts (Kuczmarski 2002, Vital Health Stat 11(246)), CDC NCHS statage.csv | same | 2026-06-29 | current — the 2000 CDC LMS coefficients are a fixed historical reference standard, not reissued on a cadence; Class A, no update expected. Verbatim-parsed and cross-verified against the file's own published percentile columns (spec-v97). Row is gate-forced by the "CDC" acronym in the citation, not by any drift risk |
| cdc-weight-for-age | CDC weight-for-age L/M/S table (ages 24-240 mo, by sex) feeding the z = ((weight/M)^L − 1)/(L·S) transform | 2000 CDC growth charts (Kuczmarski 2002, Vital Health Stat 11(246)), CDC NCHS wtage.csv | same | 2026-06-29 | current — the 2000 CDC LMS coefficients are a fixed historical reference standard, not reissued on a cadence; Class A, no update expected. Verbatim-parsed and cross-verified against the file's own published percentile columns (spec-v97). Row is gate-forced by the "CDC" acronym in the citation, not by any drift risk |
| chair-stand-30s | CDC STEADI 30-Second Chair Stand below-average age/sex norms | CDC STEADI toolkit (current edition); Jones 1999 (Res Q Exerc Sport 70(2)) | same | 2026-06-29 | current — the STEADI below-average cut-points (ages 60-94, by sex) are a fixed reference table; re-fetched and cross-verified (spec-v97). Row is gate-forced by the "CDC" acronym in the citation. spec-v176 |
| four-stage-balance | CDC STEADI 4-Stage Balance Test (full-tandem ≥10 s flag) | CDC STEADI toolkit (current edition) | same | 2026-06-29 | current — the four progressive stances and the 10-second full-tandem cut are stable STEADI content; re-verified (spec-v97). Row is gate-forced by the "CDC" acronym in the citation. spec-v176 |
| steadi-algorithm | CDC STEADI fall-risk screening algorithm (low/moderate/high pathway) | CDC STEADI algorithm (current edition); Stevens & Phelan 2013 (Health Promot Pract 14(5)) | same | 2026-06-29 | current — the screen-then-stratify pathway logic is stable STEADI content; re-verified (spec-v97). Row is gate-forced by the "CDC" acronym in the citation. spec-v176 |

## spec-v144 orthopedic fracture classifications (added 2026-06-23)

Five of the six fracture-classification instruments added this wave are **Class A** —
fixed published classifications cited by journal and authors (Gustilo-Anderson,
Garden, Schatzker, Salter-Harris, Neer), with no calendar revision and no issuer
acronym, so they need no row. The sixth, `weber-ankle`, is **Class B**: its source
is a textbook/monograph (Weber 1972, AO-adopted) rather than a fixed journal
derivation, so it carries an `accessed` date and the row below. The citation does
not match the check-citations issuer-acronym set ("AO" is not in it), so the row is
documentation-only — it records that the monograph edition in force was reviewed and
the classification (fibular level A/B/C relative to the syndesmosis) is unchanged.

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| weber-ankle | Danis-Weber ankle classification — distal-fibula fracture level relative to the syndesmosis (A below / B at / C above) | Weber BG, Die Verletzungen des oberen Sprunggelenkes (Hans Huber, 1972); AO-adopted | same | 2026-06-23 | current — the Danis-Weber A/B/C scheme is unchanged and remains the AO-adopted basis (44-A/B/C); Class B, review on-publication of the next AO Foundation ankle-classification update. Documentation only — the citation does not match the issuer acronym set |

## spec-v147 rheumatology classification criteria (added 2026-06-24)

Three of the seven rheumatology instruments added this wave are revisable society
classification criteria — **Class B** per spec-v85 §6.3: `acr-eular-2010-ra`
(2010 ACR/EULAR RA), `gout-acr-eular-2015` (2015 ACR/EULAR gout), and `caspar`
(2006 CASPAR). The other four — `cdai-ra`, `sdai-ra`, `sledai-2k`, and
`fibromyalgia-acr-2016` — are fixed published indices/criteria cited by journal
and authors (Class A) and need no row. None of the three Class B citations names
an acronym in the `check-citations.mjs` issuer pattern (ACR/EULAR are not in the
set), so all three rows below are **documentation-only** — they record that the
edition in force was reviewed and the criteria are unchanged, on the same footing
as the existing `das28` row. The underlying arithmetic (the weighted point sums
and thresholds) is a stable rule in every case (Class A).

| tile id | instrument | edition shipped | latest known edition | accessed | justification if behind |
|---|---|---|---|---|---|
| acr-eular-2010-ra | 2010 ACR/EULAR Rheumatoid Arthritis classification criteria — four weighted domains, ≥6/10 classifies | Aletaha 2010 (Arthritis Rheum 62(9):2569-2581) | same | 2026-06-24 | current — the 2010 criteria are the standard RA classification rule and unchanged; Class B, review on-publication of the next ACR/EULAR RA classification update. Documentation only — the citation does not match the issuer acronym set |
| gout-acr-eular-2015 | 2015 ACR/EULAR Gout classification criteria — entry + MSU-crystal sufficient bypass + weighted domains, ≥8 classifies | Neogi 2015 (Arthritis Rheumatol 67(10):2557-2568) | same | 2026-06-24 | current — the 2015 criteria are the standard gout classification rule and unchanged; Class B, review on-publication of the next ACR/EULAR gout classification update. Documentation only — the citation does not match the issuer acronym set |
| caspar | CASPAR Criteria for Psoriatic Arthritis — entry + ≥3 weighted points | Taylor 2006 (Arthritis Rheum 54(8):2665-2670) | same | 2026-06-24 | current — the CASPAR criteria remain the standard psoriatic-arthritis classification rule and are unchanged; Class B, review on-publication of the next psoriatic-arthritis classification update. Documentation only — the citation does not match the issuer acronym set |
| gca-acr-eular-2022 | 2022 ACR/EULAR Giant Cell Arteritis classification criteria — age ≥50 entry + weighted items, ≥6/25 classifies | Ponte 2022 (Ann Rheum Dis 81(12):1647-1653) | same | 2026-06-23 | current — the 2022 criteria are the first ACR/EULAR GCA classification set and the in-force standard; Class B, review on-publication of the next ACR/EULAR GCA classification update. Documentation only — the citation does not match the issuer acronym set |
| calcium-phosphate-product | KDIGO CKD-MBD calcium-phosphate product context | KDIGO CKD-MBD 2009 (Kidney Int Suppl 113), updated 2017 | same | 2026-06-26 | current — the Ca×PO₄ product formula is fixed; KDIGO trips the issuer-acronym pattern, so this documentation-only row records that contemporary KDIGO guidance favors tracking calcium and phosphate individually over the product. Review on-publication of the next KDIGO CKD-MBD update |
| dlco-correction | ATS/ERS single-breath DLCO standardisation — Cotes hemoglobin correction and KCO = DLCO/VA | ATS/ERS 2005 (Macintyre, Eur Respir J 26(4):720-735) | 2017 ERS/ATS technical standard (Graham, Eur Respir J 49(1):1600016) | 2026-06-30 | current — the Cotes hemoglobin-correction equations (male (10.22 + Hb)/(1.7·Hb), female (9.38 + Hb)/(1.7·Hb)) and KCO = DLCO/VA are unchanged in the 2017 update; ATS trips the issuer-acronym pattern, so this documentation-only row records that the correction formula in force was reviewed and is unchanged (Class A). Review on-publication of the next ERS/ATS DLCO standard |
| figo-gtn | WHO/FIGO prognostic score for gestational trophoblastic neoplasia — 8 factors scored 0/1/2/4, ≤6 low / ≥7 high | FIGO 2000 modified WHO scoring (Int J Gynaecol Obstet 2002;77(3):285-287) | same | 2026-07-02 | current — the FIGO 2000 modified-WHO point table is the in-force stratification and is unchanged (the 2015 update added an ultra-high-risk descriptor but did not alter the base score); the citation names WHO, which trips the issuer-acronym pattern, so this documentation-only row records that the point weights and the ≤6/≥7 single-vs-multi-agent split were re-fetched and cross-verified against ≥2 open sources (spec-v97) and are unchanged (Class A). Review on-publication of the next FIGO GTN staging update |
| who-mucositis | WHO oral toxicity scale for oral mucositis — grades 0-4, appearance for 0-2 and oral intake for 2-4 | WHO 1979 (WHO Handbook for Reporting Results of Cancer Treatment, Geneva) | same | 2026-07-30 | current — the five-grade oral toxicity scale is unchanged and remains the reference scale in mucositis trials; later instruments (NCI-CTCAE, RTOG, OMAS) are separate scales rather than revisions of it, and none is reproduced here. The citation names the World Health Organization, which trips the issuer-acronym pattern, so this documentation-only row records that all five grade definitions were re-fetched and cross-verified against >= 2 open sources (spec-v97) and are unchanged (Class A). Review on-publication of any WHO revision to the oral toxicity scale |
| membranous-risk | KDIGO risk categories for membranous nephropathy - low / moderate / high / very high | KDIGO 2021 Clinical Practice Guideline for the Management of Glomerular Diseases (Kidney Int 2021;100(4S):S1-S276) | same | 2026-08-29 | current - the 2021 guideline is the in-force edition and its four risk categories, the 3.5 and 8 g/day proteinuria thresholds, the 3.0 and 2.5 g/dL albumin cutoffs, the 50 RU/mL anti-PLA2R threshold and the six-month supportive-therapy window are unchanged; the citation names KDIGO, which trips the issuer-acronym pattern, so this documentation-only row records that every threshold was re-fetched and cross-verified against >= 2 open sources (spec-v97) and is unchanged (Class A). Review on-publication of the next KDIGO glomerular diseases guideline |
| nhsn-vae | NHSN ventilator-associated event algorithm - VAC, IVAC and PVAP tiers | CDC NHSN Patient Safety Component Manual, Chapter 10 (Ventilator-Associated Event Protocol) | same | 2026-08-29 | current - the two-day stability requirement, the 20-point daily minimum FiO2 and 3 cmH2O daily minimum PEEP thresholds, the PEEP floor of 5, the temperature and white-count bounds and the four-day new-antimicrobial rule are unchanged; the citation names CDC, which trips the issuer-acronym pattern, so this documentation-only row records that every threshold was re-fetched and cross-verified against >= 2 open sources (spec-v97) and is unchanged (Class A). Review on-publication of the next NHSN VAE protocol revision |
| home-oxygen | Qualifying criteria for long-term home oxygen - the 55 mmHg / 88 percent line and the 56-59 / 89 percent band with a supporting finding | CMS NCD 240.2 with the ATS 2020 home oxygen guideline (Am J Respir Crit Care Med 2020;202(10):e121-e141) | same | 2026-08-29 | current - the group I and group II thresholds, the three supporting findings and the resting room-air measurement conditions are unchanged, and the 2020 ATS guideline remains the latest clinical statement; the citation names CMS and ATS, which trips the issuer-acronym pattern, so this documentation-only row records that both were re-fetched and cross-verified against >= 2 open sources (spec-v97) and are unchanged (Class A). Review on-publication of a revision to NCD 240.2 or the next ATS home oxygen guideline |
| cuff-leak | Cuff leak test before extubation - the leak volume and the two cutoffs in common use | ATS/ACCP 2017 ventilator liberation guideline (Am J Respir Crit Care Med 2017;195(1):120-133) | same | 2026-08-29 | current - the 2017 guideline is the in-force liberation statement; it recommends the test only in patients at high risk of post-extubation stridor and suggests systemic steroids at least 4 hours before extubation for those who fail, and it deliberately fixes no single leak threshold, so the 110 mL absolute and the 10-15 percent cutoffs are both reported here as the literature uses them. The citation names ATS, which trips the issuer-acronym pattern, so this documentation-only row records that the recommendation and both cutoffs were re-fetched and cross-verified against >= 2 open sources (spec-v97) and are unchanged (Class A). Review on-publication of the next ATS/ACCP liberation guideline |
| feno | ATS cutpoints for fractional exhaled nitric oxide - low / intermediate / high, by age | ATS 2011 (Am J Respir Crit Care Med 2011;184(5):602-615) | same | 2026-08-29 | current - the 2011 guideline remains the ATS interpretation standard and its 25/50 ppb adult and 20/35 ppb pediatric cutpoints are unchanged; the citation names ATS, which trips the issuer-acronym pattern, so this documentation-only row records that both cutpoint sets were re-fetched and cross-verified against >= 2 open sources (spec-v97) and are unchanged (Class A). Review on-publication of the next ATS exhaled nitric oxide guideline |
| hiv-pep-occupational | US Public Health Service framework for occupational HIV exposure - what counts as an exposure, and the source-status branches | USPHS/CDC 2013 (Infect Control Hosp Epidemiol 2013;34(9):875-892) | same | 2026-08-29 | current - the exposure definitions, the three source-status branches, the removal of the two-drug basic regimen and the start-without-waiting timing guidance are unchanged; the citation names the US Public Health Service and CDC, which trips the issuer-acronym pattern, so this documentation-only row records that the framework was re-fetched and cross-verified against >= 2 open sources (spec-v97) and is unchanged (Class A). The tile names no drug, dose or regimen, so no antiretroviral recommendation can go stale in it. Review on-publication of the next USPHS occupational exposure update |
| noise-exposure | NIOSH and OSHA allowable occupational noise exposure - limits, exchange rates and protector derating | NIOSH 98-126 (1998 revised criteria) and OSHA 29 CFR 1910.95 | same | 2026-08-29 | current - the NIOSH 85 dBA limit with a 3 dB exchange rate, the OSHA 90 dBA limit with a 5 dB exchange rate, the 85 dBA action level and the (NRR - 7) / 2 derating for A-weighted measurements are all unchanged; the citation names NIOSH under the CDC issuer-acronym pattern, so this documentation-only row records that both standards were re-fetched and cross-verified against >= 2 open sources (spec-v97) and are unchanged (Class A). Review on-publication of any NIOSH or OSHA revision to the noise standard |
| niosh-lifting | Revised NIOSH lifting equation - recommended weight limit and lifting index | Waters 1993 (Ergonomics 36(7):749-776) with the NIOSH Applications Manual, DHHS 94-110 (1994) | same | 2026-08-29 | current - the 51 lb load constant, all six multiplier formulas and the published frequency and coupling tables are unchanged and NIOSH has issued no revision; the citation names NIOSH under the CDC issuer-acronym pattern, so this documentation-only row records that the equation and both tables were re-fetched and cross-verified against >= 2 open sources (spec-v97) and are unchanged (Class A). Review on-publication of any NIOSH revision to the lifting equation |
| cauti-nhsn | NHSN catheter-associated urinary tract infection definition - device, symptom and culture criteria | CDC NHSN Patient Safety Component Manual, Chapter 7 (Urinary Tract Infection Event) | same | 2026-08-29 | current - the more-than-two-calendar-days device rule, the six accepted symptoms with urgency, frequency and dysuria counted only once the catheter is out, the no-more-than-two-species limit and the 100,000 CFU/mL bacterial threshold are unchanged; the citation names CDC, which trips the issuer-acronym pattern, so this documentation-only row records that every criterion was re-fetched and cross-verified against >= 2 open sources (spec-v97) and is unchanged (Class A). Review on-publication of the next NHSN manual revision |
| clabsi-lcbi | NHSN central line-associated bloodstream infection definition - LCBI 1 and 2 plus the device-association rule | CDC NHSN Patient Safety Component Manual, Chapter 4 (Bloodstream Infection Event) | same | 2026-08-29 | current - the LCBI 1 and LCBI 2 criteria, the two-culture rule for common commensals, the age-dependent sign lists and the more-than-two-calendar-days device rule are unchanged; the citation names CDC, which trips the issuer-acronym pattern, so this documentation-only row records that every criterion was re-fetched and cross-verified against >= 2 open sources (spec-v97) and is unchanged (Class A). Review on-publication of the next NHSN manual revision |
| pci-surgery-timing | Minimum delay before elective noncardiac surgery after coronary intervention - 14 days after balloon angioplasty, 30 after a bare-metal stent, optimally 180 after a drug-eluting stent with a 90-day consider window | 2014 ACC/AHA perioperative guideline (Circulation 2014;130(24):e278-e333) with the 2016 ACC/AHA DAPT focused update (Circulation 2016;134(10):e123-e155) | same | 2026-08-29 | current - the 14/30/180-day minimums and the 90-day consider window for a drug-eluting stent are unchanged and the 2016 focused update remains the governing statement on the drug-eluting interval; the citation names ACC and AHA, which trips the issuer-acronym pattern, so this documentation-only row records that every interval was re-fetched and cross-verified against >= 2 open sources (spec-v97) and is unchanged (Class A). Review on-publication of the next ACC/AHA perioperative or DAPT guideline |
| lyme-two-tier | CDC two-tier serologic testing algorithm for Lyme disease - standard and 2019 modified | CDC MMWR 1995;44(31):590-591 with the MMWR 2019;68(32):703 update | same | 2026-08-29 | current - the two-tier structure, the second-tier-only-after-a-reactive-first-tier rule and the 30-day IgM window are unchanged, and the 2019 update adding a second enzyme immunoassay as an equal alternative second tier is the latest revision; the citation names CDC, which trips the issuer-acronym pattern, so this documentation-only row records that both recommendations were re-fetched and cross-verified against >= 2 open sources (spec-v97) and are unchanged (Class A). Review on-publication of the next CDC Lyme serology recommendation |
| measles-case-def | CSTE/CDC measles (rubeola) surveillance case definition - suspect / probable / confirmed | CSTE/CDC case definition (National Notifiable Diseases Surveillance System) | same | 2026-08-29 | current - the three tiers, the clinical criteria (101 F, a generalized maculopapular rash of at least three days, and cough, coryza or conjunctivitis) and the four laboratory routes are unchanged; the citation names CDC, which trips the issuer-acronym pattern, so this documentation-only row records that every tier and threshold was re-fetched and cross-verified against >= 2 open sources (spec-v97) and is unchanged (Class A). Review on-publication of the next CSTE measles position statement |
| pertussis-case-def | CSTE/CDC pertussis surveillance case definition - confirmed / probable, clinical criteria plus culture, PCR or epidemiologic link | CSTE/CDC 2020 case definition (National Notifiable Diseases Surveillance System) | same | 2026-08-29 | current - the 2020 definition is the in-force NNDSS position statement and its clinical criteria, laboratory criteria and two-tier classification are unchanged; the citation names CDC, which trips the issuer-acronym pattern, so this documentation-only row records that the criteria were re-fetched and cross-verified against >= 2 open sources (spec-v97) and are unchanged (Class A). Review on-publication of the next CSTE pertussis position statement |
| who-severe-malaria | WHO severe malaria criteria - any one of twelve clinical or laboratory features in confirmed falciparum parasitemia | WHO Guidelines for Malaria (Geneva, 2023), carrying forward Severe malaria, Trop Med Int Health 2014;19(Suppl 1):7-131 | same | 2026-08-29 | current - the 2023 consolidated guideline is the latest and reproduces the 2014 feature list and thresholds unchanged; the citation names WHO, which trips the issuer-acronym pattern, so this documentation-only row records that all twelve features and their cutoffs were re-fetched and cross-verified against >= 2 open sources (spec-v97) and are unchanged (Class A). Review on-publication of the next WHO malaria guideline update |
| mgso4-im-regimen | WHO magnesium sulfate IM (Pritchard) regimen and the next-dose hold limits | WHO MCPC 2017 and PCPNC 2015 | same | 2026-10-06 | current - MCPC 2017 Boxes S-4/S-5 and PCPNC 2015 B13 read October 6, 2026; their urine limits differ and both are shown |
| who-tb-fdc-dose | WHO first-line TB tablets by weight band (child dispersible and adult FDC) and HPMZ | WHO TB operational handbooks Module 5 (2022) and Module 4 (April 2025) | same | 2026-10-06 | current - Module 5 Tables 5.3-5.8 and the April 2025 Module 4 Annex 4 read October 6, 2026 |
| pc-dose-pole | WHO preventive chemotherapy dose poles and age-based doses | WHO Preventive chemotherapy in human helminthiasis (2006) | same | 2026-10-06 | current - the 2006 manual is still the source of the WHO dose poles; Table A4.1 read from the page image October 6, 2026 |
| dengue-fluid-plan | WHO dengue IV fluid rates by group, age and weight | WHO Handbook for clinical management of dengue (2012) | same | 2026-10-06 | current - the 2012 handbook carries the fluid ladders; the 2025 arboviral guideline does not replace the volumes |
| primaquine-single-low-dose | WHO single low-dose primaquine with an ACT, by weight | WHO guidelines for malaria, 10 September 2026 (doi:10.2471/B09879) | same | 2026-10-06 | current - section 5.2.1.3 (2026 recommendation) read October 6, 2026 |
| iptp-sp-schedule | WHO IPTp-SP schedule and contraindications | WHO guidelines for malaria, 10 September 2026 (doi:10.2471/B09879) | same | 2026-10-06 | current - section 4.2.1 read October 6, 2026, including the 2026 recommendation against DHA-PPQ IPTp in HIV |
| smc-spaq-dose | WHO SMC SP+AQ dose by age and its contraindications | WHO SMC field guide, 2nd ed. (2023) | same | 2026-10-06 | current - section 2.5 read October 6, 2026 |
| f75-feed-volume | WHO F-75 volume per feed in SAM stabilization | WHO SAM training course module 4 (2021) | same | 2026-10-06 | current - module 4 and the F-75 card read October 6, 2026; WHO is reviewing the edema weight assumption |
| f100-rutf-amount | WHO F-100 volumes and RUTF sachets per day by phase | WHO wasting guideline (2023) and SAM training course (2021) | same | 2026-10-06 | current - WAST23 rec B10 and module 4 read October 6, 2026; the 2023 range replaced 150-220 kcal/kg/day |
| sam-emergency-fluids | WHO emergency fluids and glucose in severe acute malnutrition | WHO SAM training course module 3 (2021) | same | 2026-10-06 | current - module 3 read October 6, 2026 |
| sam-weight-gain | WHO weight gain grades in SAM rehabilitation | WHO SAM training course module 4 (2021) | same | 2026-10-06 | current - module 4 p. 30 read October 6, 2026 |
| who-anc-schedule | WHO eight-contact antenatal care schedule | WHO ANC recommendations (2016) | same | 2026-10-06 | current - recommendation E.7 and Box 5 read October 6, 2026 |
| td-pregnancy-schedule | WHO Td doses in pregnancy by vaccination history | WHO tetanus vaccine position paper (2017) | same | 2026-10-06 | current - the 2017 position paper and its summary table read October 6, 2026 |
| newborn-size-category | WHO low birth weight and preterm categories | WHO preterm and LBW recommendations (2022) | same | 2026-10-06 | current - the glossary and recs A.1a/A.1b read October 6, 2026 |
| who-cotrimoxazole | WHO cotrimoxazole prophylaxis criteria and weight-band doses | WHO HIV guidelines (2021) and ARV dosing guidance (May 2026) | same | 2026-10-06 | current - section 6.3 and the 2026 Table 6 read October 6, 2026 |
| diphtheria-antitoxin-dose | WHO diphtheria antitoxin dose by disease and the antibiotic | WHO diphtheria clinical management guideline (February 2024) | same | 2026-10-06 | current - sections 5 and 6 read October 6, 2026 |
| enteric-fever-regimen | WHO AWaRe empiric enteric fever regimen | WHO AWaRe antibiotic book (2022) | same | 2026-10-06 | current - chapter 15 and Table 15.2 read October 6, 2026 |
| leprosy-classify-mdt | WHO PB/MB leprosy definitions and the 2018 MDT regimens | WHO SEARO leprosy guidelines (2018) | same | 2026-10-06 | current - case definitions and Table 3 read October 6, 2026 |
| leprosy-pep-rifampicin | WHO single-dose rifampicin for leprosy contacts | WHO SEARO leprosy guidelines (2018) | same | 2026-10-06 | current - section 3.1 and Table 5 read October 6, 2026 |
| snake-antivenom-indication | WHO SEARO and AFRO antivenom indications | WHO SEARO snakebite guidelines (2016); WHO AFRO (2010) | same | 2026-10-06 | current - SEARO pp. 129-142 and AFRO Table 14.1 read October 6, 2026 |
| snakebite-syndrome | WHO snakebite syndromic approach (AFRO six, SEARO five) | WHO AFRO snakebite guidelines (2010); WHO SEARO (2016) | same | 2026-10-06 | current - AFRO ch. 8 and SEARO p. 101 read October 6, 2026 |
| antivenom-repeat | WHO SEARO, AFRO and India antivenom repeat rules | WHO SEARO (2016), WHO AFRO (2010), India STG snake bite (2016) | same | 2026-10-06 | current - SEARO p. 142, AFRO p. 80 and India pp. 36-41 read October 6, 2026 |
| snake-neostigmine-trial | WHO and India anticholinesterase trial for neurotoxic snakebite | WHO SEARO (2016), WHO AFRO (2010), India STG snake bite (2016) | same | 2026-10-06 | current - SEARO pp. 152-153, AFRO p. 88 and India p. 18 read October 6, 2026 |
| who-tpt-dose | WHO TPT weight-band dosing (Table 4) | WHO TPT operational handbook, 2nd ed. (2024) | same | 2026-10-06 | current - Tables 3 and 4 read October 6, 2026 |
| tb-4-month-eligibility | WHO 4-month regimen for non-severe TB in children | WHO TB Module 5 handbook (2022) | same | 2026-10-06 | current - Boxes 5.2-5.3 read October 6, 2026 |
| who-hiv-staging | WHO clinical staging of HIV disease | WHO HIV surveillance guidance, Annex 1 (2026) | same | 2026-10-06 | current - Annex 1 read October 6, 2026 |
| who-advanced-hiv | WHO advanced HIV disease definition and package | WHO advanced HIV disease guidelines (December 2025) | same | 2026-10-06 | current - definitions and Table 2 read October 6, 2026 |
| crag-screen-fluconazole | WHO cryptococcal antigen screening and pre-emptive fluconazole | WHO cryptococcal disease guidelines (2022); advanced HIV disease (2025) | same | 2026-10-06 | current - CRYPTO22 section 2.2 and AHD25 Table 2 read October 6, 2026 |
| infant-hiv-test-schedule | WHO infant HIV diagnosis algorithm | WHO consolidated HIV guidelines (2021), Fig. 2.7 | same | 2026-10-06 | current - Box 2.5 and Fig. 2.7 read October 6, 2026 |
| vivax-radical-cure | WHO vivax radical cure by G6PD status | WHO guidelines for malaria (10 September 2026) | same | 2026-10-06 | current - sections 5.2.1.6-5.2.1.7 read October 6, 2026 |
| meningitis-who-2025 | WHO meningitis diagnosis, treatment and care | WHO meningitis guidelines (2025) | same | 2026-10-06 | current - executive summary read October 6, 2026 |
| scrub-typhus-icmr | ICMR rickettsial disease case definitions and treatment | DHR-ICMR rickettsial guidelines (2015) | same | 2026-10-06 | current - sections 3.1 and 3.3 read October 6, 2026 |
| buruli-ulcer-category | WHO Buruli ulcer categories and antibiotic treatment | WHO Buruli ulcer guidance (2012); HIV coinfection update (2020) | same | 2026-10-06 | current - BU12 Table 3 and BUHIV20 section 3.1 read October 6, 2026 |
| yaws-test-and-treat | WHO yaws case definitions, test reading and azithromycin | WHO yaws eradication manual (2021); programme guide (2018) | same | 2026-10-06 | current - read October 6, 2026 |
| leprosy-reaction-prednisolone | WHO prednisolone schedule for type 1 leprosy reactions | WHO SEARO leprosy reactions guidance (2020) | same | 2026-10-06 | current - Table 3 read October 6, 2026 |
| leprosy-disability-grade | WHO leprosy disability grading and EHF score | WHO SEARO leprosy operational guidelines (2009) | same | 2026-10-06 | current - pp. 22-23 and 54 read October 6, 2026 |
| scabies-diagnosis-mda | WHO scabies diagnosis, ivermectin and MDA thresholds | WHO scabies control guide (2025) | same | 2026-10-06 | current - Box 1 and Box 7 read October 6, 2026 |
| filarial-lymphedema-stage | Dreyer 7-stage lymphedema staging | WHO lymphoedema staff manual (2001) | same | 2026-10-06 | current - pp. 9-13 read October 6, 2026 |
| podoconiosis-stage | Tekola 5-stage podoconiosis staging | Tekola et al., Trop Med Int Health (2008) | same | 2026-10-09 | current - Annex A read October 9, 2026 |
| noma-stage | WHO noma stages and urgency | WHO AFRO noma brochure (2017) | same | 2026-10-06 | current - pp. 7-19 read October 6, 2026 |
| helminth-intensity | WHO helminth infection intensity classes | WHO Helminth control in school-age children (2011), Table 5.1 | same | 2026-10-06 | current - read October 6, 2026 |
| schisto-community-treatment | WHO schistosomiasis preventive chemotherapy thresholds | WHO schistosomiasis guideline (2022) | same | 2026-10-06 | current - recommendations 1-3 read October 6, 2026 |
| lf-mda-regimen | WHO lymphatic filariasis MDA regimens | WHO LF alternative MDA regimens guideline (2017) | same | 2026-10-06 | current - Table 1 and Box 1 read October 6, 2026 |
| cystic-echinococcosis-stage | WHO cystic echinococcosis treatment | WHO cystic echinococcosis guidelines (June 2025) | same | 2026-10-06 | current - recommendations 1-7 read October 6, 2026 |
| hat-treatment | WHO HAT treatment (acoziborole pending) | WHO HAT treatment guidelines (2024) | same | 2026-10-06 | current - read October 6, 2026; acoziborole had a positive EU opinion in February 2026 |
| arbovirus-admission-check | WHO arboviral disease clinical management | WHO arboviral guidelines (July 2025) | same | 2026-10-06 | current - section 2.7 and Table 4-2 read October 6, 2026 |
| chikungunya-case-def | WHO/PAHO chikungunya case definitions | Wkly Epidemiol Rec 2015;90:410-414 | same | 2026-10-06 | current - Table 1 read October 6, 2026 |
| zika-case-def | WHO interim Zika case definitions | WHO/ZIKV/SUR/16.1 (2016) | same | 2026-10-06 | current - read October 6, 2026; PAHO 2022 definitions not read |
| yellow-fever-case-def | WHO yellow fever case definitions | Wkly Epidemiol Rec 2010;85:465-472 | same | 2026-10-06 | current - read October 6, 2026 |
| trachoma-grade | WHO simplified trachoma grading system | Solomon et al., Bull WHO 2020;98:698-705 | same | 2026-10-06 | current - read October 6, 2026 |
| op-atropine-titration | Eddleston atropine dose-doubling protocol | Eddleston et al., Lancet 2008, panel 2 | same | 2026-10-06 | current - read October 6, 2026 |
| scorpion-grade-india | Mesobuthus tamulus clinical grades | Bawaskar and Bawaskar, BMJ 2011;342:c7136 | same | 2026-10-06 | current - read October 6, 2026 |
| brazil-snakebite-antivenom | Brazil Ministry of Health snakebite antivenom table | Guia de Vigilância em Saúde, 6th ed. revised, vol. 3 (2024) | same | 2026-10-06 | current - Quadro 1 read October 6, 2026 |
| lee-white-clotting-time | Brazil Lee-White clotting time bands | Guia de Vigilância em Saúde, vol. 3 (2024), Quadro 6 | same | 2026-10-06 | current - read October 6, 2026 |
| brazil-scorpion-antivenom | Brazil scorpion antivenom table | Guia de Vigilância em Saúde, vol. 3 (2024), Quadro 3 | same | 2026-10-06 | current - read October 6, 2026 |
| brazil-spider-antivenom | Brazil spider antivenom table | Guia de Vigilância em Saúde, vol. 3 (2024), Quadro 4 | same | 2026-10-06 | current - read October 6, 2026 |
| brazil-lonomia-antivenom | Brazil Lonomia antivenom table | Guia de Vigilância em Saúde, vol. 3 (2024), Quadro 5 | same | 2026-10-06 | current - read October 6, 2026 |
| iron-supplement-who | WHO preventive iron supplementation doses | WHO iron guidelines (2016), ANC (2016), preterm care (2022) | same | 2026-10-06 | current - read October 6, 2026 |
| imci-oral-drug-bands | WHO IMCI home drug dose bands | WHO IMCI chart booklet (2014) | same | 2026-10-06 | current - pages 12-14 read from page images October 6, 2026 |
| imci-prereferral-injectables | WHO IMCI pre-referral injection bands | WHO IMCI chart booklet (2014), p. 17 | same | 2026-10-06 | current - read from the page image October 6, 2026 |
| visceral-leishmaniasis-2026 | WHO VL and PKDL treatment, eastern Africa and South-East Asia | WHO leishmaniasis guidelines (July 2026) | same | 2026-10-06 | current - recommendations 1-4 and Annex 2 read October 6, 2026 |
| newborn-temperature-who | WHO newborn hypothermia grades | WHO Thermal protection of the newborn (1997) | same | 2026-10-06 | current - chapter 2 read October 6, 2026 |
| newborn-hypoglycemia-who | WHO newborn hypoglycemia thresholds | WHO hypoglycaemia review (1997); Pocket book (2013) | same | 2026-10-06 | current - read October 6, 2026 |
| cutaneous-leishmaniasis-americas | PAHO cutaneous leishmaniasis treatment | PAHO leishmaniasis guideline, 2nd ed. (2022) | same | 2026-10-06 | current - Tables 2-4 read October 6, 2026 |
| chagas-stage-treatment | SBC Chagas staging and PAHO trypanocidal doses | SBC Chagas guideline (2023); PAHO Chagas guidelines (2019) | same | 2026-10-06 | current - Table 5.2, Chart 9.2 and Annex 10 read October 6, 2026 |
| infant-arv-prophylaxis | WHO infant HIV prophylaxis and nevirapine prophylaxis doses | WHO HIV clinical management (Dec 2025); paediatric dosing (May 2026, corr. June 2026) | same | 2026-10-06 | current - read October 6, 2026; review every 6 months |
| who-pediatric-arv-dose | WHO paediatric ARV weight-band dosing | WHO paediatric ARV dosing guidance (May 2026, corrigendum June 2026) | same | 2026-10-06 | current - Tables 1 and 7 read October 6, 2026; review every 6 months |
| arpraziquantel-dose | Arpraziquantel weight-band dosing | EMA arpraziquantel product information (2023); WHO EML 2025 | same | 2026-10-06 | current - read October 6, 2026 |
| vitamin-a-dose-child | WHO vitamin A doses for children by reason (routine, diarrhea, measles, eye signs) | WHO VA11 (2011), IMCI chart (2014), Pocket book (2013), SAM manual (1999) | same | 2026-10-06 | current - each source read October 6, 2026; their age bands differ at 12 months and each reason uses its own |
| deworming-dose-who | WHO deworming dose and frequency by group and prevalence | WHO STH preventive chemotherapy guideline (2017) | same | 2026-10-06 | current - the 2017 guideline is current; recommendations read October 6, 2026 |
| foodborne-trematode-treatment | WHO praziquantel and triclabendazole doses for liver and lung flukes | WHO foodborne trematode expert consultation (2011); WHO Model Formulary 2008 | same | 2026-10-09 | current - no newer WHO trematode treatment statement found; read October 9, 2026 |
| aware-child-oral-dose | WHO AWaRe oral antibiotic weight bands for children | WHO AWaRe antibiotic book (2022), Table 50.1 | same | 2026-10-09 | current - the 2022 book; Table 50.1 read October 9, 2026 |
| labor-care-guide-alert | WHO Labour Care Guide alert thresholds for each labor observation | WHO labour care guide user's manual (2020) | same | 2026-10-06 | current - the 2020 manual is the current edition; Tables 2-6 read October 6, 2026 |
| pph-who-2025 | WHO 2025 postpartum hemorrhage criteria (300 mL with an abnormal sign, or 500 mL) and tranexamic acid timing | WHO/FIGO/ICM consolidated PPH guidelines, 26 September 2025 | same | 2026-10-06 | current - the September 2025 guideline replaced the 2012 PPH recommendations; read October 6, 2026 |
| who-rabies-pep | WHO rabies PEP by exposure category, schedules and RIG ceilings | WHO rabies vaccines position paper, April 2018 (Wkly Epidemiol Rec 93(16)) | same | 2026-10-05 | current - the 2018 position paper is WHO's latest rabies vaccine position; read October 5, 2026 |
| wbct20 | WHO SEARO 20-minute whole blood clotting test: validity, meaning and repeat schedule | WHO SEARO snakebite guidelines, 2nd ed. (2016), with WHO AFRO (2010) and India's 2016 STG | same | 2026-10-05 | current - SEARO 2016 is the latest regional guideline; no WHO global clinical snakebite guideline exists |
| imci-ors-plan | WHO IMCI ORS Plans A, B and C for a child under 5 with diarrhea | WHO IMCI chart booklet (March 2014), with the 2013 Pocket book and the 2024 diarrhoea guideline | same | 2026-10-05 | current - the 2014 chart's fluid plans are unchanged by the 2024 guideline, which changed only the zinc dose (shown) |
| malaria-pregnancy-treatment | WHO antimalarial choice in pregnancy by trimester, severity and species | WHO guidelines for malaria, 10 September 2026 (doi:10.2471/B09879) | same | 2026-10-05 | current - sections 5.2.1, 5.2.1.4.1, 5.2.1.5, 5.2.1.7 and 5.2.2 read October 5, 2026 |
| rectal-artesunate-prereferral | WHO pre-referral rectal artesunate for children under 6 (one 100 mg suppository up to 10 kg, two up to 20 kg) | WHO guidelines for malaria, 10 September 2026 (doi:10.2471/B09879), with the 2017 and 2023 WHO notes | same | 2026-10-05 | current - section 5.2.2.3 and both notes read October 5, 2026 |
| severe-malaria-injectable | WHO injectable artesunate, artemether and quinine doses for severe malaria | WHO guidelines for malaria, 10 September 2026 (doi:10.2471/B09879) | same | 2026-10-03 | current - section 5.2.2 read October 3, 2026; dose times from the 2012 handbook |
| act-weight-band-dose | WHO ACT weight-band doses for uncomplicated falciparum malaria | WHO guidelines for malaria, 10 September 2026 (doi:10.2471/B09879) | same | 2026-10-03 | current - the 10 September 2026 version of the living guideline; its five dose tables were read October 3, 2026 |
| wasting-classify | WHO 2023 definitions of severe and moderate acute malnutrition by MUAC, WHZ and edema | WHO wasting and nutritional oedema guideline (2023) | same | 2026-10-03 | current - the 2023 guideline is the latest; its section 1 definitions were read October 3, 2026 |
| who-anemia-hb | WHO hemoglobin cutoffs for anemia, with the elevation and smoking adjustments | WHO Guideline on haemoglobin cutoffs (2024) | same | 2026-10-03 | current - the 2024 guideline replaced the 2011 cutoffs; Tables 2-5 read from the guideline October 3, 2026 |
| who-dengue-2009 | WHO 2009 dengue case classification — severe dengue / dengue with warning signs / dengue without warning signs | WHO 2009 (Dengue: Guidelines for Diagnosis, Treatment, Prevention and Control, Geneva) | same | 2026-07-03 | current — the WHO 2009 three-tier case classification (severity criteria and the seven warning signs) is the in-force scheme and is unchanged; the citation names WHO, which trips the issuer-acronym pattern, so this documentation-only row records that the severity/warning-sign criteria were re-fetched and cross-verified against ≥2 open sources (spec-v97) and are unchanged (Class A). Review on-publication of the next WHO dengue guideline |
| blood-lead | CDC blood lead reference value — 3.5 µg/dL, with chelation considered at 45 and 70 as a medical emergency | CDC 2021 (Blood Lead Reference Value, Atlanta) | same | 2026-08-29 | current — the reference value was lowered from 5 to 3.5 µg/dL in 2021 on the recommendation of the Lead Exposure and Prevention Advisory Committee, and 3.5 remains in force; the citation names the CDC, which trips the issuer-acronym pattern, so this documentation-only row records that the reference value and the 45/70 µg/dL thresholds were re-fetched and cross-verified against ≥2 open sources (spec-v97) and are unchanged (Class A). The value is defined as the 97.5th percentile of the NHANES blood lead distribution in children aged 1-5 and is restated periodically as population exposure falls, so review on-publication of the next CDC restatement |

## Field health (volatility-tracked)

spec-v1540 §8. Every field-health tile has a row here as well as its issuer row. The gate fails when a row's
`accessed` date is older than its volatility allows: **high** (a living guideline that changed a dosing edge
within the last year, such as WHO malaria or the pediatric ARV tables) every 6 months, **moderate** (under
active revision) every 12, **low** (a stable standard, such as WHO growth 2006) every 24. A living
guideline's citation carries its version date and DOI.

| tile id | instrument | edition shipped | latest known edition | accessed | volatility | justification if behind |
|---|---|---|---|---|---|---|
| who-anemia-hb | WHO hemoglobin cutoffs for anemia | WHO Guideline on haemoglobin cutoffs (2024) | same | 2026-10-03 | low | current - a 2024 standard |
| wasting-classify | WHO acute malnutrition definitions | WHO wasting guideline (2023) | same | 2026-10-03 | low | current - a 2023 standard |
| mgso4-im-regimen | WHO magnesium sulfate IM | WHO MCPC 2017 and PCPNC 2015 | same | 2026-10-06 | low | current |
| who-tb-fdc-dose | WHO first-line TB tablets by weight band | WHO TB operational handbooks Module 5 (2022) and Module 4 (April 2025) | same | 2026-10-06 | low | current |
| pc-dose-pole | WHO preventive chemotherapy dose poles and age-based doses | WHO Preventive chemotherapy in human helminthiasis (2006) | same | 2026-10-06 | low | current |
| dengue-fluid-plan | WHO dengue IV fluid rates by group, age and weight | WHO Handbook for clinical management of dengue (2012) | same | 2026-10-06 | low | current |
| primaquine-single-low-dose | WHO single low-dose primaquine with an ACT, by weight | WHO guidelines for malaria, 10 September 2026 (doi:10.2471/B09879) | same | 2026-10-06 | high | current |
| iptp-sp-schedule | WHO IPTp-SP schedule and contraindications | WHO guidelines for malaria, 10 September 2026 (doi:10.2471/B09879) | same | 2026-10-06 | high | current |
| smc-spaq-dose | WHO SMC SP+AQ dose by age and its contraindications | WHO SMC field guide, 2nd ed. (2023) | same | 2026-10-06 | moderate | current |
| f75-feed-volume | WHO F-75 volume per feed in SAM stabilization | WHO SAM training course module 4 (2021) | same | 2026-10-06 | moderate | current |
| f100-rutf-amount | WHO F-100 volumes and RUTF sachets per day by phase | WHO wasting guideline (2023) and SAM training course (2021) | same | 2026-10-06 | moderate | current |
| sam-emergency-fluids | WHO emergency fluids and glucose in severe acute malnutritio | WHO SAM training course module 3 (2021) | same | 2026-10-06 | low | current |
| sam-weight-gain | WHO weight gain grades in SAM rehabilitation | WHO SAM training course module 4 (2021) | same | 2026-10-06 | low | current |
| who-anc-schedule | WHO eight-contact antenatal care schedule | WHO ANC recommendations (2016) | same | 2026-10-06 | low | current |
| td-pregnancy-schedule | WHO Td doses in pregnancy by vaccination history | WHO tetanus vaccine position paper (2017) | same | 2026-10-06 | low | current |
| newborn-size-category | WHO low birth weight and preterm categories | WHO preterm and LBW recommendations (2022) | same | 2026-10-06 | low | current |
| who-cotrimoxazole | WHO cotrimoxazole prophylaxis criteria and weight-band doses | WHO HIV guidelines (2021) and ARV dosing guidance (May 2026) | same | 2026-10-06 | moderate | current |
| diphtheria-antitoxin-dose | WHO diphtheria antitoxin dose by disease and the antibiotic | WHO diphtheria clinical management guideline (February 2024) | same | 2026-10-06 | low | current |
| enteric-fever-regimen | WHO AWaRe empiric enteric fever regimen | WHO AWaRe antibiotic book (2022) | same | 2026-10-06 | moderate | current |
| leprosy-classify-mdt | WHO PB/MB leprosy definitions and the 2018 MDT regimens | WHO SEARO leprosy guidelines (2018) | same | 2026-10-06 | low | current |
| leprosy-pep-rifampicin | WHO single-dose rifampicin for leprosy contacts | WHO SEARO leprosy guidelines (2018) | same | 2026-10-06 | low | current |
| snake-antivenom-indication | WHO SEARO and AFRO antivenom indications | WHO SEARO snakebite guidelines (2016); WHO AFRO (2010) | same | 2026-10-06 | low | current |
| snakebite-syndrome | WHO snakebite syndromic approach (AFRO six, SEARO five) | WHO AFRO snakebite guidelines (2010); WHO SEARO (2016) | same | 2026-10-06 | low | current |
| antivenom-repeat | WHO SEARO, AFRO and India antivenom repeat rules | WHO SEARO (2016), WHO AFRO (2010), India STG snake bite (2016) | same | 2026-10-06 | low | current |
| snake-neostigmine-trial | WHO and India anticholinesterase trial for neurotoxic snakeb | WHO SEARO (2016), WHO AFRO (2010), India STG snake bite (2016) | same | 2026-10-06 | low | current |
| who-tpt-dose | WHO TPT weight-band dosing (Table 4) | WHO TPT operational handbook, 2nd ed. (2024) | same | 2026-10-06 | moderate | current |
| tb-4-month-eligibility | WHO 4-month regimen for non-severe TB in children | WHO TB Module 5 handbook (2022) | same | 2026-10-06 | moderate | current |
| who-hiv-staging | WHO clinical staging of HIV disease | WHO HIV surveillance guidance, Annex 1 (2026) | same | 2026-10-06 | low | current |
| who-advanced-hiv | WHO advanced HIV disease definition and package | WHO advanced HIV disease guidelines (December 2025) | same | 2026-10-06 | moderate | current |
| crag-screen-fluconazole | WHO cryptococcal antigen screening and pre-emptive fluconazo | WHO cryptococcal disease guidelines (2022); advanced HIV disease (2025) | same | 2026-10-06 | moderate | current |
| infant-hiv-test-schedule | WHO infant HIV diagnosis algorithm | WHO consolidated HIV guidelines (2021), Fig. 2.7 | same | 2026-10-06 | moderate | current |
| vivax-radical-cure | WHO vivax radical cure by G6PD status | WHO guidelines for malaria (10 September 2026) | same | 2026-10-06 | moderate | current |
| meningitis-who-2025 | WHO meningitis diagnosis, treatment and care | WHO meningitis guidelines (2025) | same | 2026-10-06 | moderate | current |
| scrub-typhus-icmr | ICMR rickettsial disease case definitions and treatment | DHR-ICMR rickettsial guidelines (2015) | same | 2026-10-06 | low | current |
| buruli-ulcer-category | WHO Buruli ulcer categories and antibiotic treatment | WHO Buruli ulcer guidance (2012); HIV coinfection update (2020) | same | 2026-10-06 | low | current |
| yaws-test-and-treat | WHO yaws case definitions, test reading and azithromycin | WHO yaws eradication manual (2021); programme guide (2018) | same | 2026-10-06 | low | current |
| leprosy-reaction-prednisolone | WHO prednisolone schedule for type 1 leprosy reactions | WHO SEARO leprosy reactions guidance (2020) | same | 2026-10-06 | low | current |
| leprosy-disability-grade | WHO leprosy disability grading and EHF score | WHO SEARO leprosy operational guidelines (2009) | same | 2026-10-06 | low | current |
| scabies-diagnosis-mda | WHO scabies diagnosis, ivermectin and MDA thresholds | WHO scabies control guide (2025) | same | 2026-10-06 | low | current |
| filarial-lymphedema-stage | Dreyer 7-stage lymphedema staging | WHO lymphoedema staff manual (2001) | same | 2026-10-06 | low | current |
| podoconiosis-stage | Tekola 5-stage podoconiosis staging | Tekola et al., Trop Med Int Health (2008) | same | 2026-10-09 | low | current |
| noma-stage | WHO noma stages and urgency | WHO AFRO noma brochure (2017) | same | 2026-10-06 | low | current |
| helminth-intensity | WHO helminth infection intensity classes | WHO Helminth control in school-age children (2011), Table 5.1 | same | 2026-10-06 | low | current |
| schisto-community-treatment | WHO schistosomiasis preventive chemotherapy thresholds | WHO schistosomiasis guideline (2022) | same | 2026-10-06 | low | current |
| lf-mda-regimen | WHO lymphatic filariasis MDA regimens | WHO LF alternative MDA regimens guideline (2017) | same | 2026-10-06 | low | current |
| cystic-echinococcosis-stage | WHO cystic echinococcosis treatment | WHO cystic echinococcosis guidelines (June 2025) | same | 2026-10-06 | moderate | current |
| hat-treatment | WHO HAT treatment (acoziborole pending) | WHO HAT treatment guidelines (2024) | same | 2026-10-06 | high | current |
| arbovirus-admission-check | WHO arboviral disease clinical management | WHO arboviral guidelines (July 2025) | same | 2026-10-06 | moderate | current |
| chikungunya-case-def | WHO/PAHO chikungunya case definitions | Wkly Epidemiol Rec 2015;90:410-414 | same | 2026-10-06 | low | current |
| zika-case-def | WHO interim Zika case definitions | WHO/ZIKV/SUR/16.1 (2016) | same | 2026-10-06 | low | current |
| yellow-fever-case-def | WHO yellow fever case definitions | Wkly Epidemiol Rec 2010;85:465-472 | same | 2026-10-06 | low | current |
| trachoma-grade | WHO simplified trachoma grading system | Solomon et al., Bull WHO 2020;98:698-705 | same | 2026-10-06 | low | current |
| op-atropine-titration | Eddleston atropine dose-doubling protocol | Eddleston et al., Lancet 2008, panel 2 | same | 2026-10-06 | low | current |
| scorpion-grade-india | Mesobuthus tamulus clinical grades | Bawaskar and Bawaskar, BMJ 2011;342:c7136 | same | 2026-10-06 | low | current |
| brazil-snakebite-antivenom | Brazil Ministry of Health snakebite antivenom table | Guia de Vigilância em Saúde, 6th ed. revised, vol. 3 (2024) | same | 2026-10-06 | low | current |
| lee-white-clotting-time | Brazil Lee-White clotting time bands | Guia de Vigilância em Saúde, vol. 3 (2024), Quadro 6 | same | 2026-10-06 | low | current |
| brazil-scorpion-antivenom | Brazil scorpion antivenom table | Guia de Vigilância em Saúde, vol. 3 (2024), Quadro 3 | same | 2026-10-06 | low | current |
| brazil-spider-antivenom | Brazil spider antivenom table | Guia de Vigilância em Saúde, vol. 3 (2024), Quadro 4 | same | 2026-10-06 | low | current |
| brazil-lonomia-antivenom | Brazil Lonomia antivenom table | Guia de Vigilância em Saúde, vol. 3 (2024), Quadro 5 | same | 2026-10-06 | low | current |
| iron-supplement-who | WHO preventive iron supplementation doses | WHO iron guidelines (2016), ANC (2016), preterm care (2022) | same | 2026-10-06 | low | current |
| imci-oral-drug-bands | WHO IMCI home drug dose bands | WHO IMCI chart booklet (2014) | same | 2026-10-06 | low | current |
| imci-prereferral-injectables | WHO IMCI pre-referral injection bands | WHO IMCI chart booklet (2014), p. 17 | same | 2026-10-06 | low | current |
| visceral-leishmaniasis-2026 | WHO VL and PKDL treatment, eastern Africa and South-East Asi | WHO leishmaniasis guidelines (July 2026) | same | 2026-10-06 | moderate | current |
| newborn-temperature-who | WHO newborn hypothermia grades | WHO Thermal protection of the newborn (1997) | same | 2026-10-06 | low | current |
| newborn-hypoglycemia-who | WHO newborn hypoglycemia thresholds | WHO hypoglycaemia review (1997); Pocket book (2013) | same | 2026-10-06 | low | current |
| cutaneous-leishmaniasis-americas | PAHO cutaneous leishmaniasis treatment | PAHO leishmaniasis guideline, 2nd ed. (2022) | same | 2026-10-06 | low | current |
| chagas-stage-treatment | SBC Chagas staging and PAHO trypanocidal doses | SBC Chagas guideline (2023); PAHO Chagas guidelines (2019) | same | 2026-10-06 | low | current |
| infant-arv-prophylaxis | WHO infant HIV prophylaxis and nevirapine prophylaxis doses | WHO HIV clinical management (Dec 2025); paediatric dosing (May 2026, corr. June 2026) | same | 2026-10-06 | high | current |
| who-pediatric-arv-dose | WHO paediatric ARV weight-band dosing | WHO paediatric ARV dosing guidance (May 2026, corrigendum June 2026) | same | 2026-10-06 | high | current |
| arpraziquantel-dose | Arpraziquantel weight-band dosing | EMA arpraziquantel product information (2023); WHO EML 2025 | same | 2026-10-06 | high | current |
| vitamin-a-dose-child | WHO vitamin A doses for children by reason (routine, diarrhe | WHO VA11 (2011), IMCI chart (2014), Pocket book (2013), SAM manual (1999) | same | 2026-10-06 | low | current |
| deworming-dose-who | WHO deworming dose and frequency by group and prevalence | WHO STH preventive chemotherapy guideline (2017) | same | 2026-10-06 | low | current |
| foodborne-trematode-treatment | WHO praziquantel and triclabendazole doses for liver and lung flukes | WHO foodborne trematode expert consultation (2011); WHO Model Formulary 2008 | same | 2026-10-09 | low | current |
| aware-child-oral-dose | WHO AWaRe oral antibiotic weight bands for children | WHO AWaRe antibiotic book (2022), Table 50.1 | same | 2026-10-09 | moderate | current |
| labor-care-guide-alert | WHO Labour Care Guide alerts | WHO labour care guide user's manual (2020) | same | 2026-10-06 | low | current - a 2020 manual |
| pph-who-2025 | WHO 2025 PPH criteria | WHO/FIGO/ICM consolidated PPH guidelines (September 2025) | same | 2026-10-06 | moderate | current - a 2025 guideline that changed the diagnostic threshold; review yearly |
| who-rabies-pep | WHO rabies PEP | WHO rabies vaccines position paper (April 2018) | same | 2026-10-05 | low | current - a 2018 position paper |
| wbct20 | WHO SEARO 20WBCT | WHO SEARO snakebite guidelines (2016) | same | 2026-10-05 | low | current - a 2016 regional guideline |
| imci-ors-plan | WHO IMCI ORS plans | WHO IMCI chart booklet (March 2014) | same | 2026-10-05 | low | current - a 2014 chart; the 2024 guideline changed only zinc |
| malaria-pregnancy-treatment | WHO malaria treatment in pregnancy | WHO guidelines for malaria, 10 September 2026 (doi:10.2471/B09879) | same | 2026-10-05 | high | current - a living guideline; the first-trimester rule changed in 2022 |
| rectal-artesunate-prereferral | WHO pre-referral rectal artesunate | WHO guidelines for malaria, 10 September 2026 (doi:10.2471/B09879) | same | 2026-10-05 | moderate | current - the 2023 update kept the recommendation only with the full continuum of care |
| severe-malaria-injectable | WHO injectable severe malaria doses | WHO guidelines for malaria, 10 September 2026 (doi:10.2471/B09879) | same | 2026-10-03 | high | current - a living guideline; WHO lists a 2026 paper on single-step injectable artesunate not yet in it |
| act-weight-band-dose | WHO ACT weight bands | WHO guidelines for malaria, 10 September 2026 (doi:10.2471/B09879) | same | 2026-10-03 | high | current - a living guideline that added the under-5 kg artemether-lumefantrine band in 2025-2026; re-read every 6 months |

## State law (gate-enforced)

spec-v1388. A tile whose `META[id].citation` names a state statute or regulation (it matches
`STATE_LAW_PATTERN` in `scripts/check-citations.mjs`: N.Y. MHL, PHL, NYCRR; N.J.S.A., N.J.A.C.;
Cal. WIC, HSC, CCR; Tex. HSC, TAC, Family, Occupations, and Probate Codes) needs a row here.
**Next review** is the first day after the state's next legislative session adjourns, or the date a
pending rule is due to become permanent. The gate fails once that date has passed, so a statute
that may have changed is re-read rather than trusted. A row flagged high volatility in its own spec
carries the specific date that could change it.

| tile id | section(s) | state | verified | last amendment known | next review |
|---|---|---|---|---|---|
| tx-emergency-detention-clock | HSC 573.021(b)-(c) | TX | 2026-09-18 | Acts 2017, S.B. 344 (S.B. 1164, 2025, left the time rule unchanged) | 2027-06-01 |
| tx-protective-custody-hearing-clock | HSC 574.025(b), 574.005 | TX | 2026-09-18 | Acts 2015, S.B. 219 (574.025) | 2027-06-01 |
| ny-mhl-hold-clock | MHL 9.39, 9.37, 9.40, 9.13, 9.27; GCL 24 | NY | 2026-09-18 | text read at nysenate.gov | 2027-01-02 |
| nj-civil-commitment-clock | N.J.S.A. 30:4-27.10, 27.12, 27.20; R. 4:74-7; 30:4-27.9a window | NJ | 2026-09-18 (the 27.9a window re-read 2026-12-07) | P.L.2026, c.59 (S4407, approved 2026-07-30) moved the 27.9a window to 2027-04-30 (Supplement to Directive #06-25, 2026-08-17); review before it lapses | 2027-04-15 |
| ca-5150-hold-timeline | WIC 5150, 5250, 5256, 5260, 5270.15 | CA | 2026-12-07 (no 2026 chapter on any cited section, per leginfo's chaptered-bill cross-reference) | Stats. 2024, ch. 492 (SB 1511), 5250 | 2027-10-15 |
| ca-ed-psych-detention-1799 | HSC 1799.111 | CA | 2026-12-07 (no 2026 chapter on any cited section, per leginfo's chaptered-bill cross-reference) | Stats. 2023, ch. 637 (SB 43) | 2027-10-15 |
| ca-5585-minor-hold | WIC 5585.50 | CA | 2026-12-07 (no 2026 chapter on any cited section, per leginfo's chaptered-bill cross-reference) | Stats. 2013, ch. 23 (AB 82) | 2027-10-15 |
| pmp-check-required | NY PHL 3343-a(2); N.J.A.C. 13:45A-35.9; CA HSC 11165.4; TX HSC 481.0764-.0765 | NY, NJ, CA, TX | 2026-09-18 | CA: Stats. 2023, ch. 144 (AB 1731); TX: Acts 2019, S.B. 1564 | 2027-01-02 |
| acute-opioid-rx-limit | NY PHL 3331(5); N.J.A.C. 13:35-7.6; TX HSC 481.07636 | NY, NJ, TX | 2026-09-18 | TX: Acts 2019, H.B. 2174 | 2027-01-02 |
| tx-aprn-pa-controlled-delegation | Occ. Code 157.0511 | TX | 2026-09-18 | Acts 2013, S.B. 406 | 2027-06-01 |
| nurse-license-training-requirements | NY SSL 413 (Ch. 25, L. 2024); Educ. Law 6505-b; N.J.A.C. 13:37-5.3; 16 CCR 1451; 22 TAC 216.3 | NY, NJ, CA, TX | 2026-11-21 (NY child-abuse page re-read; NJ/CA/TX 2026-09-18) | Ch. 25, L. 2024 (deadline 2026-11-17 passed with no extension; copy now "was due by") | 2027-01-02 |
| ca-np-103-104-tracker | B&P 2837.103, 2837.104 | CA | 2026-12-07 | AB 890 (2020), as amended; SB 1302 (Stats. 2026, ch. 429) lets the 103 transition to practice be completed in a board-identified state from 2027-01-01 | 2027-10-15 |
| tx-prescriptive-authority-agreement | Occ. Code 157.0512 | TX | 2026-09-18 | Acts 2019, H.B. 278 (repealed former (f-1)) | 2027-06-01 |
| mandated-report-router | NY SSL 415, PHL 2803-d; N.J.S.A. 9:6-8.10, 52:27D-409; CA PC 11166, 11160, WIC 15630; TX Fam. Code 261.101, HRC 48.051 | NY, NJ, CA, TX | 2026-09-18 | TX: S.B. 571 (2025), 48th -> 24th hour | 2027-01-02 |
| ny-hiv-hcv-test-offer | PHL 2781-a, 2171 | NY | 2026-09-18 | text read at nysenate.gov | 2027-01-02 |
| ca-adverse-event-1279 | HSC 1279.1 | CA | 2026-12-07 (no 2026 chapter on any cited section, per leginfo's chaptered-bill cross-reference) | Stats. 2007, ch. 130 | 2027-10-15 |
| tx-sa-forensic-exam-window | CCP 56A.303; HSC 323.004 | TX | 2026-09-18 | read on the official mirror | 2027-06-01 |
| minor-self-consent | CA Fam. Code 6922-6929, 7002, 7050; TX Fam. Code 1.104, 31.006, 32.003; NY PHL 2504, 2305, MHL 33.21, 22.11; N.J.S.A. 9:17A-1, 9:17A-4 | NY, NJ, CA, TX | 2026-09-19 | CA: AB 260 (2025); NY text updated 2025-08-08; NJ FindLaw current as of 2024-01-01 | 2027-01-02 |
| ny-aot-kendras-law | MHL 9.60(c) | NY | 2026-09-18 | read on nysenate.gov | 2027-01-02 |
| ca-grave-disability-sb43 | WIC 5008(h) | CA | 2026-12-07 (no 2026 chapter on any cited section, per leginfo's chaptered-bill cross-reference) | SB 43 (2023); SB 1238 (2024) | 2027-10-15 |
| ca-care-court-eligibility | WIC 5972; WIC 5970.5 | CA | 2026-12-07 (no 2026 chapter on any cited section, per leginfo's chaptered-bill cross-reference) | SB 27 (2025), effective 2026-01-01; high volatility | 2027-10-15 |
| tx-emergency-detention-criteria | HSC 573.001, 573.012, 573.022 | TX | 2026-09-18 | SB 1164 (2025) | 2027-06-01 |
| ny-fhcda-surrogate | PHL 2994-b, 2994-d | NY | 2026-09-18 | read on nysenate.gov | 2027-01-02 |
| ca-surrogate-decisionmaker | Prob. Code 4711, 4712, 4715 | CA | 2026-12-07 (no 2026 chapter on any cited section, per leginfo's chaptered-bill cross-reference) | AB 2338 (2022) | 2027-10-15 |
| tx-surrogate-consent-hierarchy | HSC 313.004; 166.039 | TX | 2026-09-18 | read on the official mirror | 2027-06-01 |
| ny-health-care-proxy-check | PHL 2980, 2981 | NY | 2026-09-18 | read on nysenate.gov | 2027-01-02 |
| ny-molst-checklist-router | NYSDOH MOLST checklists and form DOH-5003 (06/25) | NY | 2026-09-19 | form and checklists revised June 2025 | 2027-01-02 |
| tx-ooh-dnr-validity | HSC 166.003, 166.082-166.092 | TX | 2026-09-18 | read on the official mirror | 2027-06-01 |
| tx-in-hospital-dnr-pathway | HSC 166.203-166.205 | TX | 2026-09-18 | SB 11 (2019) | 2027-06-01 |
| ny-maid-timeline | PHL 2899-e, 2899-f; 10 NYCRR 1008.1; NYSDOH MAID FAQ (August 2026) | NY | 2026-11-30 (FAQ 2026-09-19) | 10 NYCRR 1008.1 and 35.7 adopted without changes, effective 2026-10-28 (State Register, October 28, 2026, HLT-22-26-00001-A); health.ny.gov refused the fetch on 2026-11-30, so the FAQ's 30-day expiry was not re-read | 2027-01-02 |
| nj-maid-timeline | N.J.S.A. 26:16-10, 26:16-11 | NJ | 2026-12-07 | FindLaw text current as of 2024-01-01, unchanged; waiver bills S710 / A3705 still in committee since 2026-01-13 (NJ Legislature bill history) | 2027-07-01 |
| ca-eoloa-timeline | HSC 443.2, 443.3 | CA | 2026-12-07 (no 2026 chapter on any cited section, per leginfo's chaptered-bill cross-reference) | SB 380 (2021); SB 403 (2025) repealed the 443.215 sunset | 2027-10-15 |
| tx-ethics-review-timeline | HSC 166.046 | TX | 2026-09-18 | 2023 amendments (25 days) | 2027-06-01 |
| nj-death-religious-exemption | N.J.S.A. 26:6A-5 | NJ | 2026-12-07 | FindLaw text current as of 2024-01-01, unchanged; no 2026 bill found citing 26:6A-5 | 2027-10-15 |
| tx-death-cert-deadline | HSC 193.005 | TX | 2026-09-18 | read on the official mirror | 2027-06-01 |
| prenatal-infection-screening-schedule | TX HSC 81.090; CA HSC 120685, 125085, 125090; NY PHL 2308, 10 NYCRR 69-1.3(n), 69-3, 405.21; N.J.S.A. 26:4-49.1, N.J.A.C. 8:61-4.2 to 4.4 | NY, NJ, CA, TX | 2026-09-19 | CA follows the latest CDPH guideline; NY syphilis FAQ publication 21452 (February 2026) | 2027-01-02 |
| nys-newborn-screen-planner | Wadsworth Specimen Collection Guide (March 2026) | NY | 2026-09-18 | program guide, updated March 2026 | 2027-03-01 |
| tx-neonatal-level-match | 25 TAC 133.186-133.189 | TX | 2026-09-18 | amended effective 2023-06-22; read on Cornell LII | 2027-06-01 |
| tx-maternal-level-reference | 25 TAC 133.206-133.209 | TX | 2026-09-18 | amended effective 2023-01-08; read on Cornell LII | 2027-06-01 |
| ca-safe-surrender | HSC 1255.7 | CA | 2026-12-07 | AB 1628 (KID Act, Stats. 2026, ch. 534): 30 days of age from 2027-01-01 | 2027-10-15 |
| ca-apot-calculator | HSC 1797.120, 1797.120.5 | CA | 2026-12-07 (no 2026 chapter on any cited section, per leginfo's chaptered-bill cross-reference) | AB 40 (2023) | 2027-10-15 |
| ca-homeless-discharge-1262-5 | HSC 1262.5(n), (o) | CA | 2026-12-07 (no 2026 chapter on any cited section, per leginfo's chaptered-bill cross-reference) | SB 1152 (2018) | 2027-10-15 |
| aqi-pm25 | EPA AQI Technical Assistance Document (May 2026) | US | 2026-09-18 | PM2.5 breakpoints revised 2024 | 2027-06-01 |
| calosha-outdoor-heat | 8 CCR 3395 | CA | 2026-12-07 (dir.ca.gov history unchanged; nothing on OSHSB's proposed or approved lists for the section) | read on dir.ca.gov | 2027-07-01 |
| calosha-indoor-heat | 8 CCR 3396 | CA | 2026-12-07 (dir.ca.gov history unchanged; nothing on OSHSB's proposed or approved lists for the section) | read on dir.ca.gov | 2027-07-01 |
| calosha-wildfire-smoke | 8 CCR 5141.1 | CA | 2026-12-07 (dir.ca.gov history unchanged; nothing on OSHSB's proposed or approved lists for the section) | read on dir.ca.gov | 2027-07-01 |
| ca-valley-fever-test-prompt | CDPH CAHAN, January 18, 2024 | CA | 2026-12-07 (still CDPH's latest coccidioidomycosis advisory; the CAHAN list, current to November 25, 2026, has no newer one) | health advisory | 2027-07-01 |
| npep-2025 | CDC nPEP guideline, MMWR Recomm Rep 2025;74(RR-1) | US | 2026-09-18 | erratum MMWR 2025;74(35) | 2027-06-01 |
| doxy-pep | CDC doxy-PEP guideline, MMWR Recomm Rep 2024;73(RR-2) | US | 2026-09-18 | 2024 guideline | 2027-06-01 |
| strongyloides-presumptive | CDC Domestic Refugee Health Guidance: Intestinal Parasites | US | 2026-09-18 | page last updated 2025-01-30 | 2027-06-01 |
| room-air-changes | CDC Guidelines for Environmental Infection Control in Health-Care Facilities (2003), Appendix B, Table B.1 | US | 2026-10-11 | page dated 2024-01-11; under the weekly page watch | 2027-10-11 |
| storage-excursion-summary | CDC Vaccine Storage and Handling Toolkit: storage ranges and excursion steps | US | 2026-10-11 | July 2026 edition; under the weekly page watch | 2027-07-31 |
| in-use-discard-time | CDC Preventing Unsafe Injection Practices: the 28-day sentence for an opened multi-dose vial | US | 2026-10-11 | page dated 2024-03-26; under the weekly page watch | 2027-10-11 |
| au-rate-saar | CDC NHSN Antimicrobial Use and Resistance (AUR) Module protocol: Table 4 rates and the SAAR; NHSN Statistics Calculator guide: the SAAR p-value and interval | US | 2026-11-07 | July 2026 edition; CDC reissues the protocol each January and July | 2027-02-01 |
| cdi-labid-category | CDC NHSN MDRO and CDI Module protocol: duplicate, onset, incident and recurrent definitions | US | 2026-10-12 | January 2026 edition; CDC reissues the protocol each January | 2027-02-01 |
| nhsn-sir | CDC NHSN SIR Guide: the SIR and the 1.0-predicted minimum; NHSN SAS macros: mid-P p-value and interval | US | 2026-11-07 | guide updated March 2024, macros May 2021; CDC revises the guide with each re-baseline | 2027-05-07 |
| device-utilization-ratio | CDC NHSN Patient Safety Component Manual chapters 4, 7 and 10: device utilization ratio | US | 2026-10-19 | January 2026 edition; CDC reissues the manual each January | 2027-02-01 |
| device-infection-rate | CDC NHSN Patient Safety Component Manual chapters 4, 7 and 10: CLABSI, CAUTI and VAE rates; NHSN rateCIcomp macro: the interval | US | 2026-11-07 | January 2026 edition; CDC reissues the manual each January | 2027-02-01 |
| outbreak-attack-rates | CDC Principles of Epidemiology in Public Health Practice, 3rd ed., Lesson 3 sections 2 and 5 | US | 2026-10-19 | archived third edition; definitions stable | 2027-10-19 |
| hcp-exposure-clock | CDC Infection Control in Healthcare Personnel: measles, mumps, rubella, varicella and pertussis sections | US | 2026-10-19 | sections updated January 2024 to March 2026; under the weekly page watch | 2027-04-19 |
| hcp-illness-return-date | CDC Infection Control in Healthcare Personnel: seven section pages | US | 2026-10-19 | sections updated January 2024 to March 2026; under the weekly page watch | 2027-04-19 |
| osha-noise-dose | OSHA 29 CFR 1910.95 (c), (d)(2)(i), Table G-16 and Appendix A: noise dose, Table G-16a and the TWA formula | US | 2026-10-19 | eCFR current to 2026-10-16; under the weekly eCFR watch | 2027-10-19 |
| osha-standard-threshold-shift | OSHA 29 CFR 1910.95 (g)(7)-(g)(10) and Appendix F, Tables F-1 and F-2 | US | 2026-10-19 | eCFR current to 2026-10-16; under the weekly eCFR watch | 2027-10-19 |
| osha-lead-medical-removal | OSHA 29 CFR 1910.1025 (j)(2) and (k)(1): blood lead monitoring, removal and return | US | 2026-10-19 | eCFR current to 2026-10-16; under the weekly eCFR watch | 2027-10-19 |
| fmcsa-bp-certification | FMCSA 49 CFR Part 391 Appendix A section E and 49 CFR 391.45(b) | US | 2026-10-19 | eCFR current to 2026-10-16; 391.45 under the weekly eCFR watch, the appendix (no section number) is not | 2027-04-19 |
| fmcsa-hearing-standard | FMCSA 49 CFR 391.41(b)(11) and Part 391 Appendix A section I | US | 2026-10-19 | eCFR current to 2026-10-16; 391.41 under the weekly eCFR watch | 2027-10-19 |
| osha-lead-airborne-pel-shift | OSHA 29 CFR 1910.1025 (b), (c)(1) and (c)(2) | US | 2026-10-19 | eCFR current to 2026-10-16; under the weekly eCFR watch | 2027-10-19 |
| nursing-hppd | Stated arithmetic: hours over patient days, skill mix | US | 2026-10-19 | an identity; no source number | 2027-10-19 |
| pbj-hours-per-resident-day | CMS Five-Star Technical Users' Guide, September 2026: Staffing Domain, the six exclusion criteria, Scoring Exceptions | US | 2026-10-19 | CMS revises the guide most quarters; re-read with each edition | 2027-01-19 |
| pbj-case-mix-adjusted-hours | CMS Five-Star Technical Users' Guide, September 2026: Case-Mix Adjustment formula | US | 2026-10-19 | CMS revises the guide most quarters; re-read with each edition | 2027-01-19 |
| nursing-home-staffing-star | CMS Five-Star Technical Users' Guide, September 2026: scoring rules, rescaling, Table 3 and Appendix Table A2 (cut points of July 2024) | US | 2026-10-19 | CMS revises the guide most quarters and the cut points by edition; re-read with each edition | 2027-01-19 |
| staff-turnover-rate | CMS Five-Star Technical Users' Guide, September 2026: Specifications for Staff Turnover Measures; general rates are identities | US | 2026-10-19 | CMS revises the guide most quarters; re-read with each edition | 2027-01-19 |
| fte-from-hours | CMS Hospital Provider Cost Report Data Dictionary (March 2024): FTE - Employees on Payroll | US | 2026-10-19 | dictionary updated March 2024 | 2027-10-19 |
| bed-occupancy-alos | CMS Hospital Provider Cost Report Data Dictionary (March 2024): Number of Beds, Total Bed Days Available, Total Discharges | US | 2026-10-19 | dictionary updated March 2024 | 2027-10-19 |
| overtime-agency-share | Stated arithmetic: shares of worked hours and the premium | US | 2026-10-19 | an identity; no source number | 2027-10-19 |
| unit-budget-variance | Stated arithmetic: the flexible-budget decomposition | US | 2026-10-19 | an identity; no source number | 2027-10-19 |
| case-mix-index | Stated arithmetic: sum of MS-DRG weights over discharges; weights entered by the reader | US | 2026-10-19 | an identity; no weight file bundled | 2027-10-19 |
| staffing-grid | Stated arithmetic: HPPD × census ÷ 24, rounded up | US | 2026-10-19 | an identity; no source number | 2027-10-19 |
| levey-jennings-limits | Stated arithmetic: mean, sample SD, CV and limits | US | 2026-10-19 | an identity; no source number | 2027-10-19 |
| clia-pt-acceptance | 42 CFR 493.931 and 493.941, Table 2 to paragraph (c)(2), as amended July 11, 2022 | US | 2026-10-19 | eCFR current to 2026-10-16; under the weekly eCFR watch | 2027-10-19 |
| pt-event-score | 42 CFR 493.931(c)(4)-(5), 493.941(c)(4)-(5), 493.841, 493.851 and 493.2 | US | 2026-10-19 | eCFR current to 2026-10-16; under the weekly eCFR watch | 2027-10-19 |
| calibration-verification | 42 CFR 493.1255(b) | US | 2026-10-19 | eCFR current to 2026-10-16; under the weekly eCFR watch | 2027-10-19 |
| turnaround-time-percentile | Stated arithmetic: median and nearest-rank percentile | US | 2026-10-19 | an identity; no source number | 2027-10-19 |
| incidence-prevalence | CDC Principles of Epidemiology, 3rd ed., Lesson 3 section 2 | US | 2026-10-19 | archived third edition; definitions stable | 2027-10-19 |
| mortality-measures | CDC Principles of Epidemiology, 3rd ed., Lesson 3 section 3, Table 3.4 | US | 2026-10-19 | archived third edition; definitions stable | 2027-10-19 |
| ypll | CDC Principles of Epidemiology, 3rd ed., Lesson 3 section 3, Tables 3.9 and 3.10 | US | 2026-10-19 | archived third edition; definitions stable | 2027-10-19 |
| attributable-proportion | CDC Principles of Epidemiology, 3rd ed., Lesson 3 section 6 | US | 2026-10-19 | archived third edition; definitions stable | 2027-10-19 |
| vaccine-effectiveness | CDC Principles of Epidemiology, 3rd ed., Lesson 3 section 6 and Table 3.13 | US | 2026-10-19 | archived third edition; definitions stable | 2027-10-19 |
| smr | Stated arithmetic: observed over expected | US | 2026-10-19 | an identity; no source number | 2027-10-19 |
| direct-age-standardization | CDC Principles of Epidemiology, 3rd ed., Lesson 3 section 3; NCI SEER 2000 U.S. standard population (19 age groups) | US | 2026-10-19 | the 2000 standard is fixed; SEER page hash recorded in spec-v1659 | 2027-10-19 |
| hardy-weinberg-carrier | Hardy GH, Science 1908;28:49-50 (the equilibrium p : 2q : r) | International | 2026-10-19 | a 1908 letter; stable | 2027-10-19 |
| residual-carrier-risk | ACMG practice resource on carrier screening (Genet Med 2021;23:1793) over Bayes' theorem | International | 2026-11-07 | the arithmetic is an identity and the inputs come from the laboratory report, but the tile now also states ACMG's own printed product and its three cautions, so a revision of the practice resource could move the wording it quotes. ACMG is not in ISSUER_PATTERN and this is the only tile citing it | 2027-11-07 |
| recessive-couple-risk | Stated arithmetic: Mendelian segregation | International | 2026-10-19 | an identity | 2027-10-19 |
| x-linked-bayes-risk | Stated arithmetic: Bayes' theorem | International | 2026-10-19 | an identity; no prior is built in | 2027-10-19 |
| coefficient-of-relationship | Wright S, Am Nat 1922;56:330-338 (the path rule) | International | 2026-10-19 | a 1922 paper; stable | 2027-10-19 |
| bayes-risk-table | Stated arithmetic: Bayes' theorem | International | 2026-10-19 | an identity | 2027-10-19 |
| acmg-variant-classify | Richards 2015 Table 5; Tavtigian 2018 and 2020; ClinGen SVI strength notation (2017) and PM2 recommendation (2020) | International | 2026-11-07 | ClinGen SVI may change a default strength (PM2 did in 2020); recheck the SVI pages | 2027-05-07 |
| tpa-eligibility | AHA/ASA 2026 acute ischemic stroke guideline (sections 4.3, 4.6; Tables 7, 8) and its July 27, 2026 correction; TNKase and Activase labels | US | 2026-11-07 | AHA issues focused updates and corrections; recheck the guideline page for a newer correction and the labels on DailyMed | 2027-05-07 |
| sample-size-proportion | Lwanga and Lemeshow, Sample size determination in health studies (WHO, 1991), Tables 1 and 2 | International | 2026-11-21 | a 1991 manual; stable | 2027-11-21 |
| sample-size-two-groups | Lwanga and Lemeshow, Sample size determination in health studies (WHO, 1991), Tables 4 and 5 | International | 2026-11-21 | a 1991 manual; stable | 2027-11-21 |
| herd-immunity-threshold | Randolph and Barreiro, Immunity 2020;52:737-743; Martcheva, An Introduction to Mathematical Epidemiology (Springer, 2015), ch. 9 and Table 9.3 | International | 2026-11-23 | standard theory in two fixed publications; stable | 2027-11-23 |
| kdri-kdpi | OPTN KDPI guide (April 23, 2026) and KDRI-to-KDPI mapping table (2025 reference population) | US | 2026-11-07 | OPTN updates the mapping table and scaling factor each spring; the tool refuses after June 30, 2027 until the next table is read | 2027-05-07 |
| qrs-detect-trace | Pan and Tompkins 1985; MIT-BIH Arrhythmia Database (validation) | International | 2026-11-07 | a 1985 algorithm; rerun scripts/validate-qrs-mitdb.mjs after any change to the detector | 2027-11-07 |
| hrv-frequency-domain | Task Force of the ESC and NASPE, Circulation 1996, Table 2 | International | 2026-11-07 | a 1996 standard; stable | 2027-11-07 |
| eeg-band-power | Kane 2017 IFCN glossary and its 2019 corrigendum (band edges only) | International | 2026-11-07 | the IFCN may revise the glossary | 2027-11-07 |
| hrv-time-domain | Task Force of the ESC and NASPE, Circulation 1996, Table 1 | International | 2026-11-07 | a 1996 standard; stable | 2027-11-07 |
| ectopy-burden | Stated arithmetic: counts over their denominators | International | 2026-11-07 | an identity | 2027-11-07 |
| spo2-arms-accuracy | FDA pulse oximeter guidance (2013 final; January 2025 draft); Bland and Altman 2007 | US | 2026-11-07 | the draft may be finalized; both PDFs are under the weekly page watch and the tool stops answering after 2027-05-07 until re-read | 2027-05-07 |
| pwv-carotid-femoral | Van Bortel 2012 consensus (abstract); AHA 2015 Recommendation 6.1 | International | 2026-11-07 | consensus values; recheck for a newer statement | 2027-11-07 |
| cyp-list-check | FDA Examples of Drugs that Interact with CYP Enzymes and Transporter Systems, Table 1 (weekly dataset) | US | 2026-11-07 | read weekly; the tool stops answering 14 days after the last successful fetch | 2027-05-07 |
| ddi-basic-screen | ICH M12 (Step 4, May 21, 2024), sections 2.1.2.1 and 2.1.2.2, Table 6 | International | 2026-11-07 | ICH may issue a Q&A or revision; the PDF is under the weekly page watch | 2027-05-07 |
| ddi-static-aucr | ICH M12 (Step 4, May 21, 2024), section 7.5.1, Table 3 | International | 2026-11-07 | ICH may issue a Q&A or revision; the PDF is under the weekly page watch | 2027-05-07 |
| ddi-cr-ir-predict | Ohno 2007 and 2008 (abstracts); Tod 2014 | International | 2026-11-07 | published papers; the equations do not change | 2027-11-07 |
| enzyme-recovery-time | ICH M12 (Step 4, May 21, 2024), Table 6 | International | 2026-11-07 | ICH may revise Table 6; the PDF is under the weekly page watch | 2027-05-07 |
| ddi-strength-classify | FDA Examples of Drugs that Interact with CYP Enzymes and Transporter Systems, Table 2 legend | US | 2026-11-07 | FDA revises the page in place (content current as of 05/29/2026); recheck the potency definitions | 2027-05-07 |
| dose-history-level | Stated arithmetic: one-compartment superposition | International | 2026-11-07 | an identity | 2027-11-07 |
| two-compartment-params | Stated arithmetic: two-compartment model identities | International | 2026-11-07 | an identity | 2027-11-07 |
| emax-hill-effect | Stated arithmetic: the sigmoid Emax (Hill) equation | International | 2026-11-07 | an identity | 2027-11-07 |
| vcf-variant-lookup | VCFv4.5 specification (hts-specs); SAMv1 section 4.1 (BGZF) | International | 2026-11-07 | hts-specs revises VCF in place; recheck the version line the reader accepts (4.0 to 4.5) | 2027-11-07 |
| vcf-qc-summary | VCFv4.5 specification (hts-specs) | International | 2026-11-07 | hts-specs revises VCF in place | 2027-11-07 |
| max-credible-allele-frequency | Whiffin 2017 and the authors' calculator (alleleFrequencyApp server.R) | International | 2026-11-07 | a 2017 paper; the calculator source was unchanged at the build | 2027-11-07 |
| ischemia-time-clock | Stated arithmetic: elapsed time between recorded events | US | 2026-10-19 | an identity; no OPTN definition stated | 2027-10-19 |
| donor-recipient-size-match | Stated arithmetic: ratios, with the Mosteller BSA | US | 2026-10-19 | an identity; no range is given | 2027-10-19 |
| t-macs | Body R et al., Emerg Med J 2017, read in open reprints (PMC8499458, PMC6731951, PMC6830682) | UK | 2026-10-20 | a published model; the authors' updating study may revise it | 2027-10-20 |
| ddd-rate | WHO Collaborating Centre for Drug Statistics Methodology, Use of ATC/DDD: DDDs per 100 bed days | International | 2026-10-12 | undated web page; no DDD values are reproduced | 2027-10-12 |
| antimicrobial-day-counter | CDC NHSN Antimicrobial Use and Resistance (AUR) Module protocol: antimicrobial days and days present | US | 2026-10-12 | July 2026 edition; CDC reissues the protocol each January and July | 2027-02-01 |
| vaccine-interval-validity | CDC ACIP General Best Practice Guidelines for Immunization: timing and spacing (4-day grace period, 28 days between live vaccines) | US | 2026-10-12 | read in CDC's PDF edition; the web page (July 24, 2024) refused the request at build | 2027-04-12 |
| contraceptive-missed-pill | CDC U.S. Selected Practice Recommendations for Contraceptive Use, 2024: late or missed combined and progestin-only pills (Figures 1 and 5) | US | 2026-10-12 | 2024 edition (MMWR Recomm Rep 73(RR-3)), read in the PMC full text and on the figure images | 2027-10-12 |
| contraception-start-backup | CDC U.S. Selected Practice Recommendations for Contraceptive Use, 2024: need for back-up contraception by method, and Box 3 | US | 2026-10-12 | 2024 edition (MMWR Recomm Rep 73(RR-3)), read in the PMC full text | 2027-10-12 |
| depot-injection-window | CDC U.S. Selected Practice Recommendations for Contraceptive Use, 2024: timing of repeat DMPA injections (13 weeks; up to 15 weeks without back-up), beside the FDA labels | US | 2026-10-12 | 2024 edition (MMWR Recomm Rep 73(RR-3)), read in the PMC full text; the labels are watched weekly on DailyMed | 2027-10-12 |
| emergency-contraception-window | CDC U.S. Selected Practice Recommendations for Contraceptive Use, 2024: emergency contraception within 5 days, beside the Plan B One-Step and ella labels | US | 2026-10-12 | 2024 edition (MMWR Recomm Rep 73(RR-3)), read in the PMC full text; the labels are watched weekly on DailyMed | 2027-10-12 |
| nurse-staffing-ratio-check | 22 CCR 70217(a); 22 CCR 71215.1 (emergency); 10 NYCRR 405.22(5) | CA, NY | 2026-09-19 (71215.1 and its readoption read 2026-11-30) | 71215.1 emergency rule effective 2026-06-01, lasts 180 days unless readopted; CDPH's notice of November 2, 2026 proposes readopting the same text (DPH-19-001E_Text.pdf, May 7, 2026) to be in effect 2026-11-28; OAL lists file 2026-1109-02EEFP as approved 2026-11-17. The effective date itself was not confirmed. A readoption lasts at most 180 days, so counted from the approval it ends no later than 2027-05-15, the date to use for the review after this one; permanent rules are due by 2027-07-31 | 2027-01-02 |
| ca-wpv-report-clock | 8 CCR 3342(b), (g) | CA | 2026-12-07 (dir.ca.gov history unchanged; nothing on OSHSB's proposed or approved lists for the section) | read on dir.ca.gov | 2027-07-01 |
| mandatory-overtime-check | NY Labor Law 167; N.J.S.A. 34:11-56a33, N.J.A.C. 8:43E-8; TX HSC 258.002-258.005 | NY, NJ, TX | 2026-09-19 | NJ FindLaw text current as of 2024-01-01 | 2027-01-02 |
| staffing-committee-check | NY PHL 2805-t; TX HSC 257.004 | NY, TX | 2026-09-19 | read on nysenate.gov and the official mirror | 2027-01-02 |
| tx-workplace-violence-plan-audit | HSC 331.002-331.004 | TX | 2026-09-19 | SB 240 (2023) | 2027-06-01 |
| tx-safe-harbor-decision-aid | Occ. Code 303.005; 22 TAC 217.20 | TX | 2026-09-19 | 217.20 as amended 2019-10-22 (Cornell LII copy) | 2027-06-01 |
| nursing-home-staffing-check | NY PHL 2895-b; N.J.S.A. 30:13-18; CA HSC 1276.65 | NY, NJ, CA | 2026-09-19 | NJ FindLaw text current as of 2024-01-01 | 2027-01-02 |
| reportable-condition-urgency | CA 17 CCR 2500 list (June 2025); TX DSHS Notifiable Conditions 2026; NYSDOH DOH-389 requirements #8218 (08/26), 10 NYCRR 2.10; NJDOH N.J.A.C. 8:57-2.2-2.4 summary (January 2026) | CA, TX, NY, NJ | 2026-09-19 | TX list expires 2026-12-31 and is reissued each January | 2027-01-02 |
| safe-haven-infant-check | TX Fam. Code 262.301-262.309; N.J.S.A. 30:4C-15.7; NY Penal Law 260.00 | NY, NJ, TX | 2026-09-19 | TX SB 780 (2023); NJ FindLaw current as of 2024-01-01 | 2027-01-02 |
