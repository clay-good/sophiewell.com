# spec-v1957 — the lab interpreter answers its example

> Status: **SHIPPED**

`lab-interpret` explained a value only when "Interpret values" was pressed. It opened with A1C 5.4 filled in
under "These are example values. Replace them with your own." and nothing beneath: no interpretation, though
its documented example reads "A1C 5.4% within range (4.0-5.6%)". A shared link with values opened the same
way, and so did every edit, until the button was pressed.

It was the only tool with field values in its example that opened with an empty answer. The others listed by
the same sweep are screeners, which use their own layout, and document builders, whose expected line says to
press their button first.

The interpretation now also runs on a committed value: the example and a shared link (both fill fields with a
`change` event), and any field the reader leaves or option they pick. It listens to `change`, not `input`, so
a form of 25 fields is not re-read to a screen reader on every keystroke. The button still works.

## Proof

- `smoke.spec.js`, "spec-v1957 ...": the page opens showing "Hemoglobin A1C: 5.4" within range, with no click;
  a potassium of 6.8 entered and left adds it ("Interpretation (2 values)"). This fails on the previous view.
