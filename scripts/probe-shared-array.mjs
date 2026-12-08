#!/usr/bin/env node
// spec-v1849: an answer that hands back the data every other answer is built from.
//
// A library holds its reference data in a module-level constant -- the compatible donors for a blood type,
// a label's dose range, the four readings of an isolated anti-HBc -- and returns it. Not a copy of it: the
// array itself. Whoever holds that answer is holding the catalog's own data, and anything they do to it is
// done to every answer the tool gives afterwards, in that process, for as long as it runs.
//
// `blood-compat` shows what that costs. Push one entry onto the `compatibleDonors` it returns and the NEXT
// answer's sentence reads "PRBC compatibility for O- per AABB 33rd ed: O-, SCRIBBLE" -- because the sentence
// is built from the same array. Nothing in the catalog does this today; a consumer sorting a list in place to
// display it, or a test pushing a row, is all it takes, and the corruption shows up in a different answer.
//
// The question, asked of every array an answer returns, at any depth:
//
//   compute -> push a marker onto the array -> compute again -> is the marker still there?
//
// A fresh array cannot carry it. Only one that outlives the call can. So this reports no judgement about how
// the data is stored, only that the caller was handed the live copy.
//
// Asserts nothing; prints a report. test/unit/finder-ledgers.test.js gates it at zero.
//
//   node scripts/probe-shared-array.mjs
//   TOOLS=blood-compat node scripts/probe-shared-array.mjs
//   node scripts/probe-shared-array.mjs --all     # the judged rows too, with their reasons

import { META } from '../lib/meta.js';
import { REGISTRY } from '../mcp/catalog.js';

const ONLY = process.env.TOOLS ? new Set(process.env.TOOLS.split(',')) : null;
const ALL = process.argv.includes('--all');

const MARKER = '__probe-shared-array__';

// Arrays a tool returns on purpose as the one live copy, each read.
const JUDGED = {};

// Every array an answer holds, by the path to reach it. Cycles are walked once.
function arrayPaths(v, path = '', seen = new Set(), out = []) {
  if (!v || typeof v !== 'object' || seen.has(v)) return out;
  seen.add(v);
  if (Array.isArray(v)) {
    out.push(path);
    v.forEach((x, i) => arrayPaths(x, `${path}[${i}]`, seen, out));
    return out;
  }
  for (const k of Object.keys(v)) arrayPaths(v[k], path ? `${path}.${k}` : k, seen, out);
  return out;
}

function reach(root, path) {
  let cur = root;
  for (const step of path.split(/[.[]/).filter(Boolean)) {
    if (cur === null || typeof cur !== 'object') return undefined;
    cur = cur[step.endsWith(']') ? step.slice(0, -1) : step];
  }
  return cur;
}

const rows = [];
const judgedSeen = new Set();
let toolsRead = 0;
let arraysRead = 0;

for (const [id, entry] of REGISTRY) {
  if (ONLY && !ONLY.has(id)) continue;
  const example = META[id]?.example?.fields;
  if (!example || typeof entry.toArgs !== 'function' || typeof entry.compute !== 'function') continue;

  // One answer per branch worth reading: the worked example, then each enum value in turn, and each numeric
  // field low and high. A library returns a different constant in a different branch, and a sweep of the
  // worked example alone reads only one of them.
  const inputs = [{ ...example }];
  for (const f of entry.fields || []) {
    if (f.kind === 'enum') for (const v of f.values || []) inputs.push({ ...example, [f.dom]: v });
    else if (f.kind === 'number') {
      const lo = Number.isFinite(f.min) ? f.min : 0;
      const hi = Number.isFinite(f.max) ? f.max : 1000;
      inputs.push({ ...example, [f.dom]: String(lo) }, { ...example, [f.dom]: String(hi) }, { ...example, [f.dom]: '' });
    }
  }

  const answer = (fields) => {
    try {
      return entry.compute(entry.toArgs({ ...fields }));
    } catch {
      return null;
    }
  };

  let counted = false;
  for (const fields of inputs) {
    const base = answer(fields);
    if (!base || typeof base !== 'object') continue;
    if (!counted) { toolsRead += 1; counted = true; }
    // What the answer says before anything has been pushed onto it. Taken as a copy, because `base` holds the
    // very arrays this is about to scribble on.
    let clean = {};
    try { clean = JSON.parse(JSON.stringify(base)); } catch { clean = {}; }

    for (const path of arrayPaths(base)) {
      arraysRead += 1;
      const scribbled = answer(fields);
      const target = reach(scribbled, path);
      if (!Array.isArray(target)) continue;
      try {
        target.push(MARKER);
      } catch {
        continue; // frozen: it cannot be corrupted, which is the other way to be safe
      }
      const next = reach(answer(fields), path);
      if (!Array.isArray(next) || !next.includes(MARKER)) continue;

      const key = `${id}|${path}`;
      if (JUDGED[key]) {
        judgedSeen.add(key);
        if (ALL) console.log(`JUDGED\t${id}\t${path}\t${JUDGED[key]}`);
        continue;
      }
      if (rows.some((r) => r.id === id && r.path === path)) continue;
      rows.push({ id, path, shown: JSON.stringify(reach(clean, path)).slice(0, 110) });
    }
  }
}

for (const row of rows) console.log(`${row.id}\t${row.path}\t${row.shown}`);

const stale = Object.keys(JUDGED).filter((k) => !judgedSeen.has(k) && (!ONLY || ONLY.has(k.split('|')[0])));
if (stale.length) {
  console.log(`STALE-LEDGER: ${stale.length} judged row(s) this run no longer reaches: ${stale.join(', ')}.`);
  console.log('A reason cannot outlive what it describes -- re-read the array and remove the row.');
}

console.log(`\nprobe-shared-array: ${arraysRead} array(s) across ${toolsRead} calculator(s) read, ${rows.length} handed back live.`);
