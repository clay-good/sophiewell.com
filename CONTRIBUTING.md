# Contributing to Sophie Well

Sophie Well is public infrastructure for bedside math. Every change
should reinforce that posture. This document captures the process by
which Sophie evolves.

## What kind of changes Sophie accepts

Sophie accepts contributions that:

1. **Add a deterministic tile** that consumes at least one user input
   and produces a computed output, citing a peer-reviewed primary
   source. See [docs/spec-v29.md](docs/spec-v29.md) for the scope
   test and [docs/spec-v11.md](docs/spec-v11.md) for the citation /
   audit-log requirement.
2. **Improve an existing tile** by tightening a citation, widening
   accepted unit inputs (see [docs/spec-v47.md](docs/spec-v47.md)),
   adding a derivation block (see [docs/spec-v48.md](docs/spec-v48.md)),
   or fixing a boundary worked example.
3. **Improve the developer surface**: tests, CI checks, build steps,
   documentation, audits.
4. **Improve accessibility**: AAA contrast, keyboard navigation,
   screen-reader labels, focus management.

Sophie rejects contributions that:

- Add a third-party network call, third-party script, login,
  account, paywall, telemetry, analytics, error reporting, cookie,
  or AI / LLM integration. These are explicitly forbidden by the
  commitments in [docs/spec-v50.md](docs/spec-v50.md) and the
  automated checks under `scripts/check-commitments.mjs` and
  `scripts/grep-check.mjs`.
- Add a tile whose math is not deterministic or whose citation is
  not a peer-reviewed primary source.
- Add a tile that recommends a treatment, an order, or a disposition.
  Sophie computes; it does not prescribe.

## How to add a calculator

This list is the file set of a real one — the mTICI reperfusion grade, `spec-v960` —
rather than a description of how it ought to work. Every path here was touched
by that change.

**Write these by hand:**

1. **A one-page spec** at `docs/spec-vN.md`. Cite the primary source, and say
   which worked examples will pin the boundaries. If two sources disagree on a
   number, that is a reason to **skip** the calculator, not to pick a side
   (`docs/spec-v97.md`).
2. **The scoring function**, in its own module: `lib/<name>-vN.js`. Pure — no
   DOM, no clock, no network. Older tiles share `lib/scoring-v4.js` and
   `lib/clinical-v4.js`; new ones do not join them.
3. **Unit tests** at `test/unit/<name>.test.js`: the boundary set from your
   spec, plus rejection of invalid input.
4. **The META entry** in `lib/meta.js` — citation, `citationUrl`, specialties,
   the prefilled worked example, and the source's interpretation bands. A band
   claims to be the **source's own words** (`sourceQuoted`), so anything the
   source did not print belongs in the tool's note instead.
5. **The renderer** in `views/group-vN.js`, using the standard input helpers.
   No `innerHTML`; `grep-check` forbids it.
6. **`app.js`** — the row in `UTILITIES`, *and* the renderer import and its
   spread into `RENDERERS`. Forgetting the second is a tile that routes to a
   blank page.
7. **The MCP adapter** at `mcp/adapters/<name>-vN.js`, its registration in
   `mcp/catalog.js`, and its row in `docs/mcp-coverage.md`. This is not
   optional: `check-mcp-catalog` fails a clinical tile that is neither exposed
   to agents nor waived in `docs/mcp-waivers.md`.
8. **Plain-language phrases** in `data/synonyms.json`, so someone who does not
   know the instrument's name can still reach it. One shape only —
   `{ phrases: [...], tile: "<id>", audience: "..." }` inside `entries`.
9. **The count surfaces**: `README.md`, `package.json`'s `description`,
   `docs/scope-mdcalc-parity.md`, and `index.html`. `check-catalog-truth` fails
   CI on any that drift, and names the one that did.
10. **A CHANGELOG entry** under `## [Unreleased]`.

**Then regenerate — do not hand-edit these:**

```bash
node scripts/build-search-corpus.mjs
node scripts/build-field-index.mjs
node scripts/build-report-catalog.mjs
```

`data/search-corpus/`, `data/fields/`, `report-catalog.js`, `sitemap.xml` and
the SBOM are all generated. Avoid `npm run data:refresh` unless you changed a
dataset: it re-stamps dozens of unrelated `data/**` manifests and buries your
change.

**Regenerating is a step of editing an adapter at all, not only of adding a
calculator, and the three scripts above are not the whole set.** `data/fields/`
is built from the adapter field lists, `required` flags included;
`corpus-detail.json` carries each adapter's `summary`; and **`sbom.json` /
`sbom.md` carry a size and SHA-256 for every one of the 2,400-odd source files**,
so any edit at all moves them. `npm run sbom` is the fourth command, which is
one reason to run `npm run release:check` rather than the scripts by hand -- it
is `lint && test && test:mcp && sbom && build`.

