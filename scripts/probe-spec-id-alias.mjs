#!/usr/bin/env node
// spec-v1917: AN ABSENT ID IS NOT A GAP.
//
// Specs name tools in backticks, and 1,274 of those ids are not in the catalog.
// Most are genuinely unbuilt. But some are simply another way of writing a tile
// that already exists -- `acef-ii` for a tile named "ACEF and ACEF II",
// `bosniak-2019` for "Bosniak Classification (renal cyst, 2019)". Reading one of
// those as outstanding work is how spec-v1915 came to BUILD A DUPLICATE of the
// live Edmonton Frail Scale: the spec said `edmonton-frail`, the catalog holds
// `edmonton-frail-scale`, and an absence check that printed six rows hid it.
//
// This probe is the check that was missing. Run it on one id before building:
//
//     node scripts/probe-spec-id-alias.mjs --id=edmonton-frail
//
// It resolves what it can prove and reports the rest for a human to read.
//
//  - PROVEN alias: a live tile whose own NAME spells out every word of the
//    absent id. That is machine-checkable evidence the id names that tile.
//  - JUDGED: a pair someone read, recorded below with what the reading found --
//    including pairs that are NOT aliases, so the next run does not re-ask.
//  - unjudged: everything else. A candidate, never a verdict.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { REGISTRY, UNEXPOSED } from '../mcp/catalog.js';
import { namedTools } from './lib/spec-ids.mjs';

const DOCS = join(dirname(dirname(fileURLToPath(import.meta.url))), 'docs');

