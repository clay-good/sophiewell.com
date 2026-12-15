# spec-v2011 — labs and organ function: adult-only eGFR, the OPTN MELD cap, 2024 DKA criteria

> Status: **SHIPPED**

An audit of the kidney, liver, GI, endocrine and hematology tools, driven in node at blank, edge and
out-of-population values and checked against each tool's primary source.

**Audited in depth (35):** egfr, egfr-suite, ckd-epi-cystatin, measured-crcl, kdigo-aki, ckd-staging,
uacr-upcr, ktv-urr, kfre, fena-feurea, corrected-potassium-ph, stewart-sid-sig, urine-osmolal-gap, ttkg,
urine-anion-gap, meld-childpugh, meld3, meld-na, meld-xi, ukeld, peld-score, albi-grade, abic-score, gahs,
maddrey-lille, kings-college, fib4, apri, nafld-fibrosis, glasgow-imrie, glasgow-blatchford, dka-hhs,
plasmic-ttp, hscore-hlh, isth-dic. Also checked at their worked examples: milan-criteria, ucsf-hcc,
up-to-seven, eag-a1c, gmi, homa-ir, tsat, retic-index, nnt-arr, proportion-ci, smr.

## Defects fixed

| Tool | What was wrong | Source that settles it | Fix |
|---|---|---|---|
| egfr, egfr-suite, ckd-epi-cystatin | Adult equations answered for children: a 6-year-old with a creatinine of 0.5 got 163 mL/min/1.73 m², a 10-year-old got an MDRD of 244, and age 0 gave an infinite MDRD. | Inker 2021, NEJM 385:1737, Methods: "All the participants were 18 years of age or older." ([PMC8822996](https://pmc.ncbi.nlm.nih.gov/articles/PMC8822996/)) | Ages under 18 are refused, with a pointer to the bedside Schwartz eGFR. |
| meld-childpugh | MELD 3.0 was not bounded: 41 and 47, where the meld3 tool said 40 on the same labs. | OPTN Policy 9.1.D, MELD/PELD policy notice (June 2022): "The minimum MELD score is 6. The maximum MELD score is 40." | Bounded to 6–40; the derivation says so. |
| dka-hhs | Claimed the 2024 consensus but used the 2009 glucose of 250 and required both a low pH and a low bicarbonate, so DKA at a glucose of 230 (SGLT2 inhibitors), or a bicarbonate of 14 at pH 7.31, read "criteria not met". | ADA/EASD consensus 2024 (Diabetologia 67:1455, [PMC11343900](https://pmc.ncbi.nlm.nih.gov/articles/PMC11343900/)), Section 3: glucose ≥ 200 mg/dL or known diabetes; Table 2: "pH >7.25 to <7.30 or bicarbonate 15–18". | Glucose ≥ 200, and pH < 7.30 or bicarbonate < 18. Under 200 with ketosis and acidosis, the result names euglycemic DKA in known diabetes. The 2024 DOI was added to the citation. |
| glasgow-imrie | The agent schema called PaO2 kPa, but the criterion reads < 60 mmHg. A normal 12 kPa scored a point, and any value under 10 kPa was refused. | The tool's own criterion and its browser label (mmHg). | Unit set to mmHg; the field index was regenerated. |
| fib4, nafld-fibrosis | A 30-year-old was told advanced fibrosis was ruled out. | McPherson 2017, Am J Gastroenterol 112:740, abstract: both tests "performed poorly" at 35 or under (AUROC 0.60 and 0.52). At 65 or older specificity fell to 35% and 20%, and lower cutoffs of 2.0 and 0.12 were validated. | At 35 or under, a low score no longer rules out. At 65 or older, the result names the false-positive rate and the validated cutoff. |
| stewart-sid-sig | Ionized Ca and Mg are taken in mEq/L, but labs report them in mmol/L, which is half the figure. Entering the lab value moved the SIG by about 1.5. | Divalent ions: mEq/L = 2 × mmol/L. | Labels say a mmol/L value doubles. |
| peld-score | The note called this the under-12 listing score. | OPTN Policy 9.1.E (2022 notice): replaced by PELD-Cr. | The note says so. |

**Proof:** `test/unit/labs-organ-v2011.test.js` (9 tests, each failing before its fix).
`test/unit/fib4.test.js` pinned "rules out" at age 30. The source proves that wrong for that age, so the
rule-out edge moved to 40.

## Unverified (changed nothing)

- **dka-hhs, pH 7.25:** the 2009 table grades 7.25 as mild, while 2024 Table 2 puts 7.0–7.25 in moderate.
  The two sources disagree, so the grade edge was left alone. The HHS thresholds (2024 Fig. 2b is an image)
  were not text-verifiable and are unchanged.
- **ckd-epi-cystatin age factor:** 0.996 as printed in Inker 2012, against 0.9962 in the 2021 Table 2.
  That is rounding, not an error.
- **corrected-potassium-ph:** the note's "organic acidosis closer to 0.3" could not be checked. Adrogué
  and Madias 1981 has no abstract on PubMed.
- **meld3, meld-childpugh:** OPTN gives no 1.33 female term to candidates registered at 12–17. Neither
  tool takes age.
- **kfre:** sex is a "Male" checkbox, so a blank reads as female, which is about 28% lower hazard. This
  is a design change (a required sex select), not made here.
- **meld-childpugh:** the Kamath 2001 MELD mortality bands sit beside MELD 3.0, an earlier ruling
  (spec-v1647).
