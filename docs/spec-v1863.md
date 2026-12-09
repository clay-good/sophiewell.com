# spec-v1863 — A cross-link read as a build task, and one argument read two ways

> Status: **SHIPPED (2026-12-08)**: `spec-v204`'s row named two tools that the spec never proposed — they are
> cross-links inside one tool's own section — and the search's edit-distance fallback crashed on a synonym
> table its sibling reads as empty.

## `spec-v204` proposed neither of them

The row read: *"estimated-blood-volume and transfusion-volume; both quantities are already computed and
printed inside max-allowable-blood-loss and peds-transfusion-volume."* True in substance, and still the wrong
shape: those two names appear **once each**, on the last line of §2.3, the section for the tool that shipped:

> Cross-links `estimated-blood-volume`, `transfusion-volume`.

`check-spec-status.mjs` reads every backticked kebab id in a spec as a tool the spec names, which is right
almost everywhere — specs cross-link tools that exist — and wrong here, where the cross-link is a wish. The
quantities themselves are both printed by tools in the catalog:

| The name | What prints it |
|---|---|
| `estimated-blood-volume` | `ebv-mabl` returns `ebv` — 5,250 mL in its own worked example — beside `mabl` |
| `transfusion-volume` | `peds-transfusion-volume` returns a transfusion volume |

No spec proposes an adult transfusion-volume tool, so the row now says there is nothing to build, and why the
gate still counts the spec open.

Found while checking whether a reader can reach the quantity by its own name. They can:
`resolvePromptRanked('estimated blood volume', …)` puts `ebv-mabl` first on a name-token match.

## One argument, read two ways

That check crashed:

```
TypeError: (synonyms || []) is not iterable
    at synonymEditFallback (lib/prompt.js:272)
    at resolvePromptRanked (lib/prompt.js:598)
```

`matchSynonym` in `lib/synonyms.js` reads the same argument first and treats anything that is not an array as
an empty table (`Array.isArray(entries) ? entries : []`). The edit-distance fallback wrote `synonyms || []`,
which throws on the shape `data/synonyms.json` actually has on disk — `{ version, note, entries }`. A caller
that passed the file instead of its `entries` got three passes of ranking and then a crash, and only on the
queries that travel furthest: the ones that miss the synonym table and the token ranker.

`app.js` passes `SYNONYM_ENTRIES`, an array, so no reader has hit it. It is still one rule written twice with
only one of the two forgiving, which is the vein `lib/num.js` exists to close.

## Verification

- `test/unit/synonyms.test.js` pins both readings against the on-disk shape, `null`, `undefined`, a string and
  a number: `matchSynonym` returns null and neither `resolvePrompt` nor `resolvePromptRanked` throws.
- `node scripts/check-spec-status.mjs` is clean.
