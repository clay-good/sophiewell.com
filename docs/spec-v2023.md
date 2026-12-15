# spec-v2023: miscellaneous-specialty audit (stroke, maternal-fetal, occupational, primary care)

> Status: **SHIPPED**

Audited in depth: `centor`, `mcisaac`, `feverpain`, `catch-head`, `sipa`, `pim3`, `renal-angina`, `fullpiers`,
`minipiers`, `cerebroplacental-ratio`, `quintero-ttts`, `aspects`, `pc-aspects`, `ich-volume-abc2`, `dragon-stroke`,
`hat-score`, `sedan-score`, `thrive-stroke`, `constans-uedvt`, `osha-noise-dose`, `osha-standard-threshold-shift`,
`osha-lead-medical-removal`, `osha-lead-airborne-pel-shift`, `fmcsa-bp-certification`, `fmcsa-hearing-standard`,
`aa-gradient`, `aa-pf-suite`, `corrected-calcium`, `absi-burn`, `cart-score`, `boey-score`, `gnri`,
`residual-carrier-risk`, `x-linked-bayes-risk`, `peds-vitals`.

## Defects fixed

| Tool | What was wrong | Source that settles it | Test |
|---|---|---|---|
| `mcisaac`, `centor` | A child under 3 got the adult 0 age modifier: four signs at age 2 read "High: empiric". Now refused under 3. | McIsaac 1998, CMAJ 158:75, abstract "Patients": "aged 3 to 76 years" (PMID 9475915) | `decision-rules-v258`, `scoring-v4-w34` |
| `catch-head` | "No factor: CT may be deferred" printed with no inclusion test, and "dangerous mechanism" had no definition. The answer now says who the rule covers, and both labels give their definitions. | Osmond 2010, CMAJ 182:341, abstract "Methods"; footnotes reprinted in PMC8517464, Fig. 3 | `catch-head` |
| `cerebroplacental-ratio` | The cutoff was CPR < 1, presented as the source's words, but Gramellini's cutoff is 1.08 (fetuses 30 to 41 weeks). The ratio was also rounded before the comparison, so 0.999 printed as "CPR 1, at or above 1". | Gramellini 1992, abstract: "a single cutoff value (1.08)" (PMID 1738525) | `cerebroplacental-ratio` (old "CPR 1 is normal" case corrected) |
| `osha-lead-medical-removal` | The (k)(1)(i)(B) average was rounded before the >= 50 test, so results of 50, 50 and 49.9 (average 49.97) required removal. | 29 CFR 1910.1025(k)(1)(i)(B), "at or above 50" | `occupational-health-v1656` |
| `osha-noise-dose` | The PEL sum counted 80 to 89 dBA segments. With 4 h at 92 dBA and 4 h at 89 dBA (dose 109%), the tool said "permissible exposure exceeded", but the PEL sum is 66%. | 29 CFR 1910.95 Table G-16 has no row below 90 dBA. OSHA Technical Manual Sec. III Ch. 5, II.J.2 says Table G-16 "is measured using a 90-dBA threshold". | `occupational-health-v1656` |
| `quintero-ttts` | An unticked "donor bladder visible" box counted as stage II (bladder not seen over 60 minutes). Never looking at the bladder upstaged the pregnancy. The box is now a three-state select, and an unrecorded bladder is asked for. | Quintero 1999: stage II is the bladder not visualized over 60 minutes | `quintero-ttts` (old "absent means II" case corrected) |
| `aa-pf-suite` | A blank PaCO2 was read as 0 and threw "paco2 must be between 5 and 250", which also hid the P/F ratio. Now the A-a line asks for the PaCO2, and the P/F ratio still prints (the agent surface already did this). | Internal: matches the `mcp/adapters/clinical.js` contract | none (view-only; no DOM unit harness) |
| `absi-burn` | 6-7 printed "moderate" and 4-5 "moderate-low". The source says "moderately severe" and "moderate". Survival per band is now shown. | Tobiasen 1982 table, reprinted as Table 2 of PMC9302604 | `woundid-v248` |

## Unverified (no change)

- `pim3`: the "not measured counts as 0" rule for FiO2*100/PaO2. Some PIM3 implementations use 0.23. I could not reach Straney 2013's full text.
- `fullpiers`: gestational age is accepted from 1 week. Pre-eclampsia is defined after 20 weeks, but neither paper's full text prints the derivation GA range I could reach.
- `cart-score`: the "> 20 means high risk within 48 h" claim, and use in children (adult vital-sign cutoffs). Churpek 2012's full text was not reachable.
- `mannheim-peritonitis-index`: the band flags >= 26 while its own note says "> 26". No primary source was reachable to settle it.
- `mcisaac`: the probability ranges (1-2.5%, ..., 51-53%) are marked `sourceQuoted` against McIsaac 1998. The paper's table was not reachable.
- `gnri`: the value is rounded to 1 decimal before the band comparison (91.96 reads "92.0, low risk"). Left alone; this is a marginal edge.
