# scope: MDCalc-equivalent catalog parity, on Sophie's terms

> Status: committed (2026-05-17). Long-horizon scope statement.
> Companion to [docs/spec-v10.md](spec-v10.md) (positioning) and
> [docs/spec-v11.md](spec-v11.md) (correctness floor).
>
> This is not a roadmap with dates. It is the **direction of
> travel**: Sophie intends to eventually carry every clinically
> actionable calculator a healthcare worker would otherwise reach
> for MDCalc to find, plus the billing / coding / regulatory
> surface MDCalc does not cover. The commitment is to the
> *direction*; the speed is bounded by the [spec-v11](spec-v11.md)
> quality floor and the solo-developer cadence the project runs at.

## 1. The commitment

Over time â measured in years, not quarters â sophiewell.com will
host every calculator that meets all of:

1. **Actionable.** The calculator produces a result a clinician
   acts on (score â risk band, formula â dose / rate / fluid,
   threshold â admit / discharge / order). "Look at this reference
   table" tiles are deferred to the reference-tile contract
   already in [spec-v8 Â§3.1](spec-v8.md); they are valid but they
   are not the priority.
2. **Cited.** The calculator has a primary published source â
   peer-reviewed paper, society guideline, regulatory publication,
   or an agency dataset. No "common practice" tiles whose source
   is folk knowledge.
3. **Deterministic.** Pure function of inputs. No model in the
   loop, no external call at render time.
4. **In Sophie's audience** ([spec-v10 Â§2.1](spec-v10.md)): used
   by bedside clinicians, billers / coders, EMS / field-medicine
   workers, healthcare educators, or by patients via the existing
   simple-decoder surface.

The target is **not** "match MDCalc's count." MDCalc ships some
tiles Sophie will deliberately skip (single-center validations,
sponsored disease-awareness calculators, tools whose primary use
is marketing a drug class). The target is **the actionable subset
of MDCalc, plus everything MDCalc does not cover** (billing
codes, claims-adjustment reasons, NSA eligibility, ABN, COBRA
timeline, ACA SEP, CMS-1500, UB-04, HIPAA RoA, the patient-
literacy decoders, the field-medicine and EMS workflow tiles).

