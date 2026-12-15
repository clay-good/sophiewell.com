# spec-v2021 — echo, hemodynamic and urology audit: eight answers that misread their source

> Status: **SHIPPED**

**Audited in depth:** duke-treadmill, aortic-valve-area, gorlin, qp-qs, lvot-stroke-volume, fick-cardiac-output,
lv-mass-index, la-volume-index, teichholz-lvef, rvsp-pasp, mitral-e-e-prime, transpulmonary-gradient, papi,
tei-index, pisa-eroa, lv-wall-stress, euroscore2, abi, toe-brachial-index, qtc, ldl-calc, prostate-volume,
psa-density, psa-velocity, psa-doubling-time, damico-prostate-risk, gleason-grade-group, capra-score,
renal-nephrometry, padua-renal, stone-nephrolithometry, twist-score, ipss, iief5, bladder-outlet-obstruction-index,
testicular-volume, prostate-health-index.

| Tool | What was wrong | Source that settles it | Fix | Test |
|---|---|---|---|---|
| duke-treadmill | "99 / 95 / 79% 5-year survival (Mark 1987)". | Mark DB, et al, N Engl J Med 1991;325:849 (PMID 1875969), abstract: low-risk "four-year survival rate was 99 percent", high-risk 79 percent. Mark 1987's abstract (PMID 3579066) gives 5-year 67% and 93% in three-vessel disease only. Moderate 95% at 4 years confirmed in a reprint (PMC6034546). | "4-year survival (Mark 1991)" in result, note, view, agent summary and META band. | `duke-treadmill.test.js` |
| psa-density | A density of exactly 0.15 read "the conventional lower-suspicion range", and 0.15 was attributed to Benson 1992. | Benson's abstract (PMID 1371554) reads 0.05 and 0.1, not 0.15. The 0.15 cutoff is Bazinet M, et al, Urology 1994;43:44 (PMID 7506853): best biopsy cut-off with PSA 4.1-10 and normal DRE/TRUS, "below which" 2 of 23 cancers were missed. | `>= 0.15` on the unrounded value, printed at the digits that keep its side; Bazinet named in note, view and META band. The old test asserted 0.15 unflagged. | `psa-density.test.js` |
| psa-velocity | 0.75 ng/mL/yr exactly read "lower-suspicion". | Carter 1992 (PMC3461837), Results and Table 4: "0.75 μg/L or greater per year" (average over 3 visits); the two-visit criterion was 1.0 or greater. | `>= 0.75` unrounded; note names the 3-visit average and the 1.0 two-visit figure. | `psa-velocity.test.js` |
| lv-wall-stress | σ = P·r/(2h): about 20% high at the worked example (204 vs 170 g/cm²). | Grossman 1975, J Clin Invest 56:56, equation 3 (PDF via jci.org): σm = P·Ri / [2h(1 + h/2Ri)]. | Adds the (1 + h/2r) term; example now 170 g/cm². The old test asserted 204. | `lv-wall-stress.test.js` |
| transpulmonary-gradient | PCWP 16 with mean PA 18 read "isolated post-capillary pattern" — a PH category in a patient without PH. | 2022 ESC/ERS PH guideline (Eur Respir J 2023;61:2200879), Table 5: IpcPH and CpcPH both need mPAP > 20 mmHg. | Says the mean is not PH and the split does not apply; note and detail say so. | `transpulmonary-gradient.test.js` |
| qp-qs | A PA saturation above the pulmonary-vein one read "net right-to-left shunt (reversed transpulmonary gradient)"; mixed-venous equal to arterial read Qp/Qs 0. | Fick: both O₂ differences are positive (lungs add O₂, tissues extract it), as in the cited Wilkinson formula. | Refuses either reversal by name. | `qp-qs.test.js` |
| gorlin | A mitral area of 1.0-1.5 cm² read "moderate", with no word that the current guideline calls it severe. | 2020 ACC/AHA valve guideline (Circulation 2021;143:e72), section 6.1: "a mitral valve area ≤1.5 cm2 is considered severe". The 1.0-1.5 "moderate" band is the older grading, so the band stays. | A mitral area ≤ 1.5 adds the ACC/AHA sentence to the detail. | `gorlin.test.js` |
| iief5 | A man with no sexual activity (Q1 = 1, Q2-Q5 = 0) scored 1 and read "severe ED (≤21 meets the diagnostic threshold)". | Rosen 1999 (PMID 10637462), abstract: "range of scores, 5-25", severe 5-7. | A total under 5 is "not graded" and says why. The old test asserted "Severe ED". | `iief5.test.js` |

No `citationUrl` was added.

## Unverified

- **psa-doubling-time** bands at 12 and 3 months are attributed to Pound 1999, whose analysis used 10 months
  (full text paywalled; the abstract gives no cutoff). Not changed.
- **euroscore2** prints "low / intermediate / high / very high predicted operative risk" at 2 / 5 / 10%. Nashef 2012
  publishes coefficients, not tiers; the coefficients match. Source of the tiers not found; not changed.
- **aortic-valve-area** and **gorlin** (aortic): severe is `< 1.0` (ASE/EACVI 2017) while 2020 ACC/AHA says
  "≤1.0 cm2"; at exactly 1.00 the sources disagree. **toe-brachial-index** at exactly 0.70 likewise. Not changed.
- **mitral-e-e-prime** "average < 9 normal, 9-14 indeterminate" and **rvsp-pasp** "> 35 mmHg" (marked
  sourceQuoted to Yock 1984, which prints no threshold): Nagueh 2016 and Rudski 2010 not reachable here.
- **qp-qs** small / moderate / large bands are marked sourceQuoted to Wilkinson 2001; the PMC full text did not load.
- **abi** "≤ 0.40 severe": Aboyans 2012 grades ≤ 0.90 abnormal; the severity split was not found in it.
- **psa-velocity** "about 0.35-0.4 when baseline PSA < 4" is not in Carter 1992 (Table 4 has no such figure).
