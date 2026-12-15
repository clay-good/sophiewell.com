# spec-v2016 — Orthopedics, sports medicine and rehabilitation audit (wave 2)

> Status: **SHIPPED**

## Audited in depth

`compartment-delta-pressure`, `mirels-score`, `kocher-criteria`, `gustilo-anderson`, `garden-classification`,
`weber-ankle`, `schatzker-classification`, `salter-harris`, `neer-classification`, `isis-shoulder`,
`dimeglio-clubfoot`, `nunley-vertullo`, `cts6`, `niosh-lifting`, `wbgt`, `vo2max-exercise`,
`insall-salvati-ratio`, `torg-pavlov-ratio`, `meyerding-spondylolisthesis`, `reimers-migration-percentage`,
`caton-deschamps`, `pi-ll-mismatch`, `cobb-angle`, `glenoid-track`, `thomazeau-occupation`, `abc-scale`,
`berg-balance`, `pirani-clubfoot`, `icm-pji-2018`, `schenck-knee`, `lachman-acl`, `mason-radial-head`.

## Defects fixed

| Tool | What was wrong | What settles it | Fix | Test |
|---|---|---|---|---|
| `compartment-delta-pressure` | ΔP was rounded to 0.1 before the `< 30` test: 70 − 40.04 = 29.96 printed "30" and read "above the published fasciotomy threshold; continue serial monitoring". | McQueen & Court-Brown 1996: decompress at ΔP < 30 mmHg. | Judge the unrounded ΔP; print with `dpSafe` so the figure stays on its side of 30. | `compartment-delta-pressure.test.js` |
| `insall-salvati-ratio`, `torg-pavlov-ratio`, `meyerding-spondylolisthesis` | Each ratio was rounded to 2 decimals, then banded. 31.9/40 = 0.7975 read "normal" (should be baja); 12.06/15 = 0.804 read "stenosis"; a 25.003% slip read grade I. | The tools' own cutoffs (< 0.8 / > 1.2; ≤ 0.8; > 25%). | Band the measured value; print with `dpSafe` (as `caton-deschamps` and `reimers` already do). | `orthospine-v252.test.js` |
| `vo2max-exercise` | The men's Bruce cubic peaks at about 23.4 min and falls after it: 27 min gave 70.1 and 35 min 4.5 mL/kg/min. An estimate outside 0 to 100 (a woman at 0.5 min, a 100 m Cooper run) threw "VO₂max must be between 0 and 100", a number the reader never typed. | Arithmetic on the tool's own equation (derivative root, (0.902 + √(0.902² − 4·0.036·1.379)) / 0.072). | Refuse men's times outside the rising stretch of the curve (about 1.6 to 23.4 min); refuse an out-of-range estimate by naming the time or distance. | `vo2max-exercise.test.js` |
| `abc-scale` | A refusal read "Rate a5 from 0 to 100" (an internal key); an entered 150 was asked for again as if blank; whitespace scored 0. | Item list: Powell & Myers 1995. | Name the item and activity; out-of-range is told its range; whitespace is blank. The view now takes the activity list from the lib. | `abc-scale.test.js` |
| `wbgt` | `citationUrl` pointed at Wikipedia, not the cited paper. The answer said "Map it to work-rest activity flags", and the source-quoted band said "ACGIH/NWS work-rest activity flags", but the tool shows no flags and Yaglou & Minard name neither body. | PubMed 13457450 (Yaglou CP, Minard D. AMA Arch Ind Health 1957;16(4):302-316). | Link the paper; the answer says the tool applies no work-rest table. | `environ-v242.test.js` |
| `cts6` (comment) | The lib header cited PMID 16843150 (Kaplan's cardinal line). | PubMed 16886290 is Graham 2006. | Comment corrected. | none (comment only) |

## Unverified (no change)

- `dimeglio-clubfoot`: grades as 1-5 / 6-10 / 11-15 / 16-20. The 1995 abstract (PMID 7670979) gives
  overlapping ranges ("5 to 1", "5-10", "10-15", "15-20"), and a 2026 French cohort (PMC13704009) calls
  benign "< 5". Scores of 5, 10 and 15 sit on a disputed edge.
- `isis-shoulder`: the note says "recurrence > 70%" and "Latarjet or open Bankart". The abstract
  (PMID 17998184) says "a recurrence risk of 70%" and recommends Bristow-Latarjet; the cited 2019 reprint
  (PMC6867924) says "higher than 70%" and "open Latarjet surgery or open Bankart repair".
- `vo2max-exercise`: the men's cubic is commonly credited to Foster et al 1984 (PMID 6720550), not Bruce 1973;
  neither full text was reachable.
- `torg-pavlov-ratio`: ≤ 0.8 vs < 0.8 (or 0.82); the 1987 abstract states no cutoff.
- `lachman-acl`: grades tie grade I to a firm and grade II to a soft endpoint; the cited StatPearls page was
  not reachable from here.
- `mason-radial-head`: the "> 2 mm" and mechanical-block wording is from later modifications
  (Broberg-Morrey, Hotchkiss), under a band marked as quoting Mason 1954 / Johnston 1962.
- `harris-hip-score`: range-of-motion points are refused unless whole, but Harris 1969 derives them as an
  index × 0.05, which can be fractional. Not confirmed against the original.