The local test suites will not tell you: `npm run test:unit` passes with
`data/fields/` and the SBOM both out of date, because nothing in it diffs a
generated file against HEAD. The CI `unit` job ends with a `git diff
--exit-code` over all of them, and that is where it surfaces -- spec-v1073 and
spec-v1074 each pushed a red main this way, the second after regenerating the
three data files and missing the SBOM. A stray `M sbom.json` in `git status`
after a build is the tell. A rebuild has to be a no-op before you push.

**One thing that will surprise you.** Adding a calculator reorders every ranking
derived from the whole catalog, because they weight how rare a word is across
it. A "related tools" list you never touched can change order, so
`test/mcp/mcp-not-exposed.test.js` and friends may need updating — assert the
**set**, never the order (`docs/spec-v977.md`).

**Not a step:** `docs/audits/` is a historical record from earlier waves. Its
last entry is from July 2026 and roughly 860 calculators ago. Do not add to it.

**Also not a step:** the five icon files at the repo root — `logo.png`,
`favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png`.
They are committed artifacts, and `npm run build` copies them rather than
regenerating them. Change `logo.png` and run `npm run favicons` to rebuild the
set deliberately; CI fails if a build rewrites any of them
(`docs/spec-v990.md`).

## The gates, and what each is for

`npm run release:check` runs CI's lint and unit chain plus the MCP tool tests.
When one fails it names itself; this is where to look it up.

| Check | Refuses |
| --- | --- |
| `grep-check.mjs` | `innerHTML`, cookies, network calls, third-party scripts, and a calculator count that drifted in any doc |
| `check-us-english.mjs` | British spellings in anything a reader sees |
| `check-lede-copy.mjs` | an opening line that does not read as a sentence |
| `check-output-safety.mjs` | a result that can print `NaN`, `Infinity`, or an order |
| `check-tile-copy.mjs` | in-house words on screen — a raw tile id, "tile", "catalog", a spec number — in any string in views/, lib/, mcp/adapters/, app.js |
| `check-citations.mjs` | an undated guideline citation, or one missing from the staleness ledger |
| `check-source-urls.mjs` | a dataset manifest whose `sourceUrl` is prose rather than a URL, because the app renders it as a link |
| `check-catalog-truth.mjs` | a count, group label or worked example that drifted between surfaces |
| `check-issue-templates.mjs` | an issue form that contradicts CONTRIBUTING or SECURITY |
| `check-test-tile-ids.mjs` | a test naming a tile id that no longer exists |
| `check-commitments.mjs` | a change that breaks one of the eight public commitments |
| `check-mcp-catalog.mjs` | a calculator agents cannot reach, and no waiver for it |
| `check-file-kinds.mjs` | a file input no tool in the file-kind registry claims, a registry tool marked live that is not built (or planned that is), and a file kind with no sample or no test recognizing it |
| `check-pa-staleness.mjs` | a prior-auth source unverified past its window |
| `check-pa-rule-citations.mjs` | a rule citing a URL the staleness ledger does not carry |
| `audit-pa.mjs` | a change to prior-auth output that the golden reports did not expect |
| `check-helper-drift.mjs` | two copies of one view helper that no longer behave the same, or a library re-declaring a helper that belongs to one module (`todayUtc`) |
| `check-design-system.mjs` | a view that styles itself inline, a file input off the shared dropzone card, or a status chip built without its word |
| `check-doc-internal-links.mjs` | a markdown link pointing at a file, heading or npm script that is not there |
| `build-data-sources-doc.mjs --check` | an edition or record count in `docs/data-sources.md` that no longer matches the dataset's manifest |
| `report-freshness.mjs --doc --check` | an edition or lapse date in `docs/freshness.md` that no longer matches a dataset manifest or a dated-value table |
| `build-field-index.mjs --check` | a committed `data/fields/` bucket that no longer matches the adapters (only `npm run build` rewrites them) |
| `check-spec-status.mjs` | a spec still marked PROPOSED after every tool it names has shipped, or an open one with nothing in its ledger saying what is left |
| `check-intake-lists.mjs` | a module that reads a reader's own file writing `x.y || []`, which guards against the field being absent and not against it being there with the wrong shape |
| `check-gates-documented.mjs` | a gate joining this chain without a row in this table |
| `build-report-catalog.mjs --check` | the report Worker's id/name map out of date with the catalog |

Five gates do not run in that chain because they need a browser. The end-to-end
suite carries `no-answer-from-nothing-sweep.spec.js`, which clears every field of
every calculator and fails on any tile that still produces a reading. A tile that
legitimately answers an empty form -- a checklist where nobody ticking anything
really is a score of 0 -- belongs in `test/integration/empty-form-ledger.js`,
with a sentence in the pull request saying which it is: a criterion the clinician
answered "no" to, or a measurement nobody took (`docs/spec-v1019.md`).

