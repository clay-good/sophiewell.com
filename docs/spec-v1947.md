# spec-v1947 — reset means reset, and an answered ask goes away

> Status: **SHIPPED**

Two defects found while verifying spec-v1946, both about a page not showing what its fields say.

## 1. "Reset to example" left the reader's other changes in place

The button re-applied the worked example's fields and touched nothing else. A field the example does
not set kept whatever the reader had put there, so "reset" could land on an answer the example never
gives. On the original Geneva score, ticking atelectasis and a raised hemidiaphragm (neither is in the
example) and pressing Reset still showed **16**; the example's answer is **14**.

Now every field the example does not cover goes back to how the page rendered it: a snapshot taken in
`app.js` right after render, before a record, a link or the example fills anything. A snapshot is used
instead of `defaultValue`, because some views set a field's starting value as a property (the MPPR
percent opens at 50), and `defaultValue` would have blanked it.

## 2. A blank-form ask stayed under the answer (26 tools)

On the first render, before the example fills anything, a tool like `zulewski` writes one long
paragraph: "Enter the age and answer all 12 items." The long-note pass (`lib/long-note.js`) took it
for the static explanation and lifted it out. When the example arrived the tool rebuilt its region, and
the pass correctly saw that the paragraph was not static, but then put it **back** into the rebuilt
region. The page opened on "4 of 13: intermediate suspicion" with the ask for all 12 items beneath it.

The undo now drops the paragraph when the region was rebuilt without it **and** it opens as an ask
("Enter", "Answer", "Choose", "Score all", "Record the", …). Without that second condition the first
version also dropped 14 real explanations (timi-stemi, tici, hf-stages-abcd, …) that some tools write
only in their blank-form branch.

| measured on every tool's first load (2,389) | lines removed | lines added |
|---|---|---|
| rebuilt region alone | 40 tools: 26 asks + 14 explanations lost | 0 |
| rebuilt region and an opening ask (shipped) | 26 tools, each its stale ask only | 0 |

## Proof

- Smoke test: Geneva, atelectasis and hemidiaphragm ticked (16) → Reset → both unticked, 14; MPPR
  percent 25 → Reset → 50.
- `long-note.test.js`: an ask hoisted on the first render does not come back after the fill. It fails
  on the old code.
- Reset sweep over every tool with an example: change every field, press Reset. Any remaining text
  differences are only an explanation shown folded before and unfolded after (same words).
