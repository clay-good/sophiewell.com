# spec-v1839 — The review date that passed in the night

> Status: **SHIPPED (2026-12-01)**: the Medicare Coverage Database articles are refreshed to the
> November 23, 2026 weekly edition, so `lcd-diagnosis-check` answers again and `check-mcp-catalog` is
> green. The catalog stays 2,390.

## One date, one red tree

`data/mcd-articles` carried `expiresOn: 2026-11-30`. On November 30 `datasetStatus` still read it as
current — the comparison is `today > expiresOn`, and on the day itself the difference is zero. At midnight
on December 1 the difference became one day, the dataset read as `expired`, and `loadArticles` began
returning `{ expired: true }` instead of the article records.

That is by design: expired coverage data asks the reader to check the live Medicare Coverage Database
rather than answer from a stale copy. But the worked example for `lcd-diagnosis-check` runs through the
same path, so `check-mcp-catalog` found an example that no longer computes and failed the lint chain. The
last green push (spec-v1838, November 30) predated the expiry; nothing in the tree changed, only the clock.

## The refresh

`node scripts/data/run.mjs --dataset mcd-articles` fetched the CMS weekly export again. Its own
`update_period` table names the edition, and the builder sets `expiresOn` to the edition date plus two
weeks:

| | Before | After |
|---|---|---|
| Source edition | 2026-11-16 weekly | 2026-11-23 weekly |
| Effective from | 2026-11-16 | 2026-11-23 |
| Expires on | 2026-11-30 | 2026-12-07 |
| Articles | 1,084 | 1,083 |

One article that lists HCPCS/CPT codes was retired between the two editions and dropped from the index and
its shard. No code the tool reads changed its covered or non-covered groups in a way the example depends
on; the example computes.

## What moved with the data

- `data/mcd-articles/` — manifest, index, and the shards that changed; three retired shards removed.
- `scripts/expected-hashes.json` — the new source hash, written by the run.
- `docs/data-sources.md` — regenerated so its edition and count match the manifest (`check-data-sources-doc`).

The SBOM does not track the data folder, so the refresh leaves `sbom.json` untouched.

## The weekly bot did not cover this

The open weekly-refresh PR (data/weekly-refresh) was cut on November 29 and does not touch `mcd-articles`,
so merging it would not have cleared the red. This refresh is independent of it and does not collide: the
two change different datasets.
