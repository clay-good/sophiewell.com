# spec-v1936 — the one-word form of a gap already in the list

> Status: **SHIPPED**

spec-v1935 added a gap word and argued it was a synonym of four already there. This one is not a synonym
argument: `GAP_PHRASES` in `test/lib/asking-language.js` has matched **`not stated`** since spec-v1821, so
the gap `unstated` names was recognised all along. What was missing is its one-word form. `notStated` is
two camelCase segments and matches the phrase; `unstated` is one segment and matched nothing.

It is the widest of these words in the libraries — **115 occurrences across 20-odd files** — and every one
means the same thing. Most of them read `X is not stated` in the very next line of prose.

## Which is why it moves two rows, not a hundred

| Probe | Before | After |
|---|---|---|
| `probe-omitted-item` | 95 fields / 71 calculators | **93 / 70** |
| `probe-omitted-field-decides` | 0, 0, 108, 5 | unchanged |
| `probe-half-guarded` | 0 | 0 |
| `probe-static-exemption` | 0 rows, 930 text exemptions | 0 rows, 930 text exemptions |
| `finder-ledgers.test.js` | 51 pass | 51 pass, 0 stale |

The two are `cpis-vap` on the chest radiograph and the tracheal-aspirate culture. The other 113 uses were
never held up by the vocabulary, because they already say it in a sentence — and that is the honest reading
of a 115-occurrence word moving two rows.

The static-exemption row is the one that matters, as in spec-v1935: its **930** counts readings exempted on
*text*, and a key exemption is not a text exemption. It does not budge, which is how we know these two rows
are not resting on prose that was there before the field was dropped.

## Why `cpis-vap` is the one that needs the key

`lib/critcare-v112.js` builds `unstated` from the four graded components that fell through to 0, and puts
the disclosure sentence on the `floored` branch **only**:

    band: vap
      ? `CPIS ${total}/12: greater than 6 -- suggests ventilator-associated pneumonia.`
      : (floored
        ? `CPIS at least ${total}/12 on what was entered: ${unstated.join(', ')} is not stated, ...`

That is sound. The score is a non-negative sum, so an unstated component can only **add**; once the total is
past 6 the verdict cannot move, and the "at least" framing has nothing left to warn about. The tile drops
the sentence exactly where it stops mattering to the reader.

The structured `unstated` array is present on **both** branches. So the disclosure is unconditional and the
*prose* is conditional on the verdict — and the vocabulary was reading only the prose. A finder that reads
sentences will always mis-score a tile that speaks only when speaking changes something.

## This closes the vein

The useful part of this chunk is the negative result. A sweep over every open row asked which **array keys
gain a string** when a field is dropped — the exact shape `ownsAGapKey` reads — and no remaining key is a
gap name:

| Key | Rows | What it is |
|---|---|---|
| `notes` | 230 | the tile narrating; a gained line says nothing about a gap |
| `banners` | 4 | `ecmo-titration` warnings |
| `steps` | 3 | procedure steps |
| `next` | 2 | `ca-5150-hold-timeline` deadlines |
| `subItems` | 2 | `tx-emergency-detention-criteria` sub-criteria |
| `dates` | 2 | `dose-calendar` schedule |
| `minorsMet` | 1 | criteria **met** |
| `unmet` | 1 | criteria **not met** |

Exempting on `notes` would be the static-prose trap with a key in front of it. The two that look closest,
`minorsMet` and `unmet`, are criteria-not-met lists — the `tls-cairo-bishop` trap of spec-v1935 in list form
rather than object form, where `true → false` means "not met" at least as often as "not assessed".

So **the remaining 93 rows are not waiting on another word.** Three chunks have now taken rows off this
ledger by widening the vocabulary; that avenue is spent, and the next row needs a tile read. Writing that
down is the point — it is what stops the next session from going looking for a tenth word.

## Where the ledger stands

118 open rows before spec-v1934, 103 after it, 95 after spec-v1935, **93 now: 19 judged, 0 stale.**

## Checked

- The whole unit suite, not just the four probes — which is the spec-v1935 lesson, where a vocabulary
  change made a *different* finder stop reaching rows it had already judged and no printed count moved.
  51 ledgers pass with nothing stale, so no other finder's judgement rested on these two rows.
- No probe keeps its own copy of the vocabulary (`grep`), so the one edit governs all of them — the
  duplicated-rule-drift lesson.
- Both rows driven by hand and the reading read, not inferred from the probe's own exemption.
