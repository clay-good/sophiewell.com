# spec-v2012 — neurology and psychiatry audit: self-harm items, VASOGRADE, 4AT, CFS, NIHSS

> Status: **SHIPPED**

An audit of the neurology, psychiatry, neurosurgery, geriatrics and addiction tools, stroke, head injury,
withdrawal and reassuring screeners first. Each tool's math, cutoffs and copy were checked against its source,
and its edges were driven in node.

**Audited:** nihss, tpa-eligibility, abcd2, abcd3-i, canadian-tia-score, select-pse, essen-stroke-risk, span-100,
astral-score, soar-score, plan-score, max-ich, func-score, rotterdam-ct, marshall-ct, modified-fisher,
fisher-grade, vasograde, phases, rope-score, stess, helps2b, hints, mess-first-seizure, cvt-risk, egris, megos,
ciwa, cows, sows, sows-subjective, caine-wernicke, phq9, gad7, epds, auditc, cage, cage-aid, dast10, gds15, k6,
sad-persons, 4at, mini-cog, cfs, lee-mortality-index, walter-index, sarc-calf.

## Defects fixed

| Tool | What was wrong | Source that settles it | Fix |
|---|---|---|---|
| phq9 | Item 9 at "nearly every day" with a total of 3 read "Minimal depression" and nothing else, on the page and over MCP. | PHQ and GAD-7 Instructions manual (Pfizer), p. 2: a positive answer to the 9th question needs a clinical interview to assess the risk of self-harm. | An item-level flag shows whenever item 9 is above 0, whatever the total and before the form is complete; MCP returns it as `itemFlag`. |
| epds | Item 10 scored 3 with a total of 3 read "Low likelihood". | The EPDS form (Cox, Holden and Sagovsky 1987; Murray and Cox 1990), as distributed by the Black Dog Institute: "Any woman who scores 1, 2 or 3 on item 10 requires further evaluation before leaving". | The same flag, on item 10. |
| vasograde | Modified Fisher 1-2 with WFNS 3 was graded Yellow. | de Oliveira Manoel 2015, abstract (Methods), PMID 25977276: Green = mFisher 1-2 and WFNS 1-2; Yellow = mFisher 3-4 and WFNS 1-3; Red = WFNS 4-5. | That pair is in no category, so it is refused with a sentence that says why. |
| 4at | The attention item scored "reaches July" as 0. Starting at December, July is the sixth month. A refusal was not listed under 1. | 4AT user guide (the4at.com/userguide), item 3: 0 = "Achieves 7 months or more correctly"; a patient "not able to correctly recite to June" scores 1, as does one who refuses. | Labels now say seven months reach June, and that a refusal scores 1 (page and MCP). |
| cfs | Bands credited Rockwood 2005 for levels 8 and 9 and for groupings it never printed, and called level 4 "vulnerable / pre-frail" beside its version 2.0 name. | Rockwood 2005 abstract (PMC1188185): "the 7-point Clinical Frailty Scale". Rockwood and Theou, Can Geriatr J 2020 (PMC7458601): version 2.0 renamed level 4 from "vulnerable" to "living with very mild frailty". | Each level states its version 2.0 name. Levels 4-8 carry the 2005 finding that each step up raised the risk of death and of entering an institution. |
| nihss | The agent summary said "5-20 moderate" and "Unscored items are treated as 0", both stale since spec-v1645 and spec-v1007. | The tool's own bands (5-15, 16-20) and its refusal of an unscored exam. | Summary corrected. |

`lib/screener.js` gains an optional `itemFlag: { index, text }` config field and `itemFlagFor()`. Only PHQ-9
and EPDS set it.

## Proof

`test/unit/neuro-audit-v2012.test.js`: all fail before the fixes and pass after. They cover item 9 and item 10 on
both surfaces, including a PHQ-9 page with only item 9 answered; VASOGRADE at each mFisher 1-2/WFNS 3 pair and the
three categories around it; the NIHSS summary; and the 4AT labels. `test/unit/cfs.test.js`: three expectations
changed because the sources above prove the old ones wrong ("vulnerable", "mild-to-moderate", "per Rockwood 2005").

## Unverified (nothing changed)

- **rotterdam-ct, score 1:** the tool says 5% 6-month mortality, and Radiopaedia says 0%. Maas 2005 is not open.
- **soar-score, age 85:** the bands "66-85 = 1" and "≥ 85 = 2" overlap at 85, exactly as the validation paper prints
  them (PMC5500336, Methods). Myint 2014 is not open.
- **sarc-calf:** the add-on fires below 34/33 cm. Later papers use "≤ 34 / ≤ 33" and credit AWGS 2019. Barbosa-Silva
  2016 is not open.
- **sad-persons:** the 0-4 / 5-6 / 7-10 bands carry `sourceQuoted` against Patterson 1983. Secondary sources say
  Patterson printed four tiers (0-2, 3-4, 5-6, 7-10) and later papers merged them.
- **k6:** the 0-4 and 5-12 bands carry `sourceQuoted` against Kessler 2003, whose abstract gives none of them.
  Kessler 2003 reports sensitivity 0.36 for serious mental illness, so a low K6 should not reassure.
- **fagerstrom-ftnd:** `sourceQuoted` bands credited to Heatherton 1991, which did not print bands.
- **ciwa:** tool bands < 8 / 8-15 / 16-20 / > 20. The public CIWA-Ar form says under 10 rarely needs medication.
  Sullivan 1989 is not open.
- **tpa-eligibility:** the logic, TNK weight bands, alteplase dose, BP < 185/110 and lab limits are consistent. The
  2026 guideline tables were not re-read.
