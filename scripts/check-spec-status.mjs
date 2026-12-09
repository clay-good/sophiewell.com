#!/usr/bin/env node
// spec-v1852: a spec whose status says PROPOSED when every tool it names has shipped.
//
// The record is read by whoever picks up the next chunk of work, and 25 specs told them that work was still
// to do: spec-v164 said PROPOSED for an ophthalmology pass whose `iol-power` and `visual-acuity-converter`
// have been in the catalog for months. A reader cannot tell a stale heading from a real one, so the open
// work is invisible in the same breath as the finished work.
//
// The rule. For every spec marked PROPOSED or IN PROGRESS, take the tool ids it names in backticks, drop the
// ones that are not tools (audience labels like `nursing-icu`, CI gate names like `example-correctness`,
// group modules like `group-v25`), and resolve the working names that shipped under another id. Then:
//
//   every named tool is in the catalog  ->  the status is stale, and this fails
//   some named tool is absent           ->  the spec is open, and OPEN below must say what is left
//
// A spec that names no tool at all is a doctrine or program document and is left alone.
//
//   node scripts/check-spec-status.mjs

import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { REGISTRY, UNEXPOSED } from '../mcp/catalog.js';
import * as SPEC_IDS from './lib/spec-ids.mjs';

// spec-v1908: every tile, not only the MCP-exposed ones.
//
// REGISTRY holds the tools exposed over MCP -- 2,348 of the site's 2,392 tiles. The other 44 are reachable
// pages with a deliberate exposure waiver, and a spec that names one of them was read here as naming a tool
// that DOES NOT EXIST. `co-cn-antidote` is one: live at app.js:1399, rendered in views/group-i.js, and
// reported missing by this gate for months. Someone closed that false gap by giving it a working name,
// `cyanide-antidote-dose` -- which is not a tile at all but the LIB FILE behind it
// (lib/cyanide-antidote-dose-v1636.js). A spec is a claim about what the SITE ships, so that is what to
// measure against.
const TILES = new Set([
  ...(REGISTRY instanceof Map ? REGISTRY.keys() : REGISTRY),
  ...(UNEXPOSED instanceof Map ? UNEXPOSED.keys() : UNEXPOSED),
]);


const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'docs');

// Backticked kebab tokens that are not tool ids.

// A working name in a spec, and the id it shipped under.
const SHIPPED_AS = {
  'abc-mtp': 'abc-transfusion-score',
  'calcium-correction': 'corrected-calcium',
  'chads-vasc': 'chads',
  'corrected-retic': 'retic-index',
  'edmonton-frail': 'edmonton-frail-scale',
  'finnegan-nas': 'finnegan',
  'four-ts': 'four-ts-hit',
  'mecki-score': 'mecki',
  'mets-activity': 'dasi',
  'new-ballard': 'ballard',
  'qtc-suite': 'qtc',
  'stroke-volume-index': 'hemodynamic-suite',
  'toe-pressure-index': 'toe-brachial-index',
  'valproate-correction': 'valproate-albumin-normalized',
};

// The specs that are still open, and what is left in each. Read at spec-v1852; a reason here is a statement
// about the catalog, so it is checked: the ids must still be absent, or this gate says the row is stale.
const { ID, NOT_A_TOOL } = SPEC_IDS;

const OPEN = {
  'spec-v100': 'mayo-adhesive, of the 76 the parity program names; the other 75 shipped, abc-mtp as abc-transfusion-score (spec-v1862).',
  'spec-v150': 'crib-ii and gail-bcrat. The program charter itself ships no tile.',
  'spec-v162': 'The charter parks six by name as "implementable but low-frequency, parked pending a request": crib-ii, esas-r, gail-bcrat, poisoning-severity-score, qt-dispersion, toe-pressure-index.',
  'spec-v1654': 'Nothing. spec-v1862: the spec\'s own second correction DROPPED its last two tools as duplicates -- screen-ppv-from-prior of fagan-post-test, total-error-vs-clia of sigma-metric and biological-variation-goals -- and the other five programs shipped in spec-v1655 to spec-v1662.',
  'spec-v166': 'lithium-maintenance, held on a source reading and not on effort (spec-v1862): the Cooper 1973 nomogram table is on no page that can be read, and its only readable replication (Kuruvilla and Shaji, Indian J Psychiatry 1989;31(1):70-72, PMC2990873) reports that 57% of 35 patients dosed by it failed to reach therapeutic levels. An owner decision. The other eight shipped.',
  'spec-v172': 'Ten of 69, every one of them held at §4 licensing review or on a proprietary item set: bates-jensen, clinical-frailty-scale, crib-ii, gail-bcrat, iqcode-short, mds-cps, medication-regimen-complexity, mitchell-mri, schonberg-index, suemoto-index.',
  'spec-v202': 'advance-cvd, seattle-hf and ukpds-risk, the three published risk engines of the wave; qrisk3 and maggic shipped.',
  'spec-v203': 'clinical-frailty-scale (licensing review) and garvan-fracture.',
  'spec-v204': 'Nothing to build. spec-v1863: estimated-blood-volume and transfusion-volume are CROSS-LINK names inside section 2.3, not tools this spec proposes, and this gate reads every backticked id as a tool. The quantities they name are printed by tools that shipped: ebv-mabl returns ebv (5,250 mL in its own worked example) beside mabl, and peds-transfusion-volume returns a transfusion volume. No spec proposes an adult transfusion-volume tool.',
  'spec-v207': 'cahp-score and crash2-mortality, both held on coefficients that have to be read from papers behind a bot check (academic.oup.com answers 403); and spec-v1862 found the spec\'s own CAHP band percentages disagreeing with a secondary source, so they have to be re-read too. abc-mtp shipped as abc-transfusion-score (spec-v1862).',
  'spec-v208': 'pg-sga, which is a licensed instrument.',
  'spec-v209': 'arvc-risk and seattle-hf.',
  'spec-v212': 'balad-2, held on a source contradiction and not on effort (spec-v1907): the coefficients are transcribed from the open-access original (PMC3992496), but its text and signs make a sicker patient score HIGHER while its cut-points and Table 2 make the highest band the BEST prognosis -- both cannot hold, and building either reading risks calling the sickest patient low-risk. BALAD-2d appears in exactly one open-access paper, the original; Berhane 2016 (doi 10.1016/j.cgh.2015.12.042) has no PMC copy. Owner decision.',
  'spec-v96': 'All six: HAM-D, HAM-A, MADRS, MDQ, Y-BOCS and PCL-5. The catalog ships the unrestricted screeners and the clinician scales whose wording may be restated; these are named in prose, not as ids, so nothing here is checked against the catalog.',
};

