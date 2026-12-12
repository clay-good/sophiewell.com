# spec-v1950 — a rewritten note is not shown twice

> Status: **SHIPPED**

The TIMI risk score for STEMI opened showing the age as 70, the 30-day mortality band, and under them two
notes. One said "Age was left blank: it contributed 0 points and the mortality band is withheld."

That was the note from the blank form, before the example filled it. The long-note pass
(`lib/long-note.js`) lifts a tool's first long paragraph out of the answer region as its static
explanation. The example fill then rebuilt the region with the current version of the note. That version
is not an exact copy, so the pass undid the lift and put the old version back beside it. spec-v1947 made
the undo drop a paragraph that asks for input. This spec also drops one the tool has written again: the
rebuilt region holds a paragraph that opens with the same first sentence.

| measured on every tool's first load (2,389) | tools changed | sentences gone from the page |
|---|---|---|
| this change | 1 (`timi-stemi`) | 1: the stale "Age was left blank" line |

## Proof

- `long-note.test.js`: a hoisted note written again in another version is not restored. Fails on the
  previous code.
- Smoke test: `timi-stemi` loads without "Age was left blank" and with one "Points:" paragraph. Fails on
  the previous code.
