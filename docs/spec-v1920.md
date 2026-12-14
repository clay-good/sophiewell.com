# spec-v1920 — The five absences, measured: four blocked, one for the owner

> Status: **SHIPPED (2026-12-09)**. No catalog change (2,393). Closes the queue
> [spec-v1918](spec-v1918.md) opened and [spec-v1919](spec-v1919.md) corrected, by testing each
> remaining absence for a source instead of assuming one.

## Four are blocked, and the searches are now on the record

Each was tested the way [spec-v1916](spec-v1916.md) established: is the original open, and failing
that, does any **open-access** paper **restate** the model? Citing a model, validating it, or
recalibrating it is not restating it.

| absence | what the open corpus holds |
|---|---|
| `score2-diabetes` | The 2023 original is not in PMC. Of 10 open papers naming it alongside a linear predictor or regression coefficients, none prints them. PMC13123577 **recalibrates the linear predictor** without ever stating it. |
| `ipss-m-mds` | **Built at [spec-v1994](spec-v1994.md)** from the authors' MIT-licensed R package. Was: needs the per-gene weights. No open paper reprints them; PMC12313991 builds **its own** Asian model instead of restating IPSS-M. |
| `p-mods` | Of 13 papers titled for pediatric multiple organ dysfunction, **none is open access** — including the PMC-indexed ones. |
| `westgard-multirule-three-level` | The open corpus carries the rule **names** as QC labels (PMC9195605 lists `1:3s/2of3:2s/3:1s/6:X`) without defining their semantics across three control levels. |

All four now carry the block **and the search that establishes it** in the probe's ledger, so the
next sweep does not re-dig them. This is the same disposition the four cardiovascular engines took at
[spec-v1915](spec-v1915.md), reached by the same test.

## The fifth is not blocked — it is a judgement call

`prior-auth-decoder` (spec-v24 §3.6.5) has a reachable CMS citation and no source problem at all. The
problem is where it would sit. Four live tiles already occupy its ground:

| live tile | what it answers |
|---|---|
| `medicare-ffs-pa-required` | whether prior authorization applies at all |
| `pa-turnaround` | the CMS-0057-F decision clock, standard and expedited |
| `x12-278-reader` | the 278 response, which carries the authorization status codes |
| `denial-next-step` | a reason code mapped to a next step, with the payer's appeal deadline |

The proposal is a patient-facing decoder of status labels — approved, denied, pending information,
peer-to-peer requested, appeal-eligible — giving the plain-language meaning and the next action. None
of the four is that tile. But built as specced it would mostly restate them, and the session that
would build it has already shipped two near-duplicates this week
([v1915](spec-v1915.md), [v1919](spec-v1919.md) caught the second before it landed).

**So it is held for an owner decision rather than built or dismissed**, with the overlap written down
so the decision can be made in one reading. A tool that is sourceable is not automatically a tool
worth adding.

## Why this is the end of the queue, not a pause in it

With these five dispositioned, every absence the alias sweep surfaced is accounted for: live under
another name, an item or component, not a tile at all, blocked with evidence, or waiting on a
judgement that is not mine to make. The eleven specs below SHIPPED remain blocked for the reasons
already recorded — licensing, a bot-checked publisher, a retracted or self-contradicting source, an
owner decision, or spec-v97 — and nothing in this queue changes that count.

## Verification

Lint's 25 gates, the full unit suite, MCP tests, a11y, data:verify, sbom and build. The probe reports
0 unjudged candidates and 119 name matches.
