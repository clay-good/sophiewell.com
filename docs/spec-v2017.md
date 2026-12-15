# spec-v2017 — rheumatology, dermatology, wound and burn audit: seven defects

> Status: **SHIPPED**

An audit of the rheumatology, dermatology, wound-care and burn tools, weighted toward classification criteria
with points and thresholds, disease-activity indices and burn fluid/area math. Every weight, cutoff and band below
was read against the source named; the computation was also driven at each edge in node.

**Audited:** burn-fluid, lund-browder, baux-score, revised-baux, das28, cdai-ra, sdai-ra,
acr-eular-2010-ra, acr-eular-boolean, sledai-2k, slicc-sle, sle-2019-eular-acr, gout-acr-eular-2015, caspar,
mda-psoriatic, dapsa, rapid3, haq-di, fibromyalgia-acr-2016, asdas, basdai, asas-axspa, asas-ibp, ffs-2011,
gca-acr-eular-2022, takayasu-acr-eular-2022, gpa-acr-eular-2022, mpa-acr-eular-2022, egpa-acr-eular-2022,
pmr-eular-acr-2012, iim-eular-acr-2017, bohan-peter, acr-eular-2013-systemic-sclerosis, mrss-modified-rodnan-skin-score,
acr-eular-2016-sjogren, esspri, essdai, yamaguchi-aosd, icbd-2014-behcet, isg-1990-behcet, heds-2017,
beighton-hypermobility, scorten, melanoma-t-stage, regiscar-dress, alt-70, pasi, easi, scorad, dlqi, uas7, hiscr,
hurley-stage, poem, alden, pest, glasgow-7-point-checklist, salt-score, masi, napsi, vancouver-scar-scale, ihs4,
gags, mswat, vasi, push-tool.

## Defects fixed

| Tool | What was wrong | Source that settles it | Fix and test |
|---|---|---|---|
| regiscar-dress | Fever and resolution scored +1 when present and 0 when absent. The table scores them 0 present, −1 absent or unknown. Every total ran exactly 2 high: the worked example read Probable (5) for a Possible (3), and the −4 to +9 range in its own note could not be reached. | Kardaun 2007 scoring table, restated in Sasidharanpillai S, et al, Indian Dermatol Online J 2022;13(1):40, Table 1 and Discussion (PMC8809161): "does not assign any positive points for these ... the absence of fever and resolution before 15 days are given one negative point each." | 0/−1 scoring; selects say "Yes (0)" and "No / unknown (−1)"; META example now 3, Possible. `regiscar-dress.test.js`: the old expectations (worked example, floor, band and organ cases) corrected to the source, floor −4 and ceiling +9 pinned. |
| melanoma-t-stage | Categorized the raw thickness. 0.75 mm without ulceration read "T1a, Breslow 0.8 mm"; 1.04 mm read T2a. | Gershenwald JE, et al, CA Cancer J Clin 2017;67(6):472, Table 1 (PMC5978683): thickness is recorded to the nearest 0.1 mm, "0.75 mm to 0.84 mm are reported as 0.8 mm in thickness [and hence T1b]". | Category from the rounded value. `dermuro-v191.test.js`. |
| slicc-sle | Direct Coombs counted as an immunologic criterion alongside hemolytic anemia, so the pair could reach the 4. | Petri M, et al, Arthritis Rheum 2012;64(8):2677, Table 1 item 6 and text (PMC3409311): "Direct Coombs test in the absence of hemolytic anemia ... not counted if the patient has the clinical criterion of hemolytic anemia." | Not counted with hemolytic anemia; the detail says why. `slicc-sle.test.js`. |
| pmr-eular-acr-2012 | The entry criteria were stated in the note but never asked, so any patient scoring 4 was classified as PMR. | Dasgupta B, et al, Ann Rheum Dis 2012;71(4):484, abstract (PMID 22388996): the score applies to "patients ≥50 years old presenting with bilateral shoulder pain" with "elevated CRP and/or ESR". | Required entry checkbox on both surfaces. `rheum-classification-v222.test.js`, `mcp-compute.test.js` (example now confirms entry). |
| salt-score | The S1 band keyed on SALT ≥ 1, so 1% loss over the top of the scalp (SALT 0.4) read "S0 (no loss)". | Olsen EA, et al, J Am Acad Dermatol 2018;79(3):470 (PMC7450487), restating Olsen 2004: "none (S0), 1% to 24% (S1)". | Any loss above 0 is S1. `dermscore-v234.test.js`. |
| das28 | The CRP form refused nothing: a negative CRP was asked for again as if blank, and 99,999 mg/L scored as high activity. | `lib/bounds.js` CRP envelope (0 to 2,000 mg/L), already declared. | Range named; envelope applied; adapter declares `bound: 'crp'`. `das28.test.js`. |
| dapsa | Copy printed "low 5–14, moderate 15–28", so a CRP-driven 4.5 or 14.3 sat in no printed band (the math was right). | Schoels MM, et al, Ann Rheum Dis 2016;75(5):811, abstract (PMID 26269398): "≤4 for REM, >4 and ≤14 for LDA, >14 and ≤28 for MDA". | Copy and META band now "> 4–14, > 14–28". `dapsa.test.js`. |

The 2019 EULAR/ACR SLE counted-items line also printed four items by their code keys ("haematologic: hemolysis");
it now uses the published names in American spelling (`sle-2019-eular-acr.test.js`).

## Unverified (no change)

- **burn-fluid, "Remaining for first 8h window."** It assumes fluid ran on schedule since injury, so after a
  delayed start it shows the planned rate, not the first-8-hour volume over the hours left. Sources disagree:
  the Alaska burn guideline (2021, delayed-presentation example) keeps the planned rate and says "do not bolus to
  catch up"; other teaching gives the first-half volume over the remaining hours. Left as is.
- **scorten, age item.** The abstract says "age above 40"; the code and most reprints use ≥ 40. Table 1 of
  Bastuji-Garin 2000 was not reachable.
- **ffs-2011, absence of ENT.** The abstract ties the +1 to WG/CSS (GPA/EGPA) patients; the label says so, but the
  tool cannot enforce it. Full text not reachable.
- **acr-eular-2016-sjogren and acr-eular-2013-systemic-sclerosis** state entry or exclusion criteria in their notes
  without asking them, like PMR did. The Sjögren abstract does not spell out the inclusion criteria, so neither
  was changed.
- **baux-score, revised-baux.** The 160 "near-universally fatal" band edge is not printed in Osler 2010.
