# spec-v2032 — peds, OB and nursing audit track: five defects in formula tools

> Status: **SHIPPED**

Wave 3 audit of the pediatrics, obstetrics, nursing-scale and miscellaneous slice. Formula tools from the early
specs carried the defects; the WHO-era and point-score tools held up.

## Audited in depth (44)

`oxygenation-index`, `navy-body-fat`, `deurenberg-body-fat`, `bw-bsa-suite`, `bmi`, `bsa`, `relative-fat-mass`,
`body-roundness-index`, `pelod2`, `psofa`, `nsofa`, `snappe-ii`, `pcdai`, `kobayashi-kawasaki`, `sano-kawasaki`,
`egami`, `lab-score`, `big`, `yos`, `grobman-vbac`, `roma-ovarian`, `rmi-ovarian`, `barnhart-hcg`,
`uterine-activity`, `nichd-fhr`, `kawasaki-criteria`, `brue`, `elixhauser`, `pni-onodera`, `conut`,
`dlco-correction`, `cao2-do2`, `driving-pressure`, `acid-base-deficit`, `f75-feed-volume`,
`iron-supplement-who`, `newborn-hypoglycemia-who`, `newborn-temperature-who`, `newborn-size-category`,
`wasting-classify`, `cdc-stature-for-age`, `cdc-weight-for-age`, `calosha-indoor-heat`, `pews`.

## Defects fixed

| Tool | What was wrong | Source that settles it | Test |
|---|---|---|---|
| `oxygenation-index` | Cited PALICC-2 but graded with PALICC-1's three grades (OSI 7.5 / 12.3), so OSI 12.0-12.2 read "moderate". It also graded an OSI from an SpO2 above 97%. | PALICC-2, Emeriaud 2023, PMC9848214, Table 1: mild/moderate OI < 16 or OSI < 12, severe OI ≥ 16 or OSI ≥ 12 (DS 1.4.5); note b: SpO2 must be ≤ 97%. | `oxygenation-index.test.js` |
| `navy-body-fat` | Took inches but ran the 495/density − 450 form, whose constants are for cm: a man 70/15/34 in read 11.1% (17.5%), a woman 64/13/30/38 in read 5.9% (29.2%). | DoD inch equations (86.010, 70.041, 36.76; 163.205, 97.684, 78.387), restated with cm ÷ 2.54 in PMC10282178, Methods. | `anthro-v238.test.js`, `mcp-compute.test.js` (11.1 was wrong, now 17.5) |
| `deurenberg-body-fat` | Ran the adult formula from age 2: a 10-year-old boy with BMI 18 read 7.7%, "ACE athletes". | Deurenberg 1991 abstract, PMID 2043597: children ≤ 15 use 1.51 × BMI − 0.70 × age − 3.6 × sex + 1.4; derived in ages 7-83. Child formula used, no adult ACE category, under 7 refused. | `estimators-v233.test.js` |
| `bw-bsa-suite` | Devine IBW floored the inches over 5 ft at zero, so any height under 60 in (a 30 in toddler) read IBW 50 kg, with AdjBW and "% of ideal" built on it. | Devine 1974, "plus 2.3 kg for each inch over 5 feet" (reprinted in Pai & Paloucek 2000, PMID 10981254); `docs/audits/v11/bw-bsa-suite.md` already said "defined for adult heights >= 60 in". Under 60 in: BSAs only, with the reason. | `clinical-v4.test.js` (the old "floors at 50/45.5" test asserted the clamp) |
| `bmi` | Printed adult WHO categories for any body with no age field: a toddler's BMI of 16 read "Underweight". | CDC, "Adult BMI categories": "For adults 20 and older"; ages 2-19 use the BMI-for-age percentile. A note now says so above the result. | `bmi-adult-categories.test.js` |

`oxygenation-index` and `navy-body-fat` worked-example `expected` strings changed; the search corpus is regenerated.

## Unverified (nothing changed)

- **`pews`**: the library and META disagree. The library says 0-3 "low concern", ≥ 4 "escalate", ≥ 7 "code
  team"; the `sourceQuoted` META bands say 3 hourly obs, 4 half-hourly, ≥ 5 urgent senior review. Neither
  includes Brighton's +2 add-ons (quarter-hourly nebulizers, persistent post-op vomiting; Solevåg 2013,
  PMC3753259). Monaghan 2005 is paywalled, so which escalation table is right is not settled.
- **`kawasaki-criteria`**: AHA 2017 Figure 3 is understood to also send infants ≤ 6 months on day ≥ 7 of fever
  with 0-1 features into the incomplete-KD workup; the tile says "not met". ahajournals.org returned 403.
- **`burn-uop-target`**: Pham 2008 (ABA) is not open access. The pediatric target "~1 mL/kg/hr" may be stated
  there as 1.0-1.5.
- **`nichd-fhr`**: there is no prolonged-deceleration input. Macones 2008 lists a prolonged deceleration
  (2 to under 10 min) under Category II, so otherwise-normal findings with one read Category I.
- **`yos`**: the library reads a blank or out-of-set item as 1 (normal). The page and agent paths always send a
  value, so only direct library callers are affected.

## Shared-file / out-of-slice notes

- `lib/vent-v195.js` still exports an `osi()` with the PALICC-1 grades. No tool uses it (osi-oxygenation was
  retired in spec-v913).
