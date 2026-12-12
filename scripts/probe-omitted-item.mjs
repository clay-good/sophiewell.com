#!/usr/bin/env node
// spec-v1073: what the agent surface does with an item nobody answered.
//
// The gate beside this (test/mcp/rated-items-are-required.test.js) asks the
// narrow, mechanical half of the question: does a calculator built ENTIRELY of
// rated items answer a call carrying none of them? Seventeen did, and all
// seventeen are fixed.
//
// This probe asks the wider one, which cannot be a gate because the answer needs
// judgment per field: fill a calculator from its own worked example, drop ONE
// number, and see whether the agent's answer changes without saying so. It is
// the agent-side twin of one-blank-field-probe.spec.js.
//
// A row here is a suspect, not a defect. Three things it cannot tell apart:
//
//   - a real zero. Dropping `pbac-hmb`'s large-clot count changes the tally, and
//     "no large clots" is a thing a patient reports.
//   - a dependent line that simply disappears, where nothing is computed from a
//     zero at all.
//   - a disclosure this script's vocabulary does not recognise. `modified-marshall`
//     says "assessed: renal 2", which is honest and matches nothing in DISCLOSING.
//
// REVIEWED 2026-11-15 (spec-v1732): 168 rows; the 30 tools added after v1431
// (never read: spec-v1432 covered v1412-v1431) were driven. One defect,
// nursing-hppd (a blank category silently out of the total); the rest disclose,
// are optional extras, or are real zeros. docs/spec-v1732.md lists them.
//
// spec-v1934: it now has a LEDGER, which is what it was missing. Every session that
// ran this read the same rows from scratch, because a judgment had nowhere to go --
// its header said "asserts nothing; prints a report", so 118 suspects stayed 118
// suspects however many were read. That is what spec-v1932 fixed for
// probe-unguarded-sibling: a row that has been DRIVEN and reasoned about belongs in
// JUDGED with the reason, the finder prints only what is not judged, and a judged row
// the finder no longer reaches is reported as STALE so a reason cannot outlive what it
// describes. The count below is the work LEFT, not the work never done.
//
// spec-v1944: it is a gate now (test/unit/finder-ledgers.test.js). Every row was fixed
// or judged, so a new open row fails the suite rather than joining a report.
//
//   node scripts/probe-omitted-item.mjs
//   node scripts/probe-omitted-item.mjs --all        (also print the judged rows)
//   node scripts/probe-omitted-item.mjs --tile snakebite-severity

import { allCalculators } from '../mcp/catalog.js';
import { computeCalculator } from '../mcp/tools.js';
import { META } from '../lib/meta.js';
import { ASKING, DISCLOSING, saysGap, ownsAGapKey } from '../test/lib/asking-language.js';