It also carries `required-field-agreement.spec.js`, which clears ONE field at a
time -- each in turn that `mcp/fields.js` marks `required` -- and leaves the worked
example in place everywhere else. An agent omitting that input gets
`MISSING_INPUT` and no number, so a browser that answers anyway gives two
customers two answers to one question. **Fixing either side is a fix**: teaching the
browser to ask, or correcting a `required` declaration that was wrong -- of the 62
disagreements this found, 27 were the declaration, nine of those on fields whose own
label already said *optional* or *default* (`docs/spec-v1146.md` to
`docs/spec-v1155.md`). It prints how many of the declared fields it actually cleared,
because a clean sweep is a claim about its reach; if you narrow what it can see it
fails on that count rather than going quiet (`docs/spec-v1156.md`). A legitimate
exception belongs in `test/integration/required-field-ledger.js`; its header sets out
the three things a line can honestly be (`docs/spec-v1037.md`).

It also carries `one-blank-field.spec.js`, which fills a calculator from its own
worked example and then clears a SINGLE field -- only ones whose label names a
quantity that cannot be zero in a living patient, so a blank read as 0 is never
what the reader meant. It fails when that changes the answer and the new answer
neither asks for the value nor says it is missing. This is the state a reader
actually reaches: nine values to hand and the tenth still in the analyser. Its
ledger, `test/integration/one-blank-field-ledger.js`, is keyed `tileId|fieldId`,
so exempting one field leaves the rest of that calculator guarded; the four
groups a line can honestly belong to are set out in its header
(`docs/spec-v1067.md`).

The finder behind it is still in the tree as `one-blank-field-probe.spec.js`.
Probes assert nothing and are excluded from CI, so run one by hand with:

```bash
RUN_PROBES=1 npx playwright test test/integration/one-blank-field-probe.spec.js --project=chromium
```

**That exclusion is a rule, not an accident, and it is worth knowing what it
costs.** `playwright.config.js` carries `testIgnore: '**/*-probe.spec.js'` unless
`RUN_PROBES` is set, so a green end-to-end run has skipped every probe in the
tree. Three of them ask questions the suites structurally cannot:

| Probe | Run it after |
|---|---|
| `js-error-probe` | changing what a **library returns**. `safe()` catches an exception and renders `err.message` AS the answer, so a view that reads `r.score` on a path where the library now withholds it shows the reader a TypeError. About a minute over the whole catalog. |
| `slider-default-probe` | changing a **rendered control**. Every sweep here works by clearing a field, so a control that cannot be cleared is invisible to all of them (`docs/spec-v1086.md`). |
| `prefilled-default-probe` | the same, for a number input rendered with a `value` instead of a `placeholder` -- a form that opens already answered (`docs/spec-v1087.md`). |

It also carries `derivation-agrees.spec.js`. A hundred-odd calculators ship a
live "show your work" panel, and a calculator that REFUSES has to take its
working with it -- the refusal path is an early return, and returning before the
panel is re-filled left `cockcroft-gault` answering "Enter an age to calculate"
above a panel still reading "CrCl = (140 - 60) x 80 kg / ... = 88.89 mL/min",
showing both the age just cleared and the number the refusal was withholding.
Call `clearDerivationSteps(deriv)` on the refusal path; where the refusal is a
throw, pass the panel to `safe()` and its catch does it (`docs/spec-v1071.md`).

One gate on the same question runs in the `mcp` job instead, because it needs no
browser: `test/mcp/rated-items-are-required.test.js`. A calculator all of whose
inputs are rated items -- every field a number, none of them `required` -- must
not answer a `compute_calculator` call carrying no inputs at all. Seventeen did,
and they answered reassuringly: an empty `phq9` call returned "Minimal
depression" while the browser beside it showed nothing until every item was
answered. Fixing one means declaring its items `required`, which refuses nothing
a reader can reach, since a graded select always carries a value. An instrument
whose inputs are counts or measurements rather than grades belongs in that file's
`COUNTS_NOT_GRADES` map with the reason (`docs/spec-v1073.md`). A fifth assertion
in the same file asks the narrower version per field: a `kind: 'number'` field
carrying a `values` picklist is a `<select>` on screen, so omitting it must not
move the answer silently. Exemptions there are keyed `tileId|fieldId` in
`OPTIONAL_PICKLIST_OK` (`docs/spec-v1074.md`). Both assertions read only what the
tile computed for the inputs given, never its `note`: that field is static prose
printed on every call, and matching the asking vocabulary against it excused a
tile for the word "missing" in a footnote (`docs/spec-v1075.md`).

