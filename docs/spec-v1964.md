# spec-v1964 — a page printed from the dark theme is readable

> Status: **SHIPPED**

The print rules set a white page and black body text, but every line colored from a theme token kept the
active theme's color. The dark theme is the default, so a tool printed from it put near-white text on white
paper. A sweep of all 2,393 tools under print media from the dark theme found 68 kinds of text under AA, with
field labels, answer values and band labels at 1.00:1.

| change | where |
|---|---|
| Print in the light theme: `beforeprint` switches `data-theme` to light, `afterprint` restores the reader's theme | `theme.js`, next to the existing open-every-fold-for-print handler, so the pre-rendered `/tools/<id>/` pages get it too |
| The citation and source links take `--accent-pop-text`, as the related links did in spec-v1959; `--accent-pop-strong` measured 4.39:1 on that panel in the light theme | `styles.css` |

The citation links were missed by spec-v1959's screen sweep because they sit in a closed fold, and print opens
every fold. After the change, the print sweep from the dark theme finds nothing, and so does a screen sweep in
both themes with every fold open.

## Proof

- `text-contrast.spec.js` now also prints three pages from the dark theme and checks that afterwards the
  theme is dark again. All three print cases fail on the previous files. With only the `theme.js` change
  they still fail, on the citation link.
