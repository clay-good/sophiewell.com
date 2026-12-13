# spec-v1968 — every page's share image is drawn

> Status: **SHIPPED**

spec-v1967 found the sitemap's private copy of the hub list missing `/for/case-managers/`. A search for other
copies turned up one more: `build-og-images.mjs` drew share cards for five hubs. The case-managers page's
`og:image` named `/og/for/case-managers.png`, which was never drawn, so a link to the page shared anywhere
showed a broken preview.

The card builder now takes the list of pages from `HUBS` (`build-hub-pages.mjs`) and `TOPICS`
(`scripts/lib/topics.mjs`). The existing cards keep their names. A page without a name gets its own title.
Case managers gets "Case Manager & UM Tools", which the card cuts off like the others ("MEDICAL BILLING &
CODING...").

## Proof

- `static-pages-frame.spec.js` now reads every built page's `og:image` and requires the file. With the card
  removed it names `dist/for/case-managers/index.html -> /og/for/case-managers.png`.
- The build draws 6 hub cards, up from 5.
