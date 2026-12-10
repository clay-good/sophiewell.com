# spec-v1913 — What is actually left, and two specs that were already done

> Status: **SHIPPED (2026-12-09)**. spec-v1654 and spec-v204 corrected to SHIPPED, a false ledger row
> removed, and the remaining work separated into what is blocked and what is buildable.

## Two specs whose own ledger row said nothing was left

The gate pairs every spec below SHIPPED with a row saying what it still owes. Two of those rows said, in
as many words, that nothing was owed:

| spec | its row | why the status was stale |
|---|---|---|
| spec-v1654 | "Nothing." | Five programs shipped as spec-v1655 to spec-v1662, and the spec's own second correction **withdrew** its last two tools as duplicates — `screen-ppv-from-prior` of `fagan-post-test`, `total-error-vs-clia` of `sigma-metric`. Those two are the only absent names, and they were dropped, not deferred. |
| spec-v204 | "Nothing to build." | Its absent names are **cross-link references, not proposed tiles**. |

For spec-v204 the row explained two of them and I checked the third, because a row that accounts for "two of
three" is the shape that has been wrong all week. `calcium-correction` was unlisted; it sits in the
"Cross-links" line of §2.1 beside `corrected-calcium`, which is live. So all three are cross-links, the
row's reasoning covers it, and the spec now names all three rather than two.

## A ledger row that was false

`spec-v96`'s row claimed its six instruments are "named in prose, not as ids, so nothing here is checked
against the catalog."

Both halves are wrong. They are written as ids — `### 2.1 \`hamd\`` and so on — and all six are in the
catalog, shipped by this spec's own commit `f55a0e9d9`. The row was written while the extractor could not
see hyphen-free ids ([spec-v1905](spec-v1905.md)), so the invisible tools were explained away as prose.
That is the same move as the invented working name in [spec-v1908](spec-v1908.md): a gap nobody could
measure, filled with a reason nobody could check. The row is removed; the spec has been SHIPPED since
spec-v1905.

The ledger now balances exactly — **11 specs below SHIPPED, 11 rows, no spares.** It read 13 / 13 / 14.

## What the remaining 11 actually are

Six are blocked on something no amount of effort here moves, each with its evidence already recorded:

| spec | owed | why it cannot proceed |
|---|---|---|
| spec-v166 | `lithium-maintenance` | the 1973 nomogram table is on no readable page, and a readable replication found most patients dosed by it missed therapeutic levels (spec-v1862) |
| spec-v212 | `balad-2` | the source contradicts itself on which direction is worse (spec-v1907) |
| spec-v207 | `cahp-score`, `crash2-mortality` | coefficients sit behind a bot check (`academic.oup.com` answers 403) |
| spec-v208 | `pg-sga` | a licensed instrument |
| spec-v172 | ten of 69 | licensing review or a proprietary item set |
| spec-v150, spec-v162 | `crib-ii`, `gail-bcrat` and four more | licensing, or parked pending a request — an owner decision |

**Five tools in three specs carry no blocker at all.** *(CORRECTED by [spec-v1915](spec-v1915.md): all
five are blocked. The sweep below read spec TEXT, and a blocker in this repo lives in the lib —
spec-v1914 found seattle-hf deferred in a lib header, and spec-v1915 measured the open corpus and
found no paper restating the other three engines. Only arvc-risk was buildable, and it shipped. The
reading that follows was the method's failure, not a finding about the wave.)* `spec-v202` (`advance-cvd`, `seattle-hf`,
`ukpds-risk`), `spec-v203` (`garvan-fracture`) and `spec-v209` (`arvc-risk`) contain not one occurrence of
*held*, *parked*, *licensed* or a blocked-source note. They are published risk engines, and they are the
real remaining build work in this repo — not the tally, which is mostly blocked, and not another sweep.

That is the next chunk, and it is a build rather than a correction: each needs its coefficients transcribed
and reproduced from two open sources under [spec-v97](spec-v97.md), the rule that has already stopped
`balad-2` from shipping on a single ambiguous reading.

## Verification

Lint's 25 gates, with `check-spec-status` clean at 11/11/11. Plus 20,427 unit tests, 495 MCP tests, a11y,
data:verify, sbom, build.
