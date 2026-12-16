# spec-v2034 — acute care audit: P/F graded free of float noise, delta ratio on a raised bicarbonate, Caprini from a blank box, misattributed rates

> Status: **SHIPPED**

An audit of the emergency, critical care, toxicology, trauma and perioperative tools no earlier spec covered. Each
tool's lib, META entry and view were read, edges were driven in node (blank, 0, negative, fractions, each side of
every cut, exact-cut values made by division), and numbers were checked against the primary source where one was
reachable (read December 15, 2026). Ten defects in nine tools were fixed.

## Audited

`anion-gap`, `anion-gap-dd`, `corrected-sodium`, `corrected-ca-na`, `corrected-anion-gap`, `delta-gap`,
`osmolal-gap`, `wells-pe-geneva`, `geneva-original`, `bova-pe`, `wells-dvt-caprini`, `sgarbossa`, `rcri`, `hear`,
`t-macs`, `rose-syncope`, `serotonin-toxicity`, `sternbach`, `heatstroke-decision`, `triss`, `niss`, `tash-score`,
`abc-transfusion-score`, `rabt-score`, `rems`, `meds-score`, `go-far`, `saps-ii`, `cardiac-power-output`,
`ivc-fluid-responsiveness`, `ppv-svv`, `passive-leg-raise`, `berlin-ards`, `lis-murray`, `hacor`, `jaam-dic`,
`stone-score`, `qcsi`, `apfel`, `ariscat`, `cpis-vap`, `nexus-chest-ct`, `preop-fasting`, `mh-grading-scale`.

## Defects fixed

| Tool | What was wrong | What settles it | Fix | Test |
|---|---|---|---|---|
| `berlin-ards` | PaO2 57 / FiO2 0.57 is a P/F of exactly 100, but floating point made it 100.00000000000001 and graded it moderate. A P/F of 300.4 printed "300 > 300". | Berlin 2012 (Ranieri, JAMA 2012;307:2526): severe is 100 or less. | P/F taken at 12 significant digits (as `lib/clinical.js` already does); printed with `dpSafe` against 100/200/300 in lib and view. | `berlin-ards.test.js` |
| `lis-murray` | 28 / 0.28 and 49 / 0.28 (P/F 100 and 175) computed as 99.999… and 174.999…, one band worse (4 and 3 points instead of 3 and 2). | Murray 1988: 100-174 scores 3, 175-224 scores 2. | Same 12-digit P/F; the view prints it with `dpSafe` against the bands (HACOR's line too). | `lis-murray.test.js` |
| `anion-gap-dd` | With HCO3 above 24 the denominator went negative, the ratio fell under 0.4, and AG 20 with HCO3 30 read "Pure non-AG metabolic acidosis". | The ratio compares a rise in AG with a fall in bicarbonate; `delta-gap` already withholds it when bicarbonate is not depressed. | No ratio when HCO3 ≥ 24, with that reason. | `clinical-v4.test.js` |
| `wells-dvt-caprini` | A blank Caprini total read as 0 and answered "Very low"; a negative or fractional total printed "null"; the note promised a form "added later". | Caprini items weigh 1, 2, 3 or 5, so a total is a whole number ≥ 0. | Lib refuses blank ("Enter the Caprini total…"), negative and fractional totals; the view keeps the Wells result and shows the ask; the box no longer defaults to 0. | `scoring-v4-w34.test.js` |
| `wells-dvt-caprini` | The 5% / 17% / 53% prevalences were attributed to Wells 2003 (NEJM), which used two tiers (likely/unlikely). | Wells 2006 JAMA meta-analysis abstract (PMID 16403932): 5.0%, 17%, 53%. | `sourceCitation` names both papers. | (citation only) |
| `bova-pe` | Stage rates 4.4 / 18 / 42% and 3.1 / 6.8 / 10.5% were attributed to Bova 2014. | Bova 2014 abstract (PMID 24696111): 4.2%, 10.8%, 29.2%. The tool's figures are the ED validation (Fernández, Chest 2015;148:211, PMID 25633724). | Result, note and META band name the validation cohort and give the derivation rates. | `bova-pe.test.js` |
| `preop-fasting` | The interval table (2/4/6/6/8 h) was attributed to the 2023 ASA update. | The 2023 abstract (PMID 36629465) covers only "topics not addressed in the previous guideline" (carbohydrate drinks, gum, pediatric timing); the table is the 2017 guideline's (PMID 28045707). | Citation, `citationUrl` (now the 2017 PubMed page) and note name 2017, with the 2023 update. | `preop-fasting.test.js` |
| `passive-leg-raise` | The change was rounded before the ≥ 10% test: 9.96% printed "10" and read "predicts fluid responsiveness". | Monnet 2006 cut-off: ≥ 10%. | Graded raw; printed with `dpSafe`. | `passive-leg-raise.test.js` |
| `ppv-svv` | Graded responsive at ≥ 13% (12% SVV), but the text said "> ~13%" and "<= ~13%". | Grade and sentence must agree. | Text says ">= ~13%" / "< ~13%"; the worked example's expected string follows. | `ppv-svv.test.js` |
| `rabt-score` | The shock index was rounded to 2 places before the > 1 test: 201/200 (1.005) printed 1 and scored 0. | Joseph 2018: shock index > 1. | Graded raw; printed with `dpSafe`. | `rabt-score.test.js` |

## Unverified

- `triss`: secondary sources (medicalalgorithms.com, Skyscape) say patients under 15 use the blunt coefficients
  whatever the mechanism; the tool applies penetrating coefficients to children. Boyd 1987 was not reachable. Not
  changed.
- `mh-grading-scale`: one secondary source says the "other indicators" (base excess, pH, dantrolene reversal) are
  added without the one-per-process rule; Orphanet 2014 (PMC3896768) describes taking the highest per process.
  Larach 1994 was not reachable. The tool counts one per process. Not changed.
- `heatstroke-decision`: labels the subtype "classic (anhidrotic)" vs "exertional" from sweating alone; Bouchama
  2002 separates them by cause (heat exposure vs exertion). Copy only, and the cooling advice is the same either
  way; left for a source read.
- `crash2-mortality`: coefficients not checked against Perel 2012 (not reached).
- Nits not fixed: `ivc-fluid-responsiveness` accepts a negative minimum diameter (index above 100%);
  `passive-leg-raise` accepts a negative peak.