> **Amended by [spec-v29](spec-v29.md):** The "everything MDCalc
> does not cover" clause is **narrowed**. The surviving billing /
> coding / regulatory surface is now only the *calculator-shaped*
> rows (time-based E/M selector, NDC 10/11 converter, HIPAA
> 60-day breach clock, and the patient-facing workflow
> *generators* in Group H). Code-reference indexes, patient-
> administrative infographics, reference tables of normal values,
> hazmat / occupational reference cards, and single-class clinical
> reference cards are now permanently out of scope per
> [spec-v29 Â§3](spec-v29.md). The one-line test is now: **a tile
> that does not consume at least one user input and produce a
> computed output is not in scope for Sophie.** v29 deletes 47
> reference-only tiles and adds 20 nurse-bedside calculators;
> the catalog shrinks for the first time in the project's
> history. (The spec-v29 ledger projected 603 -> 576 from an
> over-counted base; actual at v29 close is 230 tiles; v30
> close â [spec-v30](spec-v30.md), which re-admits two
> thermal-emergency staging tiles as decision tools â is 232;
> v31 close â [spec-v31](spec-v31.md), which adds the Beers
> deprescribing checker â is 233; v32 close â
> [spec-v32](spec-v32.md), which adds three non-verbal pain
> scales (FLACC, PAINAD, NIPS) â is 236; v33 close â
> [spec-v33](spec-v33.md), which adds N-PASS, CRIES, and POSS â
> is 239; v34 close â [spec-v34](spec-v34.md), which adds
> COMFORT-B, WAT-1, and SBS â is 242; v35 close â
> [spec-v35](spec-v35.md), which adds SOS as the WAT-1 companion
> â is 243; v36 close â [spec-v36](spec-v36.md), which adds
> MEOWS as the maternal track-and-trigger â is 244; v37 close â
> [spec-v37](spec-v37.md), which adds CPSS and LAMS as the
> prehospital / ED stroke triage scales â is 246; v38 close â
> [spec-v38](spec-v38.md), which adds RACE as the prehospital
> LVO predictor companion to LAMS â is 247; v39 close â
> [spec-v39](spec-v39.md), which adds ROSIER as the ED
> stroke-recognition scale with mimic discrimination â is 248;
> v40 close â [spec-v40](spec-v40.md), which adds GUSS as the
> post-stroke bedside dysphagia screen â is 249; v41 close â
> [spec-v41](spec-v41.md), which adds FOUR Score as the ICU
> coma scale for intubated patients â is 250; v42 close â
> [spec-v42](spec-v42.md), which adds Katz ADL as the geriatric
> / discharge-planning functional-status index â is 251; v43
> close â [spec-v43](spec-v43.md), which adds Lawton IADL as the
> instrumental-ADL companion to Katz â is 252; v44 close â
> [spec-v44](spec-v44.md), which adds the Barthel Index as the
> rehab-nursing weighted ADL â is 253; v45 close â
> [spec-v45](spec-v45.md), which adds the C-SSRS Screener as the
> bedside suicide-risk screening tile â is 254; v46 close â
> [spec-v46](spec-v46.md), a CI / source-of-truth pass that adds
> the catalog-truth invariants but **zero new tiles** â is 254;
> v50 close â [spec-v50](spec-v50.md), a governance pass that
> codifies the eight posture commitments as automated checks and
> ships the public `/commitments/` page but adds **zero new
> tiles** â is 254; v52 close â [spec-v52](spec-v52.md), which
> adds the Prior-Auth Packet Linter (`pa-lint`) as the first
> instance of the new `shape: 'document-linter'` tile shape
> (the existing 254 default to `shape: 'numeric'`) â is 255;
> v53/v54 close â output-safety and citation-integrity hardening
> passes with **zero new tiles** â is 255; v55 close â
> [spec-v55](spec-v55.md), which adds 13 bedside hematology,
> renal/acid-base, and oxygenation calculators â is 268; v56
> close â [spec-v56](spec-v56.md), which adds 13 weight-based
> dosing, infusion-titration, and bedside-toxicology calculators
> â is 281; v57 close â [spec-v57](spec-v57.md), which adds 14
> brief screeners, decision rules, and triage scores â is 295; v58 close â adds 12 neonatal, maternal, and pediatric/adult ICU bedside scores â is 307; v61 close â [spec-v61](spec-v61.md), which adds 12 bedside medication-safety, electrolyte/fluid, and OB/peds tiles â is 319; v62 Part B â [spec-v62](spec-v62.md), which adds all 9 planned ICU-infusion / med-surg / OB-neonatal tiles (wave 1: 7 unambiguous tiles; wave 2: the two pinned-constant tiles `norepi-equiv` and `neo-phototherapy`) and converts the two residual static reference tables (`peds-dose`, `anticoag-reversal`) into Â§3 input-driven calculators (no count change for the conversions) â is 328; v63 Part B â [spec-v63](spec-v63.md), the ops-side counterpart: a shared regulatory-deadline engine (`lib/deadline.js`) plus five ops calculators (Medicare appeal-level deadlines, claim timely-filing, the 2021 E/M Medical-Decision-Making level, the prior-authorization decision clock, and the 60-day overpayment clock) â is 333; v64 â [spec-v64](spec-v64.md), which adds the single `calcium-replacement` calculator (IV-calcium dose, elemental calcium, and the calcium-gluconateâchloride equivalence â the electrolyte the K/Mg/Phos `electrolyte-replacement` ladder omits) â is 334; v65 â [spec-v65](spec-v65.md), three bedside-physiology tiles a nurse still does on paper (`o2-cylinder-duration` time-to-empty, `minute-ventilation` + target-PaCO2 rate, `cerebral-perfusion-pressure` CPP = MAP â ICP) â is 337; v78 â [spec-v78](spec-v78.md), the first feature spec of the [spec-v77](spec-v77.md) billing & coding program, introduces **Group B "Billing & Reimbursement"** and the MPFS reimbursement engine: five deterministic, integer-cents, CMS-cited calculators (`rvu-payment` the locality-priced allowed amount, `mppr` the multiple-procedure reduction, `bilateral-pay` the modifier-50 indicator math, `multi-surgeon-pay` the assistant/co/team percentages, `sequestration-adjust` the 2% cut) â is 342; v79 â [spec-v79](spec-v79.md), the program's second feature spec, adds five claim-edit / modifier decision engines (`ncci-ptp` the NCCI procedure-to-procedure edit & modifier-bypass checker, `mue-check` the Medically Unlikely Edits units adjudication by MAI 1/2/3, `modifier-x-selector` the 59-vs-X{EPSU} decision, `global-period` the global-surgery package date math & required modifier, `modifier-order` the pricing-before-informational sequencing) â is 347; v80 â [spec-v80](spec-v80.md), the program's third feature spec, completes the E/M surface with six E/M & time-based coding engines (`em-mdm-2023` the 2-of-3 MDM level across every setting â inpatient/observation, ED, nursing facility, home â not just the office; `critical-care-time` the 99291/99292 aggregate-time units; `split-shared` the substantive-portion determiner & FS modifier; `prolonged-services` the 99417/99418-vs-G2212/G0316 unit calculator; `therapy-units` the 8-minute rule vs the Rule of Eights; `anesthesia-units` the (base+time+modifying)ÃCF fee with the medical-direction percentage) â is 353; v81 â [spec-v81](spec-v81.md), the program's fourth feature spec, adds three drug & infusion billing engines (`ndc-hcpcs-units` the doseâHCPCS billing-unit converter with the rounding rule and non-multiple flag, `drug-wastage` the single-dose-vial JW/JZ units with the multi-dose refusal gate and least-waste vial search, `infusion-hierarchy` the 96360-96379 initial-code picker chosen by the CMS hierarchy not chronology) â is 356; v82 â [spec-v82](spec-v82.md), the program's fifth feature spec, adds four patient-responsibility & coordination-of-benefits calculators in **Group C "Patient Bill & Insurance Tools"** (`medicare-cost-share` the Part A/B/SNF beneficiary liability, `cob-calc` the coordination-of-benefits / Medicare-Secondary-Payer secondary payment & patient residual under each named method, `allowed-amount` the contractual write-off vs patient balance with the in-network balance-bill-prohibited gate, `nsa-cost-share` the No Surprises Act QPA-based cost-share cap) â is 360; v83 â [spec-v83](spec-v83.md), the program's sixth and final feature spec, adds four claim-integrity validators (`npi-validate` the NPI Luhn check-digit validate/generate, `mbi-validate` the Medicare Beneficiary Identifier position-grammar check, `icd10-validate` the ICD-10-CM structural & 7th-character-specificity check, `era-balance` the 835/EOB remittance-balancing reconciliation) and two facility pricers (`drg-payment` the IPPS DRG weight Ã wage-adjusted-base estimate with the per-diem transfer reduction, `apc-payment` the OPPS APC weight Ã conversion-factor estimate with status-indicator packaging and the multiple-procedure discount), completing the spec-v77 billing & coding program (337 â 366, +29) â is 366; v86 â [spec-v86](spec-v86.md), the first feature spec of the [spec-v85](spec-v85.md) Advanced Clinical Calculators program, adds three deterministic toxicology decision rules (`serotonin-toxicity` the Hunter Serotonin Toxicity Criteria, `salicylate-toxicity` the EXTRIP evidence-based hemodialysis indication, `toxic-alcohol` the ethanol-corrected osmolar gap + AACT fomepizole indication) â is 369; v87 â [spec-v87](spec-v87.md), the program's second feature spec, adds three critical-care physiology calculators in Group E (`hemodynamic-suite` the PA-catheter cardiac-index / stroke-volume / SVR / PVR resistance suite reporting PVR in both dynesÂ·sÂ·cmâ»âµ and Wood units per ESC/ERS 2022, `mechanical-power` the Gattinoni simplified mechanical power of ventilation with the >17 J/min VILI-risk flag, `dead-space` the Bohr-Enghoff Vd/Vt dead-space fraction with the EtCOâ-surrogate caveat) â is 372; v88 â [spec-v88](spec-v88.md), the program's third feature spec, adds three high-acuity endocrine/oncology calculators (`dka-hhs` the ADA hyperglycemic-crisis classification â DKA vs HHS with the mild/moderate/severe DKA grading, computed anion gap, and effective serum osmolality, in Group G; `calvert-carboplatin` the AUC-based carboplatin dose by the Calvert formula with the FDA estimated-GFR cap at 125 mL/min shown as a visible substitution, in Group F; `tls-cairo-bishop` the Cairo-Bishop tumor-lysis-syndrome laboratory/clinical grading with the 25%-change-from-baseline branch and the corrected-calcium criterion, in Group G) â is 375; v89 â [spec-v89](spec-v89.md), the program's fourth and final feature spec, closing it (366 â 379, +13), adds four subspecialty calculators in Group G (`das28` the DAS28-ESR/DAS28-CRP rheumatoid-arthritis disease-activity score with the EULAR remission/low/moderate/high bands â the catalog's first rheumatology tile, `kings-college` the King's College Criteria for transplant referral in acetaminophen-induced acute liver failure with the pH limb, the three-part coagulopathy/renal/encephalopathy limb, and the Bernal lactate modification, `asa-ps` the ASA Physical Status classification IâVI with the E-modifier rules enforced, `surgical-apgar` the Gawande intraoperative 0â10 outcome score distinct from the neonatal Apgar) â is 379; v90 â [spec-v90](spec-v90.md), the first feature spec of **Wave 2** of the [spec-v85](spec-v85.md) Advanced Clinical Calculators program, adds six deterministic cardiology/ECG calculators (`ecg-axis` the mean frontal-plane QRS axis by hexaxial atan2 geometry with the all-isoelectric indeterminate-axis guard, in Group E; `lvh-criteria` the Sokolow-Lyon and Cornell ECG-LVH voltage criteria with the sex-specific Cornell threshold, in Group G; `timi-stemi` the Morrow 2000 TIMI risk score for STEMI with the 30-day mortality band, in Group G; `duke-treadmill` the Mark 1987 exercise-test prognosis with the cited five-year survival, in Group E; `cardiac-power-output` the Fincke CPO = MAPÃCO/451 with the <0.6 W cardiogenic-shock threshold, in Group E; `aortic-valve-area` the continuity-equation aortic valve area with the dimensionless index and the ASE/EACVI 2017 + 2020 ACC/AHA severity bands, in Group E) â is 385; v91 â [spec-v91](spec-v91.md), the second feature spec of **Wave 2** of the [spec-v85](spec-v85.md) Advanced Clinical Calculators program, adds five deterministic pulmonary-function / chronic-respiratory calculators that fill the chronic-respiratory gap beside the acute surface (`gold-spirometry` the GOLD spirometric COPD grade off post-bronchodilator FEV1/FVC < 0.70 and FEV1 %predicted, in Group G; `bode-index` the Celli 2004 multidimensional COPD prognosis 0â10 with the 4-year survival quartile, in Group G; `gap-ipf` the Ley 2012 GAP index for idiopathic pulmonary fibrosis with the cannot-perform-DLCO limb and stage mortality, in Group G; `predicted-spirometry` the GLI-2012 LMS predicted FEV1/FVC/ratio + lower-limit-of-normal from compiled coefficient/spline constants, in Group E; `mmrc-dyspnea` the Bestall 1999 modified MRC dyspnea grade 0â4 that feeds BODE and the GOLD ABE assessment, in Group G) â is 390; v92 â [spec-v92](spec-v92.md), the third feature spec of **Wave 2** of the [spec-v85](spec-v85.md) Advanced Clinical Calculators program, adds five deterministic nephrology calculators that close the chronic / procedural renal gap beside the existing filtration / injury / dosing surface (`ckd-staging` the KDIGO CKD GÃA risk heat-map cell from eGFR and UACR, in Group G; `uacr-upcr` the spot urine albumin/protein-to-creatinine ratios with the estimated 24-hour excretion and the KDIGO A-stage, in Group E; `ktv-urr` the hemodialysis adequacy URR + Daugirdas single-pool Kt/V against the KDOQI targets, in Group E; `mehran-cin` the Mehran 2004 contrast-induced-nephropathy risk score with the CIN / dialysis bands, in Group G; `ckd-epi-cystatin` the 2021 race-free CKD-EPI cystatin-C / combined / creatinine eGFR, in Group E) â is 395; v93 â [spec-v93](spec-v93.md), the fourth feature spec of **Wave 2** of the [spec-v85](spec-v85.md) Advanced Clinical Calculators program, adds six deterministic hepatology & GI disease-activity instruments that close the catalog's liver/gut gap beside the existing meld-childpugh / fib4 / apri / ranson-bisap / maddrey-lille spine (`nafld-fibrosis` the Angulo 2007 NAFLD Fibrosis Score with the advanced-fibrosis cutoffs, `glasgow-imrie` the modified Glasgow (Imrie) eight-item 48-hour pancreatitis severity score, `truelove-witts` the Truelove & Witts acute ulcerative-colitis severity classification, `harvey-bradshaw` the Harvey-Bradshaw index of Crohn's disease activity, `mayo-uc` the Mayo score / partial Mayo for ulcerative colitis, `milan-criteria` the Mazzaferro 1996 Milan criteria for HCC transplant eligibility, all in Group G) â is 401; v94 â [spec-v94](spec-v94.md), the fifth feature spec of **Wave 2** of the [spec-v85](spec-v85.md) Advanced Clinical Calculators program, adds five deterministic hematology & oncology prognostic scores that close the malignancy-prognosis gap beside the existing heme bedside cluster (anc / khorana / four-ts / isth-dic / tls-cairo-bishop) (`hscore-hlh` the Fardet 2014 HScore for reactive hemophagocytic syndrome with the published probability curve and the >= 169 cutoff, `ipss-r-mds` the Greenberg 2012 revised IPSS-R for myelodysplastic syndromes with the cited median survival and AML-evolution per category, `flipi` the Solal-Celigny 2004 FLIPI plus the 1993 IPI five-factor lymphoma indices, `mascc` the Klastersky 2000 MASCC risk index for febrile neutropenia with the >= 21 low-risk cut, `sokal-cml` the Sokal 1984 relative risk plus the Pfirrmann 2016 ELTS score for chronic myeloid leukemia, all in Group G) â is 406; v95 â [spec-v95](spec-v95.md), the sixth feature spec of **Wave 2** of the [spec-v85](spec-v85.md) Advanced Clinical Calculators program, adds six deterministic neurology outcome scales and structural grading systems that close the longitudinal-neurology gap beside the acute scores (nihss / ich-score / hunt-hess-wfns / four-score / abcd2) (`mrs` the van Swieten 1988 modified Rankin Scale with the good-outcome 0-2 stroke-trial dichotomy, `gose` the Wilson 1998 Glasgow Outcome Scale - Extended with the legacy 5-point GOS mapping, `hoehn-yahr` the Hoehn & Yahr 1967 Parkinson staging in both the original 1-5 and the modified half-step variants, `spetzler-martin` the Spetzler-Martin 1986 AVM surgical grade with the supplemented Lawton-Young 2010 total, `house-brackmann` the House-Brackmann 1985 facial-nerve function grade, `midas` the Stewart 2001 Migraine Disability Assessment, all in Group G) â is 412; v96 â [spec-v96](spec-v96.md), the seventh feature spec of **Wave 2** of the [spec-v85](spec-v85.md) Advanced Clinical Calculators program, adds six deterministic psychiatry rating scales that sit one rung above the brief self-report screeners (phq9 / gad7 / cssrs / gds15 / epds / auditc) â the clinician-rated severity scales a psychiatrist uses to measure depression / anxiety / OCD / PTSD severity and track treatment response (`hamd` the Hamilton 1960 17-item Hamilton Depression Rating Scale, `hama` the Hamilton 1959 14-item Hamilton Anxiety Rating Scale, `madrs` the Montgomery-Asberg 1979 change-sensitive depression scale, `mdq` the Hirschfeld 2000 Mood Disorder Questionnaire bipolar-spectrum three-gate screen, `ybocs` the Goodman 1989 Yale-Brown Obsessive Compulsive Scale, `pcl5` the Blevins 2015 PTSD Checklist for DSM-5, all in Group G) â is 418; v97 â [spec-v97](spec-v97.md), the eighth feature spec of **Wave 2** of the [spec-v85](spec-v85.md) Advanced Clinical Calculators program, adds five deterministic perioperative risk instruments one rung above the screening indices already in the catalog (rcri / ariscat / lemon / apfel / asa-ps / surgical-apgar) â two published logistic-regression probability models (`gupta-mica` the Gupta PK 2011 perioperative MI/cardiac-arrest probability, `gupta-respiratory-failure` the Gupta H 2011 postoperative respiratory-failure probability), two validated weighted indices (`arozullah-pneumonia` the Arozullah 2001 postoperative pneumonia risk index mapped to its five cited risk classes, `el-ganzouri` the el-Ganzouri 1996 seven-factor difficult-intubation index with the >= 4 difficult-laryngoscopy threshold), and a preoperative point-score mortality model (`pospom` the Le Manach 2016 Preoperative Score to Predict Postoperative Mortality mapped to the published in-hospital-mortality table), all in Group G) â is 423; v98 â [spec-v98](spec-v98.md), the ninth feature spec of **Wave 2** of the [spec-v85](spec-v85.md) Advanced Clinical Calculators program, adds four deterministic pediatric decision rules and prognostic scores that fill confirmed gaps after a full sweep of Group N and the existing Group-G pediatric scores (`kawasaki-criteria` the AHA 2017 classic-vs-incomplete Kawasaki diagnostic algorithm, `kocher-criteria` the Kocher 1999 four-predictor septic-arthritis-vs-transient-synovitis probability, `pim3` the Straney 2013 Paediatric Index of Mortality 3 logistic equation, `catch-head` the Osmond 2010 CATCH rule for CT in childhood minor head injury as the validated alternative to pecarn-head, all in Group G) â is 427; v99 â [spec-v99](spec-v99.md), the tenth and final feature spec of **Wave 2** and the closing spec of the [spec-v85](spec-v85.md) Advanced Clinical Calculators program, adds five deterministic infectious-disease, critical-care, and burns decision rules (`duke-endocarditis` the 2023 Duke-ISCVID modified Duke criteria for infective endocarditis, `pitt-bacteremia` the Paterson 2004 Pitt Bacteremia Score, `saps-ii` the Le Gall 1993 Simplified Acute Physiology Score II point total and mortality logistic as the adult-ICU companion to apache2, `lund-browder` the Lund-Browder 1944 age-adjusted %TBSA estimator with the adult Rule of Nines cross-check that feeds burn-fluid, `refeeding-risk` the NICE CG32 refeeding-syndrome risk stratification, all in Group G), completing the spec-v85 Advanced Clinical Calculators program (366 â 432, +66) â is 432; v101 â [spec-v101](spec-v101.md), the first feature spec of **Wave 1** of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds five deterministic atrial-fibrillation stroke-risk and QT-prolongation instruments beside the existing combined `chads` view and the `qtc-suite` corrected-interval tile (`chads2` the Gage 2001 CHADS2 score with the NRAF annual-stroke-rate table, `cha2ds2-va` the 2024 ESC sex-removed CHA2DS2-VA, `chads-65` the 2020 CCS/CHRS Canadian age-65 anticoagulation pathway, `atria-stroke` the Singer 2013 ATRIA Stroke Risk Score with its dual age-by-prior-stroke column, `tisdale-qtc` the Tisdale 2013 inpatient QT-prolongation risk score, all in Group G) â is 437; v102 â [spec-v102](spec-v102.md), the second feature spec of **Wave 1** of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds four deterministic heart-failure prognosis, HFpEF-likelihood, and cardiogenic-shock mortality instruments (`maggic` the Pocock 2013 integer-point 1-/3-year mortality model with its ageÃEF and SBPÃEF interactions, `h2fpef` the Reddy 2018 six-item HFpEF-probability score, `hfa-peff` the 2019 ESC HFA-PEFF stepwise diagnostic score, `cardshock-score` the Harjola 2015 cardiogenic-shock in-hospital-mortality score, all in Group G); the fifth proposed tile `gwtg-hf` is DEFERRED because its per-band point table could not be verified from a primary source â is 441; v103 â [spec-v103](spec-v103.md), the third feature spec of **Wave 1** of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds six deterministic cardiovascular-risk and atherogenic-lipid engines that complement (never replace) the existing `ascvd` Pooled-Cohort and `prevent` engines (`score2` the 2021 ESC SCORE2 region-calibrated 10-year CVD risk for ages 40â69, `score2-op` the 2021 ESC SCORE2-OP older-persons companion for ages â¥ 70, `mesa-chd` the McClelland 2015 MESA 10-year CHD risk with and without an Agatston coronary-artery-calcium score, `framingham-cvd` the D'Agostino 2008 general-CVD risk with the published vascular-age companion, `reynolds-risk` the Ridker 2007/2008 score adding hsCRP and parental history, all in Group G; `non-hdl-remnant` the Varbo 2013 non-HDL and remnant-cholesterol fractions, in Group E) â is 447; v104 â [spec-v104](spec-v104.md), the fourth feature spec of **Wave 1** of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds six deterministic ECG-arrhythmia, aortic-dissection, and emergency-department syncope decision rules beside the existing `ecg-axis` / `lvh-criteria` tiles (`brugada-vt` the Brugada 1991 four-step wide-complex-tachycardia VT-vs-SVT algorithm, `vereckei-avr` the Vereckei 2008 lead-aVR four-step algorithm, `add-rs` the Rogers 2011 Aortic Dissection Detection Risk Score 0â3 with the optional ADD-RS-D D-dimer rule-out note, `rose-syncope` the Reed 2010 ROSE rule any-positive-criterion high-risk verdict, `egsys` the Del Rosso 2008 EGSYS cardiac-syncope-probability score â2 to +12 with syncope-during-effort and supine-syncope scored as separate items per the primary paper and MDCalc, `oesil` the Colivicchi 2003 OESIL 12-month-mortality score 0â4, all in Group G) â is 453; v105 â [spec-v105](spec-v105.md), the fifth feature spec and the closing spec of **Wave 1** of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds four deterministic peripheral-artery and cardiac-surgery-risk instruments (`abi` the Aboyans 2012 ankle-brachial index with the five published PAD severity bands, in Group E; `rutherford-fontaine` the Rutherford 1997 category 0â6 â Fontaine stage IâIV PAD mapping, `wifi` the Mills 2014 SVS WIfI Wound/Ischemia/foot-Infection limb-threat clinical stage 1â4 off the expert-panel amputation-risk grid, `euroscore2` the Nashef 2012 EuroSCORE II logistic in-hospital cardiac-surgery mortality model, all in Group G), closing Wave 1 of the spec-v100 program (432 â 457, +25; one below the projected +26 because spec-v102 deferred `gwtg-hf`) â is 457; v106 â [spec-v106](spec-v106.md), the first feature spec of **Wave 2** of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds six deterministic venous-thromboembolism workup instruments beside the existing `wells-pe` / `wells-dvt` / `perc` / `years-pe` pretest set and the `pesi` / `spesi` prognostic spine (`peged` the Kearon 2019 PEGeD graduated D-dimer rule tying the D-dimer threshold to the Wells C-PTP tier, `4peps` the Roy 2021 13-item 4-level pretest probability score that selects the D-dimer strategy, `bova-pe` the Bova 2014 30-day complication stage IâIII for normotensive confirmed PE, `hestia` the Zondag 2011 11-item any-positive outpatient-PE eligibility gate, `geneva-original` the Wicki 2001 fully objective pre-Wells pretest model with ABG and chest-film items, `constans-uedvt` the Constans 2008 signed-total pretest score for upper-extremity DVT, all in Group G) â is 463; v107 â [spec-v107](spec-v107.md), the second feature spec of **Wave 2** of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds four deterministic emergency-department decision rules and resuscitation-risk scores beside the existing `heart` / `edacs` chest-pain, `pecarn-head` / `catch-head` head-CT, and `apache2` / `qsofa-sofa` ICU clusters (`hear` the Moumneh 2021 HEAR score â the troponin-free History+ECG+Age+Risk subset of HEART with the very-low-risk â¤ 1 gate, `new-orleans-head` the Haydel 2000 New Orleans Head Trauma Criteria any-positive CT rule in GCS-15 minor head injury, `go-far` the Ebell 2013 GO-FAR pre-arrest probability of good-neurologic-outcome survival after in-hospital cardiac arrest mapped to the four published categories, `macocha` the De Jong 2013 MACOCHA ICU difficult-intubation score with the â¥ 3 elevated-risk flag, all in Group G) â is 467; v108 â [spec-v108](spec-v108.md), the third feature spec of **Wave 2** of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds six deterministic trauma severity scores and decision rules beside the existing `iss-rts` and `abc-mtp` trauma tiles (`triss` the Boyd 1987 TRISS probability-of-survival logistic with the blunt/penetrating MTOS coefficient sets fed by the live `iss-rts` tile's coded RTS and ISS, in Group E; `niss` the Osler 1997 New Injury Severity Score summing the squares of the three worst AIS regardless of body region with the AIS-6 â 75 convention, in Group E; `tash-score` the YÃ¼cel 2006 Trauma-Associated Severe Hemorrhage logistic probability of mass transfusion, `rabt-score` the Joseph 2018 Revised Assessment of Bleeding and Transfusion 0â4 rule with the â¥ 2 activation threshold, `gcs-pupils` the Brennan 2018 GCS-Pupils index bounded 1â15, `nexus-chest-ct` the Rodriguez 2015 NEXUS Chest CT any-positive rule-out, all in Group G) â is 473; v109 â [spec-v109](spec-v109.md), the fourth feature spec of **Wave 2** of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds five deterministic trauma-classification and soft-tissue-infection decision rules beside the existing `iss-rts` / `triss` / `abc-mtp` trauma spine (`denver-bcvi` the Burlew 2012 Expanded Denver Criteria any-positive CT-angiography screen for blunt cerebrovascular injury, `aast-organ-injury` the Kozar 2018 AAST spleen/liver/kidney injury-grade IâV decision tree with the 2018 contained-vs-extending vascular rule, `mangled-extremity` the Johansen 1990 Mangled Extremity Severity Score with the ischemia-time doubling and the â¥ 7 amputation threshold, `lrinec` the Wong 2004 Laboratory Risk Indicator for Necrotizing Fasciitis 0â13 with the low/intermediate/high bands, `alt-70` the Raff 2017 ALT-70 cellulitis-vs-mimic score 0â7, all in Group G) â is 478; v110 â [spec-v110](spec-v110.md), the fifth feature spec of **Wave 2** of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds five deterministic toxicology dosing and dialysis-decision tools beside the existing `acetaminophen-nomogram` / `serotonin-toxicity` / `salicylate-toxicity` / `toxic-alcohol` poisoning surface (`digifab-dosing` the Smith 1982 / product-label digoxin immune Fab vial count by amount ingested, steady-state level, or empiric mode, in Group F; `nac-dosing` the Prescott 1979 three-bag / Bateman 2014 two-bag SNAP IV N-acetylcysteine regimen with the 110-kg dosing-weight cap, in Group F; `hiet-dosing` the Engebretsen 2011 high-dose-insulin-euglycemia bolus + infusion with the 10 unit/kg/hr titration ceiling, in Group F; `tca-bicarbonate` the Boehnert 1985 QRS â¥ 100 / â¥ 160 ms TCA-toxicity risk band with the 1â2 mEq/kg sodium-bicarbonate target, in Group F; `lithium-extrip` the Decker 2015 EXTRIP lithium-dialysis decision tree naming the firing limb, in Group G), each dosing tile carrying the high-stakes second-check caveat â is 483; v111 â [spec-v111](spec-v111.md), the sixth feature spec and the closing spec of **Wave 2** of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds four deterministic environmental / wilderness-medicine severity scores and classifications beside the existing `hypothermia-rewarm` Swiss-staging tile (`lake-louise-ams` the Roach 2018 Lake Louise Acute Mountain Sickness score with the headache-required diagnostic gate and the mild/moderate/severe bands, `szpilman-drowning` the Szpilman 1997 six-grade drowning classification decision tree with the original-series mortality, `snakebite-severity` the Dart 1996 six-system Snakebite Severity Score 0â20 reported as a continuous index per the source, `cauchy-frostbite` the Cauchy 2001 four-grade frostbite classification off day-0 topography / day-2 bone scan / day-2 blisters, all in Group I), closing **Wave 2** of the spec-v100 program (457 â 487, +30) â is 487; v112 â [spec-v112](spec-v112.md), the first feature spec of **Wave 3** (Critical care & pulmonary) of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds five deterministic critical-care decision rules beside the existing `apache2` / `saps-ii` ICU-admission models and the `sirs` / `qsofa-sofa` / `curb-65` triage tools (`meds-score` the Shapiro 2003 Mortality in Emergency Department Sepsis score 0â27 with the five 28-day-mortality bands, `sic-score` the Iba 2019 ISTH Sepsis-Induced Coagulopathy score with the platelet+PT-INR subscore floor, `cpis-vap` the Pugin 1991 modified Clinical Pulmonary Infection Score 0â12 with the > 6 VAP threshold, `mrc-sum-score` the De Jonghe 2002 MRC sum score 0â60 with the < 48 ICU-acquired-weakness threshold, all in Group G, and `lactate-clearance` the Nguyen 2004 two-draw percentage clearance with the divide-by-zero guard, in Group E) â is 492; v113 â [spec-v113](spec-v113.md), the second feature spec of **Wave 3** (Critical care & pulmonary) of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds three deterministic dynamic preload-responsiveness indices beside the static `hemodynamic-suite` / `shock-index` math (`ivc-fluid-responsiveness` the Barbier 2004 IVC collapsibility (spontaneous) / distensibility (mechanical) index with the cited ~18% distensibility fluid-response cutoff and the per-mode denominator guard, `ppv-svv` the Michard 2000 pulse-pressure / stroke-volume variation = (max â min) / mean Ã 100 with the PPV > ~13% / SVV > ~12% thresholds and the regular-rhythm / controlled-ventilation applicability caveats, `passive-leg-raise` the Monnet 2006 passive-leg-raise %ÎSV = (peak â baseline) / baseline Ã 100 with the â¥ 10â15% responsiveness threshold, all in Group E) â is 495; v114 â [spec-v114](spec-v114.md), the third feature spec of **Wave 3** (Critical care & pulmonary) of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds six deterministic pulmonary and sleep-medicine decision rules beside the existing `gold-spirometry` / `bode-index` / `predicted-spirometry` chronic-airways staging tools and the `stop-bang` sleep screen (`decaf-score` the Steer 2012 DECAF acute-COPD-exacerbation in-hospital-mortality score 0â6 with the low/intermediate/high bands, `bap-65` the Tabak 2009 BAP-65 class IâV built from the count of three acute variables with the age-65 I-vs-II tiebreaker, `bronchiectasis-bsi` the Chalmers 2014 Bronchiectasis Severity Index nine-item weighted table with the low/intermediate/high bands and the prior-2-year admission window, `faced-bronchiectasis` the MartÃ­nez-GarcÃ­a 2014 FACED score 0â7 with the source-corrected extension-â¥-3-lobes and dyspnea-mMRC-â¥-3 thresholds, `nosas-score` the Marti-Soler 2016 NoSAS sleep-disordered-breathing screen 0â17 with the â¥ 8 high-risk gate, `ahi-odi-severity` the AASM 1999/2012 apnea-hypopnea-index severity classifier with the 3%-vs-4% ODI desaturation criterion, all in Group G) â is 501; v115 â [spec-v115](spec-v115.md), the fourth feature spec and the closing spec of **Wave 3** (Critical care & pulmonary) of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds five deterministic pulmonary decision rules beside the existing chronic-airways staging tools and the acute-PE cluster (`mayo-spn` the Swensen 1997 Mayo Clinic solitary-pulmonary-nodule logistic malignancy probability, `brock-nodule` the McWilliams 2013 Brock/PanCan screen-detected-nodule logistic malignancy probability with the centered age/count terms and the power-transform size term, `fleischner-2017` the MacMahon 2017 Fleischner Society incidental-nodule follow-up matrix keyed on type/size/multiplicity/risk, `reveal-lite-2` the Benza 2021 REVEAL Lite 2 all-noninvasive PAH 1-year-risk score, `rapid-pleural` the Rahman 2014 RAPID pleural-infection 3-month-mortality score, all in Group G), closing **Wave 3** of the spec-v100 program (487 â 506, +19) â is 506; v117 â [spec-v117](spec-v117.md), the first feature spec of **Wave 4** (Neurology / neurosurgery / psychiatry) of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, opens the wave with six deterministic acute-stroke imaging-prognosis and thrombolysis-risk instruments the stroke team computes at the scanner (`aspects` the Barber 2000 Alberta Stroke Program Early CT Score 0â10 dichotomized at â¤ 7, `dragon-stroke` the Strbian 2012 DRAGON post-IV-tPA 3-month-outcome score 0â10, `hat-score` the Lou 2008 Hemorrhage After Thrombolysis score 0â5 with the verbatim symptomatic-ICH series, `sedan-score` the Strbian 2012 SEDAN post-tPA symptomatic-ICH score 0â6, `thrive-stroke` the Flint 2010 THRIVE outcome/mortality score 0â9, all in Group G; `ich-volume-abc2` the Kothari 1996 ABC/2 hematoma-volume estimate that feeds the `ich-score` â¥ 30 mL threshold, in Group E) â is 512; v118 â [spec-v118](spec-v118.md), the second feature spec of **Wave 4** (Neurology / neurosurgery / psychiatry) of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds five deterministic hemorrhagic-stroke, subarachnoid-hemorrhage, intraventricular-hemorrhage, and unruptured-aneurysm instruments the neuro-ICU and neurosurgery teams grade from the NCCT/CTA read (`modified-fisher` the Frontera 2006 modified Fisher scale grading cisternal-SAH thickness and IVH into grade 0â4 with the symptomatic-vasospasm bands, `graeb-ivh` the Morgan 2013 modified Graeb score summing eight compartments â four large carrying fill 0â4 plus a +1 expansion bonus, four horns carrying fill 0â2 plus the same +1 â to a maximum of 32, `bat-score` the Morotti 2018 BAT non-contrast-CT hematoma-expansion score 0â5 dichotomized at â¥ 3, `phases` the Greving 2014 PHASES 5-year unruptured-aneurysm rupture-risk score 0â22, `elapss` the Backes 2017 ELAPSS 3-/5-year unruptured-aneurysm growth-risk score with the inverted earlier-SAH term and the published 0â40 range, all in Group G) â is 517; v119 â [spec-v119](spec-v119.md), the third feature spec of **Wave 4** (Neurology / neurosurgery / psychiatry) of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds four deterministic prehospital large-vessel-occlusion triage and cerebrovascular-diagnosis instruments the EMS crew and stroke team run in the field and the ED (`cpsss` the Katz 2015 Cincinnati Prehospital Stroke Severity Scale / C-STAT 0â4 field LVO-severity screen â conjugate gaze +2, LOC questions/commands +1, severe arm weakness +1 â dichotomized at â¥ 2, `fast-ed` the Lima 2016 Field Assessment Stroke Triage for Emergency Destination 0â9 field LVO-triage tool dichotomized at â¥ 4, `boston-caa` the Charidimou 2022 Boston Criteria v2.0 cerebral-amyloid-angiopathy diagnostic-certainty classifier with the v2.0 non-hemorrhagic white-matter features [Class B], `cvt-risk` the Ferro 2009 cerebral-venous-thrombosis outcome risk score 0â9 dichotomized at â¥ 3, all in Group G) â is 521; v120 â [spec-v120](spec-v120.md), the fourth feature spec of **Wave 4** (Neurology / neurosurgery / psychiatry) of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds five deterministic epilepsy-prognosis, headache-likelihood, and vertigo-localization instruments (`stess` the Rossetti 2008 Status Epilepticus Severity Score 0â6 with the â¥ 3 unfavorable dichotomy, `helps2b` the Struck 2017 2HELPS2B continuous-EEG seizure-risk score 0â7 mapped through the published integer-to-risk lookup, `mess-first-seizure` the Kim 2006 MESS first-seizure recurrence rule 0â4 grouped low/medium/high, `pound-migraine` the Detsky 2006 POUND migraine-likelihood mnemonic 0â5, `hints` the Kattah 2009 HINTS / HINTS-plus central-vs-peripheral vestibular exam, all in Group G) â is 526; v121 â [spec-v121](spec-v121.md), the fifth feature spec of **Wave 4** (Neurology / neurosurgery / psychiatry) of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds four deterministic neuromuscular-emergency instruments (`egris` the Walgaard 2010 Erasmus GBS Respiratory Insufficiency Score 0â7 with the banded mechanical-ventilation risk, `megos` the Walgaard 2011 modified Erasmus GBS Outcome Score with its admission/day-7 MRC weighting, `brighton-gbs` the Sejvar 2011 Brighton GBS diagnostic-certainty level 1â4, `mgfa` the Jaretzki 2000 MGFA clinical classification IâV with the Wolfe 1999 MG-ADL 0â24, all in Group G) â is 530; v122 â [spec-v122](spec-v122.md), the sixth feature spec of **Wave 4** (Neurology / neurosurgery / psychiatry) of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds three deterministic general-neurology and rehabilitation instruments that cross specialty lines (`hachinski` the Hachinski 1975 Ischemic Score 0â18 distinguishing vascular from Alzheimer-type dementia with the â¤ 4 / 5â6 / â¥ 7 bands â stepwise deterioration re-fetched as 1 point not 2, `modified-ashworth` the Bohannon & Smith 1987 Modified Ashworth Scale ordinal 0 / 1 / 1+ / 2 / 3 / 4 spasticity grade with the "1+" rendered as a distinct step, `bickerstaff` the Odaka 2003 / Wakerley 2014 Bickerstaff brainstem-encephalitis checklist with anti-GQ1b / MRI / CSF supportive-only, all in Group G) â is 533; v123 â [spec-v123](spec-v123.md), the seventh feature spec and the closing spec of **Wave 4** (Neurology / neurosurgery / psychiatry) of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds five deterministic public-domain / free-to-use psychiatry instruments (`aims-tardive` the Guy 1976 NIMH-public-domain Abnormal Involuntary Movement Scale movement total 0â28 with the probable-tardive-dyskinesia threshold, `bfcrs` the Bush 1996 Bush-Francis Catatonia Rating Scale 14-item screen + 23-item severity 0â69, `bars-akathisia` the Barnes 1989 Akathisia Rating Scale subtotals + global 0â5, `scoff` the Morgan 1999 free-to-use eating-disorder screen 0â5 dichotomized at â¥ 2, `ces-d` the Radloff 1977 NIMH-public-domain depression scale 0â60 with the reverse-scored items and â¥ 16 threshold, all in Group G), closing **Wave 4** of the spec-v100 program (506 â 538, +32) â is 538; v124 â [spec-v124](spec-v124.md), the first feature spec of **Wave 5** (GI / hepatology / nephrology / acid-base / urology) of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds six deterministic hepatology function-and-fibrosis instruments read beside `meld-childpugh` and `fib4` (`albi-grade` the Johnson 2015 albumin-bilirubin objective liver-function grade 1â3, `meld-xi` the Heuman 2007 INR-excluding MELD with the labs floored at 1.0, `forns-index` the Forns 2002 HCV-fibrosis model â cholesterol re-fetched as mg/dL not the draft's mmol/L, `bard-score` the Harrison 2008 NAFLD advanced-fibrosis rule-out 0â4, `fatty-liver-index` the Bedogni 2006 logistic steatosis probability 0â100, `lok-index` the Lok 2005 HALT-C logistic cirrhosis probability; `bard-score` in Group G, the rest in Group E) â is 544; v125 â [spec-v125](spec-v125.md), the second feature spec of **Wave 5** of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds five deterministic hepatology severity and encephalopathy instruments (`peld-score` the McDiarmid 2002 pediatric end-stage-liver-disease listing score in its raw form, `clif-c-aclf` the Jalan 2014 acute-on-chronic-liver-failure mortality model built on the 6-organ CLIF-OF sub-score, `gahs` the Forrest 2005 Glasgow Alcoholic Hepatitis Score 5â12 in SI units, `west-haven-he` the Conn 1977 hepatic-encephalopathy grade 0â4, `hepatic-steatosis-index` the Lee 2010 NAFLD screen, all in Group G) â is 549; v126 â [spec-v126](spec-v126.md), the third feature spec of **Wave 5** of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds six deterministic GI disease-activity and pancreatitis-severity instruments (`cdai-crohns` the Best 1976 Crohn's Disease Activity Index, `uceis` the Travis 2012 UC endoscopic index 0â8, `ses-cd` the Daperno 2004 Crohn's endoscopic score 0â56 with the stenosis cap, `haps` the Lankisch 2009 harmless-acute-pancreatitis gate, `ctsi-balthazar` the Balthazar 1990 CT severity index 0â10, `modified-marshall` the Banks 2013 Revised-Atlanta organ-dysfunction score [Class B], all in Group G) â is 555; v127 â [spec-v127](spec-v127.md), the fourth feature spec of **Wave 5** of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, adds four nephrology-prognosis and AKI-staging instruments (`kfre` the Tangri 2011 Kidney Failure Risk Equation 4-/8-variable with the North American baseline survivals and the mg/mmol ACR conversion, `rifle-aki` the Bellomo 2004 ADQI RIFLE class, `akin-aki` the Mehta 2007 AKIN stage, `ufr-dialysis` the Flythe 2011 ultrafiltration rate with the > 13 mL/kg/hr threshold; kfre/rifle/akin in Group G, ufr-dialysis in Group E) â is 559; v128 â [spec-v128](spec-v128.md), the second Wave 5 feature spec, adds five renal-excretion and dialysis-math tiles (`fepo4` the Walton-Bijvoet fractional excretion of phosphate, `femg` the Elisaf fractional excretion of magnesium with the 0.7 free-fraction correction, `npcr-pna` the Depner-Daugirdas two-point normalized protein catabolic rate, `std-ktv` the Leypoldt weekly standard Kt/V, `efwc` the Rose electrolyte-free water clearance; all Group E) â is 564; v129 â [spec-v129](spec-v129.md), the third Wave 5 feature spec, adds six acid-base compensation and gap instruments completing the set `winters` opened (`stewart-sid-sig` the Stewart-Figge strong ion difference / strong ion gap, `base-excess` the Siggaard-Andersen Van Slyke hemoglobin-corrected base excess, `resp-acidosis-compensation` the Brackett/Schwartz expected HCO3 for respiratory acidosis, `resp-alkalosis-compensation` the Gennari expected HCO3 for respiratory alkalosis, `met-alkalosis-compensation` the Narins-Emmett expected PaCO2 for metabolic alkalosis, `urine-osmolal-gap` the Halperin urine osmolal gap whose half estimates urinary ammonium; all Group E) â is 570; v130 â [spec-v130](spec-v130.md), the seventh Wave 5 feature spec, opens the urology surface with six prostate-metric and prostate-cancer-risk instruments (`prostate-volume` the Terris-Stamey prolate-ellipsoid gland volume, `psa-density` the Benson serum-PSA-per-volume ratio, `psa-velocity` the Carter two-point rate of PSA rise, `psa-doubling-time` the Pound log-linear doubling time with the rising-PSA guard, all Group E; `damico-prostate-risk` the D'Amico worst-feature biochemical-recurrence stratification and `gleason-grade-group` the Epstein/ISUP 2014 Grade Group, both Group G) â is 576; v149 â [spec-v149](spec-v149.md), roughlogic.com EMS-group parity that ports the three pre-hospital / field calculators its EMS group carried but sophiewell lacked (`peds-weight-est` the APLS age-based weight estimate, `peds-vitals` the PALS age-banded normal vitals + computed hypotension SBP, `dose-volume` the bolus draw-up volume = dose / concentration), all Group I â is 579; v131 â [spec-v131](spec-v131.md), the eighth and closing Wave 5 feature spec, completes the urology cluster begun in v130 with five renal-mass / kidney-stone / testicular-torsion instruments (`capra-score` the Cooperberg UCSF CAPRA biochemical-recurrence score 0â10, `renal-nephrometry` the Kutikov-Uzzo R.E.N.A.L. nephrometry score 4â12 with the a/p/x[h] suffix, `padua-renal` the Ficarra PADUA renal-tumour complexity score 6â14 â renamed to avoid the unrelated VTE `padua`, `stone-nephrolithometry` the Okhunov S.T.O.N.E. PCNL-complexity score 5â13 (original area version), `twist-score` the Barbosa TWIST testicular-torsion triage score 0â7, all Group G); the sixth scoped tile, the Rule ROKS recurrence nomogram, was DEFERRED because its per-variable points feed only a graphical nomogram and are not recoverable from open sources (the gwtg-hf precedent), so v131 closes **Wave 5** of the spec-v100 program at +5 (Wave 5 itself, v124âv131, is +43 â 581; the live catalog is 584, the extra 3 from the standalone spec-v149 EMS parity that interleaved between v130 and v131) â is 584; v132 â [spec-v132](spec-v132.md), the first feature spec of **Wave 6** (Heme / onc / endocrine / ID) of the [spec-v100](spec-v100.md) MDCalc Parity Completion program, opens the wave with five deterministic thrombotic-microangiopathy and coagulopathy instruments beside the existing `four-ts` / `khorana` heme cluster (`plasmic-ttp` the Bendapudi 2017 PLASMIC pretest probability of severe ADAMTS13 deficiency 0â7, `french-ttp` the Coppo 2010 French TTP rule 0â3 with the inclusive creatinine threshold, `jaam-dic` the Gando 2006 revised acute-DIC score 0â8 with DIC at â¥ 4, `ipset-thrombosis` the Barbui 2015 revised IPSET-thrombosis four-tier category for essential thrombocythemia, `cisne` the Carmona-Bayonas 2015 serious-complication score 0â8 for clinically stable febrile neutropenia, all Group G) â is 589; v133 close â [spec-v133](spec-v133.md), warfarin start-up beside `heparin-nomogram` (the catalog's only other dose-from-inputs tool): the four warfarin start-up tiles, all Group F: `warfarin-iwpc` (IWPC pharmacogenetic maintenance-dose model, Klein 2009, coefficients from the NEJM supplement itself), `warfarin-gage` (Gage 2008 pharmacogenomic model, 12 coefficients confirmed against a validation reprint, DuBois BSA, no CYP4F2), `warfarin-init-10mg` (Kovacs 2003 10 mg nomogram, day-3 and day-5 conditional sub-tables reconstructed from two independent reproductions), and `warfarin-init-5mg` (Crowther 1999 5 mg nomogram) â is 593; v134 â [spec-v134](spec-v134.md), the third Wave 6 feature spec, adds the plasma-cell and myeloid-neoplasm staging cluster beside `ipss-r-mds` and `flipi`: six Group G tiles â `myeloma-iss` (Greipp 2005 ISS stage IâIII from Î²2-microglobulin + albumin), `myeloma-r-iss` (Palumbo 2015 IMWG Revised ISS, recomputes the ISS internally then folds in LDH + high-risk iFISH [Class B], its own `docs/citation-staleness.md` row), `myeloma-r2-iss` (D'Agostino 2022 EMN/HARMONY Second-Revision ISS additive model â total 0â5 corrected from the draft's 0â3), `mgus-risk` (Rajkumar 2005 Mayo MGUS progression-risk count 0â3), `dipss-mf` (Passamonti 2010 DIPSS myelofibrosis survival score 0â6, hemoglobin < 10 the only weighted-2 term) and `dipss-plus-mf` (Gangat 2011 DIPSS-Plus carrying the DIPSS group forward) â is 599; v135 â [spec-v135](spec-v135.md), the fourth Wave 6 feature spec, adds the lymphoma / CLL prognostic-index cluster beside `flipi` and `ipss-r-mds`: five Group G tiles â `r-ipi` (Sehn 2007 Revised IPI, five IPI factors collapsed to three R-CHOP-era outcome groups), `nccn-ipi` (Zhou 2014 enhanced banded IPI, total 0â8 â four risk groups), `gelf-criteria` (Brice 1997 GELF high-tumor-burden any-one-criterion treat-vs-watch flag), `hodgkin-ips` (Hasenclever 1998 advanced-Hodgkin seven-factor freedom-from-progression score) and `cll-ipi` (CLL-IPI Working Group 2016 weighted 4/2/2/1/1 score, total 0â10 â four risk groups), all Class A â is 604; v136 â [spec-v136](spec-v136.md), the fifth Wave 6 feature spec, adds the endocrine / metabolic index cluster beside `eag-a1c`: three Group E insulin-resistance surrogates â `homa-ir` (Matthews 1985, (insulin Ã glucose) / 405, plus the linear HOMA-%B Î²-cell estimate), `quicki` (Katz 2000, 1 / [logââ insulin + logââ glucose]) and `tyg-index` (Simental-MendÃ­a 2008, ln[(TG Ã glucose) / 2]) â and two Group G scoring tiles â `metabolic-syndrome` (Alberti 2009 Harmonized any-3-of-5 / IDF central-obesity-required, the only Class B of the five) and `osteoporosis-prescreen` (Koh 2001 OST/OSTA index truncated toward zero + Cadarette 2000 ORAI DXA pre-screen) â is 609; v137 â [spec-v137](spec-v137.md), the sixth and closing Wave 6 feature spec, adds the infectious-disease risk-score cluster beside `curb-65` / `psi`: five Group G tiles â `isaric-4c-mortality` (Knight 2020 BMJ m3339, additive 0â21 with the corrected urea <7 mmol/L / CRP mg/L table and a urea/BUN unit selector), `covid-gram` (Liang 2020 JAMA Intern Med, logistic critical-illness probability with betas = ln of the published odds ratios and intercept = ln(0.001), reported as approximate with no invented risk tiers per the source), `candida-score` (LeÃ³n 2006 Crit Care Med, integer 0â5 with the â¥3 threshold), `vacs-index` (Tate/Justice 2013 AIDS, additive 0â164 with the FIB-4 sub-computation, quoting only the two published mortality anchors over a continuous curve), and `regiscar-dress` (Kardaun 2013 Br J Dermatol, weighted â4 to +9 DRESS diagnostic certainty), all Class A, closing **Wave 6** of the spec-v100 program (584 â 614, +30); v138 â the obstetrics & maternal-fetal-medicine cluster `hadlock-efw` (Hadlock four-parameter EFW), `fullpiers` / `minipiers` (PIERS adverse-maternal-outcome logistic models), `afi` (amniotic fluid index), `barnhart-hcg` (minimal serial-hCG rise), and `iom-gwg` (IOM gestational weight gain), opening **Wave 7** (obstetrics / pediatrics / neonatal) of the spec-v100 program (614 â 620, +6) â is 620; v139 â [spec-v139](spec-v139.md), the second Wave 7 feature spec, adds the gynecology decision-rule cluster `flamm-vbac` (the Flamm & Geiger 1997 admission VBAC-success score, the free substitute for the paywalled Grobman MFMU model), `roma-ovarian` (the Moore 2009 Risk of Ovarian Malignancy Algorithm logistic over HE4 + CA-125 + menopause [Class B]), `rmi-ovarian` (the Jacobs 1990 / Tingulstad Risk of Malignancy Index I/II/III), `iota-simple-rules` (the Timmerman 2008 benign/malignant/inconclusive ultrasound classifier, the free substitute for the IOTA ADNEX model), `rotterdam-pcos` (the ESHRE/ASRM 2003 two-of-three PCOS criteria [Class B]), and `popq-staging` (the Bump 1996 POP-Q pelvic-organ-prolapse stage 0âIV), all Group G, continuing **Wave 7** (620 â 626, +6); v140 â [spec-v140](spec-v140.md), the third Wave 7 feature spec, adds the pediatric / neonatal severity cluster `eos-calculator` (the Kaiser/Kuzniewicz 2017 neonatal early-onset-sepsis posterior probability, prior logistic Ã exam likelihood ratio), `snappe-ii` (the Richardson 2001 nine-variable neonatal illness-severity / mortality score 0â162), `rdai-tal` (the Lowell 1987 bronchiolitis RDAI 0â17 plus the Tal 1983 respiratory score 0â12), `clinical-dehydration-scale` (the Goldman 2008 four-item pediatric CDS), all Group G, and `koff-bladder-capacity` (the Koff 1983 expected-bladder-capacity formula, Group E), shipping **5 of the 6** proposed tiles â the sixth, `crib-ii`, is DEFERRED because the Parry 2003 birth-weight Ã gestational-age Ã sex point matrix could be sourced from only a single reproduction (the spec-v97 re-fetch-and-cross-verify discipline blocks shipping ~150 unverifiable cell values that drive a neonatal mortality estimate; the gwtg-hf / ROKS precedent) â continuing **Wave 7** (626 â 631, +5) â is 631; v141 â [spec-v141](spec-v141.md), the fourth and final Wave 7 feature spec, adds the pediatric growth / developmental-age cluster, all Group E and all Class A: `peds-bmi-percentile` (the 2000 CDC growth-charts BMI-for-age percentile & z-score via the published LMS transform, Kuczmarski 2002), `who-growth-zscore` (the WHO 2006 weight/length-for-age z-score via the WHO MGRS LMS tables), `mid-parental-height` (the Tanner 1970 target height with the Â± 8.5 cm range), and `corrected-age` (the AAP/Engle 2004 corrected gestational age), each reading the verbatim CDC 2000 / WHO 2006 LMS tables compiled into `lib/growth-lms-data.js` (re-fetched and transcribed byte-for-byte per spec-v97) â shipping **4 of the 6** proposed tiles: `peds-weight-est` (APLS) is SKIPPED because it is already live from spec-v149 (the spec-v85 Â§6.2 collision check), and `gail-bcrat` (the NCI Gail/BCRAT breast-cancer risk model) is DEFERRED because its race-specific composite-incidence and competing-mortality tables ship only as binary `.rda` objects in the public-domain NCI BCRA package â not verbatim-fetchable to cross-verify per spec-v97 â and a subtly-wrong cancer-risk percentage is a real harm (parked with `crib-ii` / `gwtg-hf` / ROKS) â closing **Wave 7** of the spec-v100 program (631 â 635, +4) â is 635; v142 â [spec-v142](spec-v142.md), the first feature spec of **Wave 8** (surgery / anesthesia / ortho / rheum / geriatrics / pharmacy) of the spec-v100 program, opens the wave with six classic surgical & anesthetic risk instruments beside the modern periop cluster (`rcri` / `gupta-mica` / `ariscat` / `pospom` / `asa-ps` / `el-ganzouri`): `possum` (the Copeland 1991 Physiological and Operative Severity Score driving the two logistic morbidity/mortality equations), `p-possum` (the Prytherch 1998 Portsmouth recalibration of the POSSUM mortality equation, reported beside the original for the low-risk divergence), `sort` (the Protopapa 2014 Surgical Outcome Risk Tool six-variable 30-day-mortality logistic â ASA I and II share the reference, age bands mutually exclusive), `goldman-cardiac-risk` (the Goldman 1977 nine-factor index, the ancestor of `rcri`, Class IâIV), `wilson-airway` (the Wilson 1988 five-factor Risk Sum Score for difficult intubation, distinct from `el-ganzouri`), and `surgical-risk-scale` (the Sutton 2002 CEPOD+ASA+BUPA audit score 3â14 â the draft's "3â17" corrected to the source value), all Group G and all Class A â is 641; v143 â [spec-v143](spec-v143.md), the second Wave 8 feature spec, continues the wave with five frailty & geriatric-oncology screening instruments that deepen the `charlson` / `cfs` frailty-comorbidity panel and the `ecog-karnofsky` oncology cluster: `mfi-5` (the Subramaniam 2018 5-item modified frailty index, the free published surrogate for the proprietary ACS-NSQIP risk calculator, count 0â5 with the â¥ 2 frailty threshold), `mfi-11` (the original Velanovich 2013 11-item accumulated-deficit index, reported as a fraction of 11), `frail-scale` (the Morley 2012 five-item bedside screen, 0 robust / 1â2 pre-frail / â¥ 3 frail), `ves-13` (the Saliba 2001 Vulnerable Elders Survey 0â10 with the â¥ 3 vulnerable threshold â the 4-point all-or-nothing disability rule and the 75â84 age band restored over two mis-printed online reproductions), and `carg-toxicity` (the Hurria 2011 chemotherapy-toxicity tool, eleven weighted predictors banded low 0â5 / intermediate 6â9 / high â¥ 10), all Group G and all Class A â is 646.); v144 â [spec-v144](spec-v144.md), the third Wave 8 feature spec, adds six orthopedic fracture-classification decision rules beside the orthopedic triage/risk cluster (`ottawa-ankle` / `ottawa-knee` / `nexus-cspine`): `gustilo-anderson` (open long-bone fracture I/II/IIIAâC, the Type III subtype set by coverage and perfusion rather than wound size â arterial repair forces IIIC, a needed flap forces IIIB), `garden-classification` (femoral-neck displacement IâIV, stable IâII vs unstable IIIâIV), `weber-ankle` (distal-fibula level relative to the syndesmosis A/B/C, Class B AO-adopted monograph), `schatzker-classification` (tibial plateau IâVI, low-energy IâIII vs high-energy IVâVI), `salter-harris` (physeal SALTR IâV), and `neer-classification` (proximal-humerus displaced-part count, one- to four-part), all Group G â is 652; v145 â [spec-v145](spec-v145.md), the fourth Wave 8 feature spec, completes the orthopedic wave with five risk / osteoarthritis instruments beside the v144 fracture cluster and the `ottawa-knee` / `ottawa-ankle` ED rules: `frykman-classification` (distal-radius type IâVIII on two axes â joint involvement plus an ulnar-styloid fracture, odd = no ulnar / even = with ulnar), `mirels-score` (impending-pathologic-fracture risk 4â12, â¤ 7 low / 8 borderline / â¥ 9 high â prophylactic fixation), `kellgren-lawrence` (radiographic OA grade 0â4, grade â¥ 2 the threshold for definite OA), `pittsburgh-knee-rule` (knee-radiograph indication, entry-gated on a blunt-trauma/fall mechanism then age < 12 or > 50 or inability to bear weight), all Group G, and `compartment-delta-pressure` (Group E â ÎP = diastolic â compartment pressure, the < 30 mmHg fasciotomy threshold), all Class A â is 657; v146 â [spec-v146](spec-v146.md), which adds five spinal tumor / trauma classification scores absent from the catalog despite its brain/cerebrovascular neurosurgical cluster (`sins-score` the Spinal Instability Neoplastic Score 0â18 with stable/indeterminate/unstable bands, `tokuhashi-revised` the metastatic-spine prognostic score 0â15 with the expected-survival bands, `tomita-score` the surgical-strategy score 2â10, `tlics-score` the thoracolumbar injury triage 0â10, and `slic-score` the subaxial cervical injury triage 0â10 with its +1 continuous-compression modifier), all Group G and Class A â is 662; v147 â [spec-v147](spec-v147.md), seven rheumatology disease-activity and classification instruments beside the das28 anchor (`cdai-ra` the lab-free Clinical Disease Activity Index 0â76, `sdai-ra` the CRP-adding Simplified Disease Activity Index 0â86, `acr-eular-2010-ra` the 2010 ACR/EULAR RA classification 0â10 with the â¥6 definite flip, `sledai-2k` the SLE Disease Activity Index 2000 0â105, `gout-acr-eular-2015` the gout criteria with the MSU-crystal sufficient bypass and â¥8 threshold, `caspar` the psoriatic-arthritis criteria, and `fibromyalgia-acr-2016` the revised WPI/SSS criteria), all Group G â is 669; v148 â [spec-v148](spec-v148.md), the **program-closing** spec, adds seven rheumatology / palliative / pharmacy instruments (`asdas` the ASAS-endorsed ankylosing-spondylitis activity score with the ASDAS-CRP/ESR variants and the 1.3 / 2.1 / 3.5 cutoffs, `ffs-2011` the revised Five-Factor Score for systemic necrotizing vasculitis with the favorable absence-of-ENT factor, `gca-acr-eular-2022` the 2022 ACR/EULAR giant-cell-arteritis classification 0â25 with the age-â¥50 entry and the â¥6 flip, `palliative-prognostic-index` (PPI) and `palliative-prognostic-score` (PaP) the free palliative-prognosis substitutes, `opioid-conversion` an equianalgesic rotation converter distinct from the surveillance `opioid-mme` (Group F), and `naranjo` the ADR causality scale), the rest Group G; the proposed eighth tile `valproate-correction` was DEFERRED â the draft citation was wrong (the paper is J Pharmacol Sci 2005;97(4):489-493, not Ther Drug Monit), the Hermida-Tutor free-fraction lookup table could not be cross-verified to â¥2 independent sources (the spec-v97 rule that also parked crib-ii / gail-bcrat), and a 2018 validation (Neurocrit Care 30(2):320-327) found the equation clinically inaccurate â closing the spec-v100 MDCalc Parity Completion program (432 â 676); the catalog then continued under the [spec-v150](spec-v150.md) Post-Parity Coverage program, whose first feature spec [spec-v151](spec-v151.md) adds the four dermatology severity indices (`pasi`, `easi`, `scorad`, `dlqi`, +4) that fill the previously empty scored-severity dermatology surface (676 → 680), and whose second feature spec [spec-v152](spec-v152.md) adds the five predictive energy-expenditure equations (`mifflin-st-jeor`, `harris-benedict`, `katch-mcardle`, `penn-state-ree`, `ireton-jones`, +5) that fill the missing resting/total energy-expenditure surface beside the existing nutrition screeners (680 → 685), and whose third feature spec [spec-v153](spec-v153.md) adds the three urology / men's-health patient-reported symptom scores (`ipss`, `iief5`, `oabss`, +3) that fill the previously empty benign-disease symptom-score surface beside the urologic oncology math (685 → 688) — is 688; v154 — [spec-v154](spec-v154.md), the fourth feature spec, adds the four performance-based function / falls / palliative instruments (`berg-balance` Berg Balance Scale, `tug` Timed Up & Go, `tinetti-poma` Tinetti POMA, `pps` Palliative Performance Scale v2, +4) that fill the previously empty performance-based mobility/balance and hospice-functional surface beside the fall-risk and frailty scores (688 → 692) — is 696; v156 — [spec-v156](spec-v156.md), which closes the spec-v150 Post-Parity Coverage program with the four rheumatology patient-reported & obstetric-classification tiles (BASDAI, BASFI, ESSDAI, and the Robson Ten-Group cesarean-audit classification) — is 700; v158–v161 close the spec-v157 Subspecialty Depth program (echocardiography quantification, neuro/spine disability, rheumatology PRO & SLE classification, and endocrine/metabolic/nutrition math) — is 717; v163–v167 close the spec-v162 Cross-Discipline Completion program (EBM bedside math — Fagan/2×2/NNT; ophthalmology — IOL power/visual-acuity/OPP; radiology classification — TI-RADS/adrenal washout/Bosniak/CT dose; generic pharmacokinetics & antipsychotic chlorpromazine equivalents; one-formula subspecialty gaps — mean airway pressure/CPR/TBI/stool osmotic gap/PTA/Rutgeerts; lithium-maintenance deferred per spec-v97) — is 737; v173 — [spec-v173](spec-v173.md), first feature spec of the [spec-v172](spec-v172.md) Long-Term Care & Geriatric Assessment program, ships the three cognition/dementia-staging instruments whose exact item-level scoring was re-fetched and cross-verified against >= 2 independent sources (`bims`, `ad8`, `cdr-sob`); the other five proposed v173 tiles (`gpcog`, `iqcode-short`, `global-deterioration-scale`, `fast-dementia`, `mds-cps`) are deferred pending verbatim sourcing per spec-v97 — is 740; v174 — [spec-v174](spec-v174.md), the second LTC-GA feature spec, ships all five proposed behavioral-symptom / observational delirium / mood instruments (`nu-desc` the Nursing Delirium Screening Scale, `doss` the Delirium Observation Screening Scale, `cornell-csdd` the Cornell Scale for Depression in Dementia, `interrai-abs` the interRAI Aggressive Behavior Scale, and `cmai` the Cohen-Mansfield Agitation Inventory), each item value, per-item range, and band re-fetched and cross-verified against >= 2 independent sources at implementation (the draft ABS per-item range was corrected from 0-4 to 0-3 by that verification, and the CMAI is reported as a frequency quantifier with no total severity band per its manual) — is 745; v175 — [spec-v175](spec-v175.md), the third LTC-GA feature spec (cluster §3.3), ships all three proposed observational pain-assessment instruments for the cognitively impaired / nonverbal elder (`abbey-pain` the Abbey Pain Scale, `cnpi` the Checklist of Nonverbal Pain Indicators, and `doloplus-2` the DOLOPLUS-2 behavioural pain scale), each item list, per-item range, and band re-fetched and cross-verified against >= 2 independent sources at implementation — is 748; v176 — [spec-v176](spec-v176.md), the fourth LTC-GA feature spec (cluster §3.4), ships all six proposed falls-risk, balance, and gait instruments (`stratify` the STRATIFY inpatient tool, `chair-stand-30s` and `four-stage-balance` the CDC STEADI performance tests, `functional-reach`, `gait-speed` in Group E, and `steadi-algorithm` the CDC STEADI screening pathway), every norm, band, and cut-point re-fetched and cross-verified against >= 2 independent sources at implementation — is 754; v177 — [spec-v177](spec-v177.md), the fifth LTC-GA feature spec (cluster §3.5), ships 4 of its 7 proposed frailty / sarcopenia case-finders (`sarc-f`, `sarc-calf`, `prisma-7`, `sof-frailty-index`), each item list and cutoff re-fetched and cross-verified against >= 2 independent sources; `clinical-frailty-scale` (Rockwood CFS licensing), `groningen-frailty-indicator`, and `edmonton-frail-scale` (exact per-item scoring not byte-verifiable) are deferred on licensing / sourcing grounds — is 758; v178 — [spec-v178](spec-v178.md), the sixth LTC-GA feature spec (cluster §3.6), ships all six proposed geriatric-nutrition / dysphagia instruments (`gnri`, `pni-onodera`, `conut` lab-based formulas in Group E; `snaq`, `eat-10`, `determine` bounded sums in Group G), every coefficient, cut-point, and band re-fetched and cross-verified against >= 2 independent sources at implementation (the DETERMINE item weights verbatim from the ACL/NSI checklist) — is 764; v179 — [spec-v179](spec-v179.md), the seventh LTC-GA feature spec (cluster §3.7), ships 3 of its 4 proposed polypharmacy-burden quantifiers (`anticholinergic-burden` ACB, `anticholinergic-risk-scale` ARS, and `drug-burden-index` DBI in Group E), which per the spec-v100 §2 clarification consume the clinician’s per-level counts / per-drug doses rather than embedding a drug database; `medication-regimen-complexity` (MRCI) is deferred (the 65-item Section A/B/C weight tables are not byte-verifiable against >= 2 open sources, spec-v97) — is 767; v182 — [spec-v182](spec-v182.md), the closing LTC-GA feature spec (cluster §3.10), ships 5 of its 6 proposed continence-severity, caregiver-strain, and advanced-wound instruments (`sandvik-incontinence` in Group E, plus `iciq-ui-sf`, `modified-caregiver-strain-index`, `caregiver-strain-index`, and `bwat`), each item value, range, band, and cutoff re-fetched and cross-verified against >= 2 independent sources; `waterlow` is deferred (the weighted card has documented edition drift and is not byte-verifiable, spec-v97) — is 772; v181 — [spec-v181](spec-v181.md), the LTC-GA cluster §3.9 infection-surveillance and antimicrobial-stewardship pair, ships both `mcgeer-criteria` (Revised McGeer surveillance definitions) and `loeb-minimum-criteria` (Loeb minimum criteria for initiating antibiotics) as categorical, site-branched meets/met determinations (no numeric score), each criterion, body-site definition, and boolean rule cross-verified verbatim against Stone 2012 plus the Missouri DHSS and Minnesota DOH field tools (spec-v97) — is 774; the v185–v187 Advanced Bedside Quantitation program — [spec-v185](spec-v185.md) (8 cardiac/echo hemodynamics, anticoagulation, metabolic, and dosing-weight gap-fillers: `fick-cardiac-output`, `gorlin`, `qp-qs`, `lvot-stroke-volume`, `vte-bleed`, `matsuda-index`, `rosendaal-ttr`, `lean-body-weight`), [spec-v186](spec-v186.md) (6 radiation-oncology, valve-regurgitation, LV-mechanics, diffusing-capacity, exercise-physiology, and EBM-statistics computations: `bed-eqd2`, `pisa-eroa`, `lv-wall-stress`, `dlco-correction`, `vo2max-exercise`, `proportion-ci`), and [spec-v187](spec-v187.md) (5 solid-tumor staging / response / inflammation-prognosis instruments: `bclc-hcc`, `imdc-rcc`, `mskcc-rcc`, `recist`, `glasgow-prognostic-score`) — is 793; [spec-v188](spec-v188.md) (5 leukemia/lymphoma staging & prognostic instruments: `binet-cll`, `rai-cll`, `ann-arbor`, `flipi-2`, `hasford-cml`) — is 798; and [spec-v189](spec-v189.md) (4 heme/rheum/anticoagulation/comorbidity instruments: `msmart`, `impede-vte`, `same-tt2r2`, `elixhauser`; BVAS v3 deferred) — is 802; the Hepatology/GI, Dermatology/Urology & Screening/Risk program: [spec-v190](spec-v190.md) (4 hepatology/GI instruments: `palbi`, `meld-na`, `clichy`, `rome-iv-ibs`) — is 806; [spec-v191](spec-v191.md) (4 dermatology/urology severity & staging instruments: `scorten`, `melanoma-t-stage`, `pi-rads`, `guys-stone-score`) — is 810; and [spec-v192](spec-v192.md) (4 screening/bedside-risk instruments: `findrisc`, `grobman-vbac`, `marburg-heart-score`, `adhere-hf`; GWTG-HF deferred) — is 814; and the older-adult mortality & LTC-prognosis cluster of the LTC-GA program: [spec-v180](spec-v180.md) (2 of 7 instruments: `lee-mortality-index` the Lee 4-year mortality point-table and `chess-scale` the interRAI health-instability score; `schonberg-index`, `walter-index`, `suemoto-index`, `mitchell-mri`, and `adept` deferred on the spec-v97 ≥ 2-source bar) — is 816; and the **Advanced Specialist Quantitation** program (spec-v193–v198), the specialist-grade tail of the parity commitment: [spec-v193](spec-v193.md) (5 acute-coronary / primary-PCI / cardiogenic-shock risk instruments: `crusade`, `scai-shock`, `zwolle-pci`, `timi-risk-index`, `cadillac-risk`) — is 821; [spec-v194](spec-v194.md) (4 right-heart & echocardiographic hemodynamics: `papi`, `transpulmonary-gradient`, `tei-index`, `shunt-fraction`) — is 825; [spec-v195](spec-v195.md) (4 oxygenation & ventilation-efficiency indices: `sf-ratio`, `ventilatory-ratio`, `osi-oxygenation`, `ventilation-index`) — is 829; [spec-v196](spec-v196.md) (5 chronic-liver-disease prognostic models: `abic-score`, `globe-score`, `uk-pbc-risk`, `page-b`, `mayo-psc-risk`) — is 834; [spec-v197](spec-v197.md) (5 thyroid-homeostasis / β-cell quantitation: `spina-gt`, `spina-gd`, `jostel-tsh-index`, `homa-beta`, `oral-disposition-index`) — is 839; and [spec-v198](spec-v198.md) (5 cross-specialty prognostic / diagnostic scores: `cns-ipi`, `isth-bat`, `virsta`, `select-pse`, `figo-gtn`; GRACE 2.0, VOCAL-Penn, HOMA2, GWTG-HF deferred on the spec-v97 reproducibility bar) — is 844; and [spec-v199](spec-v199.md) (opening the **Deep Subspecialty Quantitation** program with 4 myeloid-neoplasm & transplant prognostic scores: `mipss70`, `gipss`, `mysec-pm`, `hct-ci`; the proposed 5th tile ELTS was dropped at implementation because the spec-v85 §6.2 collision re-check found it already live inside `sokal-cml`) — is 848; and [spec-v200](spec-v200.md) (continuing the program with 4 critical-care severity, organ-dysfunction & acid-base instruments: `oasis`, `lods`, `delta-gap`, `apps-ards`; the proposed 5th tile VIS was dropped at implementation because it is already computed by the live `vis` tile) — is 852; and [spec-v201](spec-v201.md) (continuing the program with hepatology & upper-GI-bleeding prognostic instruments, shipped one tile at a time — `glasgow-blatchford`, `clif-c-ad`, `hepamet-fibrosis`, `clip-hcc`, `agile-3plus` — slice complete +5) — is 857; and [spec-v202](spec-v202.md) (the cardiovascular & heart-failure risk-engine slice: `mecki` shipped, with `qrisk3`, `seattle-hf`, `ukpds-risk`, and `advance-cvd` deferred under spec-v97 / spec-v202 §7 pending >=2-open-source verbatim verification) — is 858; and [spec-v203](spec-v203.md) (opening the closing periop / fracture / frailty slice, shipped one tile at a time — `dasi`, `abcd3-i`, `sort-mortality` shipped; `edmonton-frail` and `garvan-fracture` deferred under spec-v97 / spec-v203 §7 pending open sourcing — closing the Deep Subspecialty Quantitation program v199-v203) — is 861; and [spec-v204](spec-v204.md) (opening the Frontline & Bedside Decision Instruments program with nephrology / fluids / renal-tubular quantitation, shipped one tile at a time — `cccr`, `max-allowable-blood-loss`, `efw-clearance`, `tmp-gfr`, `urine-calcium-cr` — slice complete +5) — is 866; and [spec-v205](spec-v205.md) (continuing Frontline & Bedside with pulmonology / COPD / sleep severity, shipped one tile at a time — `cat-copd`, `lent-score`, `ado-index`, `dose-index`, `sacs-osa` — slice complete +5) — is 871; and [spec-v206](spec-v206.md) (continuing Frontline & Bedside with TBI & stroke prognosis, shipped one tile at a time — `essen-stroke-risk`, `rotterdam-ct`, `marshall-ct`, `func-score` shipped; `iscore` deferred under spec-v97 / spec-v206 §7 — slice +4) — is 875; and [spec-v207](spec-v207.md) (continuing Frontline & Bedside with resus / arrest / trauma-death prognosis, shipped one tile at a time — `tor-rule`, `rems`, `cart-score` shipped; `cahp-score` and `crash2-mortality` deferred under spec-v97 / spec-v207 §7 — slice +3) — is 878; and [spec-v208](spec-v208.md) (continuing Frontline & Bedside with nutrition & maternal-neonatal risk, shipped one tile at a time — `ponderal-index`, `sflt1-plgf`, `glim-malnutrition`, `sga-nutrition` shipped; `pg-sga` deferred on COPYRIGHT — the PG-SGA© is a licensed instrument (Pt-Global BV) — slice +4) — is 882; and [spec-v209](spec-v209.md) (opening the Advanced Prognostic & Risk-Equation Instruments program with advanced cardiology risk, shipped one tile at a time — `hcm-risk-scd`, `charge-af` shipped; `mecki` already live from v202, `seattle-hf` + `arvc-risk` deferred under spec-v97 — slice +2) — is 884; and [spec-v210](spec-v210.md) (continuing Advanced Prognostic with ischemic-stroke & ICH prognosis, shipped one tile at a time — `span-100` shipped; `func-score` already live from v206, `iscore` + `astral` + `plan-score` deferred under spec-v97 — slice +1) — is 885; and [spec-v211](spec-v211.md) (continuing Advanced Prognostic with heme-onc risk, shipped one tile at a time — `eutos`, `improvedd`, `compass-cat`, `eln-2022-aml` shipped; `hct-ci` already live from v199 — slice +4) — is 889; and [spec-v212](spec-v212.md) (continuing Advanced Prognostic with hepatology fibrosis / portal-hypertension prognosis, shipped one tile at a time — `king-score`, `baveno-vii` shipped; `hepamet-fibrosis` already live from v201 — slice +2) — is 891; and [spec-v213](spec-v213.md) (ED disposition & injury/physiology bedside instruments, shipped one spec at a time — `heart-pathway`, `ottawa-heart-failure`, `light-criteria`, `baux-score`, `revised-baux` — slice +5) — is 896; and [spec-v214](spec-v214.md) (Bedside Decision & Physiology, cardiology risk scores: AF ablation/progression + ACS severity — `apple-score`, `caap-af-score`, `atlas-score`, `hatch-score`, `mb-later-score`, `canada-acs-risk-score`, `action-icu-score` — slice +7) — is 903; and [spec-v215](spec-v215.md) (Bedside Decision & Physiology, lipid/device/oncology risk scores — `dlcn-fh-score`, `simon-broome-fh`, `padit-score`, `grim-score`, `lipi`, `onkotev-score`, `protecht-score` — slice +7) — is 910; and [spec-v216](spec-v216.md) (Bedside Decision & Physiology, hematology prognostic scores & staging — `wpss-mds`, `mdacc-cll-index`, `pit-ptcl`, `prima-pi`, `durie-salmon`, `lymphocyte-doubling-time`, `talcott-febrile-neutropenia` — slice +7) — is 917; and [spec-v217](spec-v217.md) (Bedside Decision & Physiology, stroke & neuro-vascular risk scores — `canadian-tia-score`, `astral-score`, `soar-score`, `plan-score`, `sits-sich`, `vasograde`, `ogilvy-carter` — slice +7) — is 924; and [spec-v218](spec-v218.md) (Bedside Decision & Physiology, ED/trauma/infection decision instruments — `faint-score`, `nexus-head-ct`, `handoc-score`, `denova-score`, `icm-pji-2018`, `air-score`, `adult-appendicitis-score` — slice +7) — is 931; and [spec-v219](spec-v219.md) (Bedside Decision & Physiology, metabolic & hepatic indices — `ada-diabetes-risk-test`, `cambridge-diabetes-risk`, `lipid-accumulation-product`, `visceral-adiposity-index`, `conicity-index`, `ast-alt-ratio`, `ggt-platelet-ratio` — slice +7) — is 938; and [spec-v220](spec-v220.md) (Bedside Decision & Physiology, hepatology prognosis & fibrosis — `fips-score`, `albi-plt`, `damico-cirrhosis-stage`, `amap-score`, `nacseld-aclf`, `fibroq` — slice +6) — is 944; and [spec-v221](spec-v221.md) (Bedside Decision & Physiology, pulmonary & critical-care risk scores — `simplified-revised-geneva`, `scap-score`, `corb-score`, `resp-score`, `ild-gap`, `du-bois-ipf`, `pneumothorax-volume` — slice +7) — is 951; and [spec-v222](spec-v222.md) (Bedside Decision & Physiology, rheumatology classification & activity — `iim-eular-acr-2017`, `pmr-eular-acr-2012`, `bohan-peter`, `acr-eular-2013-systemic-sclerosis`, `mrss-modified-rodnan-skin-score`, `acr-eular-2016-sjogren`, `esspri` — slice +7) — is 958; and [spec-v223](spec-v223.md) (Bedside Decision & Physiology, dermatology activity/staging/screening — `uas7`, `hiscr`, `hurley-stage`, `poem`, `alden`, `pest`, `glasgow-7-point-checklist` — slice +7) — is 965; and [spec-v224](spec-v224.md) (Bedside Decision & Physiology, neurology screening/disability/epilepsy outcome — `id-migraine`, `onls`, `end-it-score`, `engel-classification`, `ilae-surgical-outcome`, `salzburg-ncse-criteria`, `dhi` — slice +7) — is 972; and [spec-v225](spec-v225.md) (Bedside Decision & Physiology, obstetrics & gynecology scoring — `nugent-score`, `amsel-criteria`, `ferriman-gallwey`, `pbac-hmb`, `thompson-hie`, `menopause-rating-scale`, `kupperman-index` — slice +7) — is 979; and [spec-v226](spec-v226.md) (Bedside Decision & Physiology, nephrology/electrolyte/fluid formulas — `watson-tbw`, `salazar-corcoran`, `epvs`, `furosemide-stress-test`, `fe-bicarbonate`, `corrected-potassium-ph` — slice +6) — is 985; and [spec-v227](spec-v227.md) (Bedside Decision & Physiology CLOSING slice, +100 milestone — `icbd-2014-behcet`, `isg-1990-behcet`, `batt`, `denver-ed-tof`, `ets`, `who-dengue-2009` — slice +6) — is 1009; v233 close — quantitative bedside estimators (evans-index, fohr, age-adjusted-d-dimer, deurenberg-body-fat — slice +4) — is 1013; v234 close — dermatology scoring indices (masi, salt-score, napsi, vancouver-scar-scale — slice +4) — is 1017; v235 close — pain / disability screens (dn4-neuropathic-pain, lanss-pain-scale, roland-morris-disability, neck-disability-index — slice +4) — is 1021; v236 close — ophthalmology / refractive calculators (spherical-equivalent, vertex-distance, percent-tissue-altered, randleman-erss — slice +4) — is 1025; v237 close — cardiology ECG / echo bedside calculators (romhilt-estes, wilkins-score, mitral-valve-area-pht, aortic-dvi, rate-pressure-product — slice +5) — is 1030; v238 close — anthropometric / metabolic estimators (relative-fat-mass, body-roundness-index, navy-body-fat, egdr — slice +4) — is 1034; v239 close — hepatology / GI-surgery scores (bonacini-cds, guci, mannheim-peritonitis-index, boey-score — slice +4) — is 1038; v240 close — palliative / rehabilitation functional measures (esas-symptom-assessment, rivermead-mobility-index, six-minute-walk-predicted, quickdash — slice +4) — is 1042; v241 close — geriatric assessment tools (groningen-frailty-indicator, short-physical-performance-battery, osteoporosis-self-assessment-tool, five-times-sit-to-stand — slice +4) — is 1046; v242 close — environmental heat / cold exposure indices (heat-index, humidex, wind-chill, wbgt — slice +4) — is 1050; v243 close — ENT / sleep screening tools (nose-scale, rfs-reflux-finding, no-apnea-score, sleep-efficiency — slice +4) — is 1054; v244 close — sports-medicine / MSK measures (lysholm-knee-score, marx-activity-rating, foot-posture-index, bess-balance-error — slice +4) — is 1058; v245 close — hematology discrimination indices + HS severity (shine-lal-index, green-king-index, percent-platelet-recovery, ihs4 — slice +4) — is 1062; v246 close — IBD / GI activity indices (sccai, pucai, bbps-boston, simplified-aih — slice +4) — is 1066; v247 close — pediatric acute-care + toxicology tools (pediatric-trauma-score, bind-score, widmark-bac, povoc-ponv — slice +4) — is 1070; v248 close — wound-care + infectious-disease scores (absi-burn, sinbad-score, atlas-cdi, increment-cpe — slice +4) — is 1074; v249 close — renal & respiratory bedside formulas (renal-failure-index, feua, bronchodilator-response, integrative-weaning-index — slice +4) — is 1078; v250 close — obstetric calculators (pearl-index, robinson-crl-dating, carpreg-ii, malinas-score — slice +4) — is 1082; v251 close — cardiometabolic formulas (corrected-timi-frame-count, tpe-qt-ratio, spise, atherogenic-index-of-plasma — slice +4) — is 1086; v252 close — orthopedic / spine radiographic ratios (insall-salvati-ratio, torg-pavlov-ratio, meyerding-spondylolisthesis, beighton-hypermobility — slice +4) — is 1090; v253 close — radiologic measurements & scores (nascet-carotid-stenosis, helsinki-ct-score, genant-vertebral-fracture, testicular-volume — slice +4) — is 1094; v254 close — ENT / urology / psychiatry screening tools (reflux-symptom-index, lund-mackay, bladder-outlet-obstruction-index, fagerstrom-ftnd — slice +4) — is 1098; v255 close — risk & severity scores (vcss, pen-fast, harris-hip-score, koivuranta-ponv — slice +4) — is 1102; v256 close — rheumatology + critical-care tools (mases-enthesitis, mmt8-myositis, intubation-difficulty-scale, crop-index — slice +4) — is 1106; v257 close — diving / hyperbaric-medicine formulas (maximum-operating-depth, equivalent-air-depth, oxygen-toxicity-units — slice +3) — is 1109; v258 close — [spec-v258](spec-v258.md), which adds three acute & primary-care decision rules (`canadian-ct-head`, `sf-syncope`, `mcisaac` — slice +3) — is 1112; v260 close — [spec-v260](spec-v260.md), which adds three pneumonia severity & stewardship risk scores (`a-drop`, `drip-score`, `shorr` — slice +3) — is 1115; v261 close — [spec-v261](spec-v261.md), which adds three acute-abdomen & emergency-general-surgery risk instruments (`ripasa`, `pulp`, `emergency-surgery-score` — slice +3) — is 1118; v262 close — [spec-v262](spec-v262.md), which adds three pediatric acute-assessment instruments (`lab-score`, `chalice`, `egami` — slice +3) — is 1121; v263 close — [spec-v263](spec-v263.md), which adds three respiratory & maternal acute-risk instruments (`mulbsta`, `ottawa-copd`, `sepsis-obstetrics-score` — slice +3) — is 1124; v265 close — [spec-v265](spec-v265.md), which adds the ABC massive-transfusion trigger (`abc-transfusion-score`; McLaughlin & PWH parked per spec-v265 §7 — slice +1) — is 1125; v266 close — [spec-v266](spec-v266.md), which adds the SSIGN RCC cancer-specific-survival score (`ssign-score`; Leibovich & UISS parked per spec-v266 §7 — slice +1) — is 1126; v267 close — [spec-v267](spec-v267.md), which adds the HALP score (`halp-score`; hemoglobin × albumin × lymphocytes / platelets, a composite nutrition/inflammation/immune-reserve prognostic index extending the SII/SIRI/PIV family) — is 1127; v268 close — [spec-v268](spec-v268.md), which adds the Advanced Lung Cancer Inflammation Index (`ali-index`; BMI × albumin / NLR, a composite nutrition/inflammation prognostic index in the same family) — is 1128; v269 close — [spec-v269](spec-v269.md), which adds METS-IR (`mets-ir`; a fasting-insulin-free insulin-resistance surrogate joining the HOMA-IR/QUICKI/TyG metabolic cluster) — is 1129; v270 close — [spec-v270](spec-v270.md), which adds the Cardiometabolic Index (`cmi`; (TG/HDL) × (waist/height), joining the VAI/LAP adiposity family) — is 1130; v271 close — [spec-v271](spec-v271.md), which adds the Castelli Risk Index I & II (`castelli-index`; TC/HDL and LDL/HDL atherogenic ratios) — is 1131; v272 close — [spec-v272](spec-v272.md), which adds the waist-to-height ratio (`whtr`; the 0.5-boundary central-adiposity screen, Ashwell) — is 1132; v273 close — [spec-v273](spec-v273.md), which adds TyG-BMI (`tyg-bmi`; the triglyceride-glucose index scaled by BMI, an enhanced insulin-resistance surrogate) — is 1133; v274 close — [spec-v274](spec-v274.md), which adds the albumin-to-globulin ratio (`agr`; a routine serum-protein prognostic ratio) — is 1134; v275 close — [spec-v275](spec-v275.md), which adds the RDW-to-platelet ratio (`rpr`; a non-invasive liver-fibrosis marker) — is 1135; v276 close — [spec-v276](spec-v276.md), which adds the Buzby Nutritional Risk Index (`nri`; the VA-TPN perioperative undernutrition index) — is 1136; v277 close — [spec-v277](spec-v277.md), which adds measured (timed-urine) creatinine clearance (`measured-crcl`; the direct C=UV/P clearance, distinct from Cockcroft-Gault) — is 1137; v278 close — [spec-v278](spec-v278.md), which adds the Phoenix Sepsis Score (`phoenix-sepsis`; the 2024 SCCM/JAMA international-consensus pediatric organ-dysfunction score that defines sepsis) — is 1138; v279 close — [spec-v279](spec-v279.md), which adds the Leibovich progression score (`leibovich-rcc`) and the localized-branch UCLA Integrated Staging System (`uiss-rcc`) for resected renal-cell carcinoma — is 1140; v280 close — [spec-v280](spec-v280.md), which adds the HAQ-DI disability index (`haq-di`) and the ASAS axial-spondyloarthritis classification criteria (`asas-axspa`) — is 1142; v281 close — [spec-v281](spec-v281.md), which adds the GALAD serum-biomarker HCC-probability score (`galad-hcc`) and the Toronto HCC Risk Index (`toronto-hcc-risk`), closing the Advanced Prognostic & Classification Instruments program — is 1706; v1240 close — [spec-v1240](spec-v1240.md), which adds four gallbladder and biliary grading tiles (`parkland-gallbladder` the intraoperative Parkland grade, `nassar-gallbladder` the Nassar/CholeS operative difficulty grade, `aast-cholecystitis` the AAST anatomic severity grade, and `csendes-mirizzi` the Csendes classification of Mirizzi syndrome) — is 1710; v1241 close — [spec-v1241](spec-v1241.md), which adds four classifications that each sit beside one already in the catalog (`ao-spine-tl` against TLICS, `ao-spine-subaxial` against SLIC, `herbert-scaphoid` against Russe, and `lenke-scoliosis`, whose parts the catalog measured and never assembled) — is 1714; v1242 close — [spec-v1242](spec-v1242.md), which adds four vascular classifications (`stanford-dissection` beside DeBakey, `ecst-carotid` beside NASCET, `endoleak-type`, and `rutherford-ali`, the ACUTE limb-ischemia classes beside the chronic Rutherford categories) — is 1718; v1243 close — [spec-v1243](spec-v1243.md), which adds four things a liver clinic or an endoscopy reports (`sarin-gastric-varices`, `hill-grade` for the gastroesophageal flap valve, `hepatopulmonary-syndrome`, and `portopulmonary-hypertension` under both definitions) — is 1722; v1400 close — [spec-v1400](spec-v1400.md), which adds six serology and TB tiles (`syphilis-serology-sequence`, `congenital-syphilis-scenario`, `hbv-serology`, `hcv-test-sequence`, `ca-adult-tb-risk`, and `ltbi-regimen-dosing`) — is 1728; v1389 close — [spec-v1389](spec-v1389.md), which adds seven involuntary-hold clocks for four states (`tx-emergency-detention-clock`, `tx-protective-custody-hearing-clock`, `ny-mhl-hold-clock`, `nj-civil-commitment-clock`, `ca-5150-hold-timeline`, `ca-ed-psych-detention-1799`, and `ca-5585-minor-hold`) — is 1735; v1393 close — [spec-v1393](spec-v1393.md), which adds `pmp-check-required`, `acute-opioid-rx-limit`, and `tx-aprn-pa-controlled-delegation` — is 1738; v1397 close — [spec-v1397](spec-v1397.md), which adds `nurse-license-training-requirements` (New York first), `ca-np-103-104-tracker`, and `tx-prescriptive-authority-agreement` — is 1741; v1395 close — [spec-v1395](spec-v1395.md), which adds `mandated-report-router`, `ny-hiv-hcv-test-offer`, `ca-adverse-event-1279`, `tx-sa-forensic-exam-window`, and `minor-self-consent` — is 1746; v1390 close — [spec-v1390](spec-v1390.md), which adds `ny-aot-kendras-law`, `ca-grave-disability-sb43`, `ca-care-court-eligibility`, and `tx-emergency-detention-criteria` — is 1750; v1391 close — [spec-v1391](spec-v1391.md), which adds `ny-fhcda-surrogate`, `ca-surrogate-decisionmaker`, `tx-surrogate-consent-hierarchy`, `ny-health-care-proxy-check`, `ny-molst-checklist-router`, `tx-ooh-dnr-validity`, and `tx-in-hospital-dnr-pathway` — is 1757; v1392 close — [spec-v1392](spec-v1392.md), which adds `ny-maid-timeline`, `nj-maid-timeline`, `ca-eoloa-timeline`, `tx-ethics-review-timeline`, `nj-death-religious-exemption`, and `tx-death-cert-deadline` — is 1763; v1394 close — [spec-v1394](spec-v1394.md), which adds `prenatal-infection-screening-schedule`, `nys-newborn-screen-planner`, `tx-neonatal-level-match`, `tx-maternal-level-reference`, and `ca-safe-surrender` — is 1768; v1399 close — [spec-v1399](spec-v1399.md), which adds `ca-apot-calculator`, and `ca-homeless-discharge-1262-5` — is 1770; v1398 close — [spec-v1398](spec-v1398.md), which adds `aqi-pm25`, `calosha-outdoor-heat`, `calosha-indoor-heat`, `calosha-wildfire-smoke`, and `ca-valley-fever-test-prompt` — is 1775; v1401 close — [spec-v1401](spec-v1401.md), which adds `npep-2025`, `doxy-pep`, and `strongyloides-presumptive` — is 1778; v1396 close — [spec-v1396](spec-v1396.md), which adds `nurse-staffing-ratio-check`, `ca-wpv-report-clock`, and `mandatory-overtime-check` — is 1781; v1396, second part — [spec-v1396](spec-v1396.md), which adds `staffing-committee-check`, `tx-workplace-violence-plan-audit`, `tx-safe-harbor-decision-aid`, and `nursing-home-staffing-check` — is 1785; v1395, reportable conditions — [spec-v1395](spec-v1395.md), which adds , and `reportable-condition-urgency` — is 1786; v1394, safe haven — [spec-v1394](spec-v1394.md), which adds , and `safe-haven-infant-check` — is 1787; v1412, adult airway — [spec-v1412](spec-v1412.md), which adds `adult-ett-depth` — is 1788; v1413, nasal oxygen — [spec-v1413](spec-v1413.md), which adds `nasal-o2-fio2` — is 1789; v1414, blood administration — [spec-v1414](spec-v1414.md), which adds `blood-4h-window` — is 1790; v1416, portal pressure — [spec-v1416](spec-v1416.md), which adds `hvpg` — is 1791; v1417, shoulder labrum — [spec-v1417](spec-v1417.md), which adds `snyder-slap` — is 1792; v1418, revision hip — [spec-v1418](spec-v1418.md), which adds `paprosky-acetabular` — is 1793; v1419-v1431, orthopedic classifications — the specs from [spec-v1419](spec-v1419.md), which add `allen-ferguson`, `paprosky-femoral`, `johnson-strom-flatfoot`, `lawrence-botte-5th-mt`, `pires-interprosthetic`, `aospine-sacral`, `ellman-partial-rc`, `isakos-meniscal`, `mcpherson-pji`, `neer-distal-clavicle`, `nerot-sirveaux`, `sdsg-spondylolisthesis`, `watson-slac` — is 1806; v1433, brain injury — [spec-v1433](spec-v1433.md), which adds `disability-rating-scale` — is 1807; v1434-v1435, atrial fibrillation — the specs from [spec-v1434](spec-v1434.md), which add `c2hest`, `hatch-af` — is 1809; v1436, headache — [spec-v1436](spec-v1436.md), which adds `rcvs2` — is 1810; v1438-v1439, liver and labor — the specs from [spec-v1438](spec-v1438.md), which add `ukeld`, `uterine-activity` — is 1812; v1440, pediatric nutrition — the spec [spec-v1440](spec-v1440.md), which add `strongkids` — is 1813; v1441, ECG — [spec-v1441](spec-v1441.md), which adds `wellens-criteria` — is 1814; v1442, gastric mucosa — [spec-v1442](spec-v1442.md), which adds `kyoto-gastritis` — is 1815; v1443, ECG — [spec-v1443](spec-v1443.md), which adds `de-winter-pattern` — is 1816; v1444, hand infection — [spec-v1444](spec-v1444.md), which adds `kanavel-signs` — is 1817; v1445, tube placement — [spec-v1445](spec-v1445.md), which adds `ng-tube-length` — is 1818; v1446, diabetes — [spec-v1446](spec-v1446.md), which adds `hypoglycemia-level` — is 1819; v1447, knee alignment — [spec-v1447](spec-v1447.md), which adds `cpak` — is 1820; v1448, shoulder instability — [spec-v1448](spec-v1448.md), which adds `abc-psi` — is 1821; v1449, rotator cuff — [spec-v1449](spec-v1449.md), which adds `collin-rc` — is 1822; v1450, dural fistula — [spec-v1450](spec-v1450.md), which adds `cognard-davf` — is 1823; v1451, neurointervention — [spec-v1451](spec-v1451.md), which adds `raymond-roy`, `pc-aspects`, `max-ich`, `powers-ratio` — is 1827; v1455, valve hemodynamics — [spec-v1455](spec-v1455.md), which adds `hakki-valve-area` — is 1828; v1468, imaging measurements beside their siblings — [spec-v1468](spec-v1468.md), which adds `msu-disc-herniation`, `blackburne-peel`, `lateral-center-edge-angle` — is 1831; v1471, continuous glucose monitoring — [spec-v1471](spec-v1471.md), which adds `gmi`, `cgm-time-in-range`, `glycemia-risk-index` — is 1834; v1475, tumor response — [spec-v1475](spec-v1475.md), which adds `mrecist` — is 1835; v1476, rheumatology criteria — [spec-v1476](spec-v1476.md), which adds `asas-ibp` — is 1836; v1479, fracture classification — [spec-v1479](spec-v1479.md), which adds `robinson-clavicle` — is 1837; v1480, dental classification — [spec-v1480](spec-v1480.md), which adds `periodontitis-stage-grade` — is 1838; v1481, dental screening — [spec-v1481](spec-v1481.md), which adds `bpe-periodontal` — is 1839; v1482, dental classification — [spec-v1482](spec-v1482.md), which adds `cairo-recession`, `ohi-s` — is 1841; v1484, dental public health — [spec-v1484](spec-v1484.md), which adds `dean-fluorosis-cfi` — is 1842; v1485, dental classification — [spec-v1485](spec-v1485.md), which adds `icdas-caries` — is 1843; v1486-v1489, dental classification — [spec-v1486](spec-v1486.md), [spec-v1487](spec-v1487.md), [spec-v1488](spec-v1488.md), [spec-v1489](spec-v1489.md), which adds `pai-periapical`, `jemt-papilla`, `nordland-tarnow-papilla`, `peri-implant-status` — is 1847; v1490-v1493, dental classification — [spec-v1490](spec-v1490.md), [spec-v1491](spec-v1491.md), [spec-v1492](spec-v1492.md), [spec-v1493](spec-v1493.md), which adds `hamp-furcation`, `pufa-index`, `bolton-ratio`, `eichner-index` — is 1851; v1494-v1496, dental and oral screens — [spec-v1494](spec-v1494.md), [spec-v1495](spec-v1495.md), [spec-v1496](spec-v1496.md), which adds `kotlow-ankyloglossia`, `ohat-oral-health`, `turesky-plaque` — is 1854; v1497-v1498, cleft and calcaneal classification — [spec-v1497](spec-v1497.md), [spec-v1498](spec-v1498.md), which adds `veau-cleft`, `essex-lopresti-calcaneal` — is 1856; v1499, v1570, pediatric emergence delirium — [spec-v1499](spec-v1499.md), [spec-v1570](spec-v1570.md), which adds `paed-delirium`, `watcha-emergence` — is 1858; v1571-v1572, shoulder imaging — [spec-v1571](spec-v1571.md), [spec-v1572](spec-v1572.md), which adds `glenoid-track`, `thomazeau-occupation` — is 1860; v1503, Medicare appeal clocks — [spec-v1503](spec-v1503.md), which adds `partd-coverage-clock`, `partd-appeal-ladder`, `ma-org-determination-clock`, `ma-appeal-ladder` — is 1864; v1503, coverage appeal clocks — [spec-v1503](spec-v1503.md), which adds `erisa-claim-clock`, `aca-external-review-clock`, `medicaid-appeal-clock`, `qio-discharge-appeal-clock` — is 1868; v1502, prior authorization math — [spec-v1502](spec-v1502.md), which adds `auth-runout`, `auth-units-request`, `quantity-limit-check` — is 1871; v1507, enrollment penalties and COBRA — [spec-v1507](spec-v1507.md), which adds `partb-late-penalty`, `partd-late-penalty`, `cobra-clock` — is 1874; v1507, Medicare enrollment — [spec-v1507](spec-v1507.md), which adds `parta-premium`, `medicare-enrollment-window` — is 1876; v1507, Marketplace enrollment — [spec-v1507](spec-v1507.md), which adds `aca-sep-window` — is 1877; v1507, Medicaid work requirement — [spec-v1507](spec-v1507.md), which adds `medicaid-work-requirement-check` — is 1878; v1511, controlled-substance dispensing — [spec-v1511](spec-v1511.md), which adds `cs-refill-validity`, `c2-fill-deadlines`, `c2-multiple-rx-series` — is 1881; v1511, dispensing counts — [spec-v1511](spec-v1511.md), which adds `days-supply`, `refill-eligible-date` — is 1883; v1514, post-acute notices and benefit clocks — [spec-v1514](spec-v1514.md), which adds `moon-deadline`, `nomnc-deadline`, `snf-qualifying-stay`, `hospice-period-clock` — is 1887; v1506, income screens — [spec-v1506](spec-v1506.md), which adds `fpl-percent`, `irmaa` — is 1889; v1506, Marketplace credits — [spec-v1506](spec-v1506.md), which adds `premium-tax-credit`, `employer-coverage-affordability` — is 1891; v1506, Part D costs — [spec-v1506](spec-v1506.md), which adds `partd-year-cost`, `m3p-monthly-bill` — is 1893; v1506, v1507, v1514, copay card run-out — [spec-v1506](spec-v1506.md), [spec-v1507](spec-v1507.md), [spec-v1514](spec-v1514.md), which adds `copay-card-runout`, `extra-help-msp-screen`, `hospice-aggregate-cap`, `im-notice-timing` — is 1897; v1506, v1511, v1514, negotiated price check — [spec-v1506](spec-v1506.md), [spec-v1511](spec-v1511.md), [spec-v1514](spec-v1514.md), which adds `partd-mfp-price-check`, `home-health-cert-clock`, `dme-rental-clock`, `irf-compliance-clock`, `mcsn-appeal-rights`, `compounding-bud` — is 1903; v1505, v1508, v1512, hospital financial assistance — [spec-v1505](spec-v1505.md), [spec-v1508](spec-v1508.md), [spec-v1512](spec-v1512.md), which adds `agb-percentage`, `fap-collection-clock`, `fap-discount`, `gfe-deadline`, `ppdr-eligibility`, `vial-rounding`, `rate-escalation-schedule`, `dose-calendar`, `which-appeal-path` — is 1912; v1502, v1507, v1511, v1513, adherence — [spec-v1502](spec-v1502.md), [spec-v1507](spec-v1507.md), [spec-v1511](spec-v1511.md), [spec-v1513](spec-v1513.md), which adds `mpr-gap-days`, `med-sync-plan`, `step-therapy-history`, `pa-criteria-checklist`, `magi-household`, `ipledge-dispense-window` — is 1918; v1516, denials — [spec-v1516](spec-v1516.md), which adds `denial-next-step` — is 1919; v1509, 340B — [spec-v1509](spec-v1509.md), which adds `340b-entity-eligibility`, `340b-orphan-exclusion`, `340b-patient-check`, `340b-duplicate-discount`, `340b-ceiling-price` — is 1924; v1510, drug pricing — [spec-v1510](spec-v1510.md), which adds `mfp-refund-check`, `pbm-reimbursement-check`, `medicaid-ura` — is 1927; v1504, request letters — [spec-v1504](spec-v1504.md), which adds `partd-redetermination-request`, `erisa-appeal-letter`, `ma-reconsideration-request`, `external-review-request`, `medicaid-hearing-request`, `partd-exception-request`, `medical-necessity-letter` — is 1934; v1505, v1510, v1516, benefits — [spec-v1505](spec-v1505.md), [spec-v1510](spec-v1510.md), [spec-v1516](spec-v1516.md), which adds `bi-summary`, `site-of-care-compare`, `appeal-worklist`, `therapy-cost-compare` — is 1938; v1511, v1513, adherence — [spec-v1511](spec-v1511.md), [spec-v1513](spec-v1513.md), which adds `pdc-star`, `adherence-outreach-list`, `imid-rems-fill-window` — is 1941.)