`field-values-match-dom.spec.js` holds every declared `values` list to the options
its tile actually renders, in both directions: a value the form does not offer is
a reader who cannot give an answer the tool accepts, and an option the form offers
that the tool would reject is the same problem the other way round. It reads each
select twice, once at rest and once after perturbing every other control, because
some lists are rebuilt by another field. spec-v1106 widened it to enum fields
(2,341 of the 2,986 declared lists sit on one), taught the perturbation to move
number inputs, and stopped it counting the blank "not recorded" option on one side
only. A select the renderer populates from data the adapter does not have belongs
in that file's `OFFERS_MORE_THAN_IT_ACCEPTS` map with the reason
(`docs/spec-v1106.md`).

A `<select>` the registry describes as a bare `kind: 'number'` with no `values` is
invisible to that assertion and to `field-values-match-dom` alike, since both find
picklists by the declared `values`. `test/integration/undeclared-picklist-probe.spec.js`
is the finder; it asserts nothing and is excluded from CI:

```bash
RUN_PROBES=1 npx playwright test test/integration/undeclared-picklist-probe.spec.js --project=chromium
```

Beside `rated-items-are-required` sits `scripts/probe-omitted-item.mjs`, which
asks the wider question that gate cannot -- drop one number from a worked example
and see whether the answer moves without saying so. It asserts nothing and is not
in CI; run it by hand:

```bash
node scripts/probe-omitted-item.mjs
```

`scripts/probe-default-in-answer.mjs` asks a third question, about the values a
tool supplies to itself: does any function print a DEFAULTED parameter into its
own answer, so the reading names something nobody entered? A row is a suspect,
not a defect -- a default is fine where the control says what it means -- so read
the control before touching the tile (`docs/spec-v1132.md`, `docs/spec-v1133.md`).

```bash
node scripts/probe-default-in-answer.mjs
```

`scripts/probe-static-exemption.mjs` asks a question about the CHECKS rather than
the tools: which rows does `test/lib/asking-language.js` excuse on text that did
not change when the field was dropped? A tool's standing notes, an option label
read back or a formula written out are the same whatever was entered, so none of
them can be a statement about a gap that did not exist when they were written --
and any of them can contain a phrase from that vocabulary. `hiv-pep-occupational`
was read as guarded for a missing source status on the strength of its own option
label, "the source cannot be identified" (`docs/spec-v1193.md`).

```bash
node scripts/probe-static-exemption.mjs
node scripts/probe-static-exemption.mjs --all      # including rows whose verdict did not move
```

`scripts/probe-adapter-only-bounds.mjs` asks whether a range is held by the agent adapter alone. The
adapter's validator refuses an agent's value outside a field's `min`/`max`, but the page calls the library
directly, so the library must refuse it too (`docs/spec-v1744.md`). A row on a range slider is unreachable on
the page; a row on a number input is a defect. An ordering rule lives in `lib/num.js` beside `gradeFault`:
`orderFault` for two values whose order is fixed by definition (a diastolic below the systolic, an HDL below
the total cholesterol; `docs/spec-v1737.md`).

