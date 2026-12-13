# spec-v1976 — every page has a complete link preview

> Status: **SHIPPED**

A link shared in a chat or social app is previewed from the page's Open Graph and `twitter:` tags. The tool,
hub and topic pages carried the full set. Four hand-written pages did not:

| page | before | after |
|---|---|---|
| `/tools/` | no preview tags; title named the brand twice ("… on Sophie Well · Sophie Well") | full set; brand once |
| `/topics/` | no preview tags | full set |
| `/commitments/` | a large-image card with no image | full set |
| `/open-data/` | no `twitter:` tags, no image | full set |

`scripts/lib/social-meta.mjs` writes one complete set (title, description, URL, the 1200×630 image and its
alt text, the card type), and all four builders call it. The image is the home card, the site's own.

## Proof

`static-pages-frame.spec.js`: every built page carries each preview tag exactly once, and no title names the
brand twice. With the previous builders it fails on all four pages.
