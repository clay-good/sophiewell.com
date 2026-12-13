# spec-v1960 — text spacing does not push a tool off a phone screen

> Status: **SHIPPED**

WCAG 1.4.12 asks that a reader can raise line height to 1.5, letter spacing to 0.12em, word spacing to 0.16em
and paragraph spacing to 2em without losing content. Nothing tested it. A sweep of all 2,393 tools at 320px
wide under exactly that stylesheet found no clipped text, but five tools that scrolled sideways:

| tools | what overflowed | fix |
|---|---|---|
| `alvarado-pas`, `psi`, `steroid-equiv` | the result headline, written as an `h2`, did not wrap a word with no break ("(observation/imaging)", "methylprednisolone") | `#q-results > h2 { overflow-wrap: anywhere }`, as `#q-results > p` already had |
| `mgfa`, `heckerling-pneumonia` | the band pill sizes to its content, so it could not be narrower than its longest word | `overflow-wrap: anywhere` on `li.result-band` |

The sweep after the fix: none.

## Proof

- `text-spacing.spec.js` (new): the five tools at 320px with the WCAG stylesheet applied; all five fail on
  the previous `styles.css` and pass now.
