# spec-v1943 — the grant that only one engine knows

> Status: **SHIPPED**

`first-click-is-not-spent-on-a-recompute.spec.js` is the file docs/spec-v1900.md, spec-v1902 and spec-v1904
all answer to. It carries no `test.skip`, so it runs in all three engines — and from the night it landed it
failed every one of its cases in two of them.

Its `beforeEach` opens with:

```js
await context.grantPermissions(['clipboard-read', 'clipboard-write']);
```

Those two names are Chromium's. Playwright validates a permission against the engine's own list and throws
on anything else, so in Firefox the first line of `beforeEach` raised `browserContext.grantPermissions:
Unknown permission: clipboard-read`, and in WebKit the same for `clipboard-write`. No test body ever ran.

## Why nothing noticed

The nightly `e2e-cross-browser` lane is the only full Firefox and WebKit run there is: on a push those two
engines run `smoke.spec.js` alone (`.github/workflows/ci.yml`). So the pull request that added this file was
green, and the failure arrived at 07:00 UTC the next morning, mixed in with the lane's known 30-second
`goto` flakes — which is exactly what it looked like, five tests failing three times each in two engines.

The two sibling copy specs never met it. `copy-all-carries-receipt.spec.js` and
`copy-results-carries-receipt.spec.js` grant the same pair, but both open with
`test.skip(({ browserName }) => browserName !== 'chromium', ...)`, so the line is unreachable off Chromium.
This file does not, deliberately.

## Why not skip it too

Skipping would have been one line and would have been wrong. What this file guards is the order in which an
engine fires a text input's native `change` — on blur, at **mousedown**, before the click the reader is
making — against the click that follows. That ordering is engine behaviour. It is the one thing in the copy
suite that earns three engines rather than one.

So only the grant is Chromium's:

```js
if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
```

Nothing in the file reads the clipboard back. Every assertion is on `window.__writes`, filled by the
`addInitScript` interception **before** the real `writeText` underneath is attempted, so a write the engine
declines cannot turn a pass into a failure. The grant buys a clean write and nothing the tests assert.

## Measured

| | firefox + webkit | all three |
|---|---|---|
| as it stood | **10 failed**, 0 passed | — |
| with the grant scoped | 10 passed | **15 passed** (33.7s) |

The second column is the part worth stating plainly: the five cases pass in Firefox and WebKit on their own
merits. The claim spec-v1900 makes about the first press is true in all three engines, and now there is a
run that says so — the permission name was the whole of the failure, and fixing it did not paper over a
second one underneath.

## Checked

- The grep that found it is the whole of it: `clipboard-read` appears in three spec files and the other two
  skip off Chromium, so no other test in the suite can reach an unknown permission name.
- Chromium is untouched: the grant still happens there, by the same call, with the same two names.
