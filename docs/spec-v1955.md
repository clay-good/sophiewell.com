# spec-v1955 — a note stays folded when a computed line grows long

> Status: **SHIPPED**

A tool's long explanation is lifted out of the answer region (the part a screen reader re-reads on every
change) and folded under "More detail" (`hoistIntroNote` in `lib/long-note.js`). On 32 tools, enough
edits put the whole explanation back inside the answer region for good, beside the first sentence still
shown above it. The explanation then read twice on screen and was announced on every later change.

`ottawa-copd` shows it. Its "Contributing: ..." line lists each point the score counts. With seven
boxes ticked, that line grows past the length that marks a paragraph as a long note. The render that grew
it also re-appended the explanation, and that copy was correctly dropped. But the count the region was
expected to settle at was still the one from the first render, which had no other long paragraph. The next
pass saw one long paragraph where none was expected, decided the explanation had never been static, and put
it back.

Now, whenever a re-appended copy is dropped, the expected count is reset to the long computed paragraphs
that render actually left.

| | tools whose answer after edits + Reset differed from their opening answer |
|---|---|
| before | 34 (33 of these, plus field-triage fixed in spec-v1954) |
| after | 2 (`lvh-criteria`, `ny-molst-checklist-router`), whose explanation changes wording with the inputs, so the hoist correctly stands down |

## Proof

- `long-note.test.js`: "hoistIntroNote stands when a computed line grows long beside it" fails on the
  previous `lib/long-note.js` and passes now.
- The edit-then-Reset sweep over every tool with an example: 34 differing before these two fixes, 2 after,
  none new.
