# spec-v1981 — a link to a tool that does not exist says so and searches for it

> Status: **SHIPPED**

The app routes on the `#hash`. A hash naming no tool (a typo, a guessed id, or an uncached `/tools/<x>/` that
the service worker sends to the app offline as `#<x>`) showed the home page, with nothing to say the link was
wrong. Retired ids already redirect (spec-v1643), and ids removed in spec-v29 already get a note. This covers
everything else.

The app now puts a one-line note above the home page, "No tool lives at #<id>. The closest matches are
below.", and fills the home search with the id's words (hyphens and underscores become spaces). It fires the
box's own `input` event, so the matches come from the same search as typing:

| link | first match |
|---|---|
| `#chads-vasc` | CHA2DS2-VASc |
| `#wells-dvtt` | Wells DVT and Caprini VTE Risk |
| `#creatinine_clearance` | Cockcroft-Gault Creatinine Clearance |

Focus is not moved. The note uses the existing `deprecation-notice` style outside any live region, like the
removed-tool note. A `#/` route (`#/records`, `#/intake`) is not a tool id, and neither is any id an element
on the page already has.

`scripts/check-test-tile-ids.mjs` fails any test that visits an id that is not a live tile. A test that visits
an unknown id on purpose now declares it in a new `UNKNOWN_ID_TESTS` set, as `file:id` pairs like the existing
`ALIAS_TESTS`, so an invented id is excused only where it is declared, and never excuses a retired one.

## Proof

`test/integration/unknown-tool-hash.spec.js`: `#chads-vasc` shows the note, fills the search, lists
CHA2DS2-VASc first, and leaves focus alone (fails on the previous `app.js`); a retired id still redirects and a
`#/` route gets no note. `check-test-tile-ids.test.js` covers the new opt-out: per file and id, and not for a
retired id.
