# spec-v2038 — neurology, psychiatry, geriatrics and HEENT audit: NASCET bands, Salzburg "possible", EWGSOP2 strength gate

> Status: **SHIPPED**

An audit of the neurology, psychiatry, geriatric-function, eye, ear, nose, throat and dental tools no earlier spec
covered. Each tool's lib, META entry and view were read, its edges were driven in node (blank, 0, negative,
fractions, each side of every cut), and its numbers were checked against the primary source where one was reachable
(read December 15, 2026). Five defects in five tools were fixed.

## Audited

`nascet-carotid-stenosis`, `five-times-sit-to-stand`, `short-physical-performance-battery`,
`groningen-frailty-indicator`, `ewgsop2`, `fried-frailty`, `midas`, `gose`, `hoehn-yahr`, `spetzler-martin`,
`pollock-flickinger`, `vras`, `salzburg-ncse-criteria`, `mdq`, `pcl5`, `pc-ptsd5`, `asrs`, `isi`, `phq15`, `smast`,
`ces-d`, `scoff`, `aims-tardive`, `bfcrs`, `bars-akathisia`, `bims`, `amts`, `mna-sf`, `sarc-f`, `prisma-7`,
`sof-frailty-index`, `mfi-5`, `mfi-11`, `frail-scale`, `ves-13`, `abbey-pain`, `cnpi`, `doloplus-2`, `stratify`,
`steadi-algorithm`, `tinetti-poma`, `elderly-mobility-scale`, `narcolepsy-criteria`, `boston-caa`, `edinburgh-caa`,
`hachinski`, `pound-migraine`, `ogilvy-carter`, `graeb-ivh`, `tici`, `neos`, `alsfrs-r`, `icdr-retinopathy`,
`cas-ted`, `areds`, `sunnybrook-facial`, `peri-implant-status`, `hamp-furcation`, `cairo-recession`, `pufa-index`,
`silness-loe-plaque-index`, `turesky-plaque`.

## Defects fixed

| Tool | What was wrong | What settles it | Fix | Test |
|---|---|---|---|---|
| `nascet-carotid-stenosis` | Graded on the one-decimal print: 69.97% showed "70.0%, severe". The severe tier read "50-99%". No residual lumen (100%) was called severe stenosis at the surgical threshold. | NASCET, NEJM 1991;325:445 abstract (PMID 1852179): strata "30 to 69 percent and 70 to 99 percent". | Graded raw, printed with `dpSafe`; severe tier says 70-99%; a 0 mm lumen reads "occluded … outside the 70-99% range NASCET studied". | `radmeasure-v253.test.js` |
| `five-times-sit-to-stand` | 11.96 s printed "12 s" and read increased fall risk; 14.96 s read recurrent-faller risk. | The tool's own 12 s and 15 s cuts. | Graded raw, printed with `dpSafe`. | `geri-v241.test.js` |
| `midas` | Day counts took fractions: Q1 2.5 + Q2 3.7 + … printed "MIDAS 9.2". | Stewart 2001: each answer is a number of days. | Q1-Q5 and item A refuse a fraction ("… must be a whole number"). | `midas.test.js` |
| `ewgsop2` | With neither grip strength nor the chair-rise time entered, the answer was "Sarcopenia is not met", even beside a low muscle mass or slow gait. | Cruz-Jentoft, Age Ageing 2019 (PMC6322506): strength is the entry step; Table 3 cut-offs (grip < 27 / < 16 kg, chair stand > 15 s, ASM < 20 / < 15 kg, ASMI < 7.0 / < 5.5, gait ≤ 0.8 m/s, SPPB ≤ 8, TUG ≥ 20 s) re-checked and unchanged. | Asks "Enter the grip strength or the time for five chair rises…". Removed from the empty-form ledger. Four existing tests used an empty form to read notes; they now enter a grip. | `ewgsop2.test.js` |
| `salzburg-ncse-criteria` | A slow pattern (≤ 2.5/s or rhythmic delta/theta) with fluctuation but no definite evolution read "Criteria for NCSE not fulfilled". | Leitinger 2015, Epilepsy Behav 49:158 abstract (PMID 26092326): "In case of fluctuation without evolution or EEG improvement without clinical improvement, 'possible NCSE' was diagnosed" (fluctuation was the basis in 57% of possible cases). | New checkbox "Fluctuation without definite evolution" (`salz-fluct`, MCP `fluctuation`); META band and notes updated; field index regenerated. | `neurology-v224.test.js` |

Also confirmed against the primary source and left unchanged: Pollock-Flickinger modified location coefficient 0.3
and outcome bands (PMID 18797353 abstract); VRAS items and 80/70/45% bands (PMID 23829820 abstract).

## Unverified

- `steadi-algorithm` stratifies low / moderate / high from Stevens & Phelan 2013 (full text not reachable). The
  current CDC STEADI algorithm (2019 PDF, cdc.gov/steadi) has no such tiers: screened at risk or not, then assess
  and intervene. Not changed; worth an owner decision on which version the tool presents.
- `tici`: maps "two thirds or more, not complete" to original TICI 2b. Higashida 2003 is often quoted as 2b =
  complete but slow filling; Zaidat 2013 (PMID 23920012) abstract does not settle it. Not changed.
- `graeb-ivh`: the page styles a total of 16 or more as a warning, while the note says the derivation publishes no
  cutoff. Left for a view pass.
- `icdr-retinopathy`: moderate NPDR is not styled as a warning though ICDR treats it as referable. Left alone.
- Out of slice: `gait-speed` and `four-stage-balance` (`lib/ltcga-v176.js`) grade on `r2()`-rounded values
  (0.796 m/s reads 0.80, "reduced" not "limited community ambulation").