// Read before trusting: each reason says what the reading established.
const JUDGED = new Map([
  ['mecki-score', 'alias of mecki -- spec-v203 writes the score\'s full name; the tile is "MECKI Score".'],
  ['mets-activity', 'NOT a proposal: spec-v203 names it as a cross-link to exercise capacity, not a tile.'],
  ['acef-score', 'alias of acef -- the live tile is named "ACEF and ACEF II (Cardiac Surgery Mortality Risk)".'],
  ['asdas-crp', 'alias of asdas -- the live tile is "ASDAS ... (ESR/CRP)" and computes the CRP variant.'],
  ['bado-type', 'alias of bado -- a Bado type IS the Bado Classification the live tile publishes.'],
  ['bi-rads-5', 'alias of bi-rads -- category 5 is a VALUE the live "BI-RADS Assessment Category" tile returns.'],
  ['brooker-class', 'alias of brooker -- the live tile is "Brooker Classification (Heterotopic Ossification)".'],
  ['brue-aap', 'alias of brue -- the live tile publishes the AAP lower-risk criteria it names.'],
  ['baveno-vii-portal-htn', 'alias of baveno-vii -- the live tile is "Baveno VII (Portal Hypertension & Varices Rule-Out)".'],
  ['billing-medicare-cost-share', 'alias of medicare-cost-share -- "billing-" is a spec-side prefix, not a second tool.'],
  ['asp-payment-limits', 'alias of asp-payment -- the live tile publishes the Part B payment limits.'],
  ['aminoglycoside-initial-dose', 'alias of aminoglycoside -- the Hartford nomogram the live tile publishes IS an initial dose.'],
  ['caspar-psa', 'alias of caspar -- PsA is the psoriatic arthritis already in the live name.'],
  ['centor-mcisaac-peds', 'alias of centor -- the live tile is Centor / McIsaac and its age adjustment is the pediatric arm.'],
  ['cholera-rehydration-plan', 'alias of cholera-rehydration -- the plan is what the live GTFCC tile outputs.'],
  ['debakey-type', 'alias of debakey -- a DeBakey type IS the classification the live tile publishes.'],
  ['disproportionality-2x2-v1634', 'alias of disproportionality-2x2 -- the -v1634 is a spec stamp, not a second tool.'],
  ['downes-rds', 'alias of downes -- RDS is the neonatal respiratory distress in the live name.'],
  ['enneking-stage', 'alias of enneking -- the live tile is Enneking Surgical Staging.'],
  ['fast-check', 'alias of fast -- the live FAST and BE-FAST Stroke Assessment is the check.'],
  ['ipss-bph', 'alias of ipss -- BPH is the prostate indication already in the live name.'],
  ['irmaa-2026', 'alias of irmaa -- a year stamp on the live Medicare IRMAA tile, which carries the year figures.'],
  ['kadish-stage', 'alias of kadish -- the live tile is Kadish Staging (Esthesioneuroblastoma).'],
  ['kfre-tangri', 'alias of kfre -- Tangri is the author of the live kidney failure risk equation.'],
  ['lansky-score', 'alias of lansky -- the live tile is the Lansky Play-Performance Scale.'],
  ['li-rads-2018', 'alias of li-rads -- the live tile is LI-RADS v2018 Category.'],
  ['lung-rads-2022', 'alias of lung-rads -- the live tile is Lung-RADS v2022 Category.'],
  ['maggic-hf', 'alias of maggic -- HF is the heart failure in the live name.'],
  ['mascc-fn', 'alias of mascc -- FN is the febrile neutropenia in the live name.'],
  ['mrecist-hcc', 'alias of mrecist -- HCC is the hepatocellular carcinoma in the live name.'],
  ['naloxone-infusion', 'alias of naloxone -- the live dosing tile covers the infusion, checked in its published fields.'],
  ['pecarn-head-2-plus', 'alias of pecarn-head -- the age-2-and-over arm of the live PECARN rule.'],
  ['pecarn-head-under-2', 'alias of pecarn-head -- the under-2 arm of the live PECARN rule.'],
  ['peds-asa-ps', 'alias of asa-ps -- ASA publishes pediatric examples within the one Physical Status classification.'],
  ['pews-brighton', 'alias of pews -- Brighton is the version of the live Pediatric Early Warning Score.'],
  ['qtc-formulas', 'alias of qtc -- the live QTc Correction tile publishes the formulas.'],
  ['qtc-suite', 'alias of qtc -- eleven specs use suite for the one live QTc tile.'],
  ['reference-ncci-ptp', 'alias of ncci-ptp -- reference- is a spec-side prefix for the dataset behind the live checker.'],
  ['simplified-pesi', 'alias of pesi -- the live PESI tile covers sPESI, checked in its published fields.'],
  ['stulberg-class', 'alias of stulberg -- the live tile is Stulberg Classification.'],
  ['tetanus-pep', 'alias of tetanus -- PEP is what the live Tetanus Prophylaxis Decision Tree decides.'],
  ['thi-25', 'alias of thi -- 25 items is the standard Tinnitus Handicap Inventory the live tile publishes.'],
  ['timi-stemi-index', 'alias of timi-stemi -- the live tile is TIMI Risk Score for STEMI (Morrow).'],
  ['traynelis-type', 'alias of traynelis -- the live tile is Traynelis Classification.'],
  ['vasopressor-doses', 'alias of vasopressor -- the live Vasopressor Dose to Rate Calculator.'],
  ['zabramski-type', 'alias of zabramski -- the live tile is Zabramski Classification.'],
  ['capd-q8', 'NOT an alias: an ITEM of the CAPD instrument, like capd-q1. A real non-gap.'],
  ['conut-chol', 'NOT an alias: cholesterol is a COMPONENT the live CONUT tile already reads.'],
  ['ipss-qol', 'NOT an alias: the quality-of-life ITEM of the live IPSS tile, not a tile of its own.'],
  ['mecki-lvef', 'NOT an alias: LVEF is a COMPONENT the live MECKI tile already reads.'],
  ['gap-gcs', 'NOT an alias: the GCS COMPONENT of the GAP trauma score, not a tile.'],
  ['mgap-gcs', 'NOT an alias: the GCS COMPONENT of the MGAP score, not a tile.'],
  ['poseidon-age', 'NOT an alias: age is a CRITERION of the live POSEIDON classification.'],
  ['rucam-course', 'NOT an alias: the time-course DOMAIN of the live RUCAM tile.'],
  ['digoxin-fab-dose', 'alias of digifab-dosing -- CORRECTED at spec-v1919. The live tile is named "Digoxin Immune Fab (DigiFab) Dosing" and shares no hyphenated token with this id, so the stem rule could not see it. spec-v1918 called it a real absence.'],
  ['fda-ipledge-rems', 'NOT A TILE, CORRECTED at spec-v1919: spec-v1511 introduces it as a LEDGER ROW id. The collision with the live REMS score is real but beside the point, and the live ipledge-dispense-window tile already covers the window.'],
  ['ipss-m-mds', 'NOT an alias (and NOT the live IPSS prostate index), a real absence, and BLOCKED UNDER spec-v97 (measured at spec-v1920): the molecular score needs its per-gene weights and no open paper reprints them -- PMC12313991 builds its OWN Asian model instead of restating IPSS-M. The live siblings are ipss-r-mds and wpss-mds.'],
  ['p-mods', 'NOT an alias, a real absence, and BLOCKED UNDER spec-v97 (measured at spec-v1920): of 13 papers titled for pediatric multiple organ dysfunction, NONE is open access, including the PMC-indexed ones. The live siblings are mods and pelod2.'],
  ['score2-diabetes', 'NOT an alias, a real absence, and STILL BLOCKED but for a NARROWER reason (re-measured at spec-v1923; spec-v1920 WRONGLY said the original is not in PMC -- IT IS OPEN ACCESS at PMC10361012, Eur Heart J, doi 10.1093/eurheartj/ehad260). Its Table 2 gives every variable as a COMBINED and ROUNDED sub-distribution hazard ratio, with centering values, the HbA1c and ln-eGFR SDs, and baseline survival 0.9625 men / 0.9795 women; the text states the region rescaling factors are IDENTICAL to SCORE2, which this repo already implements. But those rounded values do not reproduce the paper OWN worked examples (computed 9.9 and 6.6 percent against a published 11 and 8; the closest reading of average conventional risk factors, 140/6.0/1.3, gives 10.9 and 7.4), so the exact component effects in its Supplementary Methods are required -- and that file sits behind a reCAPTCHA, which is not to be bypassed. OWNER-GATED: one manual download unblocks a full build.'],
  ['urine-osm-gap', 'alias of urine-osmolal-gap -- CORRECTED at spec-v1919. The live tile IS the urine osmolal gap; the stem rule only saw the unrelated GAP trauma score, and spec-v1918 published that as an acronym collision.'],
  ['westgard-multirule-three-level', 'NOT an alias, a real absence, and BLOCKED UNDER spec-v97 (measured at spec-v1920): the live tile says Two Levels in its own name, and the open corpus carries the three-level rule NAMES as QC labels (PMC9195605) without defining their semantics across three levels.'],
  ['fast-uri', 'NOT A TILE: the npm package pinned in spec-v989 (a dependency manifest), caught by the id extractor.'],
  ['gr-killip', 'NOT A TILE: the DOM FIELD ID of the Killip input on the live grace tile, per spec-v12.'],
  ['ir-gcs', 'NOT A TILE: a DOM FIELD ID in a spec-v1189 code example about on-screen ranges.'],
  ['prior-auth-denial', 'NOT A TILE: a document-TYPE value in the spec-v52 intake classifier list.'],
  ['prior-auth-decoder', 'A real absence with a usable CMS citation, HELD FOR AN OWNER DECISION (spec-v1920): it would sit between FOUR live tiles -- pa-turnaround (the CMS-0057-F decision clock), medicare-ffs-pa-required (whether PA applies), x12-278-reader (the 278 response statuses) and denial-next-step (reason code to next step plus the appeal deadline). Building it as specced would mostly restate them. NOT a spec-v97 block: the sources are reachable.'],
  ['capd-q1', 'NOT an alias: an ITEM of the CAPD instrument, not a tile of its own. A real non-gap.'],
  ['big-gcs', 'NOT an alias: the BIG score and the GCS are different instruments; this is a real absence.'],
]);

