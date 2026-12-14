# spec-v1983 — a model's probability is never rounded to certainty

> Status: **SHIPPED**

A logistic or survival model never returns exactly 0 or 1, but rounded to a tenth of a percent its answer
can print as either. A reader takes "0%" as "cannot happen":

| tool | input | was | now |
|---|---|---|---|
| `kfre` | eGFR 90 | 0% 2-year and 0% 5-year probability | under 0.1% … under 0.1% |
| `brock-nodule` | 1 mm nodule | malignancy probability 0% | under 0.1% |
| `mayo-spn` | 100 mm nodule | malignancy probability 100% | over 99.9% |
| `triss` | penetrating, ISS 75 | probability of survival 0% | under 0.1% |
| `galad-hcc` | age 97.5 | 100% probability | over 99.9% |

`edgePct(shown, fraction, step)` in `lib/num.js` returns "under 0.1" or "over 99.9" when rounding reached
an end the model did not, and the rounded figure otherwise. It is applied to these five and to the same print
in `fullpiers`, `minipiers`, `covid-gram`, `tash` and `uk-pbc-risk`. A figure taken from a published table
("ICH Score 0: 30-day mortality 0% per Hemphill 2001") is the source's, and is left alone.

The same search found that both PIERS models accepted any gestational age. They are logistic in it, so an
impossible one gave a clean answer: 1,000,000 weeks read "fullPIERS 0% probability … low risk", and 0.001
weeks read "miniPIERS 100% probability … high risk". Both now refuse anything outside 1 to 45 weeks. That is a
pregnancy's envelope (as `prenatal-infection-screening-schedule` holds it), not a validated range of either
model. The MCP fields now declare it, and the browser inputs already did.

## Proof

`test/unit/model-probability-edges.test.js` pins `edgePct()`, each row above, and the PIERS refusals at
1,000,000, 0.001 and 46 weeks. With the old `nephro`, `ob` and `pulmnod` libraries it fails 4 of 7.
