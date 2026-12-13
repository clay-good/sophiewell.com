# spec-v1956 — "Copy all" copies the result, not the buttons

> Status: **SHIPPED**

"Copy all" copies whatever the answer region shows, read as rendered text (spec-v2 §3.2). On 2,061 tools
that region also holds the tool's own "Copy results" button, so its label landed in the middle of what a
reader pasted to a colleague:

| copied before | copied now |
|---|---|
| `ISTH-BAT 5 — at or above ... TOTAL: 5 Copy results Contributors: Epistaxis +2, Surgery +3.` | `ISTH-BAT 5 — at or above ... TOTAL: 5` then `Contributors: Epistaxis +2, Surgery +3.` |

A few tools had other buttons there too: "Copy" beside each STI screening line, the exposure-type buttons
in the rabies tool, and "Download the dates as a calendar file (.ics)".

The getter now drops every line that is nothing but the label of a button in the region, then collapses
the blank-line runs left behind. The page itself is not touched. (Hiding the buttons for the read was
tried first; button styles override the `hidden` attribute, and inline styles are barred by the
design-system gate.)

## Proof

- `copy-all-carries-receipt.spec.js`: on `isth-bat`, the copy holds the score and its contributors and
  not "Copy results", and the button is still on screen afterwards. This fails on the previous `app.js`.
  The receipt test in the same file still passes.
