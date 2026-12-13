# spec-v1961 — the page follows the reader's text-size setting

> Status: **SHIPPED**

The root text size was a fixed `html { font-size: 17px }`, so the browser's own text-size setting did nothing:
a reader who chose "Very large" (a 24px default) still read 17px. It is now `106.25%`, which is 17px at the
browser's 16px default and 25.5px at 24px. Zoom worked before and still does.

That made a larger size reachable, and at 320px wide, 2,118 tools then scrolled sideways. The sweep was
`Page.setFontSizes` at 24px over every tool. Five causes:

| cause | fix |
|---|---|
| every field: `min-width: 12rem` beats `max-width: 100%`, since min-width wins a conflict | `min-width: min(12rem, 100%)` |
| the hidden select behind a segmented control took that min-width over `width: 1px` | `.visually-hidden { min-width: 0 }` |
| the breadcrumb, a flex item, could not be narrower than "(Polymyositis/Dermatomyositis)" | `min-width: 0; overflow-wrap: anywhere` |
| an answer line ("Precipitating/predisposing") | `#q-results li { overflow-wrap: break-word }` |
| a letter heading ("Redetermination") | `.printable h2 { overflow-wrap: break-word }` |

The sweep after the fix found none. At the default size nothing moves: 12rem is still narrower than the column.

## Proof

- `text-size-setting.spec.js` (new):
  - The root is 17px at the default and 25.5px at a 24px default.
  - One tool for each cause stays within 320px. Each of those five fails with only the root change applied.
