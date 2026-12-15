# spec-v2022 — nursing, EMS, nutrition and palliative audit: risk levels the source does not print

> Status: **SHIPPED**

An audit of the bedside nursing scales, field triage, nutrition equations and palliative tools against their
primary sources. Eight defects fixed; each has a unit test that fails on the old code.

**Audited in depth (38):** news2, mews, meows, morse-falls, hendrich-ii, braden, norton-push, cam, poss,
comfort-b, sbs, flacc, painad, nips, npass, cries, nrs2002, must-nutrition, mifflin-st-jeor, harris-benedict,
katch-mcardle, schofield, nri, field-triage, start-triage, jumpstart-triage, lake-louise-ams, szpilman-drowning,
snakebite-severity, cauchy-frostbite, palliative-prognostic-index, palliative-prognostic-score, pps, rosier,
race, lams, urine-output, ng-tube-length.

## Defects fixed

| Tool | What was wrong | Source that settles it | Test |
|---|---|---|---|
| news2 | Aggregate 1-4 was called "Low-medium" and a single parameter scoring 3 was called "Medium". Both are one level above the source. | RCP NEWS2 Chart 2, "NEWS thresholds and triggers": 0-4 Low; a single 3 Low-medium; 5-6 Medium; 7+ High ([PDF](https://www.rcp.ac.uk/media/2acdezkd/news2-chart-2_news-thresholds-and-triggers_0.pdf)). | `news2.test.js` (the old single-3 expectation was wrong) |
| mifflin-st-jeor | Gave a 2-year-old an adult REE with no warning. | Mifflin 1990 abstract (PMID 2305711): 498 subjects "aged 19-78 y". It now refuses under 19 and points to Schofield. | `mifflin-st-jeor.test.js` |
| start-triage | (1) An apneic patient was tagged Expectant before the reader said whether the airway had been positioned. (2) A blank respiratory rate read as 0, so a breathing patient went on to Delayed. | CHEMM START algorithm chart: position the airway, then tag Expectant only if apnea persists. | `field.test.js` |
| jumpstart-triage | The same two defects. The Expectant reason also claimed "after 5 rescue breaths" when none had been recorded, and a blank rate tagged Immediate. | CHEMM JumpSTART chart: position the airway, check a pulse (none: Expectant), give 5 rescue breaths if there is a pulse. The select label now names the sequence. | `field.test.js` |
| field-triage | The tool cited the 2021 national guideline but scored the 2011 CDC steps. An adult fall of 10-20 ft met no criterion and was sent to the closest facility. "GCS ≤13" stood in for "unable to follow commands", SBP <110 applied to every adult, and SpO2 <90%, HR > SBP and tourniquet bleeding were missing. The dataset `sourceUrl` pointed to a cholera-vaccine MMWR. | Newgard 2022, J Trauma Acute Care Surg 93(2):e49 (PMID 35475939), Red and Yellow criteria figure, read from the Montana DPHHS copy (`FieldTriageGuidelines2021.pdf`). | `field.test.js`, `mcp-compute.test.js`; data, adapter and lib now hold the same criterion list (tested) |
| comfort-b | 11-22 was banded "adequate sedation", directly above a sentence saying that range does not settle it. | Ista 2005, Pediatr Crit Care Med 6:58 (PMID 15636661): 11-22 "does not adequately predict" under- or oversedation. | `comfort-b.test.js` (old expectations were wrong) |
| poss | A slider parked at 1 meant an unassessed patient read "acceptable; opioid dosing may proceed". The control is now a select that starts blank and asks for a level. | The tool's own scale: a level is an observation, not a default (spec-v1079 pattern). | view change; lib unchanged |
| pps | Intake and conscious level held only the rows whose cell used that single word. The scale's own Example 1 (PPS 50%, fully conscious, good intake) was reported as "Columns disagree". The options now name the patient's state. | PPSv2 table and instructions, Victoria Hospice 2001 (Interior Health copy, `ppsv2.pdf`): intake "Normal or reduced" covers 80-30, conscious level "Full or Drowsy +/- Confusion" covers 40-20. | `pps.test.js` (one conflict expectation was wrong) |
| urine-output | "Stage 1/2 if sustained 6-12 h": Stage 2 needs 12 h or more. | KDIGO 2012 AKI guideline Table 2. | `urine-output.test.js` |

## Unverified (no change made)

- **nrs2002:** the nutritional-status grade 2 intake band is "25-50%" here, while reproductions split between 25-50% and 25-60%. The Kondrup 2003 original was not opened. The lib also clamps an out-of-range grade and reads a blank as 0. Neither is reachable from the page (selects) or the agent surface (required enum).
- **start-triage:** respiratory rate exactly 30. The CHEMM chart says "≥ 30" is Immediate; the original START says "over 30"; the code uses > 30.
- **mews:** the 3 and 4 "risk band" labels attributed to Subbe 2001 Table 2 (paywalled; not read).
- **norton-push:** the 15-18 "medium risk" band. Norton 1962 sets only ≤14 at risk.
- **mifflin-st-jeor:** ages over 78 still compute (beyond the sample, but common practice). harris-benedict was not given an age floor because its derivation range was not read.
- **field-triage:** the tool name still says "(CDC)". The 2021 guideline is from the ACS Committee on Trauma. The name was left alone to avoid renaming surfaces.
