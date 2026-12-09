# spec-v1904 — The watcher that worked by accident

> Status: **SHIPPED (2026-12-09)**. Removes an ordering dependency from docs/spec-v1902.md's fix, and adds
> the one test shape that could have caught it.

## What was fragile

spec-v1902 made the deferral conditional on having *seen* the result rebuild in response to typing. It found
the region to watch like this:

```js
const region = document.getElementById('tool-body') || document.body;
```

It took the fallback every time. `#tool-body` is not in `index.html`, and `boot()` calls this at `app.js:7074`
— one line *before* `route()` renders it. So the observer watched the whole document and everything worked.

By call order, though, not by design. Routing from one tool to another **replaces** `#tool-body`: probed by
tagging the element, changing the hash, and finding the tag gone. Had the element existed when that line ran,
the observer would have been left watching a detached node, `lastRebuild` would have frozen, and the deferral
would have quietly stopped applying from the second tool onward.

It fails **closed** — the deferral simply stops, and spec-v1900's lost first click comes back. Nothing
breaks loudly. And every test in that file loads its page fresh, which is precisely the path that cannot see
it.

## The fix

Watch `document.documentElement` outright. Behaviourally identical to what happens today, which is the
point: the fix no longer depends on one line sitting before another in `boot()`.

## The test that can see it

`first-click-is-not-spent-on-a-recompute.spec.js` gains a case that walks the reader's actual route — open
one tool, go to another **without a page load**, then type and press once. It asserts the premise too, so it
fails loudly rather than silently if `#tool-body` ever stops being replaced.

Proof it guards something, with the observer bound only to the post-route `#tool-body`:

| test | fresh-load cases | the routing case |
|---|---|---|
| hazardous observer | **4 pass** | **fails** — "the first press was lost on a tool reached by routing" |
| as shipped | 4 pass | passes |

The first attempt at that proof was wrong and worth recording: I left the document-level observer in place
alongside the narrow one, so all five passed and I briefly had it that the test guarded nothing. A simulation
that does not actually remove the thing under test proves nothing.

## Verification

20,426 unit tests, lint's 25 gates, 495 MCP tests, a11y, data:verify, sbom, build, 63 e2e across the copy,
receipt and file-intake suites, the 5 cases in the spec's own file, and `example-correctness.spec.js`
(5 shards, 9.1m) because `app.js` changed.
