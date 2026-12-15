# spec-v2014 — the shared stylesheet: undefined tokens, contrast on tinted surfaces, dead rules

> Status: **SHIPPED**

An audit of `styles.css` against `docs/design.md`, with every ratio computed from the token values.

## Defects fixed

| What was wrong | Fix |
|---|---|
| Five rules on the static tool and hub pages read `var(--border-primary)`, which is never defined. A `border` shorthand that reads an undefined property is dropped whole, so the "Open the tool" button, the related-tool cards, the hub tool cards, the hub group rule and the "other hubs" box drew no border, and their hover state changed the color of a border that was not there. | `var(--border)` |
| The on-device OCR button (`.pa-ocr-btn`, prior-auth linter) read `var(--text, inherit)` and `var(--bg, #fff)`. Neither exists, so in the dark theme it was white text on a white button (1:1). | The two lines are gone; the shared `button` rule colors it. |
| The critical status chip, as it renders (its red tint over the answer card's teal tint), was 3.86:1 dark and 4.47:1 light, under AA. The earlier measurement left out the answer tint. | `--sev-critical-text` #fca5a5 dark (5.07), #991b1b light (5.75). |
| The light focus ring `#4d90fe` was 2.84:1 on the card and 2.50:1 on a field, under the 3:1 a focus indicator needs. | Light `--focus-ring` #2563eb (4.70, 4.15). Dark is unchanged (5.58). |
| `.ask-go` ("Finish" on the ask card) and `.ti-ask` (the /tools ask button) print the page color on `--accent-pop`: 3.74:1 in light. | Light theme rests on `--accent-pop-strong` (5.47) and darkens on hover (7.58). |
| The "Copied" flash on every tool's copy buttons put teal text on the teal tint over the meta panel: 3.96 light, 4.33 dark. | The text keeps `--text-primary`; the tint and border carry the flash. |
| The pressed filter chip used the same `-strong` on tint pairing (4.45 light). Not yet used by any view. | `--accent-pop-text` (6.17), as the segmented control already does. |
| Raw hex on the lab-result, prior-auth rule and flagged-row bars. The amber and orange bars were 1.57:1 and 1.96:1 on the light card; none followed the theme. | Severity tokens (low, moderate, high, critical). The band word beside each is still the signal. |
| `.table-scroll` focus drew `--accent` (white or black), not the focus ring. Two rules read `var(--mono)` (undefined) and two hard-coded a mono stack. | `--focus-ring`; `--font-mono`. |
| Footer badges lift and the credit heart scales on hover with reduced motion on (the global rule only stops transitions). | Transforms removed under `prefers-reduced-motion`. |
| The input chip (one dropped file) showed a pointer cursor though only its remove button acts. | `cursor: default` on the chip. |

## Dead rules removed

Each was checked against every emitter (views, lib, app.js, mcp, scripts, index.html, the static page builders,
and template strings that build class names): `.topbar-spacer`, `.content.is-empty`, `.back-link`, `.tool-input`,
`.tool-output`, `.tool-sources`, `.doc-body`, `.result-list`, `.result-card`, `.tool-example-lede` with
`.tel-label`/`.tel-hint`, `.decode-summary`, `#decode-btn`, and the unused `fadeInDown`, `fadeIn` and `float`
keyframes. `design.md` no longer lists `.result-card`/`.result-list` as shipped.

Kept, though nothing emits them yet, because `design.md` §5 commits to them: `.chip--filter`, `.chip--assist`,
`.skeleton`, `.progress`, `.empty-state`, `.field-error`. The doc now says so.

## Proof

`test/unit/design-tokens.test.js` reads the token values from `styles.css`. It checks that every `var(--x)` is
defined, and it composites each translucent surface the way it renders before it measures. Against the old
stylesheet, 7 of its 23 tests fail. All pass now.

## Reported, not changed

- Field borders (`--border`, `--border-light`) are 1.3 to 1.8:1 against the card in both themes. The field fill
  helps to set the field apart, but it is not 3:1 either. Fixing that changes every input, so it is a
  design decision for the owner.
- `.pa-rule[data-status="error"]` (#7a4fa0, 2.86:1 dark) and `.pa-finding[data-severity="info"]` (#4d8fcc) have no
  severity token to map to.
- `text-contrast.spec.js` measures against the first opaque background, so it cannot see text on a tint. The new
  unit test covers the token pairs, but not every rule.