A reasonable steady-state estimate is **400â600 tiles over 3â5
years**, depending on how aggressive the audit pace is and how
much time the maintainer chooses to spend. The exact number is
secondary to the quality bar.

## 2. Why this commitment is in writing

Because direction drifts. Without a written commitment, Sophie's
default failure mode is to plateau at "the tiles I happened to
care about" and never become the reference tool the audience
needs. Without a written commitment, the *next* time a clever
adjacent-product idea shows up (patient artifact decoders, AI
chat, a SaaS tier), there is nothing on paper to anchor against.

This document is that anchor. The thesis is one sentence:

> Sophie's job is to make every actionable clinical calculator a
> healthcare worker needs available in one free, deterministic,
> citable, login-less place.

If a proposal does not advance that thesis, it is out of scope.

## 3. The cadence rationale

Sophie ships **slowly on purpose**. Three forces set the cadence:

1. **The [spec-v11](spec-v11.md) audit floor.** Every new tile
   ships with the same artifacts an audited tile has: primary
   citation re-verified, â¥3 boundary worked examples, a cross-
   implementation differential within 0.5% (or one category for
   ordinal scores), edge-input handling reviewed, a11y reviewed.
   That is hours per tile, not minutes. Speed-running tile
   additions is the failure mode v11 exists to prevent.
