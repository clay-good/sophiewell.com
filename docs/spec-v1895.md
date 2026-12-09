# spec-v1895 — The file every sweep forgets

> Status: **SHIPPED (2026-12-09)**: `app.js` is 7,002 lines of reader-facing code, and only 5 of the 22
> directory-walking gates read it. The design-system rules now do. No defect was found — the point is that
> nothing was holding it.

## Where this came from

docs/spec-v1894.md found a finder that had swept `lib`, `views`, `mcp`, `css`, `scripts`, `test` and
`public` — and missed the largest source file in the repository, because `app.js` sits at the root and the
sweep walked directories. That is a shape worth checking rather than a one-off.

**22 gates walk a directory list. 5 name `app.js`.** The other 17 mostly should not: a probe about blank
coercions in compute libraries has no business in the browser shell. But three had subjects that plainly
reach it, so each was driven against `app.js` rather than assumed:

| Gate | Its rule | `app.js` |
|---|---|---|
| `probe-clause-no-test-renders` | an appended clause no test renders | **not applicable** — 11 string ternaries in 7,002 lines, and they are a link label, a plural agreement and a CSS class |
| `check-design-system` | no inline `style:`, no `.style.x =`, no per-view `<style>`, no hand-built status chip | **passes all four** — 0 hits each |
| `check-design-system` | file inputs on the shared dropzone card; status chips built with a label | **not applicable** — no `type: 'file'`, no `chip--status` |

So: **no defect.** Every rule that could apply was already satisfied.

## Why ship anything, then

Because that was luck, not a decision. `app.js` renders the hero search result, the audience chips and the
browse lists — exactly the markup those four rules exist to govern — and docs/design.md is the single visual
source of truth for it. It was out of scope only because the gate reads a directory and the file sits one
level up.

`check-design-system` now reads `views/*.js` **and** `app.js`: clean at 949 views + app.js, 40 file inputs,
43 status chips.

## Proved, not assumed

A scope extension that cannot fail has extended nothing, so: an inline `style:` was appended to `app.js`, and
the gate reported `app.js:7004 sets an inline style attribute`. The file was then restored byte-identical to
`HEAD` — `git diff --stat` empty — and the gate went back to clean.

## What was deliberately left

The other 17 gates were not widened. Each is scoped to the files its subject lives in, and widening a gate
to a file its rule does not govern is how a finder starts reporting correct code — the lesson of
docs/spec-v1890.md and docs/spec-v1893.md, twice over.

## Verification

20,421 unit tests, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build. One gate's scope widened;
no library file and no reader-facing file changed.
