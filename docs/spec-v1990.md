# spec-v1990 — a declared floor of 0 on a field that must be positive

> Status: **SHIPPED**

`test/unit/declared-cap-honest.test.js` (spec-v1777) holds every agent-facing field to one promise: the
library must accept the edge the field declares. It recognized a refusal by its sentence, and its sentence
list had no "greater than 0" or "above 1", which is how most floors in `lib/` are worded ("The patient age
in years must be greater than 0", "platelets K must be positive"). So every field that declared an inclusive
floor of 0 and then refused 0 passed the gate unseen: 53 fields in 44 tools, among them the age on TRISS,
EuroSCORE II, HEAR and the Geneva score, the bilirubin on MELD-Na, MELD 3.0 and UKELD (taken as a
logarithm), and the platelet count on FIB-4, APRI and PLASMIC. An agent was told 0 was acceptable and was
refused when it sent it. This is the lesson spec-v1785 wrote down: a finder's sentence list is part of its
reach.

## What changed

| Fix | Fields |
|---|---|
| `exclusiveMin: true` on a declared floor the library refuses | 53 at 0, plus the MetS-IR HDL (above 1) and the serial-dilution factor (above 1) |
| `exclusiveMax: true` on a percentage that must be under 100 | the sample-size proportions and precision (4) |
| Ceiling corrected to what the library accepts | Van Nuys age, 130 to 120 |
| Ceiling declared as the union of its units | caffeine citrate infant weight: 20 kg, 44 lb or 20,000 g |

Two rows are judged, not changed, in the test's ledger: the rectal artesunate weight (WHO gives no dose above
20 kg for a child under 6, so the cap depends on the age entered beside it) and the earlier lymphocyte count
(the later count must exceed it, so it cannot sit at the ceiling the two share).

## Proof

The gate's sentence list now includes "positive", a number after "greater than", "above" or "less than",
"was fitted on" and "derived in patients aged". It found 63 new rows in 51 tools (61 changed, 2 judged); it now passes with them fixed or judged.
A cross-field sentence ("must be above the lower end") has no number after it and is still left alone.