A refusal for a value out of range ends on the house sentence, "Check the value entered." -- the wording
`inputFault` and `gradeFault` produce -- or opens by asking for the value. A hand-worded one ("Candidate age
must be from 18 to 99 years.") reads to the e2e partial-answer sweep as a result shown while an input is
unset. `test/unit/house-range-refusal.test.js` fails on any message in `lib/` that says a value "must be
between/from/at least/at most", "is outside a plausible range", "is out of range" or "cannot be negative"
and does neither.

Two finders ask the opposite question of the same declaration. `scripts/probe-undeclared-cap.mjs` bisects
each field's enforced edge from its worked example and lists the caps the library enforces with nothing
declaring them -- an agent reads the schema, sees a plain number, and is refused by a sentence it had no way
to anticipate. Its four other sections are the caps that must NOT simply be copied onto the descriptor: one
of the 48 `lib/bounds.js` envelopes (a literal there freezes a number that moves), a field a unit select
rescales (the declaration has to be the union of its units), a cap that moves with another input, and a
declaration that contradicts the library. `scripts/probe-declared-cap-configs.mjs` then drives every
declared bound across CONFIGURATIONS -- each other number at half and twice its example, each enum at every
option -- because a cap written inside one branch of a library is invisible to the single configuration
probe-adapter-only-bounds asks from (`docs/spec-v1777.md`). It found 26 such fields, and every one had a
guard that existed and sat inside a branch; the fix is always the same, a `gradeFault` hoisted above the
branch split, which `iron-supplement-who` has carried as a worked example since spec-v1744
(`docs/spec-v1780.md`). `gradeFault` skips a blank, so the tool keeps its own missing-value sentence.

```bash
node scripts/probe-adapter-only-bounds.mjs
node scripts/probe-undeclared-cap.mjs          # a cap the library enforces and nothing declares (docs/spec-v1777.md)
node scripts/probe-declared-cap-configs.mjs    # a declared bound the library enforces at the worked example and nowhere else, judged ledger and all (docs/spec-v1780.md)
```

`test/unit/declared-cap-honest.test.js` holds the third side of it: the library must ACCEPT the edge a
declaration allows. A bound whose edge the library states as exclusive declares `exclusiveMin` /
`exclusiveMax` beside it, which reaches the input schema as `exclusiveMinimum` / `exclusiveMaximum`.

**A field whose cap is one of the 48 `lib/bounds.js` envelopes NAMES it rather than restating it**:
`bound: 'weightKg'`, resolved against `BOUNDS` on every read, so the declaration cannot fall behind the
envelope (`fieldRange` in `mcp/fields.js`, `docs/spec-v1779.md`). `boundScale` is for a field stated in a
sub-unit of the envelope's -- a height in cm against an envelope in metres is
`bound: 'heightM', boundScale: 100`. An explicit `min`/`max` always wins, which is how a tool with a
narrower validated range of its own keeps it. Copying the envelope's numbers in as literals is the thing to
avoid: specs v1762-v1765 widened four envelopes past values verified in survivors and then spent three specs
chasing the narrower copies left behind.

**A named envelope DOCUMENTS the range; it does not refuse.** The range reaches the published input schema,
and the refusal stays with the library, which already turns these values away in the words the reader sees
on the page -- two different builders write them (`boundsAdvisory` in `lib/bounds.js`, `rangeFault` in
`lib/num.js`), so no sentence composed in `mcp/fields.js` can match both, and pre-refusing would give the
agent a worse sentence than the page. A literal `min`/`max` still refuses before the library runs, as
spec-v1646 set out. `test/unit/field-bound-names.test.js` refuses a `bound` that names no envelope, because
an unknown name resolves to no range at all.

Two more ask about values a reader cannot mean. `scripts/probe-negative-as-zero.mjs` enters each worked
example's value as a negative and lists fields that answer exactly as they answer 0, a silent clamp that
usually lands in the reassuring band (`docs/spec-v1740.md`); POP-Q points and the aortic Z score are signed by
definition and stay. `scripts/probe-order-swapped.mjs` swaps two values whose order is fixed (systolic and
diastolic, total and HDL cholesterol, two dates) and lists tools that still answer (`docs/spec-v1737.md`,
`docs/spec-v1738.md`); most date swaps are honest different situations, so read each row.

```bash
node scripts/probe-absent-example-field.mjs  # 863 number fields are ABSENT from their worked example, so the three sweeps above skip or defer them; this one fills each in a configuration that reads it, judged ledger and all (docs/spec-v1778.md)
node scripts/probe-negative-as-zero.mjs    # judged ledger: it prints nothing until a NEW row appears (docs/spec-v1775.md)
node scripts/probe-order-swapped.mjs    # judged ledger; for a DATE pair the oracle is an IDENTICAL answer, since a swap that moves the answer is the tool reading a different chronology and saying so (docs/spec-v1784.md)
node scripts/probe-impossible-dates.mjs   # 30 February, month 13, 1850, 25:00 (docs/spec-v1750.md)
node scripts/probe-half-step.mjs          # an ordinal item or count scored at x + 0.5, judged ledger and all (docs/spec-v1755.md, docs/spec-v1775.md)
node scripts/probe-dated-claims.mjs       # a date that has passed, still written as "is due by" or "proposed" (docs/spec-v1757.md); judged ledger and two structural rules -- a date still ahead in the same clause is what the tense is about, and a worked example is dated by its own inputs (docs/spec-v1782.md)
node scripts/probe-envelope-floor.mjs     # a value below a lib/bounds.js floor still answered (docs/spec-v1760.md)
node scripts/probe-envelope-inside.mjs    # a survivable value just inside an envelope refused by a narrower cap NOTHING DECLARES -- a cap the field's own min/max already excludes is a validated population stated, and is not reported (docs/spec-v1766.md, docs/spec-v1781.md)
node scripts/probe-unit-equivalent.mjs     # the same quantity in the other unit answered differently, judged ledger and all (docs/spec-v1771.md)
node scripts/probe-note-lost-in-a-branch.mjs  # a tile that owns a gap in some configurations of its other fields and answers without owning it in the rest, where the field could still move the verdict there -- no judgement in the row, because the tile has already made it (docs/spec-v1814.md)
node scripts/probe-undeclared-envelope.mjs  # a field whose library refuses outside a lib/bounds.js envelope while the agent surface publishes no range -- the fourth question about a declaration, and NOT gated: an envelope can be enforced while its edge is unanswerable (docs/spec-v1822.md)
node scripts/probe-blank-as-zero.mjs       # a BLANK field read as an entered 0, where that moves the answer and nothing says so -- the DRIVEN half of probe-blank-coercions' grep, with a judged ledger (docs/spec-v1832.md)
node scripts/probe-band-contradiction.mjs  # the only finder that reads what a tool says about its OWN OUTPUT: a figure printed under a line it did not clear, driven to each cutoff the prose names and one step either side. Each line is paired with the figure written in front of it, which is how a sentence says which of its figures a line is about (docs/spec-v1844.md, docs/spec-v1847.md)
node scripts/probe-band-edge.mjs           # the other half: a band that turns where its wording does not say it does, or under ONE printed figure -- bisected to the finest value a reader can type, over each field and a staircase across all of them, judged ledger and all (docs/spec-v1845.md, docs/spec-v1846.md)
node scripts/probe-raw-float.mjs           # float noise printed into an answer: a subtraction, a division or a unit conversion interpolated into prose without being rounded, so the reader sees sixteen digits of a quantity measured to one. The rule is twelve SIGNIFICANT decimals, which no measurement or published coefficient here reaches (docs/spec-v1848.md)
node scripts/probe-shared-result.mjs       # an answer that hands back the data every OTHER answer is built from: a module-level array or object returned instead of a copy, so a write to one answer changes the next one. Driven over every branch, because a different branch returns a different constant, and into every row of a list, because copying a list leaves its rows shared (docs/spec-v1849.md, docs/spec-v1850.md)
node scripts/probe-ungrouped-quantity.mjs  # a five-digit quantity printed without a thousands separator -- "bag 1 15000 mg", one glance from 1500 and 150000. Read only in tools that group a quantity somewhere themselves, so a bare figure is a contradiction and not a style, and only in answers, never in a refusal quoting back a nonsense entry (docs/spec-v1851.md)
node scripts/probe-plural-agreement.mjs    # a count of one printed with the plural noun beside it -- "Fever 1 days", "aPTT 1 seconds", "Mean 1 minutes" -- and a rank with the wrong ordinal ending, "the 1th of 1 times". 309 libraries write this agreement by hand; 87 answers forgot.
node scripts/probe-money-format.mjs        # a money figure printed in a shape the catalog does not use: a dollar amount of five or more digits with no separator -- "$6500.00 = $21664.50", "$19999988.000000" -- or a figure named "N dollars" instead of signed. 46 libraries group; four did not.
```

**A finder with a judged ledger belongs in `test/unit/finder-ledgers.test.js`**, which holds forty-three of them
in both directions: an unjudged row fails the gate, so it is a decision someone takes rather than a line in
a report that already prints known ones, and a judged row the finder no longer reaches fails too, so a
reason cannot outlive what it describes. Negative-test both directions when you add one, by removing a
ledger row and by breaking a key. **A finder you NARROW with a structural rule needs the other half of that
gate**: a rule is a claim that certain rows are honest, and the cheapest quiet report is a rule that is too
wide, so prove the finder still reports what it is for. `probe-dated-claims` is driven at
`--as-of 2028-01-01`, past every future claim in the catalog, and must still find the ones stale by then
(`docs/spec-v1782.md`).

**A finder that reports ZERO belongs there too, with no ledger** (`docs/spec-v1815.md`). A closed vein with
no gate is the one state nobody notices changing: the report is one line of prose, nobody runs it again,
and the next regression prints a row into a file no one opens. Six finders were in that state. Read the
`console.log` that prints a ROW before writing `isFinding` -- five of those six indent their rows and
`probe-impossible-dates` prints tab-separated columns at the left margin, so the indent rule the others
share would have made it blind.

**One finder stays out of that test on purpose.** `probe-build-gates` FETCHES each gated tool's source
document, so gating it would put the network in the unit suite and make a publisher's outage look like
a code failure. It is run by hand, and `data/build-gates.json` records what it found and when.

**A refusal names the thing by the reader's name for it, never by the code's.** `lib/num.js`'s `readable()`
does that for every caller that passes a value through it, but a message assembled from a table's `key` does
not touch it -- so `spadi` refused with "Unrecognized: painWorst" where the item reads "Pain at its worst",
and `free-water-deficit` said "extend replaceOverHours or raise targetNa". `check-tile-copy` scans every string for
house vocabulary, not for a camelCase argument name, and refusals are written in `lib/`.
`scripts/probe-identifier-in-refusal.mjs` reports a reading whose prose contains one of the tool's own
camelCase argument names (`docs/spec-v1790.md`); the fix is the item table's own `text` or `name`, which
`thwaites` has always printed. Two traps: a table may carry BOTH a short `name` and a paragraph-long `text`,
and a key may already BE the instrument's notation (`mest-c`'s M/E/S/T/C), so read the table rather than
rewriting `.key` everywhere. And do not space a camelCase key for prose: it turns `dsDnaOrSm` into "ds dna
or sm".

