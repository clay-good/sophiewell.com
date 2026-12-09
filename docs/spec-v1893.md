# spec-v1893 — The audience that cannot change an answer

> Status: **SHIPPED (2026-12-09)**: the ~33 specs docs/spec-v1892.md could not judge, asked a second way.
> The question itself turned out not to be askable — and following its false positives found a feature that
> has never once run.

## The question that is not askable

spec-v1892 could not judge ~33 infrastructure specs, because their backticked tokens are not tool ids. So
ask the other question: **does the mechanism a spec names still exist anywhere in the repo?** 143 mechanisms
across 37 specs; **126 resolve, 17 do not** — and **all 17 are correct documents**, in five shapes:

| Shape | Count | Example |
|---|---|---|
| An `Audiences:` entry — who a tool is *for* | 11 | `practice-managers`, `front-desk`, `surgical-billing` |
| The spec **declining** the thing | 2 | spec-v73: "**No** `prefers-contrast` / `forced-colors` handling — a separate concern" |
| A name the spec records as **retired** | 1 | spec-v72: "a class retired in the spec-v9 rename; no live element has carried `example-btn` since" |
| An external **OpenSpec change** name | 3 | `calculator-units`, `us-imperial-unit-defaults`, `mcp-find-calculator` |
| Something the spec's own table marks **gone** | 1 | spec-v75: `hospital-prices` — "**gone** … 404 on install" |

A spec legitimately names things that do not exist: audiences, things it refuses to do, things it records as
retired or gone, and other documents' change names. Separating those from a genuine claim needs the sentence
read for polarity — the prose parsing that failed three times in docs/spec-v1890.md. **The finder was
deleted, and the question is pinned closed: it has no robust form at this grain.** A gate that cries wolf
about a correct document is worse than no gate.

## What the false positives led to

Eleven of the 17 were audience names, and audiences are not prose — `lib/prompt.js` reads `tile.audiences`.
That made a metadata-grain question available, and it had an answer:

**The audience cannot change a single answer, anywhere.** It is carried in the URL
(`lib/hash.js`, `DEFAULT_AUDIENCE = 'nurse'`), threaded through `resolvePrompt`, `rankTilesAll` and
`matchSynonym`, and scored in two separate rubrics. Both are inert:

| Rubric | Why it never fires | Driven |
|---|---|---|
| `lib/prompt.js` `audienceAligned +2` / `audienceMisaligned -2` | **0 of 2,348** tiles declare `audiences`, so `doc.audiences` is always `[]`: the `includes` is always false and the `else if (doc.audiences.length)` never runs | 6 queries × 5 audiences → **0 of 30** moved |
| `lib/synonyms.js` `+50` match / `-25` mismatch | all 1,266 entries carry an audience, but each of **6,283 phrases is owned by exactly one**, so there is never a second entry to reorder against | 400 phrases × 3 audiences → **0 of 400** moved |

And the mechanism behind the second is a disagreement between two vocabularies: the URL's default is
`nurse`, while the synonym data knows only `patients`, `clinicians` and `billers`. **Under the default
audience every entry mismatches and takes the same −25** — and a uniform penalty reorders nothing.

## What this does not do

It does not pick a vocabulary. Which audiences exist, and whether `nurse` should be one of them, is a product
decision and not this session's to make. Nor is the dead rubric deleted: it is noticed, recorded, and left
where its owner can decide.

`test/unit/audience-is-inert.test.js` pins all three measurements as the **current** state, not a good one.
The day a tile declares `audiences`, a phrase is claimed by two audiences, or `nurse` enters the data, one of
those assertions fails — and whoever did it gets to decide what the ±2 and the +50/−25 should then do,
instead of discovering years later that neither ever ran.

## Verification

20,421 unit tests, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build. One test added, one probe
deleted; no library file changed.