2. **Solo-developer reality.** The maintainer is one person with
   a day job. Sustainable cadence is ~5â20 audited tiles per
   month, depending on complexity. Faster is unsustainable; slow
   is fine because the existing 244 tiles already cover the
   highest-frequency clinical workflows.
3. **Source stability.** Clinical formulas are mostly stable on
   decade timescales (Wells PE from 2000 is still the same Wells
   PE). New tiles ship slowly because new clinical formulas
   *appear* slowly; the work is mostly catching up to a body of
   knowledge that does not move.

The commitment is therefore: **eventually complete, never
rushed.** A clinician who finds a missing calculator and
reports it does not get a same-week ship; they get a "queued,
will be audited and added with the same rigor as everything
else."

## 4. What the parity target excludes

Even when Sophie reaches steady state, the following are
permanently out:

- **AI-generated calculators / "smart" diagnostic helpers.**
  Restated from [spec-v10 Â§2.3](spec-v10.md).
- **Single-center, single-paper validations without an
  independent replication.** A clinician who needs an
  experimental score uses MDCalc or the original paper. Sophie
  waits for the validated form.
- **Sponsored or pharma-affiliated calculators** designed to
  funnel into a specific drug class. The bar is "the calculator
  exists to answer a clinical question," not "the calculator
  exists to market a product."
