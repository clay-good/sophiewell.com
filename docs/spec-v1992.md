# spec-v1992 — the Reynolds age rule, said where a range cannot say it

> Status: **SHIPPED**

Reynolds is two models: women 45 and over (Women's Health Study) and men 50 to under 80 (Physicians' Health
Study II), enforced since spec-v1410. spec-v1991 declared the schema minimum as 45, the lowest either sex
accepts, and left the rest unsaid: an agent could send a man of 45 to 49, or 80 and over, and be refused with
no warning. The page's label said "50 in men" and left out the ceiling.

A JSON Schema range cannot depend on another field, so the field's description now carries the rule, built
from the library's `REYNOLDS_AGES`: "Age (women 45 and over; men 50 to under 80)". The page label adds "to under
80 in men".

## Proof

`test/unit/fitted-age-declared.test.js` asserts the description and drives the library at each edge for each
sex: women 44 refused, 45 and 95 answered; men 49 refused, 50 and 79 answered, 80 refused.
