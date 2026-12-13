# spec-v1973 — a clamped example value keeps its bracketed detail

> Status: **SHIPPED**

The third clamp with the flaw fixed in spec-v1971 (search snippets) and spec-v1972 (hub and topic rows). A tool
page's Example table prints the option a reader would pick, cut to 72 characters. When the cut could not fall
inside brackets, it moved back to before them:

| tool | before | after |
|---|---|---|
| `fleischner-2017` | "High risk…" | "High risk (smoking, older age, upper lobe, spiculation, …)" |
| `deferoxamine-acute-iron` | "Intravenous…" | "Intravenous (the label: only in cardiovascular collapse, …)" |
| `us-antivenom-dose` | "A dose after initial control…" | "A dose after initial control (CroFab maintenance; …)" |

The option clamp now calls the shared `cutInsideBracket()`. That helper also cuts at a semicolon inside the
bracket, keeping the separator the text used. The shortest cut example value went from 10 characters to 49.

## Proof

- `static-pages-frame.spec.js`: no example value is cut to under 40 characters. With the previous builder it lists
  Fleischner, PIM3, deferoxamine, AOSpine sacral and Neer distal clavicle.
- `tile-line.test.js`: a bracket that lists with semicolons is cut at one and keeps it.