- **Calculators whose stated output is a treatment
  recommendation in Sophie's voice.** Per [spec-v11 Â§5.3](spec-v11.md),
  Sophie quotes the source's per-band interpretation when one
  exists; Sophie does not author treatment recommendations.
- **Calculators that require continuous data feeds** (live
  formularies that change weekly, payer-specific coverage rules
  that change per-employer). The
  [spec-v5 maintenance contract](spec-v5.md) excludes live data.
- **Calculators whose primary input is a free-text document the
  user pastes in expecting NLP extraction.** Restated from
  [spec-v10 Â§3](spec-v10.md): no patient-artifact decoding past
  the simple existing decoders.

## 5. Backlog signal

The maintainer keeps a private list of candidate calculators.
Public-facing signal that a calculator is missing is welcome via:

- A GitHub issue on [github.com/clay-good/sophiewell.com](https://github.com/clay-good/sophiewell.com)
  titled `tile request: <name>` with the primary citation.
- A `mailto:` link from the tile detail (deferred per
  [spec-v10 Â§7](spec-v10.md) but consistent with this scope).

There is no public roadmap board. The order in which missing
calculators land is set by the maintainer's read of clinical
frequency Ã source stability Ã audit feasibility. Patient-
literacy and billing-tile requests follow the same path.

## 6. Quality versus speed, settled

Anywhere this document and a speed argument disagree, this
document wins. Anywhere this document and [spec-v11](spec-v11.md)
disagree on the quality bar, spec-v11 wins. Anywhere this
document and [spec-v10](spec-v10.md) disagree on positioning or
scope, spec-v10 wins.

The hierarchy is: **v10 (what Sophie is) â v11 (how good Sophie
must be) â this document (where Sophie is going).** Everything
else fits underneath.

## 7. The reciprocal commitment

If a clinician â nurse, biller, EMS provider, educator â pulls
up sophiewell.com at 2 a.m. and finds the calculator they need,
they should be able to:

- See the result in one screen, with no login, no banner, no
  modal.
- Read the citation without clicking.
- See the example value and verify the math against their
  source if they want to.
- Save the page for offline use if their Wi-Fi is bad.
- Trust that the result they got Monday is the result they will
  get Friday.

That is the commitment this document codifies. Catalog parity
with MDCalc is the *mechanism*; the **commitment is the
experience**.

## Current catalog close

> v1509, prescription matching — [spec-v1509](spec-v1509.md), which adds `340b-rx-match` — is 1942.)

> v1515, remittance files — [spec-v1515](spec-v1515.md), which adds `x12-835-reader` — is 1943.)

> v1516, remittance analysis — [spec-v1516](spec-v1516.md), which adds `denial-pattern-report` and `underpayment-check` — is 1945.)

> v1515, claim files — [spec-v1515](spec-v1515.md), which adds `x12-837-check` — is 1946.)

> v1515, eligibility files — [spec-v1515](spec-v1515.md), which adds `x12-271-reader` — is 1947.)

> v1515, claim-status files — [spec-v1515](spec-v1515.md), which adds `x12-277-reader` — is 1948.)

> v1515, hospital price files — [spec-v1515](spec-v1515.md), which adds `hpt-file-check` — is 1949.)

> v1601, preventive care cost sharing — [spec-v1601](spec-v1601.md), which adds `preventive-cost-share-check` — is 1950.)

> v1604, direct primary care and HSAs — [spec-v1604](spec-v1604.md), which adds `dpc-hsa-check` — is 1951.)

> v1603, Medicare Advantage denial process — [spec-v1603](spec-v1603.md), which adds `ma-criteria-check` — is 1952.)

> v1603, payer policy changes — [spec-v1603](spec-v1603.md), which adds `payer-policy-diff` — is 1953.)

> v1510, pharmacy margin against NADAC — [spec-v1510](spec-v1510.md), which adds `nadac-margin` — is 1954.)

> v1604, plan pharmacy claims against NADAC — [spec-v1604](spec-v1604.md), which adds `pharmacy-spread-check` — is 1955.)

> v1601, HSA coverage before the deductible — [spec-v1601](spec-v1601.md), which adds `hsa-predeductible-check` — is 1956.)

> v1603, payer prior authorization reports — [spec-v1603](spec-v1603.md), which adds `pa-metrics-compare` — is 1957.)

> v1510, Medicare Part B drug payment — [spec-v1510](spec-v1510.md), which adds `asp-payment` — is 1958.)

> v1502, Original Medicare prior authorization lists — [spec-v1502](spec-v1502.md), which adds `medicare-ffs-pa-required` — is 1959.)

> v1506, Part B drug coinsurance — [spec-v1506](spec-v1506.md), which adds `part-b-drug-coinsurance` — is 1960.)

> v1512, infusion chair day planner — [spec-v1512](spec-v1512.md), which adds `chair-day-planner` — is 1961.)

> v1505, Medicare Part B or Part D for a drug — [spec-v1505](spec-v1505.md), which adds `part-b-or-d` — is 1962.)

> v1515, hospital price comparison — [spec-v1515](spec-v1515.md), which adds `hpt-price-compare` — is 1963.)

> v1505, diagnosis support under the billing and coding articles — [spec-v1505](spec-v1505.md), which adds `lcd-diagnosis-check` — is 1964.)

> v1604, insurer price files — [spec-v1604](spec-v1604.md), which adds `tic-file-check` — is 1965.)

> v1604, negotiated rates in insurer price files — [spec-v1604](spec-v1604.md), which adds `tic-rate-lookup` — is 1966.)

> v1602, claims files from a health plan — [spec-v1602](spec-v1602.md), which adds `carin-eob-reader` — is 1967.)

> v1604, plan claims as a percent of Medicare — [spec-v1604](spec-v1604.md), which adds `claims-pct-medicare` — is 1968.)

> v1602, itemized hospital bills — [spec-v1602](spec-v1602.md), which adds `itemized-bill-check` — is 1969.)

> v1512, generic and biosimilar substitution — [spec-v1512](spec-v1512.md), which adds `substitution-check` — is 1970.)

> v1510, negotiated-price refunds against MTF 835 files — [spec-v1510](spec-v1510.md), which adds `mfp-refund-reconcile` — is 1971.)

> v1515, prior authorization FHIR bundles — [spec-v1515](spec-v1515.md), which adds `pas-bundle-check` — is 1972.)

> v1601, USPSTF preventive services owed at $0 — [spec-v1601](spec-v1601.md), which adds `preventive-owed` — is 1973.)

> v1550, WHO 2024 hemoglobin cutoffs for anemia, the first field-health tile — [spec-v1550](spec-v1550.md), which adds `who-anemia-hb` — is 1974.)

> v1548, WHO 2023 acute malnutrition by MUAC, WHZ and edema — [spec-v1548](spec-v1548.md), which adds `wasting-classify` — is 1975.)

> v1551, WHO 2026 ACT weight-band doses for uncomplicated malaria — [spec-v1551](spec-v1551.md), which adds `act-weight-band-dose` — is 1976.)

> v1551, WHO 2026 injectable treatment of severe malaria — [spec-v1551](spec-v1551.md), which adds `severe-malaria-injectable` — is 1977.)

