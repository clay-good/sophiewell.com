# spec-v1931 — The instrument was the defect, four times over

> Status: **SHIPPED (2026-12-10)**. Three catalog fixes, one re-credited source, five judged rows,
> six defects fixed in the probe itself, and fourteen tests. No catalog change (2,393).
> Extends [spec-v1916](spec-v1916.md), whose probe this is.

## What this was meant to settle

spec-v1916 built a probe for one question: a tile that sets `sourceQuoted: true` is **claiming** its
interpretation bands are its source's words, not the house's. Does the cited paper actually print the
numbers in the bands?

It could read **three tiles**. Its CHANGELOG entry said it "found no mistakes," which was true and
nearly worthless: three tiles is not a sweep, and the claim surface is 1,120 tiles.

## Reach: 3 → 102

Europe PMC will resolve a DOI or a PMID to a PMC id, which is what the catalog's citation links
mostly are. Resolving them in batches lifted the readable set to **102 tiles** with full text in
hand, from 1,120 making the claim.

The reach line reports the whole population and every way a tile leaves the sample — unasked,
not-in-full-text, abstract-only, out of scope — because a reach line measured as the sample is met by
a run that examined nothing.

## Then eleven findings, and not one of them was a tile at first

The eleven the first extended run produced were **the probe's fault, four times over**:

| defect | what it did |
|---|---|
| notation | demanded `1000` of a paper printing "1,000", `3.0` of one printing "3", and missed Lancet's middle-dot `3·0` |
| extraction | cut `617` out of "JAK2 **V617F**", `157` out of "U2AF1 **Q157**", `160` off the tail of "12,**160** adults" |
| throttling as absence | `catch {}` recorded Europe PMC's rate limiter as a missing source; reach read 70, then 21, over identical candidates |
| the wrong document | fetched `citationUrl` when the bands are quoted from the **other** work the citation names |

Two more surfaced on the confirming run, which is the argument for running one:

| defect | what it did |
|---|---|
| spaced thousands | reported `mcmahon-rhabdo` for stating 40,000, where JAMA prints the score's own CPK term as "**40 000** U/L" — six times, the score's table row included |
| staleness on an unread paper | declared the `cssrs` judgement stale — "the source now contains every band number: drop this row" — for a paper it had not opened |

That second one is the day's error in its most expensive direction. Staleness was measured on the
set of tiles whose citation key **resolved** to a PMC id, not the set whose full text the run
actually held; 762 candidates resolve and then have no full text to fetch. The row it moved to
delete was true: that paper contains no `988` anywhere. A finder that can quietly retract a
judgement is worse than one that over-reports, because over-reporting gets read.

That last one has two shapes, and only the first was fixed in the first pass. A tile's
`sourceCitation` may name a second authority (`meld-childpugh` → Kamath 2001, while its link resolves
to MELD 3.0). But a **band** may credit its own figures inline — scai-shock's column is "Jentzer 2019
Mayo CICU in-hospital mortality", plr's interval is "measured in 12,160 adults (Lee 2018)" — and
because this repo's practice is to credit **both** works in `citation`, the second name is right
there in the citation string, so "does the sourceCitation name someone the citation does not?"
answers no. The question had to be asked of the band.

A scope rule is dangerous in exactly the way a finder is. The first version of this one read any run
of capitals as a second authority and ruled **309 tiles** out of scope — `bard-score` "declaring
BARD", `lvh-criteria` "declaring ECG" — which would have reported a clean sweep over a third of the
claim surface. Two smaller versions of the same error are pinned by tests: `berlin-ards` credits
"Berlin 2012", which **is** the fetched paper (Ranieri 2012) under the name of the city it was
written in; `ishlt-rejection` credits "From 1990", a sentence that begins "From 1990 onward."

## And then three tiles really were wrong

| tile | the band said | the paper says |
|---|---|---|
| `compass-cat` | "≈ 2.3% vs ≈ 6.3–13.3%" | "VTE rates of **1.7% and 13.3%**"; `2.3` is an odds ratio elsewhere, `6.3` is absent |
| `cpsss` | "about 70%/87% for occlusion in external validation" | no **70** anywhere; its own figures are 89%/73% derivation, 92%/51% validation |
| `vacs-index` | "anchor: score 0 ~1.8%, score 164 ~> 85.8%" | **2.8%** below score 10, **55%** at 60+; `164` is only the theoretical maximum |

`vacs-index` is the one to remember. Its lib comment read: *"Only two mortality anchors are published
(score 0 ~1.8%, score 164 ~>85.8%) … NO per-band lookup exists, so none is fabricated."* The
disclaimer was doing real work — it told a reader these figures had been handled carefully — and it
was attached to two numbers Tate 2013 does not contain. **A note asserting its own rigor is still a
claim about the outside world, and it goes stale like any other.**

`prostate-health-index` needed no change to its cut-points. Its lib has always said "Beckman Coulter
reference ranges", and only the tile's `sourceCitation` compressed that to Catalona 2011, which
reports over 0–24.9 / 25.0–34.9 / 35.0–54.9 rather than the cleared assay's 0–26.9 / 27.0–35.9 /
36.0–54.9. The tile now says what its own lib said, and records the paper's different ranges, so a
reader who looks up the one paper named can see why the numbers differ.

`effective-osmolality` was the fourth: it claimed "Reference ~275-295 mOsm/kg" as its source's, and
`275` appears **zero** times in Kitabchi 2009 (both `295` hits are reference-list debris). Its
citation now says the interval is standard laboratory physiology the paper does not print.

Five rows are judged rather than fixed, each with the reason written where the next person will read
it: `cssrs` (988 is the Lifeline's phone number — a name, not a cut-point, and Posner 2011 predates
the code by eleven years), `spina-gt` and `spina-gd` (6901 and 601 are the paper's binding equations
**evaluated** at the paper's own constants), `4peps` (1000 ng/mL is the paper's 1.0 μg/mL in the
units a US lab reports, flagged "i.e."), and `meld-na` (the operational OPTN/UNOS form).

## A check that needs the network stays out of CI

spec-v1926 set this rule after a network check of mine reddened main. A second instance was already
in the tree: `finder-ledgers` runs this probe, so CI was asking a publisher on every push. The probe
now does no network work under `CI`, and both affected tests **skip out loud** rather than passing
quietly — a skip reported as a pass is the same lie as a reach line measured as the sample.

## Verification

Fourteen new tests pin the notation rules, the number extractor, both scope rules, and the set
staleness is measured on — including that a genuinely absent figure is still reported absent, that a
score's own acronym is not a second source, and that the spaced form is still a bound rather than a
wildcard. Lint's 25 gates, the full unit suite, MCP tests, a11y, data:verify, sbom and build. The
probe's findings were driven to zero against real full text, not fixtures.
