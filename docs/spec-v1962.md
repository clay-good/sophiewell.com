# spec-v1962 — the chosen option is visible in High Contrast mode

> Status: **SHIPPED**

In forced-colors mode (Windows High Contrast), the system replaces author colors. Three "this one is
chosen" states were marked by color and background alone, so they rendered exactly like their neighbors:

| state | how it was marked | in forced colors now |
|---|---|---|
| the chosen segment of a segmented control (e.g. the sex toggle on `metabolic-syndrome`) | accent text on a tint | the system's `Highlight`/`HighlightText`, opted out of forced colors (it holds only text) |
| the keyboard-highlighted search suggestion | a tertiary background | a 2px `Highlight` outline, which forced colors keeps |
| a pressed filter chip | accent text, tint, border color | the same outline |

## Proof

- `forced-colors-selected.spec.js` (new): under emulated forced colors, the chosen segment and the highlighted
  suggestion each look different from an unchosen one, comparing the background as seen (blended over the
  system Canvas), the text color and the outline. On the previous `styles.css` both read
  `255,255,255 | rgb(0, 0, 0) | no outline` for chosen and unchosen alike, so both fail; both pass now.