> v1551, WHO pre-referral rectal artesunate for children under 6 — [spec-v1551](spec-v1551.md), which adds `rectal-artesunate-prereferral` — is 1978.)

> v1551, WHO 2026 malaria treatment choice in pregnancy — [spec-v1551](spec-v1551.md), which adds `malaria-pregnancy-treatment` — is 1979.)

> v1546, WHO IMCI ORS Plans A, B and C — [spec-v1546](spec-v1546.md), which adds `imci-ors-plan` — is 1980.)

> v1560, GTFCC 2024 cholera dehydration, fluids and antibiotic — [spec-v1560](spec-v1560.md), which adds `cholera-rehydration` — is 1981.)

> v1555, the 20-minute whole blood clotting test after snakebite — [spec-v1555](spec-v1555.md), which adds `wbct20` — is 1982.)

> v1557, WHO 2018 rabies post-exposure prophylaxis — [spec-v1557](spec-v1557.md), which adds `who-rabies-pep` — is 1983.)

> v1558, WHO 2025 postpartum hemorrhage criteria and tranexamic acid — [spec-v1558](spec-v1558.md), which adds `pph-who-2025` — is 1984.)

> v1558, WHO Labour Care Guide alert thresholds — [spec-v1558](spec-v1558.md), which adds `labor-care-guide-alert` — is 1985.)

> v1558, Magnesium Sulfate IM Regimen and Next-Dose Check (WHO) — [spec-v1558](spec-v1558.md), which adds `mgso4-im-regimen` — is 1986.)

> v1553, First-Line TB Tablets by Weight: Child Dispersible and Adult FDCs (WHO) — [spec-v1553](spec-v1553.md), which adds `who-tb-fdc-dose` — is 1987.)

> v1562, Mass Treatment Dose by Height or Age: Praziquantel, Ivermectin, Albendazole, Mebendazole, DEC (WHO) — [spec-v1562](spec-v1562.md), which adds `pc-dose-pole` — is 1988.)

> v1563, Dengue IV Fluids: The Rate Ladder by Group and Weight (WHO) — [spec-v1563](spec-v1563.md), which adds `dengue-fluid-plan` — is 1989.)

> v1550, Vitamin A Dose for a Child: Routine, Diarrhea, Measles or Eye Signs (WHO) — [spec-v1550](spec-v1550.md), which adds `vitamin-a-dose-child` — is 1990.)

> v1550, Deworming Dose and Frequency (WHO Preventive Chemotherapy) — [spec-v1550](spec-v1550.md), which adds `deworming-dose-who` — is 1991.)

> v1552, Single Low-Dose Primaquine to Stop Falciparum Transmission (WHO 2026) — [spec-v1552](spec-v1552.md), which adds `primaquine-single-low-dose` — is 1992.)

> v1552, Is an IPTp-SP Dose Due Today? Malaria Prevention in Pregnancy (WHO) — [spec-v1552](spec-v1552.md), which adds `iptp-sp-schedule` — is 1993.)

> v1552, Seasonal Malaria Chemoprevention Dose: SP plus AQ by Age (WHO) — [spec-v1552](spec-v1552.md), which adds `smc-spaq-dose` — is 1994.)

> v1549, F-75 Volume per Feed in Severe Malnutrition Stabilization (WHO) — [spec-v1549](spec-v1549.md), which adds `f75-feed-volume` — is 1995.)

> v1549, F-100 Range and RUTF Sachets per Day in Severe Malnutrition (WHO) — [spec-v1549](spec-v1549.md), which adds `f100-rutf-amount` — is 1996.)

> v1549, Rehydration, Shock and Low Blood Sugar in Severe Malnutrition (WHO) — [spec-v1549](spec-v1549.md), which adds `sam-emergency-fluids` — is 1997.)

> v1549, Weight Gain in g/kg/day During Severe Malnutrition Treatment (WHO) — [spec-v1549](spec-v1549.md), which adds `sam-weight-gain` — is 1998.)

> v1559, WHO Eight-Contact Antenatal Schedule: Which Visit and When Is the Next — [spec-v1559](spec-v1559.md), which adds `who-anc-schedule` — is 1999.)

> v1559, Tetanus-Diphtheria Doses in Pregnancy (WHO 2017) — [spec-v1559](spec-v1559.md), which adds `td-pregnancy-schedule` — is 2000.)

> v1559, Low Birth Weight and Preterm Categories (WHO 2022) — [spec-v1559](spec-v1559.md), which adds `newborn-size-category` — is 2001.)

> v1554, Cotrimoxazole Prophylaxis in HIV: Who Gets It and the Dose by Weight (WHO) — [spec-v1554](spec-v1554.md), which adds `who-cotrimoxazole` — is 2002.)

> v1560, Diphtheria Antitoxin Dose and Antibiotic (WHO 2024) — [spec-v1560](spec-v1560.md), which adds `diphtheria-antitoxin-dose` — is 2003.)

> v1560, Typhoid (Enteric Fever) Antibiotic by Severity and Local Resistance (WHO AWaRe) — [spec-v1560](spec-v1560.md), which adds `enteric-fever-regimen` — is 2004.)

> v1561, Leprosy: Paucibacillary or Multibacillary, and the MDT Regimen (WHO 2018) — [spec-v1561](spec-v1561.md), which adds `leprosy-classify-mdt` — is 2005.)

> v1561, Single-Dose Rifampicin for Leprosy Contacts (WHO 2018) — [spec-v1561](spec-v1561.md), which adds `leprosy-pep-rifampicin` — is 2006.)

> v1555, Is Antivenom Indicated for This Snakebite? (WHO SEARO and AFRO) — [spec-v1555](spec-v1555.md), which adds `snake-antivenom-indication` — is 2007.)

> v1555, Which Snake? The Snakebite Syndromic Approach (WHO SEARO and AFRO) — [spec-v1555](spec-v1555.md), which adds `snakebite-syndrome` — is 2008.)

> v1555, When to Repeat Antivenom (WHO SEARO, AFRO, and India) — [spec-v1555](spec-v1555.md), which adds `antivenom-repeat` — is 2009.)

> v1555, Neostigmine Trial for Neurotoxic Snakebite: Doses and Response (WHO and India) — [spec-v1555](spec-v1555.md), which adds `snake-neostigmine-trial` — is 2010.)

> v1553, TB Preventive Treatment Tablets by Weight: 3HP, 3HR, 6H, 4R, 1HP, 6Lfx (WHO 2024) — [spec-v1553](spec-v1553.md), which adds `who-tpt-dose` — is 2011.)

> v1553, Can This Child Take the 4-Month TB Regimen? (WHO, Non-Severe TB) — [spec-v1553](spec-v1553.md), which adds `tb-4-month-eligibility` — is 2012.)

> v1554, WHO Clinical Stage of HIV (Adults, Adolescents and Children) — [spec-v1554](spec-v1554.md), which adds `who-hiv-staging` — is 2013.)

> v1554, Is This Advanced HIV Disease, and What Package Applies? (WHO 2025) — [spec-v1554](spec-v1554.md), which adds `who-advanced-hiv` — is 2014.)

> v1554, Cryptococcal Antigen Screening and Fluconazole in Advanced HIV (WHO) — [spec-v1554](spec-v1554.md), which adds `crag-screen-fluconazole` — is 2015.)

> v1554, When Is the Next HIV Test Due for an HIV-Exposed Infant? (WHO) — [spec-v1554](spec-v1554.md), which adds `infant-hiv-test-schedule` — is 2016.)

> v1552, Primaquine or Tafenoquine for Vivax Relapse, by G6PD Result (WHO 2026) — [spec-v1552](spec-v1552.md), which adds `vivax-radical-cure` — is 2017.)

> v1560, Suspected Bacterial Meningitis: Lumbar Puncture, Empiric Antibiotics, Steroids, Duration (WHO 2025) — [spec-v1560](spec-v1560.md), which adds `meningitis-who-2025` — is 2018.)

> v1560, Scrub Typhus: Case Definition and Doxycycline or Azithromycin Dose (ICMR, India) — [spec-v1560](spec-v1560.md), which adds `scrub-typhus-icmr` — is 2019.)

> v1561, Buruli Ulcer Category and 8-Week Antibiotic Doses (WHO) — [spec-v1561](spec-v1561.md), which adds `buruli-ulcer-category` — is 2020.)

> v1561, Yaws: Case Class, Reading the Test, and Azithromycin Dose (WHO) — [spec-v1561](spec-v1561.md), which adds `yaws-test-and-treat` — is 2021.)

> v1561, Prednisolone Schedule for a Type 1 Leprosy Reaction or Neuritis (WHO 2020) — [spec-v1561](spec-v1561.md), which adds `leprosy-reaction-prednisolone` — is 2022.)

> v1561, WHO Leprosy Disability Grade and Eye-Hand-Foot (EHF) Score — [spec-v1561](spec-v1561.md), which adds `leprosy-disability-grade` — is 2023.)

> v1561, Scabies: Confirmed, Clinical or Suspected, and Ivermectin Mass Treatment (WHO 2025) — [spec-v1561](spec-v1561.md), which adds `scabies-diagnosis-mda` — is 2024.)

> v1561, Lymphedema Stage in Lymphatic Filariasis (Dreyer, 7 Stages) — [spec-v1561](spec-v1561.md), which adds `filarial-lymphedema-stage` — is 2025.)

> v1561, Noma (Cancrum Oris) Stage and Urgency (WHO) — [spec-v1561](spec-v1561.md), which adds `noma-stage` — is 2026.)

> v1562, Worm Infection Intensity From an Egg Count (Kato-Katz and Urine Filtration, WHO) — [spec-v1562](spec-v1562.md), which adds `helminth-intensity` — is 2027.)

> v1562, Community Decision: Schistosomiasis Mass Treatment Frequency (WHO 2022) — [spec-v1562](spec-v1562.md), which adds `schisto-community-treatment` — is 2028.)

> v1562, Which Filariasis Mass Treatment Regimen for This Area and This Person? (WHO 2017) — [spec-v1562](spec-v1562.md), which adds `lf-mda-regimen` — is 2029.)

> v1562, Hydatid Cyst: WHO Stage and First-Line Treatment (2025) — [spec-v1562](spec-v1562.md), which adds `cystic-echinococcosis-stage` — is 2030.)

> v1563, Sleeping Sickness (HAT): Stage and Which Drug (WHO 2024) — [spec-v1563](spec-v1563.md), which adds `hat-treatment` — is 2031.)

> v1563, Dengue, Chikungunya, Zika or Yellow Fever: Signs That May Prompt Admission (WHO 2025) — [spec-v1563](spec-v1563.md), which adds `arbovirus-admission-check` — is 2032.)

> v1563, Chikungunya Case Definition (WHO/PAHO) — [spec-v1563](spec-v1563.md), which adds `chikungunya-case-def` — is 2033.)

> v1563, Zika Case Definition (WHO Interim 2016) — [spec-v1563](spec-v1563.md), which adds `zika-case-def` — is 2034.)

> v1563, Yellow Fever Case Definition (WHO 2010) — [spec-v1563](spec-v1563.md), which adds `yellow-fever-case-def` — is 2035.)

> v1561, WHO Simplified Trachoma Grading (2020 Amended) — [spec-v1561](spec-v1561.md), which adds `trachoma-grade` — is 2036.)

> v1556, Organophosphate Poisoning: Atropine Dose Doubling and Infusion (Eddleston) — [spec-v1556](spec-v1556.md), which adds `op-atropine-titration` — is 2037.)

> v1556, Indian Red Scorpion Sting Grade (Mesobuthus tamulus) — [spec-v1556](spec-v1556.md), which adds `scorpion-grade-india` — is 2038.)

> v1556, Snakebite Severity and Antivenom Vials in Brazil (Ministry of Health) — [spec-v1556](spec-v1556.md), which adds `brazil-snakebite-antivenom` — is 2039.)

> v1556, Lee-White Clotting Time After Snakebite (Brazil) — [spec-v1556](spec-v1556.md), which adds `lee-white-clotting-time` — is 2040.)

> v1556, Scorpion Sting Severity and Antivenom in Brazil (Tityus) — [spec-v1556](spec-v1556.md), which adds `brazil-scorpion-antivenom` — is 2041.)

> v1556, Spider Bite Severity and Antivenom in Brazil (Phoneutria, Loxosceles) — [spec-v1556](spec-v1556.md), which adds `brazil-spider-antivenom` — is 2042.)

> v1556, Lonomia Caterpillar Contact: Severity and Antivenom (Brazil) — [spec-v1556](spec-v1556.md), which adds `brazil-lonomia-antivenom` — is 2043.)

> v1550, Preventive Iron and Iron-Folic Acid Doses (WHO) — [spec-v1550](spec-v1550.md), which adds `iron-supplement-who` — is 2044.)

> v1546, Home Drug Doses by Weight or Age for Children 2-59 Months (WHO IMCI) — [spec-v1546](spec-v1546.md), which adds `imci-oral-drug-bands` — is 2045.)

> v1546, Pre-Referral Injections and Rectal Diazepam for Children 2-59 Months (WHO IMCI) — [spec-v1546](spec-v1546.md), which adds `imci-prereferral-injectables` — is 2046.)

> v1563, Kala-Azar and PKDL Treatment by Region (WHO 2026) — [spec-v1563](spec-v1563.md), which adds `visceral-leishmaniasis-2026` — is 2047.)

> v1559, Newborn Temperature: Cold Stress and Hypothermia Grades (WHO) — [spec-v1559](spec-v1559.md), which adds `newborn-temperature-who` — is 2048.)

> v1559, Low Blood Sugar in a Newborn: WHO Thresholds and Treatment — [spec-v1559](spec-v1559.md), which adds `newborn-hypoglycemia-who` — is 2049.)

> v1563, Cutaneous Leishmaniasis in the Americas: Local or Systemic Treatment? (PAHO 2022) — [spec-v1563](spec-v1563.md), which adds `cutaneous-leishmaniasis-americas` — is 2050.)

> v1563, Chagas Disease: Stage, Whether to Treat, and Benznidazole or Nifurtimox Dose — [spec-v1563](spec-v1563.md), which adds `chagas-stage-treatment` — is 2051.)

> v1554, Infant HIV Prophylaxis: Risk Group and Nevirapine Dose (WHO Dec 2025, dosing May 2026) — [spec-v1554](spec-v1554.md), which adds `infant-arv-prophylaxis` — is 2052.)

> v1554, Pediatric ARV Doses by Weight (WHO May 2026, corrigendum June 2026) — [spec-v1554](spec-v1554.md), which adds `who-pediatric-arv-dose` — is 2053.)

> v1562, Arpraziquantel for Preschool Children With Schistosomiasis (Tablets by Weight) — [spec-v1562](spec-v1562.md), which adds `arpraziquantel-dose` — is 2054.)

> v1501, X12 999 Acknowledgment Reader — [spec-v1501](spec-v1501.md), which adds `x12-999-reader` — is 2055.)

> v1501, X12 278 Prior Authorization Response Reader — [spec-v1501](spec-v1501.md), which adds `x12-278-reader` — is 2056.)

> v1564, Liver and Lung Fluke Treatment Dose (WHO Foodborne Trematodes) — [spec-v1564](spec-v1564.md), which adds `foodborne-trematode-treatment` — is 2057.)

> v1564, Podoconiosis Stage (Tekola, 5 Stages) — [spec-v1564](spec-v1564.md), which adds `podoconiosis-stage` — is 2058.)

> v1564, Antibiotic Dose for a Child by Weight (WHO AWaRe) — [spec-v1564](spec-v1564.md), which adds `aware-child-oral-dose` — is 2059.)

> v1629, Alligation (Mixing Strengths to a Target) — [spec-v1629](spec-v1629.md), which adds `alligation` — is 2060.)

> v1629, Dilution and Stock Solutions (C1V1) — [spec-v1629](spec-v1629.md), which adds `dilution-c1v1` — is 2061.)

> v1629, Serial Dilution Plan — [spec-v1629](spec-v1629.md), which adds `serial-dilution` — is 2062.)

> v1629, Minimum Weighable Quantity and Percent Error — [spec-v1629](spec-v1629.md), which adds `min-weighable-quantity` — is 2063.)

> v1629, Aliquot Method (Solid or Liquid) — [spec-v1629](spec-v1629.md), which adds `aliquot-method` — is 2064.)

> v1629, Density, Specific Gravity and Weight-to-Volume — [spec-v1629](spec-v1629.md), which adds `specific-gravity` — is 2065.)

> v1629, Weight to Weigh After Assay and Water Correction — [spec-v1629](spec-v1629.md), which adds `api-potency-adjust` — is 2066.)

> v1629, Crushed Tablets as a Drug Source — [spec-v1629](spec-v1629.md), which adds `tablet-powder-source` — is 2067.)

> v1629, Buffer pH and Composition (Henderson-Hasselbalch) — [spec-v1629](spec-v1629.md), which adds `buffer-ph` — is 2068.)

> v1629, Percent Ionized at a pH — [spec-v1629](spec-v1629.md), which adds `percent-ionized` — is 2069.)

> v1629, Dropper Calibration and Dose in Drops — [spec-v1629](spec-v1629.md), which adds `dropper-calibration` — is 2070.)

> v1629, Suppository and Molded-Form Displacement — [spec-v1629](spec-v1629.md), which adds `suppository-displacement` — is 2071.)

> v1629, Capsule Fill Weight and Diluent — [spec-v1629](spec-v1629.md), which adds `capsule-fill` — is 2072.)

> v1629, Reduce or Enlarge a Master Formula — [spec-v1629](spec-v1629.md), which adds `formula-scale` — is 2073.)

> v1629, Molecular Weight From a Formula — [spec-v1629](spec-v1629.md), which adds `molecular-weight` — is 2074.)

> v1629, Salt, Base and Hydrate Conversion Factor — [spec-v1629](spec-v1629.md), which adds `salt-base-factor` — is 2075.)

> v1629, Milligrams, Millimoles, Milliequivalents and Milliosmoles — [spec-v1629](spec-v1629.md), which adds `meq-mmol-mg` — is 2076.)

> v1629, Alcohol Proof, Proof Gallons and Dilution — [spec-v1629](spec-v1629.md), which adds `ethanol-proof` — is 2077.)

> v1629, Apothecary, Avoirdupois and Household Measures — [spec-v1629](spec-v1629.md), which adds `apothecary-household-measures` — is 2078.)

> v1629, Isotonicity by E-Value (NaCl Equivalent) — [spec-v1629](spec-v1629.md), which adds `isotonicity-e-value` — is 2079.)

> v1629, Isotonicity by Freezing-Point Depression — [spec-v1629](spec-v1629.md), which adds `isotonicity-freezing-point` — is 2080.)

> v1629, Emulsifier Blend for a Required HLB (Griffin) — [spec-v1629](spec-v1629.md), which adds `hlb-blend` — is 2081.)

> v1629, Is a Compounded Drug Essentially a Copy? (503A) — [spec-v1629](spec-v1629.md), which adds `compound-copy-check` — is 2082.)

> v1629, Anticipatory Compounding Limit (503A) — [spec-v1629](spec-v1629.md), which adds `compound-anticipatory-limit` — is 2083.)

> v1630, Reconstitution: Powder Volume and Resulting Strength — [spec-v1630](spec-v1630.md), which adds `reconstitution-concentration` — is 2084.)

> v1630, What Is Actually in the Bag (Admixture Strength) — [spec-v1630](spec-v1630.md), which adds `admixture-concentration` — is 2085.)

> v1630, Cleanroom Particle Count and Microbial Sample (FDA Table) — [spec-v1630](spec-v1630.md), which adds `cleanroom-class-check` — is 2086.)

> v1630, Air Changes per Hour and Clearance Time — [spec-v1630](spec-v1630.md), which adds `room-air-changes` — is 2087.)

> v1630, Aluminum in a PN Order — [spec-v1630](spec-v1630.md), which adds `pn-aluminum-load` — is 2088.)

> v1630, Mean Kinetic Temperature of a Storage Log — [spec-v1630](spec-v1630.md), which adds `mean-kinetic-temperature` — is 2089.)

> v1630, Temperature Log: Excursions and Time Out of Range — [spec-v1630](spec-v1630.md), which adds `storage-excursion-summary` — is 2090.)

> v1630, Calcium and Phosphate Concentrations in a PN Bag — [spec-v1630](spec-v1630.md), which adds `pn-calcium-phosphate-check` — is 2091.)

> v1630, Lipid Emulsion Dose and Rate Against the Label — [spec-v1630](spec-v1630.md), which adds `lipid-emulsion-dose-check` — is 2092.)

> v1630, Opened Container: When to Discard — [spec-v1630](spec-v1630.md), which adds `in-use-discard-time` — is 2093.)

> v1630, PN Order Summary per Kilogram — [spec-v1630](spec-v1630.md), which adds `pn-order-summary` — is 2094.)

> v1630, PN Amino Acids: Dose, Nitrogen, Volume and Cysteine — [spec-v1630](spec-v1630.md), which adds `pn-amino-acid-order` — is 2095.)

> v1630, Premixed PN Bag Against Its Label Maximum — [spec-v1630](spec-v1630.md), which adds `premixed-pn-rate-check` — is 2096.)

> v1630, PN Trace Elements and Pediatric Multivitamin by Weight — [spec-v1630](spec-v1630.md), which adds `pn-micronutrient-volume` — is 2097.)

> v1630, IV Phosphate Order Against the Label — [spec-v1630](spec-v1630.md), which adds `iv-phosphate-order-check` — is 2098.)

> v1630, IV Order Against the Label: Speed and Strength — [spec-v1630](spec-v1630.md), which adds `iv-label-rate-check` — is 2099.)

> v1631, Predicted Peak, Trough and Level (One Compartment) — [spec-v1631](spec-v1631.md), which adds `pk-steady-state-predict` — is 2100.)

> v1631, AUC From Measured Levels (Trapezoidal Rule) — [spec-v1631](spec-v1631.md), which adds `auc-trapezoid` — is 2101.)

> v1631, Time Above MIC for a Dosing Regimen — [spec-v1631](spec-v1631.md), which adds `tmic-beta-lactam` — is 2102.)

> v1631, New Dose and Interval From Two Levels (Sawchuk-Zaske) — [spec-v1631](spec-v1631.md), which adds `sawchuk-zaske-dosing` — is 2103.)

> v1631, Kinetic eGFR When Creatinine Is Changing (Chen) — [spec-v1631](spec-v1631.md), which adds `kinetic-egfr` — is 2104.)

> v1631, Drug Clearance by CRRT (Flow and Sieving Coefficient) — [spec-v1631](spec-v1631.md), which adds `crrt-drug-clearance` — is 2105.)

> v1631, Fosphenytoin and Phenytoin Loading Against the Label — [spec-v1631](spec-v1631.md), which adds `fosphenytoin-load-rate` — is 2106.)

> v1631, Caffeine Citrate for Apnea of Prematurity — [spec-v1631](spec-v1631.md), which adds `caffeine-citrate-dose` — is 2107.)

> v1631, Lithium Level Against the Label — [spec-v1631](spec-v1631.md), which adds `lithium-level-check` — is 2108.)

> v1631, Digoxin Loading and Maintenance (Label Method) — [spec-v1631](spec-v1631.md), which adds `digoxin-label-dose` — is 2109.)

> v1631, Augmented Renal Clearance Risk (ARC and ARCTIC Scores) — [spec-v1631](spec-v1631.md), which adds `arc-risk-scores` — is 2110.)

> v1631, Phenytoin Dose From Two Steady-State Levels (Michaelis-Menten) — [spec-v1631](spec-v1631.md), which adds `phenytoin-mm-dose` — is 2111.)

