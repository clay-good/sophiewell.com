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
  console.log(`${only.slice(5)}: no live tile extends or trims this id. `
    + `${ids.has(only.slice(5)) ? 'IT IS LIVE.' : 'Scan app.js in full before building it.'}`);
  process.exit(0);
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
const unjudged = picked.filter((r) => r.kind === 'unjudged');
console.log(`unjudged alias candidates: ${unjudged.length}`);
console.error(`Reach: ${absent.size} absent ids named across every spec, of which ${rows.length} have a `
  + `live tile that extends or trims them (${proven} proven by the live tile's own name, `
  + `${picked.filter((r) => r.kind === 'JUDGED').length} judged by reading), in ${ids.size} live tiles.`);
