# spec-v2008 — cardiology and pulmonology audit: anticoagulation, admission, PE and ACS scores

> Status: **SHIPPED**

An audit of the scores in this group that drive anticoagulation, admission, or a PE/ACS workup. Each tool
was read in its lib, META, view and agent adapter, driven in node at its edges, and checked against the
primary source where a number was in doubt.

**Audited in depth (38):** chads, hasbled, chads2, cha2ds2-va, chads-65, atria-stroke, atria-bleeding,
orbit-bleeding, hemorr2hages, dapt-score, arc-hbr, crusade, zwolle-pci, padit-score, pesi, spesi,
simplified-revised-geneva, grace, timi-stemi, killip, heart-pathway, canada-acs-risk-score,
action-icu-score, ottawa-heart-failure, adhere-hf, cardshock-score, egsys, oesil, smart-cop, crb65,
ats-idsa-cap, scap-score, corb-score, a-drop, bap-65, decaf-score, mehran-cin, wellens-criteria.

## Defects fixed

| Tool | What was wrong | Source that settles it | Test |
| --- | --- | --- | --- |
| simplified-revised-geneva | Every item plus a heart rate of 95 or more is 9 points. The lib capped the score at 8 and threw "geneva must be between 0 and 8", so the most likely PE got no answer. | Klok 2008, Arch Intern Med 168:2131, Table 1: the ≥ 95 row adds a point to the 75-94 row (jamanetwork.com/journals/jamainternalmedicine/fullarticle/414578) | `pulmonary-risk-v221.test.js` |
| crusade | The moderate band (31-40) quoted 8.5% major bleeding. | Subherwal 2009, PMID 19332461, abstract: 8.6% | `crusade.test.js` |
| zwolle-pci | The low band (≤ 3) gave "30-day mortality ~0.1-0.2%". | De Luca 2004, PMID 15159293, abstract: 0.1% at 2 days and 0.2% between days 2 and 10 | `zwolle-pci.test.js` |
| ottawa-heart-failure | A score of 1 was called "above the > 1 admission threshold", and the note said that threshold admits fewer patients. | Stiell 2017, PMID 27976497, abstract: the > 1 threshold raised sensitivity (71.8% to 91.8%) and raised admissions (57.2% to 77.6%) | `acute-injury-v213.test.js` |
| bap-65 | The agent adapter sent the age box as `age`, which the lib never reads, and had no pulse field. Agents could not reach class II or count a fast pulse. Every label also said BUN ≥ 25 and pulse ≥ 109. | Tabak 2009, PMID 19786679, abstract: BUN "greater than 25 mg/dL", pulse "greater than 109/min", age "65 years or younger" | `test/mcp/bap-65-inputs.test.js`, `bap-65.test.js` |
| chads | With both age boxes ticked, the lib counts only the ≥ 75 band (spec-v1682), but the show-your-work panel added the 65-74 point too and printed a total one higher than the result line. The META validity text said the renderer does not enforce this. | Lip 2010: A and A2 are bands of one variable | `derivation.test.js` |

`data/fields/ba.json` and the search corpus were regenerated for the BAP-65 adapter and META changes.

## Unverified (no change made)

- **bap-65 mortality**: the note gives class V as 13.8% "derivation-cohort"; the abstract says 13.1% (derivation) and 14.6% (validation). Classes II-IV need the full-text table, which was not reachable.
- **zwolle-pci bands 4-6 intermediate, ≥ 7 high**: marked `sourceQuoted`, but the abstract defines only ≤ 3 vs > 3. Full text returned 403.
- **heart-pathway**: the low-risk band quotes "~0.9-2% 30-day MACE" and attributes it to Mahler 2015, whose abstract reports no MACE among patients identified for early discharge. The figure may come from another HEART Pathway paper.
- **crb65**: the 1.2% / 8.2% / 31.4% group rates could not be found in the Lim 2003 abstract; the full text was not reachable.
- **padit-score**: the 0-point procedure option reads "Generator change / de novo pacemaker". Whether an ICD generator change scores 0 or 2 needs the JACC table (403). Ranges and bands match the abstract (PMID 31806127).
- **action-icu-score, canada-acs-risk-score**: the point tables match the sources, but the tool's low, intermediate and high tiers do not appear in either abstract.
- **mehran-cin**: contrast volume scores fractionally (150 mL = 1.5 points). The source says "1 for each 100 cc", which may mean whole 100 mL steps.
