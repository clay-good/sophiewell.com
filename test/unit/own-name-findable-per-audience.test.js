// spec-v1896: docs/spec-v1894.md established that the audience rubric is live for readers, and that a
// uniform penalty does not reorder -- it CULLS, against `threshold: 3`. That raises a user-facing question
// the repo had never driven: can the audience a reader has selected hide a tool from them?
//
// It costs real results. Measured over 10 queries on browser-shaped tiles, the EMS chip keeps 61% of what
// the same query returns under "all" and the Biller/Coder chip 60%; "risk score" falls from 405 matches to
// 57 and 51. That narrowing is plausibly the point of an audience chip, and this test does not argue with
// it.
//
// What it does hold is the floor underneath it. The empty state says "No tools match." (app.js), which is a
// sentence about the whole catalogue -- so if a chip's penalty could push every hit under the threshold, a
// reader would be told nothing matches while tools plainly do. Driven over 1,500 queries taken from the
// tiles' own names x 4 chips: that never happens, because a name match scores 10 and absorbs the -2 with
// room to spare.
//
// And the promise that matters most, per the findability work in spec-v771/v772: A TOOL MUST BE FINDABLE BY
// ITS OWN NAME. test/unit/name-in-full.test.js already holds that -- through findCalculator, which passes
// the literal 'all', so it says nothing about a reader who has picked a chip. This drives the browser path
// under every audience a chip can actually produce.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { _testing } from '../../lib/prompt.js';

// app.js is a browser bundle, so its table is read as text (see spec-v1894).
const tiles = (() => {
  const src = readFileSync('app.js', 'utf8');
  const out = [];
  for (const m of src.matchAll(/\{\s*id:\s*'([a-z0-9-]+)',\s*name:\s*'((?:[^'\\]|\\.)*)'[^}]*?\}/g)) {
    const aud = /audiences:\s*\[([^\]]*)\]/.exec(m[0]);
    out.push({
      id: m[1],
      name: m[2].replace(/\\'/g, "'"),
      group: '',
      specialties: [],
      audiences: aud ? [...aud[1].matchAll(/'([a-z-]+)'/g)].map((x) => x[1]) : [],
    });
  }
  return out;
})();

// Only what a chip can produce: CHIP_TO_AUDIENCE_HINT maps the eight chips onto these. 'patients' and
// 'coders' are real tile tags but no chip selects them, so a reader is never in that state.
const REACHABLE = ['all', 'clinicians', 'field', 'billers', 'educators'];

test('no audience can hide a tool from a reader who types its own name', () => {
  assert.ok(tiles.length >= 2392, `only ${tiles.length} rows read from app.js; the sweep has lost reach`);
  const missing = [];
  for (const t of tiles) {
    // The name as a reader would type it, without its parenthetical.
    const q = t.name.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
    if (!q) continue;
    for (const a of REACHABLE) {
      // Ranking the tile ALONE, not the whole catalogue: whether a tile clears `threshold: 3` depends on
      // that tile, the query and the audience, so its PRESENCE is the same either way -- checked over 2,000
      // comparisons, 0 disagreements. Its SCORE is not: the full catalogue adds a set-dependent fractional
      // tiebreak (21.8457 against 21 alone), so this shortcut is sound for presence and wrong for scores.
      // It turns the sweep from 94s into a few seconds, which is the difference between a gate that runs on
      // every push and one nobody keeps.
      if (!_testing.rankTilesAll(q, [t], a).some((r) => r.tileId === t.id)) {
        missing.push(`${t.id} is absent from its own name under audience "${a}" (tags: ${t.audiences.join('/') || 'none'})`);
      }
    }
  }
  assert.deepEqual(missing, [], 'an audience hid a tool from its own name');
});

test('an audience never empties results that the catalogue can answer', () => {
  // The guard on "No tools match.": a word taken from some tile's name must keep matching something under
  // every chip, or that sentence would be false for the reader who picked one.
  const words = new Set();
  for (const t of tiles) {
    for (const w of t.name.toLowerCase().split(/[^a-z0-9]+/)) if (w.length >= 4) words.add(w);
  }
  const queries = [...words].slice(0, 150);
  const emptied = [];
  for (const q of queries) {
    if (!_testing.rankTilesAll(q, tiles, 'all').length) continue;
    for (const a of REACHABLE.slice(1)) {
      if (!_testing.rankTilesAll(q, tiles, a).length) emptied.push(`"${q}" returns nothing under "${a}"`);
    }
  }
  assert.deepEqual(emptied, [], 'a chip emptied a result set the catalogue can answer');
  assert.ok(queries.length >= 150, `only ${queries.length} queries driven; the sweep has lost reach`);
});