const STATUS = /^>?\s*Status:\s*\*\*([A-Z][A-Z ]*)/m;

const stale = [];
const unledgered = [];
const staleLedger = [];
const deadLedger = [];
const used = new Set();
let open = 0;
let read = 0;

for (const file of readdirSync(DOCS).filter((n) => /^spec-v\d+\.md$/.test(n)).sort()) {
  const src = readFileSync(join(DOCS, file), 'utf8');
  const status = STATUS.exec(src);
  if (!status) continue;
  const word = status[1].trim();
  if (word !== 'PROPOSED' && word !== 'IN PROGRESS') continue;
  read += 1;

  const named = new Set();
  for (const m of src.matchAll(ID)) {
    const id = m[1];
    if (/\.(?:js|mjs|md|json)$/.test(id) || id.startsWith('spec-') || NOT_A_TOOL.test(id)) continue;
    named.add(id);
  }
  const missing = [...named].filter((id) => !TILES.has(id) && !(SHIPPED_AS[id] && TILES.has(SHIPPED_AS[id])));
  const spec = file.replace('.md', '');

  if (!named.size) continue; // doctrine or program text, no tool to check
  if (!missing.length) {
    if (OPEN[spec]) staleLedger.push(`${spec}: the ledger says work is left, but every tool it names is in the catalog`);
    else stale.push(`${spec}: marked ${word}, and all ${named.size} tool(s) it names are in the catalog`);
    continue;
  }
  open += 1;
  used.add(spec);
  if (!OPEN[spec]) unledgered.push(`${spec}: marked ${word} with ${missing.length} tool(s) absent (${missing.sort().join(', ')}) and no row in OPEN`);
}

// spec-v1862: a row this gate never consults is a record nobody will maintain. It happens when the spec it
// names has since been marked shipped, or names no tool at all, and then the row goes on saying work is left
// where nothing reads it.
// The one row this gate cannot reach, and why. spec-v96 proposes six clinician-rated psychiatry scales that
// were never built and so never got an id: it names them in prose (HAM-D, HAM-A, MADRS, MDQ, Y-BOCS, PCL-5),
// and every backticked token in it is either a screener that shipped or a CI gate's name. The row is true and
// worth keeping for a reader; there is simply no id for this gate to look up.
const UNREACHABLE = new Set(['spec-v96']);

for (const spec of Object.keys(OPEN)) {
  if (UNREACHABLE.has(spec)) continue;
  if (!used.has(spec)) deadLedger.push(`${spec}: has a row in OPEN, but this gate never reads it (the spec is marked shipped, or names no tool)`);
}

const faults = [...stale, ...unledgered, ...staleLedger, ...deadLedger];
if (faults.length) {
  console.error('check-spec-status: FAIL');
  for (const f of faults) console.error(`  ${f}`);
  console.error('\nA status line is read as the state of the work. Correct it, or say what is left in OPEN in');
  console.error('scripts/check-spec-status.mjs (docs/spec-v1852.md).');
  process.exit(1);
}

console.log(`check-spec-status: clean (${read} spec(s) not marked shipped, ${open} open with a ledger row, ${Object.keys(OPEN).length} ledger rows).`);

// A working name must name a real tile. If it does not, the mapping is either wrong or outlived a rename,
// and either way it is silently excusing a gap instead of explaining one.
for (const [from, to] of Object.entries(SHIPPED_AS)) {
  if (!TILES.has(to)) {
    console.error(`check-spec-status: SHIPPED_AS maps ${from} -> ${to}, which is not a tile.`);
    process.exitCode = 1;
  }
}
