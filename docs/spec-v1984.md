# spec-v1984 — KFRE says when an eGFR is outside the population it was derived in

> Status: **SHIPPED**

The Kidney Failure Risk Equation was derived and validated in CKD G3-G5 (Tangri 2011, eGFR 10 to 59), and the
tool's own note says so. Its answer did not. At an eGFR of 90 it read "under 0.1% 2-year and under 0.1% 5-year
probability of treated kidney failure" (before spec-v1983, "0% … 0%"), which reads as an all-clear the source
never offered.

At an eGFR of 60 or more the answer now adds: "An eGFR of 60 or more is outside CKD G3-G5, the population the
equation was derived in, so this figure extrapolates beyond its evidence." The result also carries
`outsidePopulation: true` for agents. Inside the population nothing changes.

A catalog-wide version (any model answering outside a stated population) was tried: matching age ranges in
answers mostly found scoring age bands ("65 to 74 scores 1"), not populations, so each model needs its
population read from its source. KFRE is done here because its note already states it.

## Proof

`test/unit/kfre.test.js`: eGFR 90 is flagged and named in the band; eGFR 45 is not.
