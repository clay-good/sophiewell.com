# spec-v1948 — the same sentences, once

> Status: **SHIPPED**

A sweep of every tool's first load counted sentences of 40+ characters that appear more than once on
the page. **236 tools** repeated at least one. Two causes covered most of them.

## 1. 60 pharmacy tools printed their whole result twice

The libraries of the v1636–v1639 pharmacy program return `notes` (a list) and `note` (the same list
joined into one string, for an agent reading one field over MCP). The four views printed both: the list,
then a paragraph saying every line of it again. That paragraph was then long enough to be lifted out as
the "explanation" and folded, so the result also appeared above the answer under "More detail".

The views now skip `note` when it is exactly `notes` joined. A note that says something else still prints.

## 2. Notes lifted above the answer kept their repeats

`dropRestatedSentences` removes, from a long note inside the answer region, whole sentences already
shown elsewhere on the page. It never reached a note `hoistIntroNote` had already moved out of the
region. `zulewski`'s note joins the tool's six field notes for agents, so all six appeared twice: next
to their fields, and again in the "More detail" fold. The same trim now runs on the note as it is lifted
(never its first sentence; the untrimmed text is kept so an undo restores the note whole).

A picklist's options no longer count as "shown". A field's paragraph contains its select, and reading
it as on-screen text dropped a note's list of grades (`baden-walker`, `larsen-ra`, `sun-ac-flare` and
10 more lost theirs in the first version of this change) because the closed dropdown held the same
words.

One more fix in the same pass. `foldRestatedNote` can wrap a hoisted blank-form prompt in a fold of its
own, since a prompt paraphrases the lede above it. When spec-v1947's undo then removed the prompt, the fold
was left holding only "More detail" (`heffner` opened with an empty one). The undo now removes a fold it
emptied.

| measured on every tool's first load | tools repeating a sentence | sentences gone from the page |
|---|---|---|
| before | 236 | — |
| after | 120 | 0 |

The 120 left are mostly a short "This applies published criteria… It does not diagnose…" line in the
answer region that the page's own "Decision support" note also carries. That is editorial, and out of
scope here.

## Proof

- `long-note.test.js`: the hoisted note loses what the page already says and keeps its lede and its
  own sentences; a select's options are not counted. Both fail on the previous code.
- `long-note.test.js`: no empty fold after the undo (fails without the fix).
- `intro-note.spec.js`: the late-hoist check now asserts the folded explanation sits directly under the
  answer and that no fold is empty, instead of a fold over 1,000 characters (the trim shortens a correct
  fold). With the hoist's retry disabled, all 6 of its tools fail.
- Catalog sweep, before and after: every sentence on every first-loaded page is still on that page.
