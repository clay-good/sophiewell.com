# spec-v1946 — a shared link opens as it was shared

> Status: **SHIPPED**

Every tool page writes its fields into the address (`#tool&q=...`), and "Copy link" shares that. The
link holds what the sharer filled and leaves out what was blank or unticked. On arrival, the page
applied the link and then **topped up every other field from the worked example**, so the fields the
sharer had cleared came back filled with the example's values. Meanwhile the "These are example values"
hint was withheld, because a link's values are meant to be the sharer's own.

Found while verifying spec-v1945: a Geneva link with no PaO2 and prior VTE unticked opened at
PaO2 < 48.7 mmHg with prior VTE ticked, a score of **14** where the sharer saw **8**.

spec-v754 had already made this rule for a typed question ("a partly answered question stays partly
answered"). This spec extends it to links, in `app.js`:

| arriving with | before | now |
|---|---|---|
| no state (`#tool`) | worked example, with the hint | unchanged |
| a link with state | link values, then example values in every other field | link values only; blanks stay blank, unticked stays unticked |
| an inline-compute link (values in canonical units, no `-unit` keys) | the example run reset their unit selects | the same reset, applied to the link's own fields only |

Only keys naming one of the tile's own fields count. Moving straight from one tile to another, the first
tile's queued state writer can patch its keys onto the next route's hash. The first version of this
change read those as a shared link and skipped the example; `unit-toggle.spec.js` caught it.

## One test changed its expectation

`deep-link-round-trip.spec.js`: `claims-pct-medicare` keeps its claim lines in a textarea, and a textarea
never travels in a link (free text stays out of shared URLs). It "survived" its own link only because
the example refilled the lines, so it answered the example's claims in place of the sharer's. It now asks
for the lines, and the test accepts an ask, and only an ask, for a tile whose textarea arrived empty.

## Proof

- New smoke test: the Geneva link above opens with PaO2 blank, VTE unticked, score 8, no example hint.
- Unchanged and passing: canonical-unit inline-compute links (`#bmi&q=w=70;h=1.75` reads kg), explicit
  unit links (`w-unit=lb`), the bare example route, Reset to example, and the spec-v754 Wells test.
