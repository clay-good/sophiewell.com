# spec-v1933 — the probe that never reached Europe PMC

> Status: **SHIPPED**

Two things are settled here. One is a dead URL in a probe shipped hours earlier, in the same session, by the
same hand that was fixing the layer above it. The other is the one open spec row in the catalog that named a
tile and gave no reason for it.

## The URL took the id twice

`scripts/probe-band-not-in-source.mjs` reads a tile's cited paper and asks whether the paper contains the
numbers the tile puts in its bands. To fetch a paper it tries Europe PMC first and NCBI efetch second. The
Europe PMC fetch asked for:

    .../europepmc/webservices/rest/PMC/PMC<id>/fullTextXML

The path takes the id **once**. Against three papers Europe PMC demonstrably holds — each downloaded in full
through the single-id form minutes earlier — the two forms answer:

| id | `rest/PMC/PMC<id>/fullTextXML` | `rest/PMC<id>/fullTextXML` |
|---|---|---|
| PMC7844512 | 404 | 200 |
| PMC13175556 | 404 | 200 |
| PMC11142997 | timed out | 200 |

So the **full-text** leg has never served a single paper: every full text spec-v1931 read came from the
efetch fallback.

The probe asks Europe PMC at two endpoints, and only one was broken. `search?query=` resolves a tile's DOI or
PMID into a PMCID, and it works -- that is what genuinely lifted the candidate count from 3 tiles to 1,066,
so spec-v1931's comment credits Europe PMC correctly. It just belongs to the resolver, not to the fetch
beneath it. Two legs to one publisher, one dead, and the live one's success story read as though it covered
both.

The failure mode is the one spec-v1931 fixed one layer up, in this same file: a failed response hits
`continue`, and a `continue` on a dead URL is indistinguishable from a paper nobody holds. The retry logic
was written for the throttle case and left a dead URL underneath it. **A fallback hides the leg in front of
it.** When two sources are tried in order and the second works, the first is never tested by the result.

## What the fix was worth: almost nothing, and that is the finding

The obvious guess is that a dead fetch leg cost coverage, and that restoring it would read more papers. It
was measured instead, over the whole catalog, and the guess was wrong:

| | spec-v1931, dead URL | spec-v1933, fixed |
|---|---|---|
| full texts read | 122 | **105** |
| resolver refused the batch | 0 | 20 |
| in the resolver but not its full text | 762 | 746 |
| abstract-only or unfetchable | 88 | 101 |
| tiles stating a band their source lacks | 0 | **0** |

The working leg read **fewer** papers than the broken one. NCBI efetch serves the same PMC corpus Europe PMC
does, so the fallback was already fetching every paper the dead leg would have returned; and the count that
does move between runs is the publisher's rate limiter, which is why `test/unit/finder-ledgers.test.js`
gates the offline population and deliberately leaves the readable count ungated.

So the dead URL cost no coverage. What it cost was the redundancy the two-leg design exists for: the probe
had one source instead of two, and nothing would have revealed that until efetch had a bad day. **A
redundant path that is never exercised is not redundancy.** Fix it because a probe must not report absence
it did not test for, not because the number moved -- it did not.

spec-v1931's findings stand on their own: those 122 papers were read through efetch, and three catalog
figures were genuinely wrong.

## mayo-adhesive is blocked, and now says why

`scripts/check-spec-status.mjs` holds a reason for each of the 11 open specs. Ten carry a measured reason
with the search that establishes it. `spec-v100` named `mayo-adhesive` and gave none, inherited from
spec-v1852 as "named in a wave and never built."

It is genuinely absent, by id and by name. Davidiuk 2014 (*Eur Urol*, doi `10.1016/j.eururo.2014.08.054`,
PMID 25192968) is not open access by Europe PMC or by Unpaywall. Of 200 open-access papers naming the MAP
score, 76 full texts were readable and **six** restate the bands — in three different ways:

| Source | Posterior fat thickness | Stranding |
|---|---|---|
| PMC11372686 | `<1 cm` 0, `1.1–1.9` 1, `>2.0` 2 | none 0, mild 1, severe 2 |
| PMC7844512 (methods) | `<1 cm` 0, `1.1–1.9` 1, `>2.0` 2 | none 0, mild 2, diffuse 3 |
| PMC7844512 (its own results) | `<1.0`, `1.0–1.9`, `≥2` | — |
| PMC11142997 | `1 cm` 0, `1.1–1.9` 1, `>2.0` 2 | none 0, mild/moderate 2, severe 3 |
| PMC13175556 | `<1.0` 0, `1.0–2.0` 1, `≥2.0` 2 | none 0, mild 2, severe 3 |

The `1.1–1.9` scheme scores **nothing at all** at exactly 1.0 or 2.0 cm. PMC13175556 closes those gaps and
then **overlaps at 2.0**, where a measurement earns both 1 point and 2. The stranding axis disagrees too:
0/2/3 in three papers, 0/1/2 in PMC11372686 — whose own results then report 0, 2 and 3 points and a 0–5
total that a 0/1/2 scale cannot reach, and PMC7844512 uses the gapped bands in its methods and the gapless
ones in its results table. **Two papers contradict themselves internally.**

A tile built from any reachable source would score a 1.0 cm measurement as zero, or score 2.0 cm twice, and
nothing reachable says which is right. That is an owner decision, not an effort problem, and the row now
records it with the searches so the next session does not re-dig.

## Checked

- The two URL forms, A/B against the same three ids, after downloading each in full through the working form.
- `pmcid` is stored as bare digits (the `PMC` prefix is stripped where it is parsed), so the single-id form
  needs the literal `PMC` and gets it.
- `check-spec-status.mjs` passes with the longer row: 11 open, 11 ledger rows, no stale row — the gate checks
  that every id a reason names is still absent from the catalog.