> v1631, IV Busulfan AUC and Dose Adjustment (Label Method) — [spec-v1631](spec-v1631.md), which adds `busulfan-auc-dose` — is 2112.)

> v1631, Gentamicin, Tobramycin, Amikacin: Label Dosing by Creatinine — [spec-v1631](spec-v1631.md), which adds `aminoglycoside-label-renal` — is 2113.)

> v1631, Theophylline and Aminophylline: IV Start and Level Adjustment — [spec-v1631](spec-v1631.md), which adds `theophylline-label-dose` — is 2114.)

> v1631, Vancomycin First Dose and Starting Regimen — [spec-v1631](spec-v1631.md), which adds `vanc-initial-dose` — is 2115.)

> v1631, Vancomycin Dosing in Intermittent Hemodialysis — [spec-v1631](spec-v1631.md), which adds `vanc-hd-dose` — is 2116.)

> v1631, Vancomycin Continuous Infusion Rate — [spec-v1631](spec-v1631.md), which adds `vanc-continuous-infusion` — is 2117.)

> v1632, DOAC Dose Check by Indication (FDA Label) — [spec-v1632](spec-v1632.md), which adds `doac-dose-check` — is 2118.)

> v1632, Dalteparin and Fondaparinux Dose by Weight (FDA Label) — [spec-v1632](spec-v1632.md), which adds `lmwh-fondaparinux-dose-check` — is 2119.)

> v1632, Bivalirudin, Eptifibatide, Tirofiban, Argatroban Rate (FDA Label) — [spec-v1632](spec-v1632.md), which adds `iv-antithrombotic-renal-check` — is 2120.)

> v1632, Antiviral Dose by Renal Table (FDA Label) — [spec-v1632](spec-v1632.md), which adds `antiviral-renal-dose` — is 2121.)

> v1632, Tenofovir, Truvada, Entecavir, Lamivudine by Renal Table (FDA Label) — [spec-v1632](spec-v1632.md), which adds `nrti-renal-dose` — is 2122.)

> v1632, Gabapentin and Pregabalin by Renal Table (FDA Label) — [spec-v1632](spec-v1632.md), which adds `gabapentinoid-renal-dose` — is 2123.)

> v1632, Renal Limits for Eight CNS Drugs (FDA Label) — [spec-v1632](spec-v1632.md), which adds `cns-renal-dose-check` — is 2124.)

> v1632, Metformin, SGLT2 and DPP-4 Rules by eGFR (FDA Label) — [spec-v1632](spec-v1632.md), which adds `diabetes-drug-egfr-check` — is 2125.)

> v1632, Dofetilide Starting Dose and QT Steps (Tikosyn Label) — [spec-v1632](spec-v1632.md), which adds `dofetilide-dose-algorithm` — is 2126.)

> v1632, Sotalol, Atenolol, Lisinopril, Entresto, Rosuvastatin by Renal Row (FDA Label) — [spec-v1632](spec-v1632.md), which adds `cardiac-renal-dose-check` — is 2127.)

> v1632, Spironolactone and Eplerenone by Potassium (FDA Label) — [spec-v1632](spec-v1632.md), which adds `mra-potassium-dose-check` — is 2128.)

> v1632, Allopurinol and Colchicine by Renal Row (FDA Label) — [spec-v1632](spec-v1632.md), which adds `gout-drug-renal-dose` — is 2129.)

> v1632, Zoledronic Acid and Bisphosphonates by Renal Row (FDA Label) — [spec-v1632](spec-v1632.md), which adds `bisphosphonate-renal-check` — is 2130.)

> v1632, Tranexamic Acid by Serum Creatinine (FDA Label) — [spec-v1632](spec-v1632.md), which adds `tranexamic-acid-renal-dose` — is 2131.)

> v1632, Ketorolac Dose and 5-Day Limit (FDA Label) — [spec-v1632](spec-v1632.md), which adds `ketorolac-limit-check` — is 2132.)

> v1632, Famotidine and Metoclopramide Adjustments (FDA Label) — [spec-v1632](spec-v1632.md), which adds `gi-drug-dose-check` — is 2133.)

> v1632, Hepatic Dose by Child-Pugh Class (FDA Label) — [spec-v1632](spec-v1632.md), which adds `hepatic-label-dose` — is 2134.)

> v1632, GLP-1 Dose Escalation Check (FDA Label) — [spec-v1632](spec-v1632.md), which adds `glp1-titration-check` — is 2135.)

> v1633, Anticoagulant Switch: When to Start the Next Drug (FDA Labels) — [spec-v1633](spec-v1633.md), which adds `anticoag-switch-clock` — is 2136.)

> v1633, DOAC Hold Before a Procedure (Labels and PAUSE) — [spec-v1633](spec-v1633.md), which adds `doac-periprocedural-timing` — is 2137.)

> v1633, Fentanyl Patch Starting Dose From a Prior Opioid (FDA Label) — [spec-v1633](spec-v1633.md), which adds `fentanyl-patch-initial-dose` — is 2138.)

> v1633, Methadone Starting Dose From Another Opioid (FDA Label) — [spec-v1633](spec-v1633.md), which adds `methadone-label-conversion` — is 2139.)

> v1633, Hysingla ER, Butrans and Belbuca Starting Dose (FDA Labels) — [spec-v1633](spec-v1633.md), which adds `er-opioid-label-start` — is 2140.)

> v1633, Buprenorphine Product Switch for Opioid Use Disorder (FDA Labels) — [spec-v1633](spec-v1633.md), which adds `buprenorphine-oud-product-switch` — is 2141.)

> v1633, Basal Insulin Switch Starting Dose (FDA Labels) — [spec-v1633](spec-v1633.md), which adds `basal-insulin-switch` — is 2142.)

> v1633, Taper Schedule Calendar — [spec-v1633](spec-v1633.md), which adds `taper-calendar` — is 2143.)

> v1633, Epoetin to Aranesp or Mircera Starting Dose (FDA Labels) — [spec-v1633](spec-v1633.md), which adds `esa-conversion` — is 2144.)

> v1633, IV Iron Course by Product (FDA Labels) — [spec-v1633](spec-v1633.md), which adds `iv-iron-course` — is 2145.)

> v1633, Lamotrigine Titration Calendar (FDA Label) — [spec-v1633](spec-v1633.md), which adds `lamotrigine-titration-calendar` — is 2146.)

> v1633, Step-Up Titration Calendar (Label Schedules or Your Own Steps) — [spec-v1633](spec-v1633.md), which adds `label-titration-calendar` — is 2147.)

> v1633, Antiepileptic Formulation and Route Switch (FDA Labels) — [spec-v1633](spec-v1633.md), which adds `aed-formulation-switch` — is 2148.)

> v1633, Tacrolimus, Cyclosporine and Mycophenolate Product Switch (FDA Labels) — [spec-v1633](spec-v1633.md), which adds `transplant-formulation-switch` — is 2149.)

> v1633, Formulation Switches Stated on the Label: Cardiac and Other (FDA Labels) — [spec-v1633](spec-v1633.md), which adds `label-formulation-switch` — is 2150.)

> v1633, Levothyroxine Starting Dose and Titration Step (FDA Label) — [spec-v1633](spec-v1633.md), which adds `levothyroxine-start-dose` — is 2151.)

> v1633, Long-Acting Injectable Antipsychotic Starting Dose (FDA Labels) — [spec-v1633](spec-v1633.md), which adds `lai-antipsychotic-start` — is 2152.)

> v1633, Vitamin IU Converter: A, D, E, Folate and Niacin (FDA Factors) — [spec-v1633](spec-v1633.md), which adds `vitamin-iu-converter` — is 2153.)

> v1633, Proton-Pump Inhibitor Dose in Omeprazole Equivalents (Kirchheiner 2009) — [spec-v1633](spec-v1633.md), which adds `ppi-omeprazole-equivalent` — is 2154.)

> v1633, Antidepressant Dose in Fluoxetine Equivalents (Hayasaka 2015) — [spec-v1633](spec-v1633.md), which adds `antidepressant-fluoxetine-equivalent` — is 2155.)

> v1633, Statin Dose and Mean LDL-C Change (FDA Label Trial Table) — [spec-v1633](spec-v1633.md), which adds `statin-ldl-reduction` — is 2156.)

> v1633, Levodopa Equivalent Daily Dose (Jost 2023) — [spec-v1633](spec-v1633.md), which adds `levodopa-equivalent-dose` — is 2157.)

> v1633, Percent of Guideline Target Dose in Heart Failure (2022 AHA/ACC/HFSA) — [spec-v1633](spec-v1633.md), which adds `hf-gdmt-target-percent` — is 2158.)

> v1634, NNT From an Odds Ratio or Relative Risk and a Baseline Risk — [spec-v1634](spec-v1634.md), which adds `or-rr-to-nnt` — is 2159.)

> v1634, Disproportionality From a 2×2 of Report Counts (ROR, PRR, IC) — [spec-v1634](spec-v1634.md), which adds `disproportionality-2x2` — is 2160.)

> v1634, Incremental Cost-Effectiveness Ratio and Dominance — [spec-v1634](spec-v1634.md), which adds `icer-dominance` — is 2161.)

> v1634, Liverpool ADR Causality Assessment (Gallagher 2011) — [spec-v1634](spec-v1634.md), which adds `liverpool-adr-causality` — is 2162.)

> v1634, Medication Error Category A to I (NCC MERP Index) — [spec-v1634](spec-v1634.md), which adds `ncc-merp-index` — is 2163.)

> v1634, FDA Postmarketing Adverse Event Report Deadlines (21 CFR 314.80, 600.80, 310.305) — [spec-v1634](spec-v1634.md), which adds `fda-adverse-event-report-clock` — is 2164.)

> v1634, RIOSORD Opioid Overdose Risk Index (Veterans and Commercial Versions) — [spec-v1634](spec-v1634.md), which adds `riosord` — is 2165.)

> v1634, Relative Infant Dose Through Breast Milk (FDA Draft Guidance) — [spec-v1634](spec-v1634.md), which adds `relative-infant-dose` — is 2166.)

> v1634, BADRI Adverse Drug Reaction Risk in Hospitalized Older Adults — [spec-v1634](spec-v1634.md), which adds `badri-adr-risk` — is 2167.)

> v1634, STOPPFall Fall-Risk-Increasing Drug Classes (Seppala 2021) — [spec-v1634](spec-v1634.md), which adds `stoppfall-check` — is 2168.)

> v1634, Pediatric Heparin Protocol (CHEST 2012) — [spec-v1634](spec-v1634.md), which adds `peds-heparin-nomogram` — is 2169.)

> v1634, Out-of-Range INR on Warfarin (CHEST 2012 Recommendations) — [spec-v1634](spec-v1634.md), which adds `warfarin-inr-out-of-range` — is 2170.)

> v1634, Nephrotoxic Medication Exposure in Hospitalized Children (NINJA) — [spec-v1634](spec-v1634.md), which adds `ninja-nephrotoxin-exposure` — is 2171.)

> v1634, AT-HARM10: Was This Admission Medication-Related? (Kempen 2019) — [spec-v1634](spec-v1634.md), which adds `at-harm10` — is 2172.)

> v1634, Pharmacist Intervention Cost Avoidance (Nesbit Method) — [spec-v1634](spec-v1634.md), which adds `ade-cost-avoidance` — is 2173.)

> v1634, Drug-List Anticholinergic Score (German and CRIDECO Lists) — [spec-v1634](spec-v1634.md), which adds `anticholinergic-list-score` — is 2174.)

> v1635, IND Safety Report Deadlines (21 CFR 312.32) — [spec-v1635](spec-v1635.md), which adds `ind-safety-report-clock` — is 2175.)

> v1635, Emergency Expanded Access Follow-Up Deadlines (21 CFR 312.310, 56.104) — [spec-v1635](spec-v1635.md), which adds `emergency-ind-clock` — is 2176.)

> v1635, IND Effective Date, Annual Report and New-Investigator Notice (21 CFR 312) — [spec-v1635](spec-v1635.md), which adds `ind-annual-report-due` — is 2177.)

> v1635, Investigational Drug Record Retention Date (21 CFR 312.57, 312.62) — [spec-v1635](spec-v1635.md), which adds `trial-record-retention` — is 2178.)

> v1635, Occupational Radiation Dose Against the Annual Limits (10 CFR 20.1201) — [spec-v1635](spec-v1635.md), which adds `occupational-dose-limit-check` — is 2179.)

> v1635, Sealed Source Leak Test Result and Next Due Date (10 CFR 35.67) — [spec-v1635](spec-v1635.md), which adds `sealed-source-leak-test` — is 2180.)

> v1635, Reportable Medical Event Screen (10 CFR 35.3045) — [spec-v1635](spec-v1635.md), which adds `nrc-medical-event-screen` — is 2181.)

> v1635, Radioactive Package Label Category and Transport Index (49 CFR 172.403) — [spec-v1635](spec-v1635.md), which adds `rad-package-label-category` — is 2182.)

> v1635, Receiving a Radioactive Package (10 CFR 20.1906) — [spec-v1635](spec-v1635.md), which adds `rad-package-receipt-check` — is 2183.)

> v1635, Study Drug Accountability and Pill-Count Compliance (21 CFR 312.62) — [spec-v1635](spec-v1635.md), which adds `ids-accountability-reconcile` — is 2184.)

> v1635, Radioactive Decay, Precalibration and Activity Units (Label Half-Lives) — [spec-v1635](spec-v1635.md), which adds `radioactive-decay` — is 2185.)

> v1635, Radiopharmaceutical Volume to Draw for a Prescribed Activity (10 CFR 35.63) — [spec-v1635](spec-v1635.md), which adds `radiopharm-dispense-volume` — is 2186.)

> v1635, Patient Release After a Radiopharmaceutical (10 CFR 35.75, NRC Regulatory Guide 8.39) — [spec-v1635](spec-v1635.md), which adds `patient-release-rg839` — is 2187.)

> v1635, Breastfeeding Interruption After a Radiopharmaceutical (NRC Regulatory Guide 8.39) — [spec-v1635](spec-v1635.md), which adds `nuc-med-breastfeeding-interruption` — is 2188.)

> v1635, Generator Breakthrough Check: Mo-99, Sr-82 and Sr-85 (10 CFR 35.204) — [spec-v1635](spec-v1635.md), which adds `generator-breakthrough-check` — is 2189.)

> v1635, Dose Rate at a Distance and Behind Lead (Inverse Square, Label Attenuation Tables) — [spec-v1635](spec-v1635.md), which adds `radiation-distance-shielding` — is 2190.)

> v1635, Rasburicase Dose and Vials (Elitek Label) — [spec-v1635](spec-v1635.md), which adds `rasburicase-dose` — is 2191.)

> v1635, Dexrazoxane Dose From the Doxorubicin Dose (Label Ratio) — [spec-v1635](spec-v1635.md), which adds `dexrazoxane-ratio-dose` — is 2192.)

> v1635, Capecitabine Dose in Whole Tablets (Xeloda Label) — [spec-v1635](spec-v1635.md), which adds `capecitabine-tablet-dose` — is 2193.)

> v1635, Mesna Doses and Times From the Ifosfamide Dose (MESNEX Label) — [spec-v1635](spec-v1635.md), which adds `mesna-ifosfamide-schedule` — is 2194.)

> v1635, Glucarpidase Dose and Leucovorin Spacing (Voraxaze Label) — [spec-v1635](spec-v1635.md), which adds `glucarpidase-dose` — is 2195.)

> v1635, Intrathecal Methotrexate Dose by Age (Label) — [spec-v1635](spec-v1635.md), which adds `it-methotrexate-age-dose` — is 2196.)

> v1635, Leucovorin Rescue After High-Dose Methotrexate (Label Table) — [spec-v1635](spec-v1635.md), which adds `hdmtx-leucovorin-rescue` — is 2197.)

> v1635, Filgrastim and Pegfilgrastim Timing Against Chemotherapy (Labels) — [spec-v1635](spec-v1635.md), which adds `gcsf-timing-check` — is 2198.)

> v1635, Lifetime Cumulative Dose Against the Label (Anthracyclines, Mitoxantrone, Bleomycin) — [spec-v1635](spec-v1635.md), which adds `cumulative-dose-limit` — is 2199.)

> v1635, Epoetin and Darbepoetin in Chemotherapy Anemia (Label Rules) — [spec-v1635](spec-v1635.md), which adds `esa-chemo-dose-adjust` — is 2200.)

> v1635, Carboplatin Clearance and Dose (Chatelut Formula) — [spec-v1635](spec-v1635.md), which adds `chatelut-carboplatin` — is 2201.)

> v1635, Three-Bag, 12-Step Desensitization Arithmetic — [spec-v1635](spec-v1635.md), which adds `desensitization-12-step` — is 2202.)

> v1635, Chemotherapy Dose Modification for Hepatic or Renal Impairment (FDA Labels) — [spec-v1635](spec-v1635.md), which adds `chemo-organ-label-dose` — is 2203.)

> v1635, Chemotherapy Dose Re-Derivation and Variance — [spec-v1635](spec-v1635.md), which adds `chemo-dose-verify` — is 2204.)

> v1636, Oral Acetylcysteine 72-Hour Regimen (Label Table) — [spec-v1636](spec-v1636.md), which adds `nac-oral-regimen` — is 2205.)

> v1636, Fomepizole Doses, With and Without Hemodialysis (Label) — [spec-v1636](spec-v1636.md), which adds `fomepizole-schedule` — is 2206.)

> v1636, Dantrolene for Malignant Hyperthermia: Dose and Vials (Labels) — [spec-v1636](spec-v1636.md), which adds `dantrolene-mh-vials` — is 2207.)

> v1636, Flumazenil Dose Series and Cumulative Caps (Label) — [spec-v1636](spec-v1636.md), which adds `flumazenil-ladder` — is 2208.)

> v1636, Neostigmine Reversal Dose (Bloxiverz Label) — [spec-v1636](spec-v1636.md), which adds `neostigmine-reversal-dose` — is 2209.)

> v1636, Deferoxamine for Acute Iron Poisoning: Rate and 24-Hour Total (Label) — [spec-v1636](spec-v1636.md), which adds `deferoxamine-acute-iron` — is 2210.)

> v1636, CroFab, Anavip and Anascorp: Vials, Volumes and the Maintenance Clock — [spec-v1636](spec-v1636.md), which adds `us-antivenom-dose` — is 2211.)

> v1636, Alteplase and Tenecteplase Dose by Weight and Indication (Labels) — [spec-v1636](spec-v1636.md), which adds `thrombolytic-dose` — is 2212.)

> v1636, Pralidoxime and DuoDote by Weight (Labels) — [spec-v1636](spec-v1636.md), which adds `pralidoxime-dose` — is 2213.)

> v1636, Intubation Drug Doses From the Labels — [spec-v1636](spec-v1636.md), which adds `rsi-dose-sheet` — is 2214.)

> v1636, Botulism Antitoxin (BAT) and BabyBIG Dose and Rate (Labels) — [spec-v1636](spec-v1636.md), which adds `botulism-antitoxin-dose` — is 2215.)

> v1636, Hepatitis B, Varicella and Tetanus Immune Globulin Doses (Labels) — [spec-v1636](spec-v1636.md), which adds `passive-immunization-dose` — is 2216.)

> v1636, Antimicrobial Days per 1,000 Days Present, per 100 Admissions, and SAAR (NHSN) — [spec-v1636](spec-v1636.md), which adds `au-rate-saar` — is 2217.)

> v1636, C. difficile LabID Event: Onset Category, Incident or Recurrent, and Rate (NHSN) — [spec-v1636](spec-v1636.md), which adds `cdi-labid-category` — is 2218.)

> v1636, Defined Daily Doses per 100 Bed-Days and per 1,000 Patient-Days — [spec-v1636](spec-v1636.md), which adds `ddd-rate` — is 2219.)

> v1636, Was This Dose Given Inside the CMS Administration Window? — [spec-v1636](spec-v1636.md), which adds `med-admin-window` — is 2220.)

> v1636, Adjusted Patient Days and Pharmacy Cost or Hours per Adjusted Day — [spec-v1636](spec-v1636.md), which adds `adjusted-patient-days` — is 2221.)

> v1636, Succimer, Edetate Calcium Disodium and Dimercaprol Doses (Labels) — [spec-v1636](spec-v1636.md), which adds `chelation-dose` — is 2222.)

> v1636, Count Antimicrobial Days and Days Present From Rows (NHSN) — [spec-v1636](spec-v1636.md), which adds `antimicrobial-day-counter` — is 2223.)

> v1636, Cumulative Antibiogram From an Isolate List (AHRQ Specification) — [spec-v1636](spec-v1636.md), which adds `antibiogram-builder` — is 2224.)

> v1637, DEA Registration Expiration and Renewal Window — [spec-v1637](spec-v1637.md), which adds `dea-registration-renewal` — is 2225.)

> v1637, Controlled-Substance Inventory Due Date and Count Method — [spec-v1637](spec-v1637.md), which adds `cs-biennial-inventory` — is 2226.)

> v1637, DEA Form 222 and CSOS Order Validity (60 Days) — [spec-v1637](spec-v1637.md), which adds `dea-222-validity` — is 2227.)

> v1637, Controlled-Substance Theft or Loss Report Clock (DEA Form 106) — [spec-v1637](spec-v1637.md), which adds `cs-theft-loss-clock` — is 2228.)

> v1637, Five Percent Rule: Controlled-Substance Distribution by a Dispenser — [spec-v1637](spec-v1637.md), which adds `cs-five-percent-rule` — is 2229.)

> v1637, Nonprescription Controlled-Substance Sale Limit (48 Hours) — [spec-v1637](spec-v1637.md), which adds `c5-otc-sale-limit` — is 2230.)

> v1637, Methadone Take-Home Supply Limit (Opioid Treatment Program) — [spec-v1637](spec-v1637.md), which adds `otp-take-home-limit` — is 2231.)

> v1637, Pharmacy-Delivered Injectable Buprenorphine: Administer-By Date — [spec-v1637](spec-v1637.md), which adds `mat-injection-admin-deadline` — is 2232.)

> v1637, Controlled-Substance Disposal Deadlines (Reverse Distributor, Long-Term Care) — [spec-v1637](spec-v1637.md), which adds `cs-disposal-clock` — is 2233.)

> v1637, Pseudoephedrine and Ephedrine Sales Limit (Base Grams) — [spec-v1637](spec-v1637.md), which adds `cmea-sales-limit` — is 2234.)

> v1637, Federal Pharmacy Record Retention Date — [spec-v1637](spec-v1637.md), which adds `cs-record-retention` — is 2235.)

> v1637, May This Controlled-Substance Prescription Be Transferred? — [spec-v1637](spec-v1637.md), which adds `cs-rx-transfer-check` — is 2236.)

> v1637, Schedule II Prescription: Paper, Electronic, Fax or Oral? — [spec-v1637](spec-v1637.md), which adds `c2-rx-form-check` — is 2237.)

> v1637, Opioid Treatment Program Admission and Interim Treatment Clocks — [spec-v1637](spec-v1637.md), which adds `otp-admission-clock` — is 2238.)

> v1637, Telemedicine Prescribing Window for Controlled Substances — [spec-v1637](spec-v1637.md), which adds `oud-telemedicine-rx-window` — is 2239.)

> v1637, DSCSA Dispenser Deadlines (24 Hours, 2 Business Days, 6 Years) — [spec-v1637](spec-v1637.md), which adds `dscsa-dispenser-clocks` — is 2240.)

> v1637, DSCSA Suspect Lot: How Many Packages to Verify — [spec-v1637](spec-v1637.md), which adds `dscsa-suspect-sample-size` — is 2241.)

