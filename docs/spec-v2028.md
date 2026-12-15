# spec-v2028 — cardiology, pulmonology and urology audit: COMPERA 2.0 class grades, Fleischner multiple nodules, cut-offs read after rounding

> Status: **SHIPPED**

An audit of the cardiology, pulmonology and urology tools no earlier spec covered. Each tool's lib, META entry
and view were read, its edges were driven in node (blank, 0, negative, huge, each side of every cut), and its
numbers were checked against the primary source where one was reachable (read December 15, 2026). Sixteen
defects in fifteen tools were fixed.

## Audited

`compera-2`, `reveal-lite-2`, `fleischner-2017`, `mayo-spn`, `brock-nodule`, `light-criteria`, `heffner`,
`lepine`, `gold-spirometry`, `bode-index`, `bronchodilator-response`, `faced-bronchiectasis`, `pef-zones`,
`home-oxygen`, `six-minute-walk-predicted`, `pneumothorax-volume`, `ph-hemodynamics-2022`, `aortic-stenosis-stage`,
`mitral-valve-area-pht`, `aortic-dvi`, `hakki-valve-area`, `ppm-eoai`, `bp-categories`, `add-rs`, `scai-shock`,
`pci-surgery-timing`, `hf-gdmt-target-percent`, `tisdale-qtc`, `h2fpef`, `hfa-peff`, `dasi`, `reynolds-risk`,
`non-hdl-remnant`, `castelli-index`, `dlcn-fh-score`, `cac-agatston`, `aqi-pm25`, `priapism-gas`.

## Defects fixed

