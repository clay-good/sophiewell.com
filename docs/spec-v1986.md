# spec-v1986 — CHARGE-AF refuses ages outside the cohorts it was fitted on

> Status: **SHIPPED**

Every fitted cardiovascular model here refuses an age outside its derivation range in the same words:
"SCORE2 was fitted on ages 40 to 69; 30 is outside that range, and the model is not extrapolated." So do
SCORE2-OP, MESA, Framingham, Reynolds, the PCE and PREVENT. CHARGE-AF did not. It accepted any adult and
answered "CHARGE-AF 0.03% — estimated 5-year risk of incident atrial fibrillation" at age 20.

The CHARGE-AF cohorts were "18 556 men and women aged 46 to 94 years" (Alonso A, et al, J Am Heart Assoc 2013,
abstract, PMID 23537808, read 2026-12-14). It now refuses outside 46 to 94 through the same `fittedAgeFault`
(now exported from `lib/cvrisk-v103.js`). Its note states the range, and the browser input's min and max
match it.

## Proof

`test/unit/charge-af.test.js`: 20, 45 and 95 are refused with that sentence, and 94 is answered. The low-risk
example moved from age 45 (now refused) to 46.

How this was found: every model with an age field was driven at 20, 30, 85 and 95. CHARGE-AF was the one
fitted model that answered at every age. KFRE (no age range in its source; spec-v1984 covers its eGFR) and
EuroSCORE II (an adult surgical population with no stated age bounds) were left as they are.