```bash
node scripts/probe-identifier-in-refusal.mjs
```

**A label that says what a blank means is a promise the READING has to keep.** `test/unit/blank-label-promise.test.js`
holds it: a field whose label states a substitution for a blank -- "blank is 1", "500 if blank", "the
measure's usual one if blank" -- must have a reading that names the substitute when it is used. The label is
not the answer; a reader fills a form once and then reads a result, and the result is what they act on and
copy into a note (`docs/spec-v1789.md`). `omit for X` is a different promise and is not covered: it offers
another ANSWER rather than a substituted value, and the answer itself changes to the one named.

**If you add a phrase to `test/lib/asking-language.js`, measure it first.** That
file's own rules say to check which tools it stops flagging before adding one, and
the sweeps that clear ONE field now match it against what the reading ADDED rather
than against all of it (`ownsTheGap`, `docs/spec-v1196.md`). The empty-form sweeps
deliberately do not: with nothing entered there is no before-reading to compare
against.

**Negative-test a finder before you trust a quiet report.** That one found ZERO on
the very defect it was written from, because it tracked one hop of aliasing where
the defect took two. Point a new finder at a known-bad file first, watch it fire,
then remove the defect and watch it go quiet.

It also carries `clock-dependent.spec.js`, which renders every calculator twice a
year apart on a fake clock and fails on any whose answer changed while its inputs
did not. A tool that measures elapsed time -- a filing deadline, a device-day
count -- belongs in `test/integration/clock-dependent-ledger.js` with the reason
(`docs/spec-v1024.md`).