// A row is keyed `<tool id>|<field dom>`, exactly as the report prints it. Each reason
// is a statement about a DRIVE: the field was dropped, the reading read, and the tile
// judged right to answer anyway.
const JUDGED = {
  // The two Silness-Loe indices and ICDAS, spec-v1934. Each of these fields is a COUNT of
  // surfaces at one score, declared `required: false`, and a blank count means none were
  // seen at that score -- a real reading, not a gap. The tile also prints the denominator
  // it divided by ("Mean of 80 surface scores"), so a clinician who scored 100 surfaces
  // sees the discrepancy in the answer. This is the probe's own first category, "a real
  // zero", and its third, "a disclosure this script's vocabulary does not recognise": the
  // phrase is in two library files, so it is one tile family's wording rather than a house
  // phrasing, and test/lib/asking-language.js is for house drift, not carve-outs.
  'silness-loe-plaque-index|pli-0': 'a count of surfaces scored 0; blank means none, and the answer prints the denominator',
  'silness-loe-plaque-index|pli-1': 'a count of surfaces scored 1; blank means none, and the answer prints the denominator',
  'silness-loe-plaque-index|pli-2': 'a count of surfaces scored 2; blank means none, and the answer prints the denominator',
  'silness-loe-plaque-index|pli-3': 'a count of surfaces scored 3; blank means none, and the answer prints the denominator',
  'loe-silness-gingival-index|gi-0': 'a count of surfaces scored 0; blank means none, and the answer prints the denominator',
  'loe-silness-gingival-index|gi-1': 'a count of surfaces scored 1; blank means none, and the answer prints the denominator',
  'loe-silness-gingival-index|gi-2': 'a count of surfaces scored 2; blank means none, and the answer prints the denominator',
  'loe-silness-gingival-index|gi-3': 'a count of surfaces scored 3; blank means none, and the answer prints the denominator',
  // ICDAS reads UP TO six surfaces, says so in its summary, and enumerates what it used
  // ("3 surfaces: 1 sound, 1 initial, 1 moderate"). Three scored surfaces is a complete
  // exam, not a partial one, and "most severe of what was examined" is the instrument's
  // own semantics.
  'icdas-caries|icdas-s1': 'up to six surfaces by design; the answer enumerates the surfaces it read',
  'icdas-caries|icdas-s2': 'up to six surfaces by design; the answer enumerates the surfaces it read',
  'icdas-caries|icdas-s3': 'up to six surfaces by design; the answer enumerates the surfaces it read',
  'icdas-caries|icdas-s4': 'up to six surfaces by design; the answer enumerates the surfaces it read',
  // ischemia-time-clock, spec-v1937. `itc-limit` is an optional limit to compare the
  // interval against, and dropping it is the ONLY row left in this report where
  // `abnormal` goes true -> false. It is not a reassuring answer: `totalMinutes` is 735
  // either way and the band still states "Cross-clamp to Reperfusion: 12 h 15 min". What
  // disappears is the sentence about the limit ("12 hours from Cross-clamp is 2026-10-20
  // 10:10, before Reperfusion"), because with no limit entered there is nothing to be
  // past. `abnormal: false` here is the ABSENCE of a breach claim, not a claim of none --
  // the tile never says the interval is acceptable, and the OPTN definitions it declines
  // to apply are named in its own citation. This is the "reading only LOST a clause"
  // category that spec-v1091 named.
  'ischemia-time-clock|itc-limit': 'an optional limit to compare against; the interval and its band are unchanged, and what is lost is the breach sentence, so the false flag is the absence of a breach claim rather than a claim of none',
  // tls-cairo-bishop, spec-v1935. Dropping one of the four laboratory values lowers
  // `metCount` and leaves the verdict standing: laboratory TLS needs >= 2 of the four, and
  // the worked example meets all four, so the reading stays "clinical TLS, grade II" -- the
  // alarming verdict, not a reassuring one. The tile DOES own the gap, in
  // `criteriaAssessed` ({ ua: false }) and in `criteria` ({ uaMet: null }), but it owns it
  // in an OBJECT of booleans rather than a list that gained a name, and
  // ownsAGapKey (test/lib/asking-language.js) reads lists. Teaching it objects is not a
  // safe widening: a boolean going true -> false means "criterion not met" at least as
  // often as it means "not assessed", and `criteriaMet` sits in this very reading as the
  // counter-example. So these are judged on the direction instead.
  'tls-cairo-bishop|tl-ua': 'a dropped lab lowers metCount and cannot unmake laboratory TLS (>= 2 of 4 already met); the verdict stays the alarming one, and criteriaAssessed.ua records the gap',
  'tls-cairo-bishop|tl-k': 'a dropped lab lowers metCount and cannot unmake laboratory TLS (>= 2 of 4 already met); the verdict stays the alarming one, and criteriaAssessed.k records the gap',
  'tls-cairo-bishop|tl-phos': 'a dropped lab lowers metCount and cannot unmake laboratory TLS (>= 2 of 4 already met); the verdict stays the alarming one, and criteriaAssessed.phos records the gap',
  'tls-cairo-bishop|tl-ca': 'a dropped lab lowers metCount and cannot unmake laboratory TLS (>= 2 of 4 already met); the verdict stays the alarming one, and criteriaAssessed.ca records the gap',
  // modified-marshall, spec-v1934. All three rows are the ORGAN FAILURE branch, which
  // names what it assessed ("assessed: renal 2") and reports the alarming verdict. The
  // score is the worst of three systems, so a system nobody assessed can only RAISE it:
  // dropping one cannot turn organ failure into a false reassurance. The reassuring
  // branch, which is the direction that would matter, already carries the house
  // disclosure in full ("... were not entered, and the score is the worst of the three,
  // so an unassessed system can only raise it") and is exempt on it.
  'modified-marshall|mm-pao2': 'organ-failure branch; an unassessed system can only raise the worst-of-three, so the verdict cannot be falsely reassuring',
  'modified-marshall|mm-fio2': 'organ-failure branch; an unassessed system can only raise the worst-of-three, so the verdict cannot be falsely reassuring',
  'modified-marshall|mm-creat': 'organ-failure branch; an unassessed system can only raise the worst-of-three, so the verdict cannot be falsely reassuring',
  // A spec-v1944 sweep read every remaining row: each was dropped, both readings diffed, and the tile judged. Two rows were defects and were fixed instead (geneva-original's blood gases, iv-phosphate-order-check's potassium); these are the rest, grouped by why they stand.
  // Disclosures this probe's vocabulary does not recognise: the reading names the assumption or the gap in its own words.
  'salicylate-toxicity|sal-unit': 'the recommendation says "no unit given; mg/dL assumed" and gives the mmol/L factor',
  'calcium-phosphate-product|capo4-unit': 'the band says "no unit given; the calcium and phosphate were read as mg/dL" and gives the mmol/L factor; unitStated goes false',
  'lvh-criteria|lv-rv5': 'sokolowPartial goes true and sokolowMissingLead names RV5; the criterion uses the larger of RV5 and RV6, so the other lead still answers',
  'predicted-spirometry|ps-eth': 'ethnicityFallback goes true and ethnicityUsed reads "other", the GLI-2012 other/mixed equation, which is the published fallback',
  'mayo-uc|mu-en': 'the label marks endoscopy optional and the answer becomes the Partial Mayo score (0-9) with its own bands, named as partial',
  'tsat|ts-ferritin': 'the label marks ferritin optional and the pattern says "check ferritin to separate absolute vs functional", an ask',
  'syphilis-serology-sequence|syq-nontreponemal': 'with no nontreponemal result the next step IS the nontreponemal test: "Order a quantitative RPR or VDRL", an ask',
  'niss|ni-a2': 'partial goes true and the band enumerates the AIS values used; an AIS 6 fixes NISS at 75 whatever the other two are',
  // Real zeros: a count or an amount where blank means none, and the answer enumerates what it added.
  'pbac-hmb|pb-mp': 'a tally of pads; blank is none, and a lower tally can only under-call a score already over 100',
  'pbac-hmb|pb-lc': 'a tally of clots; blank is none, and a lower tally can only under-call a score already over 100',
  'lund-browder|lb-head': 'a burned fraction of one region; blank is unburned, and the items list names every region counted',
  'lund-browder|lb-ant-trunk': 'a burned fraction of one region; blank is unburned, and the items list names every region counted',
  'topical-quantity-ftu|ftu-arms': 'how many arms are treated; blank is none, and the notes name each site counted',
  'topical-quantity-ftu|ftu-hands': 'how many hands are treated; blank is none, and the notes name each site counted',
  'levodopa-equivalent-dose|led-pramipexole-salt': 'a sum over the drugs taken; the band says "from 2 items" and the contributions name each one',
  'levodopa-equivalent-dose|led-comt': 'a sum over the drugs taken; the band says "from 2 items" and the contributions name each one',
  'occupational-dose-limit-check|odl-tede': 'compares each dose entered with its limit and says "None of the 1 entered", naming the count it checked',
  'anesthesia-units|an-mod': 'modifying units are added only when a qualifying circumstance applies; the text prints "0 modifying"',
  'insulin-correction|ic-carbs': 'the label says "omit for a correction-only dose" and the text prints "meal 0 U"',
  'peds-weight-conv|pw-lb': 'a unit converter; each entered weight is converted on its own and none is a verdict',
  'peds-weight-conv|pw-oz': 'a unit converter; blank ounces is 7 lb 0 oz, and the reading prints oz 0',
  'lab-interpret|lab-a1c': 'interprets only the analytes entered; with none entered count is 0 and nothing is said',
  'midas|mi-freq': 'ancillary question A is outside the MIDAS score and grade, which do not move',
  // Optional extras: the main answer stands and what is lost is the clause the extra fed.
  'rox|rx-hr': 'the lib computes hourDecides, and it is false: at 7.83 the reading is above every Roca time-point threshold',
  'days-supply|ds-discard': 'the label asks for a discard limit only "if the label gives one"; the answer is the arithmetic supply',
  'nursing-hppd|hppd-target': 'an optional target; HPPD is unchanged and only the comparison sentence goes',
  'staffing-grid|sg-step': 'the label says "default 1"; a finer grid over the same census range, every row still correct',
  'ectopy-burden|ecb-hours': 'the burden is beats over beats; hours only add the per-hour rate, which goes',
  'rasburicase-dose|rbd-day': 'an optional day of the course; the dose is unchanged and only the days-remaining note goes',
  'cleanroom-class-check|cr-air': 'an optional active-air sample; the particle class is unchanged and only its clause goes',
  'isotonicity-e-value|ie-vol': 'White-Vincent answers in isotonic volume without a final volume, as its label says; only the vehicle line goes',
  'cystic-echinococcosis-stage|ce-weight': 'the albendazole line keeps its mg/kg dose; only the weight-specific milligrams go',
  'leprosy-reaction-prednisolone|lr-week': 'an optional week; the answer gives the whole 20-week taper instead of one week of it',
  'nj-death-religious-exemption|njd-source': 'the verdict does not depend on the source; the "Basis" clause goes and askNote still says to record it',
  // Criteria where any one suffices, or a highest-of: the dropped item cannot change the verdict, which stays the alarming one.
  'snake-antivenom-indication|ai-wbct': 'either a non-clotting 20WBCT or an abnormal lab indicates antivenom; the band names the one that did',
  'snake-antivenom-indication|ai-lab': 'either a non-clotting 20WBCT or an abnormal lab indicates antivenom; the band names the one that did',
  'ca-valley-fever-test-prompt|vf-endemic': 'either criterion prompts testing; the band names the one that did',
  'ca-valley-fever-test-prompt|vf-noresp': 'either criterion prompts testing; the band names the one that did',
  'aast-cholecystitis|aastc-imaging': 'the AAST grade is the highest category entered; setBy names the operative grade, and a dropped lower one cannot lower it',
  'nichd-fhr|nf-latedecels': 'with minimal variability only Category II is possible (I needs moderate, III needs absent); unobservedFeatures counts the gap',
  'nichd-fhr|nf-variabledecels': 'with minimal variability only Category II is possible (I needs moderate, III needs absent); unobservedFeatures counts the gap',
  'startback|sb-bother': 'item 9 can add one point; the lib withholds a firm tier (floorOnly) where that point crosses a boundary, and here it does not',
  // Blank read as the cautious or the default state, stated in the answer.
  'yellow-fever-case-def|yfd-igm': 'without IgM the WHO case definition is Suspected, the lower tier, which is what the band says',
  'hat-treatment|hat-follow': 'unconfirmed follow-up takes the WHO route that does not rely on it (LP, then NECT), and the band says "follow-up not assured"',
  'pph-who-2025|pph-txa': 'blank is read as not yet given, so the bundle still includes tranexamic acid: the safe direction',
  'mfp-refund-check|mr-recv': 'blank is read as not received, so it flags the refund past due and says "If it has not arrived": the alarming direction',
  'systemic-mastocytosis|sm-copies': 'blank is no known hereditary alpha-tryptasemia, the WHO criterion on the raw tryptase; the correction is applied only when copies are known',
  'ca-surrogate-decisionmaker|cas-spouse': 'a 4712(b) list of who is available, unranked; it names exactly the relatives entered and displaces no one',
  'ca-surrogate-decisionmaker|cas-child': 'a 4712(b) list of who is available, unranked; it names exactly the relatives entered and displaces no one',
  'ca-surrogate-decisionmaker|cas-sibling': 'a 4712(b) list of who is available, unranked; it names exactly the relatives entered and displaces no one',
};

