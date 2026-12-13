# spec-v1958 — the scope line, once (the rest)

> Status: **SHIPPED**

Follows spec-v1949, which stopped 60 tools printing their scope twice. Five more did:

| tool | said twice |
|---|---|
| `periop-bridging` | "This applies published guidance to a drug, a procedure risk and a thrombotic risk already characterized. It does not prescribe, ..." |
| `gadolinium-nsf` | "This applies a published grouping to an agent and a filtration rate already known. ..." |
| `sea-guideline` | "This selects patients for imaging. It does not diagnose or exclude a spinal epidural abscess, ..." |
| `polyp-surveillance` | "This applies a published interval table to findings already recorded. ..." |
| `hiv-pep-occupational` | "This applies a published decision framework to an exposure already described. ..." (in both its answered and blank-form branches) |

Each view printed the lib's `scopeNote` in the answer region, and its static "Decision support, not a verdict.
..." line outside it says the same sentences. The lib's note is a constant, identical in every case, so the
answer-region copy goes, as it did in spec-v1949. The static line stays.

Found by a sweep over every tool for an answer paragraph already said, whole, elsewhere on the page. It
listed 10 tools. The five not changed print a short, visible statement of a point their folded explanation
also makes, such as carboxyhemoglobin's "High-flow oxygen is given to anyone suspected of exposure without
waiting for a level." Folding that away too would hide it, so they keep it.

## Proof

- `scope-said-once.spec.js` (new; it also holds spec-v1949, which had no test): for three spec-v1949 tools
  and these five, no answer paragraph repeats one already on the page. On the previous views exactly these
  five fail.