| Tool | What was wrong | What settles it | Fix | Test |
|---|---|---|---|---|
| `compera-2` | WHO class III scored 2 and IV scored 3, and the tool said "no class scores 4". Class III, 350 m, NT-proBNP 700 read intermediate-low (7/3) instead of intermediate-high (8/3); class IV alone read intermediate-high instead of high. | Hoeper 2022, Table 1, four-stratum rows: I or II under 1, the grade-2 cell empty, III under 3, IV under 4 (PMC9260123). Table 2 agrees. | Grades 1, 3, 4; every "no class scores 4" claim (lib, adapter, view, META band) now says class skips grade 2. | `compera-2.test.js`: tests that asserted the old ladder were wrong by the table and were replaced |
| `fleischner-2017` | Multiple solid nodules of 6 mm or more got "then consider CT at 18-24 months" for every patient; multiple part-solid nodules under 6 mm got "manage by the most suspicious nodule". | 2017 table (MacMahon, Radiology 2017;284:228), as reprinted by North York General Hospital and the UW radiology reference: high-risk multiple 6-8 and >8 mm is "CT at 3-6 months, then at 18-24 months"; the multiple-subsolid row under 6 mm is "CT at 3-6 months; if stable, consider CT at 2 and 4 years" for both subsolid types. | Risk now splits multiple solid ≥ 6 mm; part-solid multiple < 6 mm matches the row. | `fleischner-2017.test.js` |
| `light-criteria` | Ratios were rounded to 3 places before the > 0.5 and > 0.6 tests: pleural LDH 242 over serum 403 (0.6005) read "LDH ratio 0.6", transudate. | Light 1972: greater than 0.6. | Tests read the raw ratio; printed at the digits that keep its side of the cut. | `acute-injury-v213.test.js` |
| `mitral-valve-area-pht` | 220 / 221 ms = 0.995 cm² printed and graded "1 cm², moderate". | Grading uses the area, not its print. | Graded raw, printed with `dpSafe`. | `cardioecho-v237.test.js` |
| `aortic-dvi` | 0.254 read "0.25, severe"; 0.504 read "0.5, moderate". | Same. | Same. | `cardioecho-v237.test.js` |
| `bronchodilator-response` | 10.04% of predicted printed "10%" and read not significant. | ATS/ERS 2022: more than 10% of predicted. | Same (12 significant digits drop subtraction noise so exactly 10% stays not significant). | `renalpulm-v249.test.js` |
| `mayo-spn`, `brock-nodule` | Tier read from the rounded probability: 4.95% printed "5%", intermediate; 65.006% read intermediate. | The tool's own < 5 / 5-65 / > 65 framing. | Tier from the raw probability. | `mayo-spn.test.js` |
| `dasi` | DASI 9.95, 10 and 10.2 (3.97-3.996 METs) printed "4 METs" and "at or above the 4-MET threshold". | VO2 = 0.43 x DASI + 9.6; METs = VO2 / 3.5 (Hlatky 1989). | 4-MET line read from raw METs. | `dasi.test.js` |
| `reynolds-risk` | A diabetic woman with HbA1c blank scored as non-diabetic: 18.9%, where HbA1c 7% gives 41.4%. | The women's model carries diabetes only as 0.134 x HbA1c (Ridker 2007). | Asks "Enter the HbA1c (%)…"; HbA1c outside 0-25 refused (was clamped). The fuzz test's HbA1c of 1e9 moved to 25. | `reynolds-risk.test.js` |
| `aortic-stenosis-stage` | A mean gradient under 20 with no velocity read "stage A — a velocity below 2.0 m/s". A negative indexed area was accepted. | 2020 ACC/AHA Table 17 (ACC "Guidelines Made Simple" reprint): A is a velocity under 2 m/s; mild B is 2.0-2.9 m/s **or** a mean gradient under 20. | No stage; asks for the velocity. Indexed area ≤ 0 refused. | `aortic-stenosis-stage.test.js` |
| `six-minute-walk-predicted` | Answered ages 18-110; a 20-year-old man was "predicted" 821 m. | Enright 1998 abstract (PMID 9817683): 117 men and 173 women aged 40 to 80. | Ages outside 40-80 refused with the reason (lib, adapter, input). | `rehab-v240.test.js` |
| `gold-spirometry` | FEV1 -5% predicted graded GOLD 4; negative liters silently dropped; 79.96% printed "80%" beside GOLD 2. | BODE already refuses this (spec-v1740). | Refused; printed with `dpSafe`. | `gold-spirometry.test.js` |
| `add-rs` | A negative D-dimer printed the dissection rule-out sentence. | Not a measurement. | Refused; the view now shows a refusal. | `add-rs.test.js` |
| `faced-bronchiectasis`, `non-hdl-remnant` | Negative FEV1% scored 2 points; HDL -1 made non-HDL 201 from a total of 200. | Not measurements. | Refused. | `faced-bronchiectasis.test.js`, `non-hdl-remnant.test.js` |
| `pef-zones` | The note printed a literal `’` ("patient’s"). | Escaped twice in a single-quoted string. | Real apostrophe. | `pef-zones.test.js` |
| `pci-surgery-timing` | "A factor of twelve" between bare-metal (30 days) and drug-eluting (180 days) stents. | 180 / 30 = 6. | "Six"; the old tests asserted "twelve" and were wrong by arithmetic. | `pci-surgery-timing.test.js` |

## Unverified

- `aortic-dvi`: Baumgartner 2017 disagrees with itself at exactly 0.25 (text "0.25 or less", Table 3 "< 0.25");
  the tool's `<= 0.25` was left alone.
- `compera-2`: the paper says "rounding to the next integer"; the tool rounds to the nearest (2.5 goes to 3 either
  way, but 2.33 would go to 3 if "next" means up). Not changed.
- `scai-shock`: follows Kapur 2022 (CSWG, PMID 35835491, full text not reachable). The 2022 SCAI consensus
  (PMC11308837, Table 3) defines B as *without* hypoperfusion, says C does not require hypotension, and lists
  lactate ≥ 8 under E; the tool calls normotensive lactate ≥ 2 stage B and needs lactate > 10 for E.
- `pci-surgery-timing` cites the 2014 guideline and 2016 DAPT update; the 2024 AHA/ACC perioperative guideline
  was not read for changed intervals.
- `reveal-lite-2`: the functional-class and BNP selects have no blank option, so a reader who never touches them
  scores class I (-1) and BNP < 50 (-2), the most favorable rows. Changing the control was left to a view pass.
- `six-minute-walk-predicted`: the 153 m / 139 m lower limits are in the paper's body, not its abstract.
- Out of slice: `lvp-albumin` and `tryptase` notes print the same literal `’`; `euroscore2` grades its
  rounded percentage.
