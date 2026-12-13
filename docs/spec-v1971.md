# spec-v1971 — a clamped search snippet keeps what the tool does

> Status: **SHIPPED**

A metadata scan of the built pages found no canonical URL pointing elsewhere, no duplicate title or
description, and no `og:url` that disagrees with the canonical URL. One problem stood out: PERC's search
description was 48 characters, "PERC rule (Kline 2004): eight rule-out criteria…".

A description longer than 158 characters is clamped, and the clamp may not cut inside brackets
(the builder's rule that a snippet "closes what it opens"). So it moved the cut back to before the bracket. Where the bracket held
the substance, the snippet kept almost none of it:

| tool | before | after |
|---|---|---|
| `perc` | 48 chars, ends "eight rule-out criteria…" | 141, "…(age >= 50, HR >= 100, SaO2 < 95%, hemoptysis, estrogen, prior VTE, recent surgery/trauma, …)" |
| `intubation-difficulty-scale` | 53, "sums N1-N7…" | 154, names five of the seven items |
| `dlqi` | 59, "ten quality-of-life questions each 0–3…" | 133, adds the 0–30 total and the bands |

When the cut before the bracket would leave less than 60% of the room, it now cuts at the last comma inside
the bracket and closes it with "…)". The shortest description of any built page went from 48 characters to
90. The visible lede has its own cut and is unchanged.

## Proof

- `static-pages-frame.spec.js`: no built page has a description under 60 characters. With the previous builder
  it lists exactly `dlqi`, `intubation-difficulty-scale` and `perc`.
