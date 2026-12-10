# spec-v1939 — three reasons that said the finder could not see

> Status: **SHIPPED**

## First, a correction to spec-v1938

spec-v1938 reported that pushing a moved `note` into the band arm of
`probe-omitted-field-decides.mjs` "exempts **zero** rows", and concluded the band arm should not read the
note at all. That was measured on the four section counts, and it was wrong.

The band arm exempts **one** row: `osha-lead-airborne-pel-shift|olp-measured`, which sits in
`JUDGED_RULED_OUT` — and a judged row is not counted in the sections, so exempting it moves no number.
Its reason, in the file, reads: *"The ask is in the top-level note, which this probe skips."*

That is the spec-v1935 mistake exactly: **comparing the counts a probe prints is not comparing what it
reaches.** I wrote that sentence down two chunks ago and then measured by counts anyway, one chunk later.
The lesson evidently does not transfer by being written; what transfers is running the ledger with `--all`
and reading the `STALE-LEDGER` line, which is a step, not an insight.

## A reason whose content is the finder's own blindness

The useful find is a shape of stale reason the ledgers did not have a name for. Three judged rows across
three finders were judged **because the finder could not see** — not because the tile was right:

**`probe-half-guarded`**, on `osha-lead…:olp-measured` — "…the probe skips [the note] because a note is
usually standing prose; here it is the conditional ask, **and the probe cannot tell**".

**`probe-omitted-field-decides`**, on `osha-lead…|olp-measured` — "The ask is in the top-level note,
**which this probe skips**".

**`probe-blank-as-zero`**, on `era-balance|era-co` and `|era-pr` — the shared `AMOUNT` reason, "zero is
the ordinary reading of a blank line".

The first two name the limitation outright. `probe-half-guarded`'s is the sharpest: written in spec-v1788,
it diagnosed the exact gap spec-v1937 fixed, and sat in the ledger describing it for a year of probes.

Such a reason expires the moment the finder can see. It is not re-judged — it is **retired**, because the
row now exempts itself, and a reason that describes nothing reads as coverage.

So the three probes gained the spec-v1937 rule — read the top-level `note` when it **moved** — and the
reasons came out:

| Probe | Row count | Stale after the rule |
|---|---|---|
| `probe-half-guarded` | 0 → 0 | `osha-lead…:olp-measured` |
| `probe-omitted-field-decides` | 0, 0, 108, 5 → unchanged | `osha-lead…\|olp-measured` |
| `probe-blank-as-zero` | 0 → 0 | `era-balance\|era-co`, `\|era-pr` |

Every count stayed put, and three rows left three ledgers. The counts were never going to show this.

`era-balance`'s two are the one case where the tile turned out to deserve a *better* reason than it had:
with either adjustment group blank the note is "OUT OF BALANCE by $50.00 (billed exceeds paid +
adjustments — a posting line is missing). Do not post until…". The tile refuses the posting outright, which
is a stronger disclosure than "zero is the ordinary reading of a blank line". The baseline run had no stale
rows, so the attribution is measured and not assumed.

And the gate asked for the rest of the change, which is the part a count would also have missed: both
finders carry a `minJudged` floor, and the floor was counting the rows that left. `probe-half-guarded`
goes 13 → 12 and `probe-omitted-field-decides` 29 → 28. A floor may only be lowered for rows
`STALE-LEDGER` has proved **gone** rather than unread — that assertion is the whole licence, since a
drive that walked nothing would want the same edit. `probe-blank-as-zero`'s floor still passes at 41 and
is left where it is.

## `probe-note-lost-in-a-branch` is left alone, and this is the reason

It has no analogue for the rule. Its comparison holds **one field blank in every configuration** and asks
whether the tile owns the gap in some configurations and not others; there is no reading-with-the-field for
a note to have moved *from*. The right analogue would be the note of the `alt` reading it already computes
with a value supplied — available if a row ever demands it, and a different change from this one.

## A tile defect found by two probes disagreeing

`drg-payment|drg-cap`'s note moves too, and it is **not** exempted. That is the interesting part.

    key omitted : "…The capital standardized amount was not entered, so this is the OPERATING
                   base alone … the payment above is short by the capital share."
    field blank : "…Estimates the operating model only…"          <- the sentence is gone

The tile warns an API caller who omits the key that the payment is **short**, and says nothing to a browser
user who leaves the box empty. `lib/billing-v83.js` is not at fault — its `capitalStated` guard already
excludes `''`. The guard is unreachable through that surface: `makeToArgs` in `mcp/fields.js` turns a blank
number into `null` and then hands the `null` to the field's own `to` transform, and
`Math.round(null * 100)` is a stated **0**.

`to` was written for the enum→boolean and enum→number cases its comment names; 96 adapter fields now use it,
many for unit scaling, and applying it to a blank is unintended in all of them. That is a defect class, not
a defect, so it is **not** fixed here — it needs a sweep of which tiles change before one line moves in a
file every adapter goes through. It is the next chunk.

## Where things stand

`probe-omitted-item` 84 open / 20 judged. `probe-static-exemption` 939 exemptions, 0 resting on text that
was already there. Four finders now share one rule for the top-level note; the fifth has a recorded reason
not to.

## Checked

- The baseline stale set of every probe touched, captured **before** the change, because otherwise a
  pre-existing stale row would be attributed to this one. `probe-blank-as-zero` had none.
- `drg-payment`'s blank and omitted readings driven side by side, which is what showed the asymmetry; the
  60-character preview I first looked at could not tell them apart.
- The whole unit suite and all 51 ledgers.
