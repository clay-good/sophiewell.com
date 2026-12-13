# spec-v1959 — text contrast, measured

> Status: **SHIPPED**

Nothing checked color contrast. The static a11y lint (`scripts/a11y-check.mjs`) reads markup, and the
runtime sweep in `all-tools.spec.js` checks that every control has a name. A whole-catalog sweep measured
every line of text in the tool page against the first opaque background behind it, in both themes, against
WCAG AA: 4.5:1, or 3:1 for large text. It found two failures:

| text | where | before | token now |
|---|---|---|---|
| "Related tools" links | light theme, every tool page | 4.39:1 | `--accent-pop-text` (the token for accent text on a tinted surface) |
| the amber "MISSING: ..." completeness line | 5 tools, e.g. `breach-clock` | 2.61:1 light, 4.41:1 dark | `--sev-moderate-text` (the AA-checked severity text color) |

The same sweep after the change: no failures in either theme on any tool. Both now use design-system tokens
in place of a raw color (`docs/design.md`: shared component, then token).

## Proof

- `text-contrast.spec.js` (new): the same measurement on `breach-clock`, `bmi` and `geneva-original`, in
  both themes. On the previous `styles.css`, four of the six fail (breach-clock in both themes, the other
  two in light); all six pass now.