const live = new Map();
for (const [id, t] of REGISTRY) live.set(id, (t && t.name) || '');
if (UNEXPOSED instanceof Map) for (const [id, t] of UNEXPOSED) live.set(id, (t && t.name) || '');
const ids = new Set(live.keys());

const absent = new Map();
for (const f of readdirSync(DOCS).filter((n) => /^spec-v\d+\.md$/.test(n))) {
  for (const id of namedTools(readFileSync(join(DOCS, f), 'utf8'), ids)) {
    if (id.startsWith('spec-') || ids.has(id)) continue;
    if (!absent.has(id)) absent.set(id, []);
    absent.get(id).push(f);
  }
}

const slug = (s) => ` ${String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;
const words = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
const nameWords = new Map([...live].map(([id, n]) => [id, words(n)]));

// spec-v1919: THE STEM RULE IS BLIND TO A TILE THAT SHIPPED UNDER A DIFFERENT
// NAME. `digoxin-fab-dose` and the live `digifab-dosing` share no hyphenated
// token, so nothing above sees them as related -- and the live tile is named
// "Digoxin Immune Fab (DigiFab) Dosing", which is exactly the proposal. The same
// held for `urine-osm-gap` and the live `urine-osmolal-gap`. spec-v1918 called
// both REAL ABSENCES on the strength of the stem rule alone.
//
// So also ask the question of the live NAMES: is every word of the absent id the
// start of a word in some tile's name? That is a strong hint and NOT a proof --
// `drug-list` matches "NIOSH Hazardous Drug List Lookup" on two generic words --
// so these are reported for a read, never auto-resolved.
const stem = (x) => x.replace(/(ing|ed|es|s)$/, '');
function nameMatch(id) {
  const w = words(id).filter((x) => x.length >= 2);
  if (w.length < 2 || !w.some((x) => x.length >= 4)) return null;
  for (const [lid, nw] of nameWords) {
    if (lid === id) continue;
    // "dose" and "dosing" are the same word for this purpose, and that pair is
    // precisely what hid digifab-dosing: "dosing".startsWith("dose") is false.
    // A light stem on both sides, compared either way round, costs 3 extra rows
    // out of 165 -- measured, not assumed.
    if (w.every((x) => nw.some((n) => {
      const a = stem(x);
      const b = stem(n);
      return a.length >= 3 && b.length >= 3 && (a.startsWith(b) || b.startsWith(a));
    }))) return lid;
  }
  return null;
}
const only = process.argv.find((a) => a.startsWith('--id='));

let proven = 0;
const rows = [];
for (const [id, specs] of absent) {
  const near = [...ids].filter((l) => l !== id && (l.startsWith(`${id}-`) || l.endsWith(`-${id}`)
    || id.startsWith(`${l}-`) || id.endsWith(`-${l}`)));
  if (!near.length) continue;
  const words = id.split('-');
  const by = near.find((l) => {
    const name = slug(live.get(l));
    return words.every((w) => name.includes(` ${w} `) || slug(l).includes(` ${w} `) || slug(l).includes(`${w}`));
  });
  if (by && !JUDGED.has(id)) { proven += 1; rows.push({ id, specs, kind: 'PROVEN', by }); continue; }
  rows.push({ id, specs, kind: JUDGED.has(id) ? 'JUDGED' : 'unjudged', by: by || near[0], near });
}

const picked = only ? rows.filter((r) => r.id === only.slice(5)) : rows;
if (only && !picked.length) {
  const id = only.slice(5);
  const byName = nameMatch(id);
  if (ids.has(id)) console.log(`${id}: IT IS LIVE.`);
  else if (byName) {
    console.log(`NAME-MATCH\t${id}\tmaybe ${byName} ("${live.get(byName)}")\t`
      + 'every word of the id starts a word of that live name -- READ IT BEFORE BUILDING');
  } else {
    console.log(`${id}: no live tile extends or trims this id, and none whose NAME spells it out. `
      + 'Still scan app.js in full before building it.');
  }
  process.exit(0);
}

// Whatever else is known about the id, show the NAME evidence too. The stem rule
// and a written judgement can both be wrong; the name of a live tile is the thing
// spec-v1918 failed to look at.
if (only) {
  const byName = nameMatch(only.slice(5));
  if (byName) {
    console.log(`NAME-MATCH\t${only.slice(5)}\tmaybe ${byName} ("${live.get(byName)}")\t`
      + 'every word of the id starts a word of that live name -- READ IT BEFORE BUILDING');
  }
}

for (const r of picked.sort((a, b) => a.id.localeCompare(b.id))) {
  if (r.kind === 'PROVEN') {
    console.log(`PROVEN\t${r.id}\tis ${r.by} ("${live.get(r.by)}")\tthe live name spells out every word`);
  } else if (r.kind === 'JUDGED') {
    console.log(`JUDGED\t${r.id}\t${JUDGED.get(r.id)}`);
  } else {
    console.log(`  ${r.id}\tmaybe ${r.near.join(', ')} ("${live.get(r.by)}")\tnamed by ${r.specs.join(' ')}`);
  }
}
// A judgement the probe never prints would rot unseen: the near-miss rule may
// not flag the id at all (mets-activity has no live tile sharing a stem), or the
// id may have shipped since. The house finders call this a STALE-LEDGER row and
// fail on it; here the knowledge is still worth keeping, so it is reported
// rather than dropped.
if (!only) {
  const reached = new Set(rows.map((r) => r.id));
  for (const [id, why] of JUDGED) {
    if (reached.has(id)) continue;
    console.log(`OFF-LIST\t${id}\t${ids.has(id) ? 'NOW LIVE -- drop this row' : why}`);
  }
}

// Name matches outside the stem candidates: reported, counted, not auto-resolved.
let namedOnly = 0;
if (!only) {
  const seen = new Set(rows.map((r) => r.id));
  for (const [id] of absent) {
    if (seen.has(id) || JUDGED.has(id)) continue;
    const byName = nameMatch(id);
    if (!byName) continue;
    namedOnly += 1;
    console.log(`NAME-MATCH\t${id}\tmaybe ${byName} ("${live.get(byName)}")`);
  }
}

const unjudged = picked.filter((r) => r.kind === 'unjudged');
console.log(`unjudged alias candidates: ${unjudged.length}`);
console.log(`name matches outside those candidates: ${namedOnly}`);
console.error(`Reach: ${absent.size} absent ids named across every spec, of which ${rows.length} have a `
  + `live tile that extends or trims them (${proven} proven by the live tile's own name, `
  + `${picked.filter((r) => r.kind === 'JUDGED').length} judged by reading), in ${ids.size} live tiles.`);
