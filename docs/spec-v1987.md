# spec-v1987 — the Cambridge Diabetes Risk Score refuses ages outside its derivation sample

> Status: **SHIPPED**

The Cambridge score is logistic in age (0.063 per year). It was derived in "a population-based sample of
1077 people, aged 40 to 64 years" (Griffin SJ, et al, Diabetes Metab Res Rev 2000, abstract, PMID 10867715,
read 2026-12-14), but it answered at any age from 1 to 130.

It now refuses outside 40 to 64 in the words the fitted cardiovascular models use (spec-v1986, `fittedAgeFault`
in `lib/cvrisk-v103.js`): "The Cambridge Diabetes Risk Score was fitted on ages 40 to 64; 20 is outside that
range, and the model is not extrapolated." Its note states the range, and the browser input matches.

The same sweep (every tool that reports a modeled percentage, driven at ages 18, 25 and 100) found 66 tools
that answer at those ages. Almost all are point scores whose age item is a band ("age over 65 scores 1"), where
an 18- or 100-year-old legitimately scores. Only a model that is continuous in age and whose source states its
sample was changed.

## Proof

`test/unit/metabolic-hepatic-v219.test.js`: 20, 39, 65 and 90 are refused with that sentence, and 64 is
answered. The "risk rises with factors" case moved from 65 to 64.
