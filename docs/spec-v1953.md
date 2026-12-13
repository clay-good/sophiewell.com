# spec-v1953 — after a reset, a record-filled tool gives the link back

> Status: **SHIPPED**

Follows spec-v1947 (Reset to example resets the whole form) and spec-v1952.

A tool opened from a dropped health record keeps the file's values out of the URL: it does not track the
form in the link, and swaps "Copy link" for "Links aren't made from file values." (spec-v1624).

"Reset to example" takes every file value off the page, but the swap stayed. The page went on saying
links aren't made from file values when none was left, and the reader had no way to share the example
they were now looking at.

Reset now puts "Copy link" back and starts tracking the form in the URL, before the example goes in. The
link carries the example's values and nothing from the file.

## Proof

- `records.spec.js`: after Reset on eGFR filled from `ccd-labs.xml`, the line is gone, "Copy link" is
  back, the URL holds the example's creatinine (1.0), and none of the file's values (1.1, 58, 165, 79.83)
  appear in it. This fails on the previous `app.js`.
