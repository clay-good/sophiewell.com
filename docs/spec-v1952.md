# spec-v1952 — "from your file" only on the file's values

> Status: **SHIPPED**

A tool opened from a dropped health record fills its fields from the file and labels each one: "from your
file, June 14, 2026". The label never left. Type 59 over the file's age of 58 and the field still read
"from your file, June 14, 2026". After Reset to example (spec-v1947) the example's values carried the
file's labels too.

A value filled from a typed question has the same kind of label, "from your question", and drops it the
moment the field is edited (spec-v754). The record path now uses that same rule, through one shared
helper (`dropOnEdit` in `app.js`).

## Proof

- `records.spec.js`: editing the age drops exactly one label, and the others stay. On the previous
  `app.js` all five stayed.
