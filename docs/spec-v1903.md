# spec-v1903 — The receipt offered for sharing

> Status: **SHIPPED (2026-12-09)**. A latent privacy hazard pinned shut. **No defect was live** — all 15
> sites hold the invariant today; what follows is why it was worth a gate anyway, and four adjacent questions
> that came back clean.

## The hazard

`views/receipt.js` states the rule at the top: the version offered for sharing names each file by what it is
and its position, *"because a file name can identify a patient"*. A bill or a lab export is routinely named
after the person it belongs to.

Two fallbacks, pointing opposite ways, would make a lapse invisible:

```js
download(shareableReceipt || receipt, `${receipt.tool.id}-receipt.json`)   // :35  falls back to the names
shareableReceipt ? shareableReceipt.files[i].name : `F${i + 1}`            // :28  falls back to placeholders
```

A worker that posted a receipt without its shareable twin would draw **placeholders on screen** — looking
exactly as it should — while the button labelled "Download receipt to share" handed over the **real file
names**. Nothing on screen would say so.

That decision is made in the worker, by hand, once per `postMessage`: **18 of the 19** `renderReceipt`
callers pass the worker's whole message straight through. All **15** receipt-bearing messages get it right
today. A sixteenth is the risk.

## The gate

`test/unit/shareable-receipt-is-always-offered.test.js`, two questions:

1. every `self.postMessage` carrying a `receipt:` must also carry a `shareableReceipt:` — asked at the grain
   of the message's own keys, since `receiptFor` returns the pair together and the only way to lose one is to
   leave it out of the call;
2. `shareable()` must replace **every** file name, and keep every file hash — driven with names like
   `Smith, Jane - itemized bill.csv` and asserted against the serialized output.

Removing it from one worker fails the first by name: *"lib/carin-worker.js: postMessage type=read carries a
receipt but no shareableReceipt"*.

CSV exports are deliberately out of scope: their receipt is a one-line trailer from `csvTrailer`, which
carries tool, build, data edition and result hash, and says files are named by SHA-256 in the receipt. It
names no file. I checked that before assuming it.

## Four questions that came back clean

Worth recording, because the answers are what stopped four speculative changes:

| question | answer |
|---|---|
| Copy buttons outside spec-v1900's guard (`#q-results`, `.copy-row`)? | **0** of 36 sampled tools; 31 have buttons, all inside |
| The two tools named as outside the `#q-results` convention? | `pa-lint` has no copy button; `views/group-a.js` is empty |
| Does the CSV export's receipt trailer leak file names? | No — `csvTrailer` names none |
| Does tabbing after an edit lose keyboard focus to the rebuild? | No — `mi-q1` → `mi-q2`, inputs sit outside the rebuilt region |

**Noted, not changed:** `views/group-a.js` exports `renderers = {}` and holds nothing else, while the comment
at `app.js:5563` still names `group-a` as a renderer that does not use the `#q-results` convention. The
comment outlived its subject. Left alone deliberately — it is not this spec's to remove.

## Verification

20,426 unit tests (the two new ones included), lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom,
build. No runtime code changed, so the example sweep was not required.
