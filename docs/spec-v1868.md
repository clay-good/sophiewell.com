# spec-v1868 — A weight of zero pounds, from a file that stated no weight

> Status: **SHIPPED (2026-12-08)**: `Number(null)` and `Number('')` are both `0`, and `Number.isFinite(0)` is
> true. An Apple Health export with a `Record` that had no `value` attribute was read as a **body weight of
> 0 lb** and offered to every tool that takes a weight.

## The two twins

`lib/record-ccda.js` guards this trap, with a comment that names it:

```js
// A PQ with no value attribute has no value (Number(null) would read it as 0).
```

`lib/record-apple.js`, reading the same kind of file for the same reader, wrote:

```js
const value = Number(attr(tag, 'value'));
if (!Number.isFinite(value)) continue;
```

| `value` attribute | Before | After |
|---|---|---|
| `value="180"` | 180 lb | 180 lb |
| `value=""` | **0 lb** | no measurement |
| *(no attribute)* | **0 lb** | no measurement |
| `value=" "` | **0 lb** | no measurement |
| `value="  12 "` | 12 lb | 12 lb |
| `value="N/A"` | dropped silently | counted as unreadable |

A weight of zero is not a harmless wrong number: the record panel prefills tools from these values, so it
would have reached a BMI, a dose, an eGFR.

## One rule, twice applied

Both readers now read a figure through `asNumber` (docs/spec-v1866.md) and count what they cannot read, the
way the FHIR reader counts (docs/spec-v1867.md), so the panel's sentence covers all three. `asNumber` gained
one line while this was being written: a string of nothing but spaces is a figure the file **did not state**,
not one it stated unreadably — an attribute of an empty string is how an export omits a measurement.

## Verification

`test/unit/record-readers.test.js`: a stated weight reads; `value=""`, no attribute and `value=" "` each
produce no observation **and** no unreadable count; spaces around a figure still read as that figure; `"N/A"`
produces no observation and a count of one. 20,351 unit tests, lint's 25 gates, and
`test/integration/records.spec.js` on chromium.
