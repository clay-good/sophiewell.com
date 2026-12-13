# spec-v1969 — the tool pages' breadcrumb trails are ones Google can use

> Status: **SHIPPED**

A check of the 4,832 JSON-LD blocks on the built pages found every block parses and has its type. The one
failure: all 2,393 tool pages' `BreadcrumbList` had a middle step with no URL, the category (e.g. "Clinical
Scoring & Risk").

A category has no page, so it cannot carry a URL. An earlier change rightly removed a URL that pointed at a
dead route, and its comment called a name-only step valid schema.org. It is, but Google's breadcrumb rules
require `item` on every step except the last ("If the breadcrumb is the last item in the breadcrumb trail,
`item` is not required"). A trail needs only two steps.

The structured trail is now Home → tool. The visible breadcrumb on the page still shows the category as text.

Not changed: `/open-data/` carries no JSON-LD at all, which is a gap but not an error.

## Proof

- `static-pages-frame.spec.js` checks every structured breadcrumb on every built page: two or more steps,
  positions in order, a URL on all but the last. With the previous builder it fails on the tool pages.