> v1637, DSCSA Small-Dispenser Exemption Check (Until November 27, 2027) — [spec-v1637](spec-v1637.md), which adds `dscsa-small-dispenser-check` — is 2242.)

> v1637, Unit-Dose Repackaging Expiration Date (FDA Policy, Commercial Repackagers) — [spec-v1637](spec-v1637.md), which adds `unit-dose-repack-expiry` — is 2243.)

> v1637, Hazardous Waste Generator Category for a Pharmacy (40 CFR 262.13) — [spec-v1637](spec-v1637.md), which adds `hw-generator-category` — is 2244.)

> v1637, NDC to GTIN and GTIN Check Digit — [spec-v1637](spec-v1637.md), which adds `ndc-gtin-convert` — is 2245.)

> v1637, Drug Package Barcode Reader (GS1 DataMatrix) — [spec-v1637](spec-v1637.md), which adds `gs1-drug-barcode-parser` — is 2246.)

> v1637, Does This Package Need Child-Resistant Packaging? (16 CFR 1700.14) — [spec-v1637](spec-v1637.md), which adds `pppa-special-packaging-check` — is 2247.)

> v1638, Markup, Margin and Cash Price (Pharmacy Pricing Math) — [spec-v1638](spec-v1638.md), which adds `rx-pricing-math` — is 2248.)

> v1638, Inventory Turnover, Days on Hand and Reorder Point — [spec-v1638](spec-v1638.md), which adds `inventory-turns` — is 2249.)

> v1638, Medication Administration Error Rate (Nursing Facility, 5% Line) — [spec-v1638](spec-v1638.md), which adds `med-pass-error-rate` — is 2250.)

> v1638, PRN Psychotropic Order 14-Day Limit (Nursing Facility) — [spec-v1638](spec-v1638.md), which adds `psychotropic-prn-clock` — is 2251.)

> v1638, GDR Attempts in the First Year on a Psychotropic (Nursing Facility) — [spec-v1638](spec-v1638.md), which adds `gdr-attempt-check` — is 2252.)

> v1638, Part D Cost Sharing for a Short Fill (Daily Cost-Sharing Rate) — [spec-v1638](spec-v1638.md), which adds `partd-daily-cost-share` — is 2253.)

> v1638, Medicare Part B Supplying and Dispensing Fees (42 CFR 414.1001) — [spec-v1638](spec-v1638.md), which adds `partb-supply-dispensing-fee` — is 2254.)

> v1638, DMEPOS Refill Contact and Delivery Window (Medicare) — [spec-v1638](spec-v1638.md), which adds `dmepos-refill-window` — is 2255.)

> v1638, Long-Term Care 14-Day Dispensing Check (Part D Short Cycle) — [spec-v1638](spec-v1638.md), which adds `ltc-short-cycle-check` — is 2256.)

> v1638, Part D Prompt Payment Due Date and Interest (Pharmacy Claims) — [spec-v1638](spec-v1638.md), which adds `partd-prompt-pay-clock` — is 2257.)

> v1638, Part D Insulin Cost-Sharing Cap (Lesser of $35 or 25%) — [spec-v1638](spec-v1638.md), which adds `partd-insulin-cost-cap` — is 2258.)

> v1638, Cost of Dispensing per Prescription and Break-Even Volume — [spec-v1638](spec-v1638.md), which adds `cost-of-dispensing` — is 2259.)

> v1638, Medicaid Federal Upper Limit by Hand (175% of Weighted AMP) — [spec-v1638](spec-v1638.md), which adds `medicaid-ful-check` — is 2260.)

> v1638, Medicaid Fee-for-Service Drug Payment (Lowest-Of) — [spec-v1638](spec-v1638.md), which adds `medicaid-drug-payment-check` — is 2261.)

> v1638, Part D Transition Supply: Is One Owed, and How Much? — [spec-v1638](spec-v1638.md), which adds `partd-transition-fill` — is 2262.)

> v1638, Effective Rate and Net Margin Reconciliation (AWP Discount Guarantee) — [spec-v1638](spec-v1638.md), which adds `pharmacy-effective-rate` — is 2263.)

> v1638, Part D MTM Targeting Criteria Check (Diseases, Drugs and Cost Threshold) — [spec-v1638](spec-v1638.md), which adds `mtm-eligibility-check` — is 2264.)

> v1638, Chronic Care Management Codes from Minutes (99490, 99491, 99487) — [spec-v1638](spec-v1638.md), which adds `ccm-time-units` — is 2265.)

> v1638, Is This Vaccine Dose Valid? Minimum Interval and Grace Period (CDC) — [spec-v1638](spec-v1638.md), which adds `vaccine-interval-validity` — is 2266.)

> v1638, Part D Drug Management Program Criteria Check (OMS) — [spec-v1638](spec-v1638.md), which adds `partd-dmp-criteria-check` — is 2267.)

> v1638, Part D Opioid Safety Edits: Which One Fires? (90 MME, 7-Day, 200 MME) — [spec-v1638](spec-v1638.md), which adds `partd-opioid-safety-edit` — is 2268.)

> v1638, Part D Drug Management Program Notice and Limitation Dates — [spec-v1638](spec-v1638.md), which adds `partd-dmp-notice-clock` — is 2269.)

> v1638, Monthly Medication Regimen Review Tracker (Nursing Facility) — [spec-v1638](spec-v1638.md), which adds `ltc-mrr-tracker` — is 2270.)

> v1639, Quantity to Dispense for a Days Supply — [spec-v1639](spec-v1639.md), which adds `quantity-to-dispense` — is 2271.)

> v1639, Topical Quantity by Fingertip Units (Adults) — [spec-v1639](spec-v1639.md), which adds `topical-quantity-ftu` — is 2272.)

> v1639, Oral Suspension: Bottles for a Course and Discard Date — [spec-v1639](spec-v1639.md), which adds `oral-suspension-course` — is 2273.)

> v1639, Late or Missed Birth Control Pill (CDC 2024) — [spec-v1639](spec-v1639.md), which adds `contraceptive-missed-pill` — is 2274.)

> v1639, Starting a Contraceptive: Days of Back-Up (CDC 2024) — [spec-v1639](spec-v1639.md), which adds `contraception-start-backup` — is 2275.)

> v1639, Depot Injection: Next Due Date and Window — [spec-v1639](spec-v1639.md), which adds `depot-injection-window` — is 2276.)

> v1639, Emergency Contraception: Hours Left on the Label — [spec-v1639](spec-v1639.md), which adds `emergency-contraception-window` — is 2277.)

> v1639, Epinephrine Auto-Injector or Nasal Spray: Label Strength by Weight — [spec-v1639](spec-v1639.md), which adds `epinephrine-device-weight-band` — is 2278.)

> v1639, Nicotine Replacement: Label Strength and Step-Down Calendar — [spec-v1639](spec-v1639.md), which adds `nrt-step-schedule` — is 2279.)

> v1639, Out of the Refrigerator or In Use: Discard Date — [spec-v1639](spec-v1639.md), which adds `out-of-fridge-discard-date` — is 2280.)

> v1639, Children's OTC Dose From the Drug Facts Chart — [spec-v1639](spec-v1639.md), which adds `otc-child-label-dose` — is 2281.)

> v1639, OTC 24-Hour Total Against the Label Maximum — [spec-v1639](spec-v1639.md), which adds `otc-daily-max-check` — is 2282.)

> v1639, Missed Dose: What the Label Says — [spec-v1639](spec-v1639.md), which adds `missed-dose-label-rule` — is 2283.)

> v1639, Long-Acting Injectable Antipsychotic: Missed-Dose Rule (FDA Labels) — [spec-v1639](spec-v1639.md), which adds `lai-antipsychotic-missed-dose` — is 2284.)

> v1638, Medicare Glucose Test Strip and Lancet Quantity Check (LCD L33822) — [spec-v1638](spec-v1638.md), which adds `glucose-supply-quantity-check` — is 2285.)

> v1638, Statin Use in Persons with Diabetes (SUPD, Star Method) — [spec-v1638](spec-v1638.md), which adds `supd-measure` — is 2286.)

> v1638, Concurrent-Use Safety Measures (COB, Poly-ACH, Poly-CNS) — [spec-v1638](spec-v1638.md), which adds `partd-concurrent-use-measures` — is 2287.)

> v1638, Opioid Display Measures (High Dosage, Multiple Providers, Initial Long Duration) — [spec-v1638](spec-v1638.md), which adds `partd-opioid-measures` — is 2288.)

> v1638, MTM Review Due Dates and CMR Completion Rate — [spec-v1638](spec-v1638.md), which adds `mtm-service-clock` — is 2289.)

> v1640, Siponimod (Mayzent) Maintenance Dose by CYP2C9 Genotype (FDA Label) — [spec-v1640](spec-v1640.md), which adds `siponimod-cyp2c9-dose` — is 2290.)

> v1640, Eliglustat (Cerdelga) Dose by CYP2D6 Status (FDA Label) — [spec-v1640](spec-v1640.md), which adds `eliglustat-cyp2d6-dose` — is 2291.)

> v1640, Poor-Metabolizer Dose Ceilings and Fractions in FDA Labels — [spec-v1640](spec-v1640.md), which adds `pgx-label-dose-limit` — is 2292.)

> v1640, Codeine and Tramadol: Age, Procedure and CYP2D6 Status (FDA Labels) — [spec-v1640](spec-v1640.md), which adds `opioid-cyp2d6-pediatric-check` — is 2293.)

> v1637, DEA Number Format and Check Digit — [spec-v1637](spec-v1637.md), which adds `dea-number-check` — is 2294.)

> v1630, NIOSH Hazardous Drug List Lookup — [spec-v1630](spec-v1630.md), which adds `hazardous-drug-list-check` — is 2295.)

> v1640, Diplotype to Phenotype (CPIC) — [spec-v1640](spec-v1640.md), which adds `pgx-diplotype-phenotype` — is 2296.)

> v1640, CYP2D6 Activity Score with Duplications (CPIC) — [spec-v1640](spec-v1640.md), which adds `cyp2d6-activity-score` — is 2297.)

> v1640, CYP2D6 Score Adjusted for an Inhibitor (CPIC Opioid Guideline) — [spec-v1640](spec-v1640.md), which adds `cyp2d6-phenoconversion` — is 2298.)

> v1640, CPIC Recommendation and FDA Statement for a Drug and Genotype — [spec-v1640](spec-v1640.md), which adds `cpic-gene-drug` — is 2299.)

> v1640, Pharmacogenomic Panel Review (CPIC and FDA) — [spec-v1640](spec-v1640.md), which adds `pgx-panel-review` — is 2300.)

> v1635, DPYD Activity Score to Fluoropyrimidine Recommendation (CPIC) — [spec-v1635](spec-v1635.md), which adds `dpyd-fluoropyrimidine-dose` — is 2301.)

> v1635, TPMT and NUDT15 to Thiopurine Starting Dose (CPIC) — [spec-v1635](spec-v1635.md), which adds `tpmt-nudt15-thiopurine-dose` — is 2302.)

> v1635, UGT1A1 Genotype and the Irinotecan Label — [spec-v1635](spec-v1635.md), which adds `ugt1a1-irinotecan-label` — is 2303.)

> v1635, Pediatric Radiopharmaceutical Administered Activity — [spec-v1635](spec-v1635.md), which adds `pediatric-administered-activity` — is 2304.)

> v1634, STOPP/START Version 3 Screen — [spec-v1634](spec-v1634.md), which adds `stopp-start-v3` — is 2305.)

> v1634, Risk Ratio, Odds Ratio and Risk Difference With Intervals — [spec-v1634](spec-v1634.md), which adds `two-by-two-effect` — is 2306.)

> v1631 and v1634, Valproate Level Normalized for Low Albumin and WHO-UMC Causality Category — [spec-v1631](spec-v1631.md), [spec-v1634](spec-v1634.md), which add `valproate-albumin-normalized` and `who-umc-causality` — is 2308.)

> v1642, two duplicates retired — [spec-v1642](spec-v1642.md), which retires `hatch-af` into `hatch-score` and `hill-flap-valve` into `hill-grade` — is 2306.)

> v1634, GerontoNet ADR Risk Score — [spec-v1634](spec-v1634.md), which adds `gerontonet-adr-risk` (its source opened on October 17, 2026) — is 2307.)

> v1634, ADR Severity Level (Hartwig and Siegel) and ADR Preventability (Modified Schumock and Thornton) — [spec-v1634](spec-v1634.md), which add `hartwig-adr-severity` and `schumock-thornton-preventability` from verified reprints — is 2309.)

> v1634, Drug Interaction Probability Scale, Medication Appropriateness Index (Summated) and Sedative Load — [spec-v1634](spec-v1634.md), which add `dips-interaction`, `mai-score` and `sedative-load` from verified reprints — is 2312.)

> v1634, Pediatric Warfarin Protocol (CHEST 2012) — [spec-v1634](spec-v1634.md), which adds `peds-warfarin-nomogram` once the 2024 ASH/ISTH guideline proved its misprinted band — is 2313.)

> v1634, Budget Impact Per Member Per Month — [spec-v1634](spec-v1634.md), which adds `budget-impact-pmpm` once two published analyses proved the formula — is 2314.)

> v1634, Medication Reconciliation Discrepancy Rate — [spec-v1634](spec-v1634.md), which adds `medrec-discrepancy-rate` from the open CBE 2456 measure page — is 2315.)

> v1634, INR Variability (Fihn Variance Growth Rate) — [spec-v1634](spec-v1634.md), which adds `inr-variability` from the formula printed in a Free Access 2013 paper — is 2316.)

> v1635, Relative Dose Intensity — [spec-v1635](spec-v1635.md), which adds `relative-dose-intensity` with both published time bases, on the owner's decision of October 18, 2026 — is 2317.)

> v1636, Surgical Antibiotic Prophylaxis Dose and Redose Clock — [spec-v1636](spec-v1636.md), which adds `surgical-prophylaxis-redose` from Table 1 read in a copy the owner saved — is 2318.)

> v1655, Infection Prevention Arithmetic and Healthcare Worker Exclusion Clocks — [spec-v1655](spec-v1655.md), which adds `nhsn-sir`, `device-utilization-ratio`, `device-infection-rate`, `outbreak-attack-rates`, `hcp-exposure-clock` and `hcp-illness-return-date` from NHSN and CDC pages read October 19, 2026 — is 2324.)

> v1656, Occupational and Employee Health Rules — [spec-v1656](spec-v1656.md), which adds `osha-noise-dose`, `osha-standard-threshold-shift`, `osha-lead-medical-removal`, `fmcsa-bp-certification`, `fmcsa-hearing-standard` and `osha-lead-airborne-pel-shift` from 29 CFR 1910.95, 29 CFR 1910.1025 and 49 CFR Part 391 read on the eCFR October 19, 2026 — is 2330.)

> v1657, Unit and Facility Operations Arithmetic — [spec-v1657](spec-v1657.md), which adds `nursing-hppd`, `pbj-hours-per-resident-day`, `pbj-case-mix-adjusted-hours`, `nursing-home-staffing-star`, `staff-turnover-rate`, `fte-from-hours`, `bed-occupancy-alos`, `overtime-agency-share`, `unit-budget-variance`, `case-mix-index` and `staffing-grid` from the CMS Five-Star Technical Users' Guide (September 2026) and the CMS hospital cost report data dictionary, read October 19, 2026 — is 2341.)

> v1658, Laboratory Quality Control and Proficiency Testing — [spec-v1658](spec-v1658.md), which adds `levey-jennings-limits`, `clia-pt-acceptance`, `pt-event-score`, `calibration-verification` and `turnaround-time-percentile` from 42 CFR 493.931, 493.941, 493.841, 493.851 and 493.1255 read on the eCFR October 19, 2026 — is 2346.)

> v1659, Public Health Epidemiology Measures — [spec-v1659](spec-v1659.md), which adds `incidence-prevalence`, `mortality-measures`, `ypll`, `attributable-proportion`, `vaccine-effectiveness`, `smr` and `direct-age-standardization` from CDC's *Principles of Epidemiology*, Lesson 3, and the SEER 2000 U.S. standard population, read October 19, 2026 — is 2353.)

> v1660, Genetic Counseling Risk Arithmetic — [spec-v1660](spec-v1660.md), which adds `hardy-weinberg-carrier`, `residual-carrier-risk`, `recessive-couple-risk`, `x-linked-bayes-risk`, `coefficient-of-relationship` and `bayes-risk-table` from Hardy 1908 and Wright 1922, read in open copies October 19, 2026, and Bayes' theorem — is 2359.)

> v1661, Transplant Size Match and Event Intervals — [spec-v1661](spec-v1661.md), which adds `ischemia-time-clock` and `donor-recipient-size-match`, the two transplant tools that need no OPTN coefficient — is 2361.)

> v1662, T-MACS — [spec-v1662](spec-v1662.md), which adds `t-macs` from two open reprints of the equation and the authors' protocol for the risk groups, read October 20, 2026 — is 2365.)

> v1697, Variant Interpretation Arithmetic — [spec-v1697](spec-v1697.md), which adds `acmg-variant-classify` (Richards 2015 Table 5, Tavtigian 2018 and 2020) and `max-credible-allele-frequency` (Whiffin 2017 and the authors' calculator), read November 7, 2026 — is 2367.)

> v1698, VCF Readers — [spec-v1698](spec-v1698.md), which adds `vcf-variant-lookup` and `vcf-qc-summary`, reading plain and bgzipped VCFs in the browser tab without loading them whole, against the VCFv4.5 and SAMv1 specifications read November 7, 2026 — is 2369.)

> v1699, Drug-Interaction Kinetics, First Slice — [spec-v1699](spec-v1699.md), which adds `ddi-strength-classify` (FDA's Table 2 potency definitions, re-read November 7, 2026), `dose-history-level`, `two-compartment-params` and `emax-hill-effect` (stated pharmacokinetic arithmetic) — is 2373.)

> v1700, Drug-Interaction Kinetics, ICH M12 Slice — [spec-v1700](spec-v1700.md), which adds `ddi-basic-screen`, `ddi-static-aucr` and `enzyme-recovery-time` from ICH M12 (Step 4, 2024), and `ddi-cr-ir-predict` from Ohno's abstracts and Tod 2014, all read November 7, 2026 — is 2377.)

> v1701, FDA's CYP Interaction Examples — [spec-v1701](spec-v1701.md), which adds `cyp-list-check` on a new weekly dataset, `data/fda-ddi-examples` (FDA's Table 1, current as of 05/29/2026, read November 7, 2026) — is 2378.)

> v1704, Biosignal Analysis, First Slice — [spec-v1704](spec-v1704.md), which adds `hrv-time-domain` (Task Force 1996), `ectopy-burden`, `spo2-arms-accuracy` (FDA's 2013 guidance and 2025 draft, Bland and Altman 2007) and `pwv-carotid-femoral` (Van Bortel 2012, AHA 2015), read November 7, 2026 — is 2382.)

> v1705, Biosignal Analysis, Spectral Slice — [spec-v1705](spec-v1705.md), which adds `hrv-frequency-domain` (Task Force 1996 Table 2) and `eeg-band-power` (the IFCN glossary's bands, Kane 2017 and its 2019 corrigendum) on a new `lib/dsp.js` — is 2384.)

> v1706, Beat Detection (Pan-Tompkins) — [spec-v1706](spec-v1706.md), which adds `qrs-detect-trace`, shipped after its MIT-BIH validation (sensitivity 99.79%, positive predictivity 99.08% on the 44 non-paced records), completing the biosignal-analysis change — is 2385.)

> v1708, IV Thrombolysis Checklist — [spec-v1708](spec-v1708.md), which adds `tpa-eligibility` from the AHA/ASA 2026 acute ischemic stroke guideline (Table 8's three tiers, the 4.5-hour and extended windows, its July 2026 correction) beside the TNKase and Activase labels, read November 7, 2026 — is 2386.)

> v1717, Kidney Donor Profile Index — [spec-v1717](spec-v1717.md), which adds `kdri-kdpi` from OPTN's April 2026 KDPI guide (the October 2024 refit without race or HCV) and its 2025 KDRI-to-KDPI mapping table, both read November 7, 2026 — is 2387.)

> v1769, Sample Size for Proportions — [spec-v1769](spec-v1769.md), which adds `sample-size-proportion` and `sample-size-two-groups` from the WHO manual of Lwanga and Lemeshow (1991, read in WHO IRIS November 21, 2026), proportion formulas only — is 2389.)

> v1772, Herd Immunity Threshold — [spec-v1772](spec-v1772.md), which adds `herd-immunity-threshold` from Randolph and Barreiro (Immunity 2020) and chapter 9 of Martcheva's An Introduction to Mathematical Epidemiology (Springer 2015), both read openly November 23, 2026 after the papers the spec named stayed behind their publisher — is 2390.)

> v1843, Estimated Post-Transplant Survival Score — [spec-v1843](spec-v1843.md), which adds `epts-score` from OPTN's April 2026 EPTS guide (the raw-EPTS formula) and its 2025 mapping table, both read December 1, 2026 through the in-app browser after curl and WebFetch stayed 403, and validated against the live OPTN calculator — is 2391.)

> v1657 (tool 11), ED Throughput — [spec-v1657](spec-v1657.md), which adds `ed-throughput-measures` from CMS's Hospital OQR Specifications Manual v20.0 (OP-18 and its three strata, OP-22), read December 8, 2026 once the owner accepted the AMA CPT license for the download, with no CPT code or descriptor reproduced — is 2392.)

> v1914, ARVC arrhythmic risk — [spec-v1914](spec-v1914.md), which adds `arvc-risk` from the 2022 republication of the Cadrin-Tourigny ARVC model (the 2019 original is retracted) — is 2393.)

> v1988, SCORE2-Diabetes — [spec-v1988](spec-v1988.md), which adds `score2-diabetes` from the authors' own calculator spreadsheet for the 2023 SCORE2-Diabetes model (open access, PMC10361012) — is 2394.)

> v1993, CRASH-2 — [spec-v1993](spec-v1993.md), which adds `crash2-mortality`, the simple model from the open-access BMJ paper's web appendix, settled against the paper's own risk chart — is 2395.)

> v1994, IPSS-M — [spec-v1994](spec-v1994.md), which adds `ipss-m-mds` from the weights in the authors' own MIT-licensed reference code, held to that code's pinned test patients — is 2396.)

> v1996, PSS — [spec-v1996](spec-v1996.md), which adds `poisoning-severity-score` from the IPCS/EAPCCT chart WHO publishes — is 2397.)

> v1997, QT dispersion — [spec-v1997](spec-v1997.md), which adds `qt-dispersion`, read with what the measurement literature says about it — is 2398.)

> v1998, Gail model — [spec-v1998](spec-v1998.md), which adds `gail-bcrat`, checked case by case against NCI's own calculator — is 2399.)

> v2000, Hisayama ASCVD score — [spec-v2000](spec-v2000.md), which adds `hisayama-ascvd`, Japan's guideline risk score — is 2400.)

> v2001, WHO CVD risk — [spec-v2001](spec-v2001.md), which adds `who-cvd-risk`, reproducing all 21 of WHO's regional charts — is 2401.)

> v2002, WHO CVD risk without a laboratory — [spec-v2002](spec-v2002.md), which adds `who-cvd-risk-nonlab`, reproducing all 21 of WHO's non-laboratory charts — is 2402.)

> v2003, VA women CVD risk — [spec-v2003](spec-v2003.md), which adds `va-women-cvd`, the race-stratified score for women veterans — is 2403.)

> v2004, SMART2 — [spec-v2004](spec-v2004.md), which adds `smart2`, the recurrent-event model for established atherosclerotic disease — is 2404.)

> v2005, Globorisk — [spec-v2005](spec-v2005.md), which adds `globorisk`, national risk for 182 countries — is 2405.)
