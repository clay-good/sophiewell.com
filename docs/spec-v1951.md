# spec-v1951 — after a reset, the hint says so

> Status: **SHIPPED**

Follows spec-v1947 (Reset to example resets the whole form).

The line under the answer, "These are example values. Replace them with your own.", changes to "N fields
below still hold example values, not yours" once the reader starts editing (spec-v1008). It only ever moved
that way:

| after | the hint said | now |
|---|---|---|
| one edit, then Reset to example | "6 fields below still hold example values, not yours. Replace them before reading the answer." | "These are example values. Replace them with your own." |
| every example field edited, then Reset | nothing: the hint had removed itself for good | "These are example values. Replace them with your own." |

"Not yours" was false after a reset: the whole form is the example again. Reset now takes the old hint
down (its edit listeners with it) and shows a fresh one once the example is back in, so counting starts
again from the first edit after it.

## Proof

- The spec-v1947 smoke test now also checks the hint after a reset, and after a reset that follows
  editing every example field. It fails on the previous `app.js`.
- Checked in the browser on the original Geneva score: one hint after each reset, and "5 fields below
  still hold example values" after the next single edit.
