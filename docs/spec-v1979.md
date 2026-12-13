# spec-v1979 — data shards revalidate, so a refresh is not undone by the browser cache

> Status: **SHIPPED**

`_headers` cached `/data/*` (dataset manifests and shards) for a day, on the reasoning that the service worker
keys its copies to the pack version, `PACK`. A new deploy does start a new cache, but the worker fills it with
`fetch()`, both at install and on first use, and `fetch()` reads the browser's HTTP cache. So:

1. A reader loads a shard (say `data/asp-ndc/00002.json`), which the browser keeps for 24 hours.
2. A data refresh deploys a new version of that file and a new `PACK`.
3. Within those 24 hours, the worker builds the new pack cache, and the browser hands it the old shard.
4. The worker keeps the old shard under the new pack until the next deploy changes `PACK` again.

Meanwhile the manifest beside it could arrive fresh, showing the new edition date over old facts. Shard names
are fixed (`pcs.json`, `00002.json`), so nothing in the URL changes to bypass the cache.

`/data/*` now gets `Cache-Control: public, max-age=0, must-revalidate`, the rule `app.js` and `styles.css`
already use for the same reason. An unchanged file costs a 304.

Also: `lib/data.js` explained its content-type check by "Cloudflare's SPA fallback returns index.html", which
spec-v1978 ended. The check stays; the comment now says why without that claim.

## Proof

`test/unit/data-cache-headers.test.js`: the `/data/*` rule revalidates and sets no lifetime. It fails on the
previous `_headers`.
