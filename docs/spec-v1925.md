# spec-v1925 — The citation sweep had quietly stopped covering the catalog

> Status: **SHIPPED (2026-12-09)**. One rule corrected, one real defect fixed, one watermark added.
> No catalog change (2,393).

## A sentence that outlived its evidence

`scripts/check-citation-agreement.mjs` answers the question that matters most about a source link:
not "does it resolve?" but **"does it open the paper the citation names?"** At spec-v945 it found 61
links opening a different paper — `pipkin-femoral-head` opened an elbow electromyography study. By
spec-v968 the frozen list was empty, and the file said so: *every link in the catalog now opens the
paper its citation names*.

That sentence was written when the catalog had **1,627 links**. It has **2,824** today. The sweep
needs Crossref and is deliberately kept out of `npm run lint`, so nothing re-ran it and nothing
noticed that its silence had stopped covering a third of the catalog. The test beside it pins the
*rule* offline; it never re-asks the question.

So it was re-asked. It failed, with four tiles.

## All four were the gate's fault

`hypoglycemia-level`, `collin-rc`, `cognard-davf` and `aminoglycoside` each carry several source
links — a primary paper plus supporting ones — and **every link carries a `label` naming its own
paper**: `Collin 2014`, `Ladermann 2016`, `Cognard 1995`, `Sim 2022 (types and risk)`. The gate
ignored those labels and compared every link to the tile's one citation string, so a supporting
source was *guaranteed* to disagree with it. In each case the gate's own complaint quoted the value
the label already declared: `author Alagiakrishnan` against a label reading "Alagiakrishnan 2026".

A labelled link is its own citation, so it is now judged by its label. That is also **stricter** for
the other 276 multi-link tiles: previously, a citation naming two papers let either link pass
against either name.

## The label needed its own rule, not the citation's

Passing the label into the existing rule traded four false positives for eleven, which is its own
lesson. A label is three or four words, so:

| the citation rule assumes | a label gives |
|---|---|
| a page to compare | none — so `page` was a *free* disagreement, turning two-of-three into "one mismatch is enough" |
| a person's surname | often an organisation: `CDC CAUTI 2009`, `ERC 2021`, `INS 2006`, `ASH/ISTH 2024, Table 9` |
| the year of the work | sometimes a **reprint** year on purpose: `Du Bois 1916 (reprint)` opens a 1989 reprint |

`labelDisagreements()` therefore drops the page, skips the author test for an all-caps acronym,
exempts a label that says "reprint", and still needs two signals to fail. All 1,675 resolvable links
pass under it.

## One real defect, found by looking past the threshold

`albi-plt` labelled its second link **"Lee 2018"**. That link opens *Gastrointest Endosc*
2018;88(2):230-239.e2 — the right paper — whose first author is **Chen PH**; Lee FY is tenth of
eleven authors. The tile's citation also read "Chen RC, et al." for it, which is the first author of
its *other* source, the 2017 *J Viral Hepat* paper. Both are now corrected to Chen PH.

A single author mismatch stays below the failure threshold, because author order in the indexes is
not reliable enough to fail on — `wells-pe-geneva` has Crossref listing Anderson ahead of Wells. But
it is now **reported** as a watch list, which is how this one was found.

## The watermark

`LAST_SWEEP` records what the sweep covered and when: 1,677 resolvable links on 2026-12-09. The test
fails when the catalog outgrows it by more than `MAX_UNSWEPT = 85`, with a message that says what the
failure means — *not* that a link is wrong, but that **nobody has asked yet**. Ten minutes of
Crossref every eighty-odd new links; a third of the catalog drifting unasked is the alternative.

## Verification

Lint's 25 gates, the full unit suite, MCP tests, a11y, data:verify, sbom and build. The sweep itself:
1,675 links checked, 0 disagreements, 2 on the watch list.
