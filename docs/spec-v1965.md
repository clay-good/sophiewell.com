# spec-v1965 — the static pages keep to a phone screen and off its edges

> Status: **SHIPPED**

The contrast, text-spacing and text-size checks of spec-v1959 to spec-v1964 ran over the app. This round ran
them over the 2,410 pre-rendered pages in `dist/`: every `/tools/<id>/`, `/for/`, `/topics/`,
`/commitments/` and `/open-data/`.

**Contrast** (dark, light, and printed from dark): nothing.

**Layout:**

| what | where | fix |
|---|---|---|
| `.commitments-main` had no style rule at all, so on a phone every line ran flush to both screen edges | `/commitments/`, `/open-data/` | the same frame as a static tool page: 820px wide, centered, padded |
| at 320px under WCAG text spacing or a 24px browser default, the related-tools grid's bare `1fr` column could not be narrower than "(Polymyositis/Dermatomyositis)" | `/tools/iim-eular-acr-2017/`, `/tools/ishoo-angioedema/` | `minmax(0, 1fr)`, and the link wraps |
| a heading word ran past the screen at a 24px default | `/open-data/` | the new frame's padding and `overflow-wrap: break-word` |

A re-run sweep of all static pages in both modes found nothing.

## Proof

- `static-pages-frame.spec.js` (new): both pages keep their heading 8px or more from each edge at 320px, and
  four page-and-mode pairs stay within 320px. All six fail on the previous `styles.css`.
