# spec-v1967 — the sitemap lists every page the build makes

> Status: **SHIPPED**

Three checks of the built site:

| check | result |
|---|---|
| every internal `href`/`src` on the 2,413 built HTML pages resolves to a file in `dist/` or a redirect | clean |
| every app link (`/#<id>`) on them names a tool that exists | clean, 2,393 links |
| the sitemap and the built pages list the same URLs | one page missing: `/for/case-managers/` |

`build-sitemap.mjs` kept its own copy of the hub and topic lists, so that the sitemap would not depend on the
hub script having run first. The hub copy drifted. The case-managers hub was added in spec-v52 and is linked
from every other hub, but was never added to the copy, so search engines were never told about it.

The sitemap now reads `HUBS` from `build-hub-pages.mjs` and `TOPICS` from `scripts/lib/topics.mjs`, the maps
that build those pages. Importing either runs nothing (spec-v937 made the hub build run only as the entry
point), so the old ordering worry is gone.

## Proof

- `test/unit/sitemap-lists-every-page.test.js` (new): every hub and topic page is in the committed
  `sitemap.xml`. On the previous sitemap it names `/for/case-managers/`.
- `sitemap.xml` gains that one line and now holds 2,412 URLs, one per built page.