Two more checks are **network** and therefore not in that chain, because a
publisher's outage must not fail a build for a reason unrelated to the change.
They run on the monthly cadence workflow and can be run by hand:

```bash
node scripts/check-citation-links.mjs
```

`check-citation-links` asks whether every source link a calculator offers still
resolves; `check-citation-agreement` asks the harder question of whether it opens
the paper the citation names; `check-pa-source-urls` does the same for the
prior-auth ledger; and `check-doc-links` does it for the documents in this
repository. All four are warn-only, and since spec-v1004 the monthly job files an
issue when any of them finds a dead link, because the previous arrangement
reported into a log nobody opened while twelve authorities sat dead for months.

Before opening a PR, run `npm run release:check` locally.

**It is not the whole of CI.** CI runs `unit`, `mcp` and the end-to-end jobs,
and `release:check` covers the first two. It **does not run the end-to-end
suite**, which needs Playwright browsers, so a green `release:check` is not a
green CI. On a push the e2e suite runs in Chromium across eight parallel runners
(under an hour), plus a smoke spec in Firefox and WebKit; the full suite in
those two engines runs nightly, so an engine-specific regression outside the
smoke spec shows up the next morning rather than on your push. `test/unit/release-check-covers-ci.test.js`
holds the two reproducible jobs in step with the local chain: a new CI step in
`unit` or `mcp` either joins `release:check` or is listed there as deliberately
CI-only, with a reason.

For the e2e half, the section below is the cheap substitute for the failure mode
that has actually broken this project's CI.

### If you touched presentation, follow `docs/design.md`

[docs/design.md](docs/design.md) is the single source of truth for tokens, the
tool-view structure, the component vocabulary (chips, cards, dropzone, segmented
control, stat grid, status chip), and the interaction and accessibility rules. Reuse
a shared component and a token before adding anything; never write per-tile CSS or an
inline style. The `design-system-cleanup` change under `openspec/changes/` tracks
bringing the catalog up to it.

### If you touched tile text, a label, or CSS, run `npm run test:mobile`

`release:check` does not lay a page out, so it cannot see a line that is
too wide. Any string a tile supplies — a band label, a factor name, a
citation label — becomes real pixels, and one that cannot wrap pushes the
page sideways at 320px. This has broken CI twice: once on a
slash-joined token in a factor string (spec-v677), once on a citation
label that CSS forbade from wrapping (spec-v969). Both times lint, unit,
mcp and build were all green and the failure arrived an hour later.

```bash
npm run test:mobile
```

That builds `dist/` and runs the two chromium 320px sweeps — the
pre-rendered `/tools/<id>/` pages and every in-app tile route — in about
two minutes, against the same assertion CI uses. Prefer spaces and
commas to slash-joined or underscore-joined tokens, and keep any string
that renders as its own line short.

### If you changed how a figure is printed, run `npm run test:examples`

Every tool's worked example carries an `expected` string in `lib/meta.js`,
and the sweep compares it with the **page**. The gates compare it with the
serialized answer, where a wide quantity is held twice — in the sentence and
as a number in a structured key — so `nac-dosing`'s expected "bag 1 15000 mg"
went on matching `bags[0].mg` for hours after spec-v1851 grouped the sentence
to "15,000 mg". Main went red in the sweep (spec-v1859).

```bash
npm run test:examples
```

That runs the four example shards in about nine minutes. `check-mcp-catalog`
now also reads the answer's prose on its own and fails when a five-figure
quantity is spelled one way in the example and the other way in the sentence,
which catches the grouping case in 20 seconds — but a change of **wording**
is still only visible on the page. After an edit to how any answer reads,
grep `lib/meta.js` for the old spelling before you push.

### If you are reading a file a reader handed us