const all = process.argv.includes('--all');

const only = (() => {
  const i = process.argv.indexOf('--tile');
  return i > -1 ? process.argv[i + 1] : null;
})();

// Every string in the result -- the band, the detail, the per-item labels --
// because a disclosure can live in any of them.
//
// `note` is skipped deliberately. It is the tile's STATIC explanatory prose --
// the same sentences on every call, hoisted from a module constant -- and
// concatenating it into the reading silences the gate on a coincidence:
// `four-ts-hit`'s note says "where key information is missing the Society
// advises erring towards a higher score", and the word `missing` alone matched
// ASKING, so the tile was excused for prose that has nothing to do with this
// call. A disclosure has to be in what the tile SAID ABOUT THESE INPUTS.
function texts(v, out = [], top = true) {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => texts(x, out, false));
  else if (v && typeof v === 'object') {
    for (const [k, x] of Object.entries(v)) {
      if (top && k === 'note') continue;
      texts(x, out, false);
    }
  }
  return out;
}

// Every number, keyed by its path, so "which numbers moved" is answerable and
// "they all went to null" -- the dependent line disappearing -- is separable
// from "a total went down".
function nums(v, path = '', out = {}) {
  if (typeof v === 'number' || v === null) out[path] = v;
  else if (Array.isArray(v)) v.forEach((x, i) => nums(x, `${path}[${i}]`, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) nums(x, `${path}.${k}`, out);
  return out;
}

// MEASURED AND REJECTED, spec-v1942: a second condition on the exemption above, that the reading
// gained no string either -- "simply disappears" ought to mean nothing took the line's place.
// Driven, it was wrong about almost everything it caught. A sentence that merely LOSES ITS CLAUSE
// is a different string, so `ipss` reporting "IPSS 8/35 -- moderate symptoms." without the quality
// of life sentence read as new content, and `us-antivenom-dose` dropping "Cumulative 12 vials" read
// as new content. Worse, it flagged DISCLOSURES: lvh-criteria answers a dropped RV6 with
// `sokolowMissingLead: "RV6"`, and the guard saw that naming as the replacement. It moved the open
// count from 53 to 82 and all 29 were this artefact -- the same trap as comparing a chip-less
// textContent, recorded in the design-system notes. Read what a sentence MEANS before treating its
// text as evidence; identity of strings is not identity of claims.

const rows = [];
for (const tool of allCalculators()) {
  if (only && tool.id !== only) continue;
  const ex = META[tool.id]?.example?.fields;
  if (!ex) continue;
  const full = computeCalculator({ id: tool.id, inputs: { ...ex } });
  if (full?.valid !== true) continue;

  for (const f of tool.fields || []) {
    // spec-v1108: the same widening spec-v1102 made to
    // probe-omitted-field-decides.mjs, which this probe's sibling had and this
    // one did not -- the fourth thing in this repo found narrowed to `number`
    // after being written that way (spec-v1102, spec-v1106, and the gate there).
    //
    // Booleans stay out on purpose: rule 4 says an unticked checkbox is a real
    // "no". ENUMS are different -- a select always carries a value so the
    // browser never sends a blank one, but an API caller omits keys by default,
    // which is the surface split spec-v1073 is about. `euroscore2` was found by
    // HAND in spec-v1107 while this probe reported it clean, because all six of
    // its graded factors are enums.
    if (f.kind !== 'number' && f.kind !== 'enum') continue;
    const v = ex[f.dom];
    if (v === undefined || String(v).trim() === '') continue;
    const partial = { ...ex };
    delete partial[f.dom];
    const got = computeCalculator({ id: tool.id, inputs: partial });
    if (got?.valid !== true) continue;                     // refused: correct
    if (JSON.stringify(got.result) === JSON.stringify(full.result)) continue;  // did not matter

    const parts = texts(got.result);
    // spec-v1937: and the top-level `note` back, but ONLY when it moved.
    //
    // texts() drops it for the reason spec-v1075 found: `note` is the tile's static explanatory
    // prose, four-ts-hit's says "where key information is missing the Society advises erring
    // towards a higher score", and reading it excused a gate while an unscored domain was being
    // counted as zero. That reason is about PROSE THAT WAS ALREADY THERE, and the exclusion was
    // written unconditionally, so it also throws away a note that is the ask itself.
    //
    // `osha-lead-airborne-pel-shift` drops the measured TWA and its note becomes "Enter the
    // measured TWA for the day to compare it with the limit and the 30 ug/m3 action level." That
    // is a plain ask, in ASKING, and this probe could not see it.
    //
    // The movement rule separates the two exactly, and it is the rule ownsAGapKey below and
    // probe-static-exemption already run on: a string that is the same in the full reading cannot
    // be a statement about a gap the full reading did not have.
    if (got.result?.note && got.result.note !== full.result?.note) parts.push(got.result.note);
    // spec-v1821: the gap a tile owns in a STRUCTURED field -- an `unanswered` or `missing` list that
    // gained the field that was dropped -- counts as saying so, and the sentence in it is the field's
    // own name, which no vocabulary can recognise.
    if (saysGap(parts) || ownsAGapKey(got.result, full.result)) continue;
    const after = parts.join(' ');

    // spec-v1942: "a dependent line that simply disappears" is category two in this probe's own
    // header, and the test for it only ever caught HALF the shape. It walked the keys of the
    // dropped reading, so a line set to `null` was recognised -- and a line whose KEY IS GONE
    // was invisible, because an absent key is in no key list. anion-gap drops its albumin and
    // `correctedAnionGap` goes from 16 to undefined, not to null; the field's own label says
    // "optional; omit for the uncorrected gap".
    //
    // The union of both readings' keys is what makes the two spellings one case. A key that
    // APPEARS in the dropped reading is still a change and still reported: a[k] is undefined,
    // b[k] is a number, so the row survives the filter below.
    const a = nums(full.result);
    const b = nums(got.result);
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    const changed = [...keys].filter((k) => a[k] !== b[k]);
    const gone = (v) => v === null || v === undefined;
    if (changed.length && changed.every((k) => gone(b[k]))) continue;  // line dropped

    rows.push({
      id: tool.id,
      field: f.dom,
      label: String(f.label || '').slice(0, 50),
      changed: changed.slice(0, 4).join(', '),
      after: after.slice(0, 140),
    });
  }
}

// spec-v1934: a judged row is a decision already taken, so it leaves the report. A judged
// row the drive no longer reaches is printed as STALE-LEDGER, because a reason that
// describes nothing is worse than no reason -- it reads as coverage.
const reached = new Set(rows.map((r) => `${r.id}|${r.field}`));
const judged = rows.filter((r) => JUDGED[`${r.id}|${r.field}`]);
const open = rows.filter((r) => !JUDGED[`${r.id}|${r.field}`]);
const stale = only ? [] : Object.keys(JUDGED).filter((k) => !reached.has(k));

const tiles = new Set(open.map((r) => r.id));
console.log(`${open.length} field(s) across ${tiles.size} calculator(s) changed the agent's answer when omitted,`);
console.log(`without asking for the value or saying it was missing. ${judged.length} more are judged.\n`);
for (const k of stale) console.log(`STALE-LEDGER\t${k}\t${JUDGED[k]}`);
if (stale.length) console.log('');
// spec-v1108: a finder's reach is part of its result (spec-v1099).
const seen = { number: 0, enum: 0, bool: 0, other: 0 };
for (const tool of allCalculators()) {
  if (only && tool.id !== only) continue;
  for (const f of tool.fields || []) seen[f.kind in seen ? f.kind : 'other'] += 1;
}
console.log(`Reach: ${seen.number} number and ${seen.enum} enum fields are dropped one at a time.`);
console.log(`${seen.bool} booleans are excluded (an unticked box is a real "no"), and ${seen.other} others.\n`);
for (const r of open) {
  console.log(`  ${r.id}|${r.field}  (${r.label})`);
  if (r.changed) console.log(`      moved: ${r.changed}`);
  console.log(`      -> ${r.after}`);
}
if (all) {
  for (const r of judged) console.log(`JUDGED\t${r.id}|${r.field}\t${JUDGED[`${r.id}|${r.field}`]}`);
}
