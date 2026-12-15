# spec-v2026 — acute care, toxicology and environmental audit: five defects

> Status: **SHIPPED**

An audit of the emergency, toxicology, resuscitation, environmental and acid-base tools, weighted toward
antidote and dialysis indications, termination rules and anything whose answer reassures. Every weight, cutoff
and band below was read against the source named; each computation was driven at its edges in node.

**Audited:** salicylate-toxicity, toxic-alcohol, co-cn-antidote, last-lipid, hypothermia-rewarm, base-excess,
resp-acidosis-compensation, resp-alkalosis-compensation, met-alkalosis-compensation, wind-chill, heat-index, humidex,
maximum-operating-depth, equivalent-air-depth, lean-body-weight, tor-rule, faint-score, air-score,
adult-appendicitis-score, batt, tryptase, cuff-leak, refeeding-risk, age-adjusted-d-dimer, peged, 4peps, hestia,
wells-pe, wells-dvt, timi, psi, curb-65, stop-bang, mgap, sic-score, lrinec, mangled-extremity, hemodynamic-suite,
sf-syncope, ottawa-copd.

## Defects fixed

| Tool | What was wrong | Source that settles it | Fix and test |
|---|---|---|---|
| salicylate-toxicity | The 100 mg/dL level fired only for acute poisoning, so a chronic poisoning at 120 mg/dL read "No listed EXTRIP criterion met". pH 7.20 or below was called *recommended* and standard therapy failing *suggested*, the reverse of the source; the two suggested levels were missing. | Juurlink DN, et al, Ann Emerg Med 2015;66(2):165, abstract (PMID 25986310): ECTR recommended for altered mental status, ARDS needing oxygen, standard therapy "deemed to be failing (1D)", and levels ">7.2 mmol/L [100 mg/dL] [1D]" / ">6.5 mmol/L [90 mg/dL]" with impaired kidneys, "regardless of signs and symptoms"; suggested for >90 mg/dL, >80 with impaired kidneys, and pH ≤ 7.20 (2D). | Levels apply to acute and chronic; recommended and suggested tiers as printed. META bands and `docs/clinical-citations.md` follow. `salicylate-toxicity.test.js` (two old expectations corrected to the source), `sibling-guard-triage.test.js`, `envelope-floor-v1760-a.test.js`. |
| tor-rule | Each arrest fact was a checkbox read as "no" when unticked, so the page opened on, and the worked example was, "all criteria met; termination of resuscitation may be considered". | Morrison 2006/2007 (cited): the rule is met only when each fact is known to be absent. | Yes/No selects with no default; the library asks "Choose yes or no for each fact ..." for any unanswered fact (ALS also needs the two bystander facts). Adapter fields are `enum` yes/no; example fills the three BLS facts. `tor-rule.test.js`, `mcp-compute.test.js`. |
| wind-chill | Computed outside the index's domain: calm air at −20 °C read "Wind chill 0.7 C", warmer than the air, and 15 °C answered. | NWS wind chill chart page (weather.gov/safety/cold-wind-chill-chart, read 2026-12-15): "defined only for temperatures at or below 50°F and wind speeds above 3 mph". | Refuses air above 10 °C and wind at or below 4.8 km/h with an "Enter ..." message. `environ-v242.test.js`. |
| tryptase | `acute > threshold`, so an acute value exactly at 1.2 × baseline + 2 read "is below ... short by 0". The note printed a literal `’` in place of the apostrophe. | Valent P, et al, Curr Allergy Asthma Rep 2024 (PMC10960756), MCAS criterion ii: an increase "to at least 120% of the individual's baseline plus 2 ng/ml". | `>=`; copy says "at least"; apostrophe fixed. `tryptase.test.js` (the old "strictly above" expectation corrected to the source). |
| sic-score | The agent field was labeled "Total SOFA score"; the SIC SOFA item is the four-organ sum (respiratory, cardiovascular, hepatic, renal). The browser label already said so. | Iba T, et al, J Thromb Haemost 2019;17(11):1989 (cited), SIC table. | Adapter label and summary name the four-organ sum; field index regenerated. |

## Found, not changed (other tracks' tools)

- `lib/pef-zones-v891.js` (PEF_NOTE) and `lib/lvp-albumin-v892.js` (LVP_NOTE) print the same literal `’` escape.

## Unverified (no change)

- **toxic-alcohol:** the AACT ethylene glycol guideline (Barceloux 1999) is commonly restated with urinary oxalate
  crystals as a fourth supportive item; the tool has three. The guideline text could not be reached.
- **age-adjusted-d-dimer, peged:** a D-dimer typed in mg/L FEU (0.8) into the µg/L field reads as below every
  cutoff ("VTE unlikely"). A unit-slip refusal needs a sourced assay floor; none was read.
- **hypothermia-rewarm:** a measured core temperature of 35 °C or above is still staged "HT I" with a rewarming
  pathway. Hypothermia is defined below 35 °C, but the cited ERC 2021 text could not be reached. The ECPR
  potassium cut-off (> 12 mmol/L) was likewise not re-read.
- **base-excess:** the Van Slyke constants (0.0143, 9.5 + 1.63 × Hb) differ from the NCCLS C46 form
  (0.014, 7.7 + 1.43 × Hb) by about 0.7 mEq/L at Hb 15; which edition the tool claims was not settled.
- **batt:** the ≥ 2 threshold is confirmed by the 2020 TARN validation abstract; the item points sit in a figure
  of Ageron 2019 (PMC6549712) that was not read.