A file is not a form. A form's fields come through `mcp/fields.js` with a kind and
a range; a file arrives as whatever an export wrote, and the shapes it writes are
not the shapes the specification promises. Two rules in `lib/num.js` cover it, and
`check-intake-lists.mjs` keeps the first over the fourteen modules that read such a
file:

| Instead of | Write |
| --- | --- |
| `(eob.item \|\| []).map(...)` | `asList(eob.item, 'item').map(...)` |
| `typeof v === 'number' ? v : null` | `asNumber(v, 'planPaid amount')` |

`\|\| []` guards against the field being **absent** and not at all against it being
there with the wrong shape. A list holding one object instead of a list of one
reached the reader as "(eob.item || []).map is not a function", and a string where
a list belonged was ignored and the file read anyway (spec-v1864). And a figure
the file **stated** in a shape you cannot read is not a figure it never stated: a
plan-paid amount quoted as `"620.00"` answered with that figure missing and the
rest of the claim printed (spec-v1866).

Both take the reader's own name for the field, because that name is what the
refusal says back to them. `asNumber` reads a quoted number, because an export
that quotes its numbers is an export a reader actually has; it refuses an object,
a boolean, `"N/A"` and a one-element array, each of which `Number()` would have
turned into a measurement (`Number(true)` is 1, `Number([1.2])` is 1.2).

Three further rules, learned the hard way:

- **A date is `ymdFault`'s business, not `new Date`'s.** An unreadable date makes
  an age `NaN`, and `NaN` passes both `> MAX_AGE` and `< -1`; then a string sort
  put `'[object Ob'` above every real date and a garbage-dated lab result won the
  pick (spec-v1869).
- **Absent and unreadable are different facts, and the reader is told which.** The
  claims reader refuses the file; the record reader counts what it could not read
  and the panel says how many and in which file, because a record of thousands of
  rows is still worth reading (spec-v1867).
- **When you add a line that only renders under a condition, add the fixture that
  makes the condition true.** That panel sentence passed its unit tests and had
  never been rendered anywhere, because every record fixture read cleanly
  (spec-v1871).

### Before you pick up a build-gated tool

A tool that `docs/unbuilt-tools.md` lists is waiting on a source, and the reason
it gives is a claim about a URL on a date rather than a property of the
document. Re-check it before trusting it:

```bash
node scripts/probe-build-gates.mjs            # every gated source
node scripts/probe-build-gates.mjs --offline  # just what is recorded
```

On November 7, 2026 four of those sentences were wrong. Three sources recorded
as unreachable were open, and a fourth named a host that no longer served the
site at all, so re-probing it could only ever report a refusal. Three tools
shipped out of simply re-trying (spec-v1689 to spec-v1693).

It cuts the other way too, which is why the probe reads the body and not only
the status: QualityNet answers 200 with a single-page-application shell that
carries no document.

A changed status is not permission to build. Read the document, write the tool
against it, and update the row in `data/build-gates.json` with what you found.

## How to add or change a commitment

A commitment is a guarantee Sophie makes to its users about its own
posture. They are listed in [docs/spec-v50.md](docs/spec-v50.md) §3
and on the public [/commitments/](https://sophiewell.com/commitments/)
page.

Adding a commitment:

1. Append a new §3.N section to spec-v50 with the public text and
   the enforcement paragraph.
2. Land the corresponding automated check in `scripts/`. The check
   must be wired into either `npm run lint` or `npm run test` and
   must fail CI on the violation it describes.
3. Append the commitment to the COMMITMENTS array in
   `scripts/build-commitments-page.mjs`.
4. The CHANGELOG entry must describe both the new commitment and
   the check that enforces it.

Changing an existing commitment requires amending spec-v50 by name
in the same PR that changes the check. Removing or weakening a
commitment is a fork-level decision and should be discussed in an
issue before any code is written.

## How to file a defect against a commitment

If you have found a way to violate one of Sophie's commitments
without tripping CI - for example, a localStorage write the
allowlist misses, an analytics vendor not in the deny list, or a
network call the CSP does not block - file an issue at
[github.com/clay-good/sophiewell.com/issues](https://github.com/clay-good/sophiewell.com/issues)
with the title prefix `commitment-bypass:`. Include the smallest
example that demonstrates the bypass and the commitment number
(see spec-v50 §3.N) that is being violated. These issues are
treated as security-class defects.

## License

Sophie Well is MIT-licensed. By contributing you agree that your
contribution is also MIT-licensed. Sophie does not require a CLA.
The MIT license is itself a commitment (spec-v50 §3.8); changing
it requires amending spec-v50.

## Maintainership

Sophie aims for a bus factor &ge; 3: at least three people with
merge rights to the canonical repository. This is a goal, not
currently enforced. If you would like to take on a maintainer role,
open an issue describing the surface (clinical citations, build
infrastructure, accessibility, etc.) you would like to own.
