# spec-v1963 — a printed tool page carries no buttons

> Status: **SHIPPED**

The print stylesheet hid a fixed list of controls (`#print-btn`, `#docx-btn`, the top bar, and so on). A sweep
of all 2,393 tools under print media found the rest still printing:

| control | tools |
|---|---|
| "Copy all", "Copy link" | every tool |
| "Copy results" | 2,061 |
| a file picker | 83 |
| "Copy result", "Build printable ...", "Look up", "Add line", "Remove", download buttons | a few each |

Print now hides every button in the page body, and the file picker, except two kinds that show what the reader
chose: a segmented option (`role=radio`) and a decision-tree option (`tetanus`, `rabies-pep`,
`bbp-exposure`). The sweep after the change finds only those.

## Proof

- `print-no-controls.spec.js` (new): under print media, three tools print no buttons, and a decision-tree
  option still prints. The three fail on the previous `styles.css`; the fourth passes on both.
