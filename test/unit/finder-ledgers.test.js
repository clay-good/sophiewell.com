// spec-v1775: the finders' judged ledgers, kept honest.
//
// Four finders print rows that are not defects. `scripts/probe-half-step.mjs` drives every ordinal item and
// count at its worked-example value plus a half step, and 44 of those fields are fractional by definition (a
// visual-analogue line, a measurement, a CYP2D6 activity score in CPIC's half steps).
// `scripts/probe-unit-equivalent.mjs` asks the same quantity in another unit, and five tools rewrite a line
// of their answer to convert the figure entered, which reads to it as a lost claim.
// `scripts/probe-negative-as-zero.mjs` enters each value as a negative, and five of its rows are quantities
// that are signed by definition or false positives of its own method (a field where 0 is refused too), and
// `scripts/probe-sign-flipped.mjs` has two more that an owner decided to leave as they are.
//
// Each of those rows is in its finder's JUDGED ledger with the reason, and the finder prints only what is
// NOT judged. This test is what makes the ledgers worth having, in both directions:
//
//   - a row that is not judged fails here, so it is a decision someone takes (fix the tool, or write down
//     why the difference is right) rather than a line in a report that already prints 56 known ones;
//   - a judged row the finder no longer reaches fails too, so a reason cannot outlive what it describes.
//
// Both directions were negative-tested by removing a ledger row and by adding a bogus one.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// `informational` lines are the finder saying what it did, not what it found. `isFinding` overrides that for
// a finder whose report is prose with indented rows rather than one row per line.
const FINDERS = [
  {
    probe: 'probe-half-step.mjs',
    what: 'a half step in an ordinal item or a count',
    fix: 'Refuse it with `gradeFault(..., true)`, `wholeFault` or `setFault` (docs/spec-v1773.md, docs/spec-v1775.md), '
      + 'or add it to JUDGED in the finder with the reason the half step is real',
    informational: [],
    minJudged: 40,
  },
  {
    probe: 'probe-negative-as-zero.mjs',
    what: 'a field answers a negative value exactly as it answers 0, which is a silent clamp',
    fix: 'Refuse the negative (docs/spec-v1740.md), or add it to JUDGED in the finder with the reason it is signed '
      + 'by definition or the row is a false positive of the method',
    informational: ['Reach:'],
    minJudged: 5,
  },
  {
    probe: 'probe-sign-flipped.mjs',
    what: 'a field reads a negative value as blank, or as its absolute value',
    fix: 'Refuse the negative or keep its sign (docs/spec-v1728.md), or add it to JUDGED in the finder with the reason',
    // Its report is a heading per kind with indented rows beneath; a row is what is indented.
    isFinding: (l) => l.startsWith('  '),
    minJudged: 2,
  },
  {
    probe: 'probe-order-swapped.mjs',
    what: 'two values whose order is fixed by definition, entered the other way round and answered as if they were not',
    fix: 'Refuse the pair with orderFault in lib/num.js (docs/spec-v1737.md), say what the reading means '
      + '(docs/spec-v1784.md), or add it to JUDGED in the finder with the reason either order is a real situation',
    informational: ['--all lists'],
    minJudged: 6,
  },
  {
    probe: 'probe-impossible-as-zero.mjs',
    what: 'an impossible value scored exactly as 0 on the path the page takes',
    fix: 'Refuse it where the ceiling already is (docs/spec-v1783.md), or add it to JUDGED in the finder with '
      + 'the reason the verdict is right for both values, or the clamp is unreachable',
    informational: ['Reach:', '"agents fenced"', '0 field', '1 field', '2 field', '3 field'],
    minJudged: 4,
  },
  {
    probe: 'probe-dated-claims.mjs',
    what: 'a date that has passed, written in the future tense',
    fix: 'Re-read it against its source and rewrite it in the past tense or update it (docs/spec-v1782.md), '
      + 'or add it to JUDGED in the finder with the reason the date belongs to a source or to a rule\'s start',
    informational: ['A line whose', '--all lists'],
    minJudged: 5,
  },
  {
    probe: 'probe-half-guarded.mjs',
    what: 'a tile that guards one missing input and stays silent on another that moves its answer',
    fix: 'Own the gap in the reading (docs/spec-v1805.md, docs/spec-v1812.md), or add it to JUDGED in the '
      + 'finder with the reason the silence is right -- the verdict cannot move, the gap is visible in what '
      + 'is printed, or the field is an optional extra',
    // Its report is a three-line preamble and then a tile per indented block; a row is what is indented.
    isFinding: (l) => l.startsWith('  '),
    informational: [],
    // spec-v1939: 13 until osha-lead-airborne-pel-shift:olp-measured was retired. Its reason was
    // "the probe cannot tell", and the probe can tell now, so the row exempts itself as `asks`.
    // The floor drops only because STALE-LEDGER above proved the row GONE rather than unread.
    minJudged: 12,
  },
  {
    probe: 'probe-omitted-field-decides.mjs',
    args: ['--all', '--only-ruled-out'],
    what: 'a tile that decides from a subset: with one field omitted the reading is `abnormal: false` and some '
      + 'value of that field would have made it true, or the tile carries no flag at all and its verdict moved',
    fix: 'Give the reading its footing (docs/spec-v1091.md, docs/spec-v1813.md), or add it to JUDGED_RULED_OUT '
      + 'or JUDGED_UNFLAGGED in the finder with the reason -- it names the value it assumed, the field is an '
      + 'optional extra, the verdict is scoped to what was entered, or the reading only LOST a clause',
    // Its report is a count line and then two indented lines per row; a row is what is indented.
    isFinding: (l) => l.startsWith('  '),
    informational: [],
    // spec-v1939: 29 until the band arm began reading a note that moved, which retired
    // osha-lead-airborne-pel-shift|olp-measured -- judged because "the ask is in the top-level
    // note, which this probe skips". Same licence as below: STALE-LEDGER proved it gone.
    //
    // spec-v1935: 32 until the `unmeasured` gap word landed, which satisfied this probe before it
    // ever reached three truelove-witts rows it had already judged. Those reasons are retired in the
    // finder, so the floor drops with them -- the STALE-LEDGER check above is what caught it, and it
    // is the check that makes lowering this safe: a floor can only be lowered for rows the finder
    // has stopped reaching, and that assertion is what proves they are gone rather than unread.
    //
    // spec-v1944: 28 -> 27. iv-phosphate-order-check|ip-k left when its band began naming the unchecked
    // potassium row; STALE-LEDGER proved it gone, the same licence.
    minJudged: 27,
  },
  {
    probe: 'probe-note-lost-in-a-branch.mjs',
    what: 'a tile that owns a gap in some configurations of its other fields and answers without owning it in '
      + 'the rest, where the missing field could still have moved the verdict there',
    fix: 'Own the gap on every path that answers (docs/spec-v1813.md, docs/spec-v1814.md), or add it to JUDGED '
      + 'in the finder with the reason -- the verdict cannot move there, the band already names what it stood '
      + 'on, or the owning configuration is about a different field',
    // Its report is a preamble and then three indented lines per row; a row is what is indented.
    isFinding: (l) => l.startsWith('  '),
    informational: [],
    minJudged: 14,
  },
  // spec-v1815: six finders that report ZERO and were not gated. A finder at zero with no gate is the one
  // state nobody notices changing: the next regression prints a row into a report nobody runs. None of
  // them needs a ledger -- there is nothing to judge -- so they are here for the other half of the test,
  // which is that a row appearing at all fails. Each one's `isFinding` is its row shape, read from the
  // `console.log` that prints a row rather than guessed: five indent, and `probe-impossible-dates` prints
  // tab-separated columns with no indent at all.
  {
    probe: 'probe-impossible-changes-nothing.mjs',
    reach: /\(reach: \d+ tiles with a computable worked example, (\d+) free numeric fields/,
    minReach: 2500, // 3690 today
    what: 'a field whose impossible value changed nothing in the reading',
    fix: 'Refuse the impossible value or make it move the answer (docs/spec-v1783.md)',
    isFinding: (l) => l.startsWith('  '),
    informational: [],
    minJudged: 0,
  },
  {
    probe: 'probe-envelope-floor.mjs',
    reach: /of (\d+) field\(s\) with a floor above 0/,
    minReach: 450, // 647 today
    what: 'a value at half of a lib/bounds.js floor above zero, still answered',
    fix: 'Apply the envelope\'s floor where the value is read (docs/spec-v1760.md)',
    // Its rows are tab-separated columns at the left margin, like probe-impossible-dates.
    isFinding: (l) => /^[a-z0-9-]+\t/.test(l),
    informational: [],
    minJudged: 0,
  },
  {
    probe: 'probe-impossible-dates.mjs',
    reach: /of (\d+) impossible dates or times/,
    minReach: 1000, // 1437 today
    what: 'an impossible date or time (February 30th, 25:00) still answered',
    fix: 'Refuse it where the date is read (docs/spec-v1737.md)',
    // Its rows are tab-separated columns at the left margin; every other line it prints is prose.
    isFinding: (l) => /^[a-z0-9-]+\t/.test(l),
    informational: [],
    minJudged: 0,
  },
  {
    probe: 'probe-impossible-reads-as-absent.mjs',
    reach: /Reach: \d+ tiles, (\d+) numeric fields whose omission/,
    minReach: 350, // 519 today
    what: 'an impossible value that reads as "not entered" while the reading does not say so',
    fix: 'Refuse it rather than reading it as absent (docs/spec-v1726.md)',
    isFinding: (l) => l.startsWith('  '),
    informational: [],
    minJudged: 0,
  },
  {
    probe: 'probe-message-promises.mjs',
    reach: /Reach: (\d+) tiles refuse an empty call/,
    minReach: 1400, // 2056 today
    what: 'a field a tile NAMES in its own refusal message and then answers without',
    fix: 'Require it, or stop naming it in the message (rule 23, docs/spec-v1181.md)',
    isFinding: (l) => l.startsWith('  '),
    informational: [],
    minJudged: 0,
  },
  {
    probe: 'probe-missing-list-reach.mjs',
    reach: /Reach: (\d+) tile\(s\) with a worked example and 3\+ filled fields/,
    minReach: 1200, // measured below today
    what: 'a tile that refuses with a list of inputs and has OTHER inputs that move the verdict unnamed',
    fix: 'Name them in the list, or own the gap in the reading (docs/spec-v1091.md)',
    isFinding: (l) => l.startsWith('  '),
    informational: [],
    minJudged: 0,
  },
  {
    // spec-v1932: a report became a gate. Its static half finds a function whose siblings refuse an
    // impossible measurement and it does not, and that half is a SUSPECT list -- eleven of its eighteen
    // rows refuse by hand, with no helper name to grep for. Each suspect is now driven at 999999, so a row
    // is a tool that answered.
    probe: 'probe-unguarded-sibling.mjs',
    reach: /Reach: (\d+) sibling\(s\) of a guarded function were compared/,
    minReach: 350, // 485 today
    what: 'a function whose siblings refuse an impossible measurement, and whose own tool still answers one',
    fix: 'Apply the guard the module already uses (docs/spec-v1202.md, docs/spec-v1932.md), or add it to '
      + 'JUDGED in the finder with the source search that found no ceiling to cite -- spec-v1206 and '
      + 'spec-v1797 both forbid one that is chosen rather than cited',
    isFinding: (l) => l.startsWith('  '),
    informational: [],
    minJudged: 5, // 6 until spec-v2028 guarded goldSpirometry's negative FEV1, retiring its row
  },
  {
    probe: 'probe-envelope-unbounded.mjs',
    reach: /Reach: (\d+) field\(s\) map to one of/,
    minReach: 700, // 1055 today
    what: 'a value an order of magnitude past a ceiling lib/bounds.js already declares, still answered',
    fix: 'Apply the envelope where the value is read (docs/spec-v1404.md, docs/spec-v1741.md)',
    isFinding: (l) => l.startsWith('  '),
    informational: [],
    minJudged: 0,
  },
  {
    probe: 'probe-reversal.mjs',
    what: 'a formula that turns once and runs on to the edge of its own input range, which is the smell of a '
      + 'cap nobody read',
    fix: 'Apply the cap the source states (docs/spec-v1718.md), or add the calculator to JUDGED in the finder '
      + 'with the reason it really is non-monotone -- a symmetric severity score, a banded criterion, a '
      + 'published squared or reciprocal term, a two-sided reference interval, or a distance',
    // Its rows are two indented lines under an indented header; a row is what is indented.
    isFinding: (l) => l.startsWith('  '),
    informational: [],
    minJudged: 38,
  },
  {
    probe: 'probe-fraction-rounded.mjs',
    what: 'a fractional value in a whole-number field, silently rounded to the nearest whole number',
    fix: 'Refuse the fraction with `gradeFault(..., true)` or `wholeFault` (docs/spec-v1722.md), or add it to '
      + 'JUDGED in the finder with the reason -- only a printed figure moves, the band\'s published edges are '
      + 'at that precision, or the score is published as an integer',
    isFinding: (l) => l.startsWith('  '),
    informational: ['Reach:'],
    minJudged: 46,
  },
  {
    probe: 'probe-helper-behaviour-drift.mjs',
    what: 'copies of one helper name that answer the same question differently when driven over a battery '
      + 'of plausible and impossible readings',
    fix: 'Give them one behaviour and add the name to `check-helper-drift`\'s WATCHED set (docs/spec-v1818.md), '
      + 'or add the name/arity to JUDGED in the finder with the reason they are two different functions '
      + 'wearing one short name',
    // Its rows are a group header at the left margin and indented detail beneath; a header is the finding.
    isFinding: (l) => /DISAGREE|not comparable/.test(l),
    informational: [],
    minJudged: 6,
  },
  {
    probe: 'probe-entered-asked-for.mjs',
    reach: /Reach: (\d+) numeric fields with a worked example/,
    minReach: 7000, // 10891 today
    what: 'a field that answers a value the reader ENTERED with the sentence an empty box gets, naming no '
      + 'range at all -- the strong half of the report, where retyping the value produces the same words',
    fix: 'State the range in the refusal, taking the number from what the tool already enforces -- a reader\'s '
      + 'literal, a regex, a label\'s parenthetical (docs/spec-v1829.md, docs/spec-v1830.md, docs/spec-v1831.md)',
    // The strong rows carry a `=` marker; the weak ones (whose sentence DOES state a range) are indented
    // plainly and are a reading list, not a gate.
    isFinding: (l) => l.startsWith('  = '),
    informational: [],
    minJudged: 0,
  },
  {
    probe: 'probe-blank-as-zero.mjs',
    what: 'a BLANK field read as an entered 0, where that moves the answer and nothing on screen says the '
      + 'value was not given',
    fix: 'Tell a blank from a zero where the quantity cannot BE zero (docs/spec-v1040.md, docs/spec-v1832.md), '
      + 'or add it to JUDGED in the finder with the reason zero is a real reading there -- a count, an '
      + 'amount, an unburned area, a drug not taken, or a reading that only lost a clause',
    isFinding: (l) => l.startsWith('  '),
    informational: ['Reach:'],
    // spec-v1940: 41 until mcp/fields.js stopped turning a blank number into a stated zero on the
    // way in. Four AMOUNT rows left because the behaviour they described stopped happening -- the
    // best reason a judged row can go -- and STALE-LEDGER named all four. Read the probe's reach
    // line for the result, not this floor: 386 blanks reading exactly as an entered 0 became 382.
    minJudged: 37,
  },
  {
    // spec-v1941: the enum twin, gated at zero from its first run rather than carried as a report.
    // 89 enum fields have a `to` that returns 0 for a blank, exactly the coercion spec-v1940 fixed
    // for numbers -- and the enum path refuses the value before anything can read that zero, so
    // there was no defect to fix. This locks the property instead: 3,547 filled selects driven
    // blank, 3,523 refused, 24 owning the gap in their reading, none answering in silence.
    //
    // The reach floor is the assertion that matters, since a run that drove nothing would report
    // no rows just as happily. Sabotage-tested before it was wired: adding '' to bo-mmrc's values
    // made the probe report TWO tiles, bode-index and mmrc-dyspnea (one adapter field, two tiles),
    // the latter reading "mMRC grade 0: breathless only with strenuous exercise" off a blank.
    probe: 'probe-blank-enum.mjs',
    reach: /Reach: (\d+) filled enum field\(s\) driven blank/,
    minReach: 3000, // 3547 today
    what: 'a graded select that ACCEPTS a blank, answers anyway, moves the verdict, and says nothing about '
      + 'the field -- so its unanswered state is silently a scoring level',
    fix: 'Refuse the blank by name, as 3,523 of these fields already do, or own the gap in the reading; a '
      + 'select whose blank scores is rule 8 and rule 9 holding at once (test/integration/'
      + 'scoring-select-probe.spec.js, docs/spec-v1118.md)',
    isFinding: (l) => l.startsWith('  ') && l.includes('|'),
    informational: ['Reach:'],
    minJudged: 0,
  },
  {
    probe: 'probe-blank-list-field.mjs',
    what: 'a quantity INSIDE a pasted line whose blank is read as a figure, where a per-field sweep can only '
      + 'blank the whole list and every such tool refuses that (docs/spec-v1879.md)',
    fix: 'Pass the blank on as absent and let the library refuse it by name (docs/spec-v1880.md), or add it '
      + 'to JUDGED in the finder with the reason the blank is a real reading -- a preference nobody stated, '
      + 'or a date whose absence is already read the safe way',
    isFinding: (l) => l.startsWith('  ') && l.includes('|'),
    informational: ['Reach:'],
    minJudged: 3,
  },
  {
    probe: 'probe-zero-in-a-pasted-line.mjs',
    reach: /(\d+) quantity\(s\) over 1 driven/,
    minReach: 170, // 245 today
    what: 'a quantity inside a pasted line whose ZERO reaches the verdict the real value reaches, where 1 -- '
      + 'between the two -- does not, so the smallest reading is treated as the strongest (docs/spec-v1881.md)',
    fix: 'Say in the band that the verdict was reached over part of what was pasted and name what it left '
      + 'out (docs/spec-v1881.md), refuse the zero where the quantity cannot BE zero, or add it to JUDGED in '
      + 'the finder with the reason zero belongs on that side of the boundary',
    isFinding: (l) => l.startsWith('  ') && l.includes('|'),
    informational: ['Reach:', 'boundary:', 'the two'],
    minJudged: 0,
  },
  {
    probe: 'probe-note-excludes-band-silent.mjs',
    what: "an answer whose NOTES say a row was left out where the BAND, the line a reader reads first, "
      + 'speaks for the whole input (docs/spec-v1882.md)',
    fix: 'Carry the exclusion in the band, in the house wording the finder lists -- that something was left '
      + 'out AND that the figures do not include it (docs/spec-v1882.md) -- or add it to JUDGED in the '
      + 'finder with the reason the band is right to leave it out',
    isFinding: (l) => l.startsWith('  ') && l.includes('|'),
    informational: ['Reach:', 'speaks for the whole input'],
    minJudged: 6,
  },
  {
    probe: 'probe-exclusion-note-no-band.mjs',
    what: "a module whose note reports a row dropped from its own answer where the BAND neither carries the "
      + 'exclusion nor names what the note counts -- the static half of the question, reaching every module '
      + 'and not only the pasted-list examples (docs/spec-v1883.md)',
    fix: 'Carry the exclusion in the band, in the house wording the finder lists (docs/spec-v1883.md), or '
      + 'add it to JUDGED in the finder with the reason the band is right to say nothing -- a standing scope '
      + 'caveat, a count that already states the exclusion, or a note that gives the reason for a verdict '
      + 'the band states. Drive the module first: this finder names a module, not a line',
    isFinding: (l) => l.startsWith('  ') && l.includes('|'),
    informational: ['Reach:', 'exclusion nor names'],
    minJudged: 4,
  },
  {
    probe: 'probe-row-that-vanished.mjs',
    reach: /(\d+) row\(s\) duplicated/,
    minReach: 120, // 179 today
    what: 'a row pasted a second time that the answer neither used nor accounted for, which is the one '
      + 'question docs/spec-v1882.md and docs/spec-v1883.md cannot ask: they need the module to have WRITTEN '
      + 'a note, and a row dropped in silence has none (docs/spec-v1884.md)',
    fix: 'Give the dropped row a line of its own, the way the rows beside it get one (docs/spec-v1884.md), '
      + 'or add it to JUDGED in the finder with the reason a repeat is right not to move the answer -- a '
      + 'dedupe rule, a keyed row, a figure that is not a count',
    isFinding: (l) => l.startsWith('  ') && l.includes('|'),
    informational: ['Reach:', 'the tool answered'],
    minJudged: 0,
  },
  {
    probe: 'probe-band-not-in-source.mjs',
    args: ['--all'],
    // spec-v1931: the only finder here that asks a publisher anything, so the
    // only one this gate cannot run in CI. It is SKIPPED there rather than
    // passed: its reach is the population, which is computed offline and would
    // be met by a run that examined nothing -- exactly the "found nothing versus
    // looked at nothing" confusion the reach line exists to prevent. The probe
    // itself does no network in CI either (spec-v1930 is what that costs).
    network: true,
    // The GATED number is the population, not the sample. What matters is that it
    // keeps seeing the 1,151 tiles that make the claim, because a collapse there
    // means it stopped finding the claim surface at all (spec-v1916). How many it
    // can actually READ is deliberately ungated, and spec-v1931 is the reason:
    // once it resolved DOIs and PMIDs through Europe PMC the readable count went
    // from 3 tiles to 1,066 candidates, and then two runs an hour apart read 70
    // and 21 of them -- that number moves with a publisher's rate limiter, so
    // gating it would fail the build for someone else's throttling.
    reach: /out of (\d+) tiles that claim their numeric bands are their source's/,
    minReach: 800, // 1151 today
    // The summary line is a count, not a row: without this the gate reads
    // "0 tile(s) state a band number..." as a finding and fails on a clean run.
    isFinding: (l) => / band number\(s\) absent from PMC/.test(l),
    what: 'a tile whose interpretation sets sourceQuoted: true -- a claim that its bands are its SOURCE\'s '
      + 'and not the house\'s -- while stating a band number the source does not contain. spec-v1915 found '
      + 'the Edmonton Frail Scale crediting five frailty cut-points to a paper that publishes none',
    fix: 'Read the source before believing a hit: a paper may write "six" for 6, state a cutoff in other '
      + 'units, or carry its table as an image. Where the attribution is wrong, correct the ATTRIBUTION '
      + 'and disclose any disagreement rather than re-cutting a live threshold on a count of papers '
      + '(docs/spec-v1915.md). This probe reads 3 of 1,151 claims; its clean report is not a clean bill '
      + 'of health for the rest',
    minJudged: 0,
  },
  {
    probe: 'probe-clause-no-test-renders.mjs',
    reach: /appended clauses with prose a test could match: (\d+)/,
    minReach: 8, // 16 today
    what: 'an appended conditional clause -- the sentence that says what the figures do not cover, or which '
      + 'cutoff is disputed -- whose wording no unit test renders. A worked example is clean by construction, '
      + 'so the published example never shows one and every example gate is blind to it (docs/spec-v1871.md)',
    fix: 'Drive the condition in a unit test and assert the clause, the way docs/spec-v1876.md pinned four '
      + 'correct-but-unasserted branches; or add it to JUDGED in the finder with what driving it found',
    isFinding: (l) => l.startsWith('  ') && l.includes('\t'),
    informational: ['appended clauses', 'whose wording', 'PINNED', 'OPEN:', 'unjudged:'],
    // spec-v1888: 0, and deliberately. All seven rows this finder reported were driven, none was wrong, and
    // all seven are now PINNED by unit tests -- so the finder reports nothing and the ledger vouches for
    // nothing. A ledger that empties because its rows were FIXED is the end state (docs/spec-v1794.md).
    minJudged: 0,
  },
  {
    probe: 'probe-declared-cap-configs.mjs',
    reach: /Reach: (\d+) field\(s\) with a declared bound/,
    minReach: 2000, // 2820 today
    what: 'a declared bound the library answers past in some configuration, so the page answers what the agent is refused',
    fix: 'Hoist the guard above the branch split with gradeFault (docs/spec-v1780.md), drop the declaration, '
      + 'or add it to JUDGED in the finder with the reason',
    informational: ['Reach:', '--all lists'],
    // spec-v1794: 0, and deliberately. The one row this ledger carried was peds-weight-est's years floor,
    // left as a reader-facing choice; the choice has been made and the row is closed, not judged. A ledger
    // that empties because its last finding was FIXED is the end state this whole vein is aiming at.
    minJudged: 0,
  },
  {
    probe: 'probe-absent-example-field.mjs',
    what: 'a field absent from its worked example that discards an impossible value in silence',
    fix: 'Refuse the impossible value (docs/spec-v1778.md), or add it to JUDGED in the finder with the reason '
      + 'the value was used, or read as absent AND disclosed',
    informational: ['Reach:', '0 field'],
    isFinding: (l) => l.includes('\t') && !l.startsWith('==') && !l.startsWith('NEVER-READ'),
    minJudged: 7,
  },
  {
    // spec-v1805: already at zero when the sweep reached it, and gated so it stays there. Its exclusions
    // are measured and printed in its reach line, so it needs no ledger.
    probe: 'probe-refusal-unrendered.mjs',
    reach: /Reach: (\d+) renderers read/,
    minReach: 1400, // 2098 today
    what: 'a refusal the library can return that the page would not show, so a reader sees nothing where an agent is told why',
    fix: 'Render the refusal the library returns (docs/spec-v1046.md), or make the state unreachable from either surface',
    informational: ['actionable tile(s).', 'Excluded:', 'Reach:', 'Wrong-key and reachable'],
    isFinding: (l) => l.includes('\t'),
    minJudged: 0,
  },
  {
    // spec-v1805: the same -- at zero, and gated. It asks whether the asking/disclosing vocabulary that
    // exempts a dropped-field reading is earning that exemption on text the tool added for the purpose, or
    // on words that happened to be there already.
    probe: 'probe-static-exemption.mjs',
    reach: /Reach: (\d+) calculators have a worked example/,
    minReach: 2000, // 2348 today
    what: 'a dropped-field reading exempted only by text that was already there, about a gap that did not exist when it was written',
    fix: 'Say what the missing field would change (docs/spec-v1778.md), or let the row be reported',
    informational: ['row(s) across', 'Reach:', '(Verdict-moving rows only', 'about a gap that'],
    isFinding: (l) => l.includes('\t'),
    minJudged: 0,
  },
  {
    // spec-v1804: all 58 of its rows across 19 tools are fixed, and it has no ledger: a refusal that names
    // a camelCase argument is never the right answer, because no control anywhere shows that word.
    probe: 'probe-identifier-in-refusal.mjs',
    reach: /Reach: (\d+) tool\(s\) with a computable worked/,
    minReach: 900, // 1377 today
    what: 'a refusal that names an input by the developer\'s name for it, in a tool whose promise is plain language',
    fix: 'Print the item table\'s own prose (docs/spec-v1790.md, docs/spec-v1804.md) -- add a `text` beside '
      + 'the key where the table has none, as lib/thwaites-v529.js has always had',
    informational: ['refusal(s) across', 'Reach:', 'The fix is'],
    isFinding: (l) => l.includes('\t'),
    minJudged: 0,
  },
  {
    // spec-v1803: nineteen rows became one once it asked the adapters whether a default can fire at all --
    // `vis`'s six vasoactive doses are all declared required, so the zeros in its signature are unreachable
    // -- and that one was fixed by saying the default in the label.
    probe: 'probe-default-in-answer.mjs',
    what: 'a defaulted parameter whose value is printed into the tool\'s own answer, as though someone had entered it',
    fix: 'Ask for it, or say the default in the control (docs/spec-v1132.md, docs/spec-v1803.md), or add it '
      + 'to JUDGED in the finder with the disclosure the control already makes',
    informational: ['defaulted parameter(s)'],
    isFinding: (l) => /^ {2}lib\/\S+\.js:\d+ {2}/.test(l),
    minJudged: 9,
  },
  {
    // spec-v1803: its one row was read and judged -- the call site guards from the RAW value, which this
    // finder cannot see from the `num()` line alone. Its own note says a row is a suspect, not a defect,
    // and a suspect that has been read is noise on every later run.
    probe: 'probe-optional-read-as-zero.mjs',
    what: 'a field the page calls optional, read with Number() so a blank arrives as a measurement of zero',
    fix: 'Read the raw value to tell blank from 0 (docs/spec-v1213.md), or add it to JUDGED in the finder '
      + 'with the guard the call site already has',
    informational: ['optional-labelled fields'],
    isFinding: (l) => /^ {2}\S+\.js:\d+ {2}/.test(l),
    minJudged: 1,
  },
  {
    // spec-v1803: a gate once it learned that lib/upload-worker.js is a surface too. It reported three
    // libraries as reading a key nobody can say; a reader supplies all three by dropping a CSV on the page.
    probe: 'probe-unsupplied-input.mjs',
    what: 'a library reading an input no surface supplies, so the branch behind it decides for everyone who could not say it',
    fix: 'Ask for it on the adapter and the page, or drop the branch (docs/spec-v1403.md, docs/spec-v1803.md), '
      + 'or add it to JUDGED in the finder with the reason the key is an alternative to one that IS asked for',
    informational: ['calculator(s) read', 'Reach:'],
    isFinding: (l) => l.trim().startsWith('  ') === false && l.includes('   (mcp/adapters/'),
    minJudged: 1,
  },
  {
    // spec-v1802: the last of the envelope finders. It has no ledger because its three non-findings are
    // MEASURED, not judged: a cap that moves with another input, a cap on the range the tool reports its
    // output in, and a range the field itself declares. Each is counted in the reach line.
    probe: 'probe-envelope-inside.mjs',
    reach: /of (\d+) value\(s\) just inside an envelope/,
    minReach: 1200, // 1701 today
    what: 'a value just inside a lib/bounds.js envelope refused by a narrower cap that nothing declares',
    fix: 'Declare the narrower cap on the adapter descriptor (docs/spec-v1802.md), or widen the library to '
      + 'the envelope where the narrower copy was an older one',
    informational: ['of 1700 value'],
    isFinding: (l) => l.includes('\t'),
    minJudged: 0,
  },
  {
    // spec-v1801: the last of the declaration finders to become a gate, because it is the last to reach
    // zero. Every DECLARABLE row it has found since spec-v1777 is now declared -- 2,667 of 5,189 number
    // fields -- and the two it still reaches are not declarations at all.
    probe: 'probe-undeclared-cap.mjs',
    what: 'a field whose library enforces a stable, unit-free cap that nothing declares',
    fix: 'Declare it on the adapter descriptor as a literal min/max (docs/spec-v1795.md), or name the '
      + 'envelope where the library applies one, or add it to JUDGED in the finder with the reason it is not a declaration',
    // --all also prints the three sections that explain why a cap was NOT offered; those are not findings.
    informational: ['== ', 'Reach:'],
    isFinding: (l) => l.includes('\t') && !l.startsWith('JUDGED') && !/\t\[(= BOUNDS|moves with|rescaled by|declaration spans)/.test(l),
    minJudged: 2,
  },
  {
    // spec-v1841: the mirror of probe-undeclared-cap for an ENVELOPE. It reaches zero the day its last
    // declarable field is declared; the seven it still names were each driven and have no answerable,
    // every-configuration edge (a unit select, a per-regimen dose table, a fixed-activity protocol, or an
    // output-range guard), so they are judged. Nothing else gated a NEW undeclared envelope before this.
    probe: 'probe-undeclared-envelope.mjs',
    what: 'a field whose library refuses outside a lib/bounds.js envelope while the agent surface declares no range, so an agent learns the edge by being refused',
    fix: 'Drive the field, and if a static every-configuration edge holds declare it on the adapter descriptor '
      + '(docs/spec-v1840.md, docs/spec-v1841.md), or add it to JUDGED in the finder with the reason no static edge holds',
    // Its findings are indented one per line; the count line, the sentence after it and the Reach lines are not.
    isFinding: (l) => l.startsWith('  '),
    informational: [],
    minJudged: 7,
  },
  {
    // spec-v1800: promoted the day its last row was judged. Its findings CAN be deliberate -- an infusate's
    // electrolytes are not a patient's, a unit converter converts, and a rewarming tool is opened for the
    // record-breaking case -- so unlike probe-borrowed-envelope it carries a ledger.
    probe: 'probe-envelope-unenforced.mjs',
    what: 'a field that IS one of lib/bounds.js\'s quantities, answered outside that quantity\'s envelope',
    fix: 'Apply the envelope the 569 other fields of that quantity apply (docs/spec-v1799.md, '
      + 'docs/spec-v1800.md), or add it to JUDGED in the finder with the reason the value is ordinary',
    informational: [],
    isFinding: (l) => l.includes('\t') && !l.startsWith('OK'),
    minJudged: 11,
  },
  {
    // spec-v1797: promoted the day it was written, because the 163 rows it found were all one refactor --
    // a borrowed envelope plus a scale is an obfuscated literal -- and the refactor is done. It has no
    // ledger: a borrowed envelope is never the right answer, so there is nothing here to judge.
    probe: 'probe-borrowed-envelope.mjs',
    reach: /Reach: (\d+) accepted/,
    minReach: 500, // 706 today
    what: 'a field naming a lib/bounds.js envelope for a quantity it is not, which its library never mentions',
    fix: 'State the range the library enforces as a literal, or name the envelope that does fit '
      + '(docs/spec-v1796.md, docs/spec-v1797.md) -- and drop the boundScale, which was chosen for the borrowed numbers',
    informational: [],
    isFinding: (l) => l.includes('\t') && !l.startsWith('OK'),
    minJudged: 0,
  },
  {
    // spec-v1794: promoted from a hand-run report to a gate once its eighteen rows were fixed. It is the
    // mirror of probe-declared-cap-configs: that one asks whether a declaration holds in every
    // CONFIGURATION, this one whether the library enforces it at all.
    probe: 'probe-adapter-only-bounds.mjs',
    what: 'a range the adapter declares and the library does not enforce, so the page answers what the agent is refused',
    fix: 'Declare the range the library actually enforces (docs/spec-v1794.md) -- never an envelope borrowed for '
      + 'its numbers -- or add the guard to the library, or add it to JUDGED in the finder with the reason',
    informational: ['row(s) of'],
    isFinding: (l) => l.includes('\t') && !l.startsWith('=='),
    minJudged: 1,
  },
  {
    // spec-v1844: zero on its first clean run, and gated there. Its reach is measured in the line it prints
    // -- the comparisons it READ -- because a parser that has been quietened says nothing in exactly the way
    // a clean catalog does; test/unit/band-contradiction.test.js is the other half, and shows it speaking.
    probe: 'probe-band-contradiction.mjs',
    reach: /(\d+) comparisons read/,
    minReach: 750, // 1098 today
    what: 'an answer that reports a figure and names a line that figure did not clear, in one sentence',
    fix: 'Fix the band edge or the sentence so the two halves of the answer agree (docs/spec-v1844.md)',
    isFinding: (l) => /^[a-z0-9-]+ {2}\[/.test(l),
    informational: ['probe-band-contradiction:'],
    minJudged: 0,
  },
  {
    // spec-v1845: the other half of the same agreement -- not whether the figure clears the line printed
    // beside it, but whether the band turns where the wording says it does. Its three rows were all one
    // defect: a band read from an unrounded value and printed rounded, so one figure stood on both sides of
    // an edge. Gated at zero, with no ledger.
    probe: 'probe-band-edge.mjs',
    what: 'a band that turns where its own wording does not say it does, or under one printed figure',
    fix: 'Print the figure at the precision the cutoff needs with `dpSafe` in lib/cut-display.js, move the '
      + 'cutoff the wording states (docs/spec-v1845.md), or add it to JUDGED in the finder with the reason '
      + 'one figure can carry two readings there (docs/spec-v1846.md)',
    isFinding: (l) => /^[a-z0-9-]+\t/.test(l) && !l.startsWith('JUDGED') && !l.startsWith('STALE-LEDGER'),
    informational: ['probe-band-edge:'],
    minJudged: 1,
  },
  {
    // spec-v1848. A figure interpolated into a sentence without being rounded first shows the reader sixteen
    // digits of a quantity measured to one: "the 0.3999999999999999 units left". The threshold is 12
    // significant decimals, which no measurement or published coefficient in this catalog reaches.
    probe: 'probe-raw-float.mjs',
    what: 'float noise printed into an answer',
    fix: 'Round the figure where it is computed with `r1`/`r2`/`r3` from lib/num.js, or `dpSafe` when a '
      + 'cutoff is beside it (docs/spec-v1848.md), or add it to JUDGED in the finder with the reason the '
      + 'digits are published rather than computed',
    isFinding: (l) => /^[a-z0-9-]+\t/.test(l) && !l.startsWith('JUDGED') && !l.startsWith('STALE-LEDGER'),
    informational: ['probe-raw-float:'],
    minJudged: 1,
  },
  {
    // spec-v1849, widened in spec-v1850. A library holds its reference data in a module constant and returns
    // it, not a copy: the caller is handed the data every later answer is built from. blood-compat built its
    // own sentence from the array it returned, so one push onto an answer changed what the next answer said.
    // Objects are the same question: `ridley-jopling` copied its list and left every row in it shared.
    probe: 'probe-shared-result.mjs',
    reach: /across (\d+) calculator\(s\) read/,
    minReach: 2000, // 2344 today
    what: 'an answer that hands back the data every other answer is built from',
    fix: 'Return a copy -- `[...CONST]` or `{ ...CONST }` at the return, and both when the rows of a list are '
      + 'objects (docs/spec-v1849.md, docs/spec-v1850.md) -- or add it to JUDGED in the finder with the '
      + 'reason the live copy is what the caller is meant to hold',
    isFinding: (l) => /^[a-z0-9-]+\t/.test(l) && !l.startsWith('JUDGED') && !l.startsWith('STALE-LEDGER'),
    informational: ['probe-shared-result:'],
    minJudged: 0,
  },
  {
    // spec-v1851. A quantity of five or more digits printed without the thousands separator the rest of the
    // catalog prints -- "bag 1 15000 mg", "WBC 18000 cells/uL is at or above the 15,000 threshold". Only
    // tools that group a quantity somewhere themselves are read, which is what makes a bare figure a
    // contradiction rather than a style, and only answers, not refusals quoting back a nonsense entry.
    probe: 'probe-ungrouped-quantity.mjs',
    reach: /across (\d+) calculator\(s\) that group a quantity/,
    minReach: 350, // 471 today
    what: 'a five-digit quantity printed without the separator its own library writes elsewhere',
    fix: 'Wrap the figure in `grouped` from lib/num.js where it is printed (docs/spec-v1851.md), or add it '
      + 'to JUDGED in the finder with the reason this figure is written bare on purpose',
    isFinding: (l) => /^[a-z0-9-]+\t/.test(l) && !l.startsWith('JUDGED') && !l.startsWith('STALE-LEDGER'),
    informational: ['probe-ungrouped-quantity:'],
    minJudged: 0,
  },
  {
    // spec-v1853. A count of exactly one printed with the plural noun beside it -- "Fever 1 days", "aPTT 1
    // seconds", "Mean 1 minutes" -- and the same question asked of a rank, where "1th" was said. 309
    // libraries already write the agreement by hand; these 87 answers forgot, one of them twice in a line.
    // spec-v1855: its drive was the counts a reader TYPES, and four of these counts are ones the library
    // derives -- "7 weeks 1 days" is the remainder of 50 days divided by 7. 24 values a field now.
    probe: 'probe-plural-agreement.mjs',
    what: 'a count of one printed with a plural noun, or a rank with the wrong ordinal ending',
    fix: 'Print the noun with `plural` and the rank with `ordinal`, both from lib/num.js '
      + '(docs/spec-v1853.md), or add it to JUDGED in the finder with the reason the word is not a count',
    isFinding: (l) => /^[a-z0-9-]+\t/.test(l) && !l.startsWith('JUDGED') && !l.startsWith('STALE-LEDGER'),
    informational: ['probe-plural-agreement:'],
    minJudged: 3,
  },
  {
    // spec-v1854. Money printed in a shape the catalog does not use: a dollar amount of five or more digits
    // with no separator in it, or a figure named "N dollars" instead of signed. 46 libraries declare a local
    // `money` and every one of them groups; four printed "$6500.00 = $21664.50" and "$19999988.000000".
    probe: 'probe-money-format.mjs',
    reach: /across (\d+) calculator\(s\) read/,
    minReach: 2000, // 2348 today
    what: 'a money figure printed without the separators every other calculator gives it',
    fix: 'Print it with `money` from lib/num.js, to the places the figure is quoted to '
      + '(docs/spec-v1854.md), or add it to JUDGED in the finder with the reason this figure is written bare',
    isFinding: (l) => /^[a-z0-9-]+\t/.test(l) && !l.startsWith('JUDGED') && !l.startsWith('STALE-LEDGER'),
    informational: ['probe-money-format:'],
    minJudged: 0,
  },
  {
    probe: 'probe-unit-equivalent.mjs',
    what: 'an answer that moves when the same quantity is entered in another unit',
    fix: 'Fix the conversion (docs/spec-v1771.md), or add it to JUDGED in the finder with the reason the difference is right',
    informational: ['FILLED'],
    minJudged: 5,
  },
  {
    // spec-v1944: gated once its last open row was fixed or judged. It drops one answered field at a time
    // from every worked example and reports an answer that moved without asking for the value or saying it
    // was missing. It was a report for 870 specs because it never reached zero: 118 rows, then 53 once the
    // finder itself was corrected (spec-v1942), then 0 when every remaining row was driven -- two were
    // defects (a blank blood gas scored as normal in geneva-original, an unchecked potassium in
    // iv-phosphate-order-check) and 50 are judged in the finder with their reasons.
    //
    // A finding is an indented row; the header and the reach lines are not. The judged floor is what proves
    // the drive still runs: the reach line counts catalog fields in a loop of its own and prints the same
    // number whether or not anything was dropped (test/unit/omitted-item-ledger.test.js records that
    // sabotage), while 70 judged rows can only print if 70 tiles were actually driven.
    probe: 'probe-omitted-item.mjs',
    what: 'an answered field, dropped, moved the answer without the tile asking for it or saying it was missing',
    fix: 'Ask for the value or name the gap in the reading (docs/spec-v1944.md), or add it to JUDGED in the finder '
      + 'with the reason the narrower answer is right',
    isFinding: (l) => l.startsWith('  '),
    reach: /Reach: (\d+) number and \d+ enum fields are dropped/,
    minReach: 4500,
    minJudged: 60,
  },
  {
    // spec-v1982. The engine writes a number under one millionth as "9.537e-7", and 13 tools put that into
    // a sentence: "Carrier probability 9.537e-7" after 20 unaffected sons, "theta 6.071e-9" at
    // eeg-band-power's own worked example. The house form is "9.537 × 10⁻⁷" (`plainNum` in lib/num.js).
    // Negative-tested by restoring lib/bayes-table.js: x-linked-bayes-risk reports 2 rows.
    probe: 'probe-exponent-notation.mjs',
    what: 'a figure printed in JavaScript exponent notation',
    fix: 'Interpolate it through `plainNum()` from lib/num.js, or `fmt()`, which calls it (docs/spec-v1982.md)',
    informational: ['probe-exponent-notation:'],
    isFinding: (l) => /^[a-z0-9-]+\t/.test(l),
    reach: /probe-exponent-notation: (\d+) answers read/,
    minReach: 450000, // 511,379 today
    minJudged: 0,
  },
];

// spec-v1911: both streams from one run. A finder prints its findings on stdout and its reach -- how much
// it examined -- on stderr, so a gate that reads only stdout cannot tell "found nothing" from "looked at
// nothing". spawnSync replaces execFileSync here only to hand back stderr as well; the throw on a non-zero
// exit is reproduced exactly, because the caller reports that as "the finder did not run".
const runBoth = (probe, args = []) => {
  const r = spawnSync(
    process.execPath,
    [fileURLToPath(new URL(`../../scripts/${probe}`, import.meta.url)), ...args],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  );
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(`${probe} exited ${r.status}: ${(r.stderr || '').trim().slice(0, 200)}`);
  return { out: r.stdout || '', err: r.stderr || '' };
};

const run = (probe, args = []) => runBoth(probe, args).out;

for (const f of FINDERS) {
  // One run per finder, with --all, so both halves of the ledger are read from the same output: the judged
  // rows print with their reasons, and everything else is a finding.
  test(`${f.probe}: every row is judged or gone, no judgement is stale, and each reason reads`, (t) => {
    if (f.network && process.env.CI) {
      t.skip('asks a publisher: run it locally, where its reach means something');
      return;
    }
    let out = '';
    // spec-v1813: `args` for a finder whose ledger covers ONE section of a longer report; the rest of
    // its sections are a reading list and are not gated.
    let err = '';
    try {
      ({ out, err } = runBoth(f.probe, f.args || ['--all']));
    } catch (e) { assert.fail(`the finder did not run: ${e.message}`); }
    const lines = out.split('\n').filter((l) => l.trim() !== '');
    const judged = lines.filter((l) => l.startsWith('JUDGED'));
    const stale = lines.filter((l) => l.startsWith('STALE-LEDGER'));
    const rest = lines.filter((l) => !l.startsWith('JUDGED') && !l.startsWith('STALE-LEDGER'));
    const found = rest.filter((l) => (f.isFinding ? f.isFinding(l) : !(f.informational || []).some((p) => l.startsWith(p))));

    assert.deepEqual(stale, [], `the ledger judges something the finder no longer reaches:\n${stale.join('\n')}`);
    assert.deepEqual(found, [], `${f.what}. ${f.fix}:\n${found.join('\n')}`);
    assert.ok(judged.length >= f.minJudged, `only ${judged.length} judged rows; the ledger should still cover them`);

    // spec-v1911: what it looked at, not only what it found.
    //
    // 21 of these finders are pinned at minJudged 0 -- nothing in their ledger, nothing in their output, and
    // nothing that can tell "no tile has this defect" from "no tile was examined". For the ones that already
    // print a denominator, that number is the answer, and it was going unread: a finder prints its reach on
    // stderr, which the gate did not capture. A floor well under today's count survives refactoring and
    // still fails the day a selector stops matching.
    if (f.reach) {
      const m = f.reach.exec(`${out}\n${err}`);
      assert.ok(m, `${f.probe} printed no reach line matching ${f.reach}; it may no longer examine anything`);
      assert.ok(Number(m[1]) >= f.minReach,
        `${f.probe} examined only ${m[1]}, under its floor of ${f.minReach}: its reach has collapsed, so a `
        + 'clean report here means nothing. Find what stopped matching before trusting it.');
    }
    for (const line of judged) {
      const parts = line.split('\t');
      const why = parts[parts.length - 1];
      assert.ok(why && why.length > 25, `${parts[1]}:${parts[2]} has no reason worth reading: ${why}`);
    }
  });
}

// spec-v1782: a precision rule is a claim that certain rows are honest, and the cheapest way to get a quiet
// report is to write one that is too wide. The dated-claims finder skips a passed date beside a date still
// ahead in the same clause, and skips a worked example's expected output. Driven at a date past every future
// claim in the catalog, it must still report the ones that have then gone stale -- so the rules narrow it
// rather than blind it.
test('probe-dated-claims.mjs still finds a claim once its own future date has passed', () => {
  const out = run('probe-dated-claims.mjs', ['--as-of', '2028-01-01']);
  const rows = out.split('\n').filter((l) => /^(lib|views|mcp)\/.*\t20\d\d-\d\d-\d\d/.test(l));
  assert.ok(rows.length > 10, `only ${rows.length} rows as of 2028-01-01; the structural rules may be too wide`);
  assert.ok(rows.some((l) => l.includes('2027-11-27')),
    'the DSCSA exemptions run until November 27, 2027, so that claim must be stale as of 2028');
});
