# spec-v2007 — medication and infusion audit (group F): unit traps a pump would run

> Status: **SHIPPED**

Audited in depth (lib, META, view, MCP adapter, edge cases driven in node): drip-rate, weight-dose, conc-rate,
peds-dose, insulin-drip, infusion-time-remaining, vasopressor, norepi-equiv, opioid-mme, steroid-equiv,
hiet-dosing, heparin-nomogram, peds-heparin-nomogram, pca-pump, mgso4-preeclampsia, local-anesthetic-max,
ketamine-propofol, peds-fluid-deficit, peds-resus, conc-percent, gir, potassium-deficit, magnesium-replacement,
calcium-replacement, iv-osmolarity, caffeine-citrate-dose, vanc-continuous-infusion, deferoxamine-acute-iron,
blood-4h-window.

## Defects fixed

| Tool | What was wrong | Source that settles it | Fix |
|---|---|---|---|
| conc-rate | The page printed its presets in mcg/mL ("norepinephrine 16 mg / 250 mL = 64 mcg/mL") but offered only mg/mL; 64 typed as written gave 0.01 mL/hr instead of 7.5. | Arithmetic: 1 mg = 1,000 mcg. | mcg/mL is a concentration unit. |
| conc-rate | A dose in units over a bag in mg/mL (or the reverse) was divided as one quantity: heparin 1,000 units/hr over "50 mg/mL" answered 20 mL/hr. | Dimensional analysis. | Refused, with a sentence naming the matching unit. |
| conc-rate | Search routes "mg/hr to ml/hr" here, but there was no per-hour mass dose (the fentanyl preset is dosed in mcg/hr). | `test/unit/infusion-unit-pairs.test.js` routing. | mcg/hr and mg/hr dose units (page and MCP). |
| vasopressor | Epinephrine was dosed in mcg/min beside the label range it printed in mcg/kg/min; 0.1 entered ran 80x too slow at 80 kg. | Adrenalin label section 2.3, DailyMed set id 3b7a4364-668d-4eb2-a20c-04adc35aabe4 (2026-07-01): "0.05 mcg/kg/min to 2 mcg/kg/min". | Dataset unit is mcg/kg/min (seed in `scripts/build-data.mjs`, shard regenerated). |
| vasopressor | The concentration field said mcg/mL for vasopressin, which is in units/mL; the dose field said "units below" when the units are above. | Vasopressin is dosed in units. | Label follows the drug; dose label says where the units are. |
| peds-dose | Amoxicillin's figures are per day but were capped at a 1,000 mg "per-dose max" (30 kg: "750-1000 mg ... capped"); range 25-50 and AOM note "80-100" matched no source. | Amoxicillin label (DailyMed, Highlights and Table 1): 20 to 45 mg/kg/day over 3 months, adults 750 to 1,750 mg/day. AAP 2013 (Lieberthal, Pediatrics 2013;131:e964, Table 5): 80 to 90 mg/kg/day in 2 doses. | Row is a daily total, 20-45 mg/kg/day, capped at 1,750 mg/day and labeled so. |
| opioid-mme | Hydromorphone factor 4.0 (the 2016 figure) under a CDC 2022 citation. | CDC 2022, PMC9639433, table "Morphine milligram equivalent doses": hydromorphone 5.0. | 5.0; shard regenerated. |
| drip-rate | A drop factor of 0 answered "0 gtts/min". | A tubing set's drop factor is on its package (10-60). | Refused below 1 (lib, page `min`, MCP `min`). |
| norepi-equiv | An empty form printed "Total ... 0 mcg/kg/min" above "Enter at least one agent dose." | House rule: an empty form is not a result. | Asks for a dose, no total. |
| hiet-dosing | A rate override under 0.5 unit/kg/hr was raised to 0.5, and a bolus over 1 unit/kg lowered to 1, with nothing said. | Silent clamp (no number changed). | Each clamp is said in the result and flagged. |
| insulin-drip | Glucose 40 mg/dL printed "0 units/hr" and nothing else. | ADA Standards of Care 2025 section 6 (PMC11635034): level 1 under 70, level 2 under 54. | Names the hypoglycemia level beside the stop. |

Proof: `test/unit/meds-infusion-v2007.test.js` (11 tests); all 11 fail on a79c122a3 and pass here.

## Unverified (no change made)

- **opioid-conversion** (`lib/rheum-v148.js`): oral hydromorphone factor 4 is attributed to "CDC"; CDC 2022 says 5.
  This is a rotation table cited to McPherson 2018, which was not read. With hydromorphone as the target, 4 gives
  25% more hydromorphone than 5 would.
- **norepi-equiv** factors (Kotani 2023, PMC9854213): the full text could not be fetched; the factors were not re-checked.
- **mgso4-preeclampsia**: "renal impairment halves the maintenance dose" has no quoted source (ACOG PB 222 is paywalled).
- **pca-pump**: doses per hour = floor(60 / lockout). A 7-minute lockout allows 9 doses in a 60-minute window, not 8.
  No source gives the counting convention.
- **opioid-mme** fentanyl patch: the row asks for "mg/dose" and "doses/day"; a patch needs mcg/hr and 1.
