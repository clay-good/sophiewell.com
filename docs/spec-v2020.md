# spec-v2020 — HEENT audit track: hearing bands, perfusion cut, and partial forms that reassured

> Status: **SHIPPED**

Audit of the otolaryngology, ophthalmology, dental, and audiology tools. Each tool's lib, META entry, and view
was read, and its edges were driven in node. That meant blank, 0, negatives, off-scale values, band edges, and
every item left out one at a time.

**Audited in depth (27):** visual-acuity-converter, iol-power, ocular-perfusion-pressure, pure-tone-average,
who-hearing-grade, noise-exposure, gardner-robertson, meniere-aao-hns, spherical-equivalent, vertex-distance,
percent-tissue-altered, randleman-erss, nose-scale, rfs-reflux-finding, reflux-symptom-index, lund-mackay,
no-apnea-score, hhie-s, vhi10, osdi, thi, ocular-trauma-score, amsler-krumeich, hpa-glaucoma, bolton-ratio,
periodontitis-stage-grade, pederson-difficulty. Also read: dmft-caries, ohi-s, plaque-control-record,
dean-fluorosis-cfi, loe-silness-gingival-index, house-brackmann.

## Defects fixed

| Tool | What was wrong | Source that settles it | Fix and test |
|---|---|---|---|
| ocular-perfusion-pressure | A mean OPP below 50 mmHg was called "low," so the tool's own textbook-normal example (120/80, IOP 15, OPP 47.2) was flagged. No source prints 50 as a cutoff for mean OPP. | Leske MC et al., Ophthalmology 2008;115:85-93 (Barbados Eye Studies), abstract Results: "low mean perfusion pressure [<40 mmHg]," RR 2.6 (Europe PMC, PMID 17629563). | Cutoff is now < 40. The note, band, and view copy name Leske 2008. `ocular-perfusion-pressure.test.js` checks both sides of 40, and the example is no longer flagged. |
| pure-tone-average | Called 16-25 dB HL "normal." The table the tool cites reads normal −10 to 15 and **slight** 16 to 25. | ASHA Practice Portal, "Hearing Loss in Adults," Overview, "Degree of hearing loss" table ("Adapted from Clark (1981)"). | Adds a "slight" band (flagged). `pure-tone-average.test.js` covers 15, 16, and 25. |
| rfs-reflux-finding | Blank findings and off-scale values (ventricular 3, subglottic 7) both scored 0. An empty exam read "LPR unlikely," and 4 of the 8 MCP fields were optional. | Belafsky 2001 totals all 8 findings on fixed steps. | Every finding is asked for, and a value off its step set is refused (`setFault`). All MCP fields are now required. Tests are in `entsleep-v243.test.js`. |
| reflux-symptom-index | 4 of the 9 items were optional, and a blank item counted as 0. With up to 20 points missing, the answer read "within normal limits." | Belafsky 2002 totals all 9 items. | Every item is asked for, and all MCP fields are required. Tests are in `enturopsych-v254.test.js`. |
| nose-scale | A blank item or an off-scale item (7) counted as 0, so an empty form read "no obstruction." | Stewart 2004: the score is the sum of all 5 items × 5. | Missing items are asked for, and values off the 0-4 scale are refused. Tests are in `entsleep-v243.test.js`. |
| lund-mackay | A blank sinus or an off-scale grade (3) counted as 0, so an empty form printed "0 of 24." 8 of the 10 sinus fields were optional. | Lund-Mackay 1993: each sinus is graded 0/1/2. | Every sinus is asked for, and grades off the scale are refused. Tests are in `enturopsych-v254.test.js`. |
| noise-exposure | Allowed times printed as "1 h 60 min" (NIOSH, 91.01 dBA) and "0 s" (NIOSH, 140 dBA). | Arithmetic: the old code rounded the minutes left over after taking out whole hours, instead of rounding the total first. | The total is rounded first, and anything under a second reads "less than 1 s." Tests are in `noise-exposure.test.js`. |

The tests that used partial forms for RFS, RSI, NOSE, and Lund-Mackay now pass every item; their expected
scores are unchanged. The META examples for RFS, RSI, and Lund-Mackay now state the zero items. The browser
selects already default to 0, so the page answered those examples the same way before and after.

## Unverified (nothing changed)

- **randleman-erss:** the tool gives age 18-21 four points and asymmetric bowtie two. The only copy of the table
  I could read is a 2020 reprint (Mohamadpour, J Ophthalmic Vis Res 2020, Table 1, PMC7591850). It agrees with
  the tool, but the cells came out misaligned when extracted. The 2008 original was not reachable. Also, the
  lib's header cites PMC3748728, which is Randleman's 2008 *validation* paper (Am J Ophthalmol 145:813), not the
  derivation.
- **iol-power:** the tool always applies a 1.25 D refraction factor for a non-zero target. SRK II is commonly
  given as 1.0 below an emmetropic power of 14 D and 1.25 at or above it. Neither the Sanders 1988 original nor
  StatPearls NBK589643 (blocked by a captcha) could be read.
- **amsler-krumeich:** the thickness bands (stage 3: 200-400 µm; stage 4: under 200 µm) are cited to Kamiya 2018,
  which was not re-read. Refraction has no upper bound (999 D gives stage 4).
- **vhi10:** the abnormal cutoff ("11 or more") was not re-read against Arffa 2012 or Rosen 2004.
