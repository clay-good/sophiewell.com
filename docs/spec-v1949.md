# spec-v1949 — the scope line, once

> Status: **SHIPPED**

Follows spec-v1948's sentence sweep (120 tools still repeating a sentence after it).

60 tools from the v856–v932 waves state their scope twice: once in the answer region, from the library's
`scopeNote` ("This checks entered numbers against published thresholds. It does not diagnose, and it
does not choose therapy."), and again in the page's own fixed paragraph, "Decision support, not a
verdict." followed by the same words. The copy in the answer region is also announced again on every
change, since that region is live.

Each of those views no longer prints `r.scopeNote` into the region. The fixed paragraph stays, and so
does `scopeNote` in the library, where an agent reading one result over MCP still gets it.

A view qualifies only when every `note(o, r.scopeNote)` it holds has a fixed paragraph that is exactly
"Decision support, not a verdict. " plus a library's literal scope note. The 16 views whose wording
differs, or whose scope note is computed, are left as they are.

| measured on every tool's first load | tools repeating a sentence | sentences gone from the page |
|---|---|---|
| after spec-v1948 | 120 | — |
| after this spec | 70 | 0 |

The 70 left are one-off wordings (a title restated as a citation, a band list said in the lede and the
legend). Each is a separate editorial call.
