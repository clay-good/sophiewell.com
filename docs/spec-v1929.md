# spec-v1929 — Writing down that somebody looked

> Status: **SHIPPED (2026-12-09)**. One record, one reporting change, two tests.
> No catalog change (2,393). Finishes [spec-v1927](spec-v1927.md).

## The gap spec-v1927 left

spec-v1927 taught the liveness sweep not to fail on a connection that never completed, because all
four such links opened perfectly well in a browser. That was right, and it was half the job. The
sweep still printed four unexplained lines, and **nothing recorded that anyone had looked**.

Two costs follow from that. The next person to run the sweep does the browser work again, because
they have no way to know it was already done. And a link that has **genuinely died** arrives in the
same list as the four that have not, reading like more of the same.

## What the record holds

`SCRIPT_REFUSED` now carries, for each of the four, the date it was opened and what came back:

| link | what came back on 2026-12-09 |
|---|---|
| MDApp renal failure index | loads as "Renal Failure Index (RFI) Calculator For Acute Tubular Necrosis", with its three-field form |
| CDPH adult TB risk assessment | serves the PDF as a **download** rather than a page, which is exactly why a fetch sees nothing |
| NYSED mandated training | loads as "Mandated Training Related to Child Abuse \| Office of the Professions" |
| CDPH coccidioidomycosis alert | loads as "Substantial Rise in Coccidioidomycosis in California…" |

A note, not a flag, because the point is that the claim can be **disagreed with**: anyone can open
the link and see whether that is still what happens.

## And the report now distinguishes them

The sweep splits its unreachable list in two. The ones on the record get a single summary line
pointing at it. Anything else gets a heading of its own:

> could not be reached FROM HERE and **NOBODY HAS LOOKED** — open each in a browser; if it is live,
> add it to `SCRIPT_REFUSED` with what you saw

Checked against the real output of the spec-v1927 run: four lines, four classified as hand-examined,
none unexamined.

Two tests keep the record honest. Every entry must still be a link some tile cites, so the list
cannot accumulate URLs the catalog has moved on from, and every note must start with the date it was
opened and actually say what came back — the same standard spec-v1924 set for a blocked source, where
a row with no stated reason is one nobody can check.

## Verification

Lint's 25 gates, the full unit suite, MCP tests, a11y, data:verify, sbom and build. The partition was
run against the previous sweep's real output rather than a fixture.
