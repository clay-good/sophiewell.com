// spec-v1922: a ledger row must not claim work that is already built.
//
// check-spec-status.mjs verifies that every open spec HAS a row. It cannot tell
// whether the row is TRUE, and three times now a row has named outstanding work
// that was already in the catalog: spec-v1913 found two rows saying "nothing to
// build" while their specs sat below SHIPPED, spec-v1915 found a row of two that
// was right for a reason nobody had written down, and spec-v1922 found
// spec-v203 listing `clinical-frailty-scale` as a pending licensing review when
// it is LIVE as `cfs`, and spec-v172 counting ten held tools when two of them
// (`bates-jensen` as `bwat`) had shipped.
//
// What made all three invisible is the same thing: the id in the row and the id
// in the catalog share no token, so only a check against live tile NAMES finds
// them. This test runs that check over every row.
//
// A row MAY name a live tile -- to explain that an id is a shorthand, an alias
// or a cross-link. It must then say so beside the name, within a short window.
// That is the convention: "is LIVE as <id>", "shorthand for", "shipped",
// "cross-link".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readdirSync } from 'node:fs';
import { REGISTRY, UNEXPOSED } from '../../mcp/catalog.js';
import { namedTools } from '../../scripts/lib/spec-ids.mjs';

const SRC = 'scripts/check-spec-status.mjs';
const MARKERS = /(\bLIVE\b|\bshipped\b|shorthand|cross-link|is live|now live)/i;
const WINDOW = 110;

const live = new Map();
for (const [id, t] of REGISTRY) live.set(id, (t && t.name) || '');
if (UNEXPOSED instanceof Map) for (const [id, t] of UNEXPOSED) live.set(id, (t && t.name) || '');

const stem = (x) => x.replace(/(ing|ed|es|s)$/, '');
const words = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
const nameWords = new Map([...live].map(([id, n]) => [id, words(n)]));

// Prose is full of hyphenated words that are not ids. "cut-points" name-matches
// a live tile called "...Five-Star Cut Points" and "low-risk" matches the BRUE
// lower-risk criteria; neither is a tool anyone proposed. So the check only
// considers tokens the specs actually USE as ids: live ids, plus every id the
// spec docs name in backticks.
// Hyphenated English that specs write in backticks anyway. Each is a phrase from
// a tile's NAME, not a tool anyone proposed, and each name-matches that tile.
const NOT_IDS = new Set(['cut-points', 'low-risk', 'lower-risk', 'high-risk', 'next-step',
  'peer-to-peer', 'open-access', 'three-level', 'two-level', 'name-match', 'id-level']);

const ID_UNIVERSE = (() => {
  const u = new Set(live.keys());
  const ids = new Set(live.keys());
  for (const f of readdirSync('docs').filter((n) => /^spec-v\d+\.md$/.test(n))) {
    for (const id of namedTools(readFileSync(`docs/${f}`, 'utf8'), ids)) u.add(id);
  }
  return u;
})();

function resolvesLive(id) {
  if (live.has(id)) return id;
  const w = words(id).filter((x) => x.length >= 2);
  if (w.length < 2 || !w.some((x) => x.length >= 4)) return null;
  for (const [lid, nw] of nameWords) {
    if (w.every((x) => nw.some((n) => {
      const a = stem(x);
      const b = stem(n);
      return a.length >= 3 && b.length >= 3 && (a.startsWith(b) || b.startsWith(a));
    }))) return lid;
  }
  return null;
}

// Each row is one quoted string in the OPEN table, keyed by spec id.
function rows() {
  const src = readFileSync(SRC, 'utf8');
  const out = [];
  for (const m of src.matchAll(/'(spec-v\d+)':\s*('|")((?:\\.|(?!\2)[^\\])*)\2/g)) {
    out.push([m[1], m[3]]);
  }
  return out;
}

test('spec-v1922: no ledger row claims a tool that is already built', () => {
  const all = rows();
  assert.ok(all.length >= 10, `only ${all.length} ledger rows parsed; the shape changed`);
  const faults = [];
  for (const [spec, text] of all) {
    for (const m of text.matchAll(/\b[a-z][a-z0-9]*(?:-[a-z0-9]+)+\b/g)) {
      const id = m[0];
      if (id.startsWith('spec-v') || NOT_IDS.has(id) || !ID_UNIVERSE.has(id)) continue;
      const lid = resolvesLive(id);
      if (!lid) continue;
      const near = text.slice(Math.max(0, m.index - WINDOW), m.index + id.length + WINDOW);
      if (MARKERS.test(near)) continue;
      faults.push(`${spec}: names "${id}", which is live as ${lid} ("${live.get(lid)}"), `
        + 'with nothing beside it saying so');
    }
  }
  assert.deepEqual(faults, [], `a ledger row claims work that exists:\n${faults.join('\n')}`);
});

// The check is only as good as its reach: it has to be reading the rows.
test('spec-v1922: the row parser still sees every open spec', () => {
  const all = rows();
  const ids = new Set(all.map(([s]) => s));
  for (const s of ['spec-v172', 'spec-v203', 'spec-v209']) {
    assert.ok(ids.has(s), `${s} has no parsed ledger row`);
  }
  const named = all.filter(([, t]) => /[a-z][a-z0-9]*-[a-z0-9]+/.test(t)).length;
  assert.ok(named >= 8, `only ${named} rows name any tool id; the parser is matching too little`);
});
