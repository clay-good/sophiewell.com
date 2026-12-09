# spec-v1862 — Two open rows that were not work left to do

> Status: **SHIPPED (2026-12-08)**: the OPEN ledger spec-v1852 built said two specs still had tools to build.
> Read against what those specs and their sources actually say, one was dropped by the spec's own correction
> and the other is held on a published replication. Both rows now say so.

## `spec-v1654`: two tools the spec itself dropped

The row read: *"screen-ppv-from-prior and total-error-vs-clia, of the seven programs it proposes; the rest
shipped in spec-v1655 to spec-v1662."* It reads as a build queue. The spec's own second correction, written
the same day it was proposed, says those two were **dropped as duplicates**:

> `screen-ppv-from-prior` duplicates `fagan-post-test`, and `total-error-vs-clia` overlaps `sigma-metric`
> and `biological-variation-goals`.

A tool the catalog already answers is not work left. The row now says they were dropped and names the
tools that cover them, so the next reader does not build a duplicate the duplicate gate would then refuse.

## `spec-v166`: `lithium-maintenance` is held, not pending

The row read: *"lithium-maintenance; the other eight shipped."* The spec specifies it fully — a 24-hour serum
lithium level after a single 600 mg test dose, mapped to one maintenance-dose band from Cooper TB, Bergner PE,
Simpson GM, *Am J Psychiatry* 1973;130(5):601-603 — and adds that the band values are "re-verified to >=2
sources at implementation". Both halves of that were tested today:

| | What was found |
|---|---|
| The nomogram's own table | Not on a page that can be read. The AJP 1973 abstract page does not carry it, and `ajp.psychiatryonline.org` answers 403 to a browser. |
| How the method performed | Kuruvilla K, Shaji KS. *How reliable is 24 hour serum lithium level after a test dose of lithium in predicting optimal lithium dose?* Indian J Psychiatry 1989;31(1):70-72 (PMC2990873), read on its own page: **"57% of a group of 35 patients treated with Lithium Carbonate at dosages predicted by the nomogram suggested by Cooper et al (1973) failed to reach therapeutic levels of serum lithium. This finding casts serious doubts on the usefulness of the claim"**. |

A search also names a letter, *Possible Hazard in Use of Priming Dose to Determine Lithium Dosage* (AJP
1999;156(1):157a, doi 10.1176/ajp.156.1.157a), reporting that the method can give potentially toxic dose
recommendations. **That page could not be opened, so this spec records the title and the DOI and claims
nothing from it.**

So the tool is not blocked on effort. It is an **owner decision**: whether the catalog should print a
maintenance dose from a 1973 single-point nomogram whose only readable replication reports that most patients
dosed by it missed the therapeutic range. The ledger row now states that, with the citation, rather than
leaving it as the last unbuilt item of an otherwise finished spec.

## And a row the gate never read

The gate reported 16 ledger rows and 15 open specs, which is one row nobody checks. It was `spec-v96`: it
proposes six clinician-rated psychiatry scales that were never built and so never got an id, names them in
prose (HAM-D, HAM-A, MADRS, MDQ, Y-BOCS, PCL-5), and every backticked token in it is either a screener that
shipped or a CI gate's name. With no id to look up, the gate skipped the spec as doctrine text and its row sat
unread.

`check-spec-status.mjs` now fails on any row it never consults, because a record nobody reads is a record
nobody maintains, and names `spec-v96` as the one documented exception, with that reason beside it.

## What the other fourteen rows are waiting for

Each remaining name was looked up in the catalog, in case it had shipped under another id as fourteen did in
spec-v1852. One had: **`abc-mtp` is `abc-transfusion-score`**, the same four items (penetrating mechanism,
systolic BP at or below 90, heart rate at or above 120, positive FAST) and the same cutoff of 2, citing Nunez
and colleagues. `spec-v100` and `spec-v207` both named it; both rows now say so, and `SHIPPED_AS` carries the
mapping so no future reader builds it twice.

Nothing else had: `cahp-score`, `crash2-mortality`, `seattle-hf`, `ukpds-risk`, `advance-cvd`, `garvan-fracture`,
`balad-2`, `arvc-risk`, `mayo-adhesive`, `crib-ii`, `gail-bcrat` are all absent, and `arvc-tfc` is the Task
Force **diagnostic** criteria, a different instrument from the ARVC risk model.

`cahp-score` was then tried, because its spec specifies it fully. Its per-variable nomogram points have to be
transcribed from Eur Heart J 2016;37(42):3222-3228, and `academic.oup.com` answers **403** to a browser. A
search for a reprint that reproduces the points table found none — and it did turn up a disagreement worth
recording: secondary sources give the three bands as about **39%, 81% and 100%** poor neurological outcome,
where `spec-v207` writes **"~30%, ~86%, ~99%"**. Neither figure has been read on its page here, so the row now
says the percentages must be re-read at implementation along with the coefficients.

## Verification

- `node scripts/check-spec-status.mjs` is clean: 16 open specs, each with a ledger row.
- Nothing in the catalog changed; no count moves.
