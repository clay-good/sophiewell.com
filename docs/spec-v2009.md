# spec-v2009 — acute-care audit: ventilator math, resuscitation, sepsis scores, imaging rule-outs

> Status: **SHIPPED**

Audited in depth (lib, META, view, edge cases in node): `sodium-correction`, `free-water-deficit`,
`pbw-ardsnet`, `rsbi`, `rox`, `vis`, `mechanical-power`, `dead-space`, `mean-airway-pressure`,
`auto-peep`, `airway-resistance`, `sf-ratio`, `ventilatory-ratio`, `shunt-fraction`, `nasal-o2-fio2`,
`adult-ett-depth`, `pf-ratio`, `winters`, `shock-index`, `naloxone`, `peds-weight-est`, `dose-volume`,
`heart`, `perc`, `qsofa-sofa`, `sirs`, `mods`, `lactate-clearance`, `ccsr`, `nexus-cspine`, `ottawa-ankle`,
`ottawa-knee`, `ottawa-sah`, `canadian-ct-head`, `nexus-head-ct`, `new-orleans-head`, `nexus-chest`,
`pittsburgh-knee-rule`, `years-pe`, `canadian-syncope`, `edacs`.

## Defects fixed

| Tool | What was wrong | Source that settles it | Fix |
| --- | --- | --- | --- |
| `sodium-correction` | A fixed list decided which infusates "raise" Na. Lactated Ringer's at Na 120 printed "will not move Na toward target" beside the 25.8 L it had just computed; 0.9% saline at Na 160 (which lowers it) got the same warning. | Adrogue & Madias, NEJM 2000;342:1581, Table 3: change per liter = (infusate Na − serum Na) / (TBW + 1). The sign is the direction. | The mismatch is now the formula's own sign. |
| `heart` | Each element defaulted to 0 and blank read as 0, so a troponin not yet back scored "normal" and the total read Low. A 5 was clamped to 2 without a word. | Six 2008 (Neth Heart J 16:191): each element is graded 0, 1 or 2. | A "— choose —" option; the lib refuses an ungraded or out-of-range element by name. The old test that asserted the clamp now asserts the refusal. |
| `winters` | A bicarbonate of 32 with a PaCO2 of 45 read "concurrent respiratory alkalosis". | Albert, Dell & Winters 1967 (Ann Intern Med 66:312) derived it in metabolic acidosis; the tool's own validity note says it does not apply to alkalosis. | Refuses a bicarbonate of 24 or more and points to the metabolic-alkalosis calculator. |
| `canadian-syncope` | Both ED diagnoses (vasovagal −2, cardiac +2) could be ticked and cancelled to 0. | Thiruganasambandamoorthy 2016 (CMAJ 188:E289): the ED diagnosis is one category. | Refused. |
| `airway-resistance` | A negative peak and plateau answered "within the usual range". | A pressure above atmosphere cannot be negative; `auto-peep` already refuses this. | Refused. |
| `shunt-fraction` | A 2% shunt was called "within the ~4–10% normal range". | Its own band. | Under 4% now says "below the ~4–10% normal range; not raised." |
| `pf-ratio` | The page named an ARDS severity from the ratio alone. | Berlin Definition (JAMA 2012;307:2526, Table 3): also PEEP ≥ 5, onset within 1 week, bilateral opacities, not explained by cardiac failure. | A static note under the result. Category strings unchanged. |
| `ottawa-ankle`, `ccsr` | Reader-facing copy said "deferred to a future spec" and "the existing ... tile". | House-vocabulary rule. | Reworded, lib band and META `sourceCitation` included. |
| `nexus-cspine` | The static Canadian C-Spine paragraph was re-appended inside the `aria-live` region on every checkbox. | Live regions hold results only. | Moved outside the live region. |
| `perc` | "Recent surgery / trauma" did not say how recent. | Kline 2004 (J Thromb Haemost 2:1247), as the tool's own derivation block states: within 4 weeks. | Labeled "Surgery or trauma within 4 weeks". |

Proof: `test/unit/acute-audit-v2009.test.js` (9 of its 11 cases fail on `a79c122a3`; the other 2 guard the unchanged path), plus the updated
HEART clamp case in `test/unit/derivation.test.js`.

## Unverified (no change made)

- **`qsofa-sofa` SOFA mortality bands** (0–6 "~10%", 7–9 "15–20%", 10–12 "40–50%", 13–24 ">50%"). Neither cited
  source (Vincent 1996, Singer 2016) prints them. Ferreira 2001 (JAMA 286:1754, abstract, via Europe PMC) says an
  initial score over 11 meant mortality over 80%, which does not fit "10–12: ~40–50%". The full Ferreira table
  is paywalled, so the bands were left alone. They need an owner decision with the full text.
- **`naloxone` pediatric dose.** The tool prints 0.1 mg/kg (max 2 mg) as the initial dose and cites "FDA labeling".
  The cited Hospira label (DailyMed setid 8535cc84…, Pediatric > Opioid Overdose) says 0.01 mg/kg IV first, then
  0.1 mg/kg if needed. 0.1 mg/kg is the AAP/PALS full-reversal dose. The two sources disagree, so the dose was not
  changed. At minimum the citation should name AAP/PALS for that figure.
- **`vis` bands.** The 10 and 20 cutoffs are attributed to "Gaies 2010 Table 2". Not checked against the full text.
