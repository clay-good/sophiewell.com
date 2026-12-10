# spec-v1927 — Six source links had gone dead, and four only looked it

> Status: **SHIPPED (2026-12-09)**. Six tiles repointed, one gate rule corrected.
> No catalog change (2,393). The first run of the watermarked sweep from [spec-v1926](spec-v1926.md).

## What the sweep found

Watermarking the liveness sweep was worth it immediately: run for the first time in a long while, it
reported **ten tiles** whose source link did not reach a source. Six were real.

| tiles | was | now |
|---|---|---|
| `pbm-reimbursement-check`, `nadac-margin`, `pharmacy-spread-check` | `data.medicaid.gov/dataset/nadac-national-average-drug-acquisition-cost` — **404** | the CMS **Pharmacy Pricing** page, which carries the NADAC section |
| `medicaid-ura` | `uscode.house.gov/view.xhtml?req=granuleid:…section1396r-8…` — **404** | `uscode.house.gov/us/usc/t42/s1396r-8/` |
| `340b-entity-eligibility`, `340b-orphan-exclusion` | `…section256b…` — **404** | `uscode.house.gov/us/usc/t42/s256b/` |

Two separate publishers had changed their URL schemes:

- **The OLRC retired `view.xhtml`.** Every US Code link built that way now 404s, and no variation of
  the old query shape works — the site moved to paths (`/us/usc/t42/s256b/`). The replacement was
  read off the site's own Jump To form rather than guessed, and both targets were confirmed to be the
  right section, current through Public Law 119-154.
- **The single NADAC dataset was split into per-year datasets** behind UUID URLs
  (`/dataset/fbb83258-…` is 2026). Citing this year's would put a link in the catalog that rots every
  January, so all three tiles now point at the year-independent CMS landing page, which has a
  standing "National Average Drug Acquisition Cost" section. Nothing else about those tiles changed.

## The other four were the gate

`renal-failure-index`, `ca-adult-tb-risk`, `nurse-license-training-requirements` and
`ca-valley-fever-test-prompt` were reported as *request failed on three attempts*. All four open
perfectly well in a browser: a CDPH adult TB risk assessment that serves as a download, a CDPH health
alert on coccidioidomycosis, a NYSED mandated-training page and a calculator page. **What they refuse
is a script**, which is something this sweep already knew about — its own header says it counts "only
404/410/5xx as broken (publishers routinely answer a script with 401/403)".

A connection that fails outright now gets the same treatment, under a heading that says what it
means: *could not be reached from here — check these by hand, they are usually live and refusing a
script*. Reported, because a domain that has genuinely gone away also lands there, and the sweep
cannot tell the difference from where it runs. Not failed, for the same reason.

That is the fourth time this week the finder, rather than the catalog, was the thing that needed
fixing. The tell each time was the same: a finding that the data already explains.

## Verification

Lint's 25 gates, the full unit suite, MCP tests, a11y, data:verify, sbom and build, and the liveness
sweep re-run end to end over all 2,824 links.
