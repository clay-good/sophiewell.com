// spec-v1894, correcting docs/spec-v1893.md. That spec said the audience "cannot change a single answer,
// anywhere". That is false, and the error was measuring one surface and generalizing to both.
//
// THE BROWSER's tile table (app.js UTILITIES, "Source of truth for routes, names, group, audiences") carries
// audiences on 2,392 of 2,394 rows, so lib/prompt.js's audienceAligned +2 / audienceMisaligned -2 is fully
// live there: driven over 7 queries x 5 audiences, every audience moved every ranking.
//
// THE AGENT-FACING catalog carries them on 0 of 2,348, and mcp/tools.js passes the literal 'all', which the
// `if (audience && audience !== 'all')` guard short-circuits. So the rubric is inert for agents -- twice
// over, by data and by call.
//
// Also retracted from spec-v1893: the "two vocabularies disagree" mechanism. DEFAULT_AUDIENCE 'nurse' is a
// CHIP name, not a back-end tag, and app.js:4932 says so -- "chips and back-end audience tokens are
// decoupled" -- mapping nurse -> clinicians through CHIP_TO_AUDIENCE_HINT before the ranker ever sees it.
// Measured on browser-shaped tiles, the unmapped 'nurse' would cost 375 results across 9 queries (405 -> 51
// for "risk score", since a uniform -2 drops tiles under `threshold: 3`), and the mapped 'clinicians' costs
// none. The decoupling is load-bearing, and it works.
//
// What is left is a real asymmetry, and it is the thing worth pinning: ONE SURFACE RANKS WITH A FIELD THE
// OTHER DOES NOT HAVE. Whether agents should rank by audience is a product decision, not this test's.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { _testing } from '../../lib/prompt.js';
import { allCalculators } from '../../mcp/catalog.js';

// app.js is a browser bundle, not a module this test can import; its table is read as text, the same way
// scripts/ gates read it.
const browserTiles = (() => {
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

test('the browser table carries audiences and the agent catalog does not', () => {
  const withAud = browserTiles.filter((t) => t.audiences.length);
  assert.ok(browserTiles.length >= 2392, `only ${browserTiles.length} rows read from app.js; the sweep has lost reach`);
  assert.ok(withAud.length >= 2392, `only ${withAud.length} browser rows carry audiences`);

  const agentWithAud = allCalculators().filter((t) => Array.isArray(t.audiences) && t.audiences.length);
  assert.deepEqual(agentWithAud.map((t) => t.id), [],
    'the agent catalog now carries audiences: the ranker rubric is live for agents too, so re-read spec-v1894');
});

test('the audience rubric is live on browser-shaped tiles', () => {
  // The claim spec-v1893 got wrong. If this ever reports no movement, the rubric has gone inert for readers
  // too, and that is a defect rather than a tidy-up.
  const queries = ['payment', 'sepsis', 'dose', 'bmi', 'code', 'claim', 'fluid'];
  let moved = 0;
  for (const q of queries) {
    const base = JSON.stringify(_testing.rankTilesAll(q, browserTiles, 'all'));
    for (const a of ['clinicians', 'billers', 'coders', 'patients', 'educators']) {
      if (JSON.stringify(_testing.rankTilesAll(q, browserTiles, a)) !== base) moved += 1;
    }
  }
  assert.equal(moved, queries.length * 5, `the audience moved only ${moved} of ${queries.length * 5} rankings`);
});

test('every chip maps to a back-end tag some tile actually claims', () => {
  // The decoupling at app.js:4932 is what keeps the default audience from culling results, so the map is
  // held to its job: a chip that maps to a tag no tile claims would apply a uniform penalty and drop tiles
  // under the threshold -- 375 results across 9 queries, when measured with 'nurse' passed through raw.
  const src = readFileSync('app.js', 'utf8');
  const block = /const CHIP_TO_AUDIENCE_HINT = \{([\s\S]*?)\};/.exec(src);
  assert.ok(block, 'CHIP_TO_AUDIENCE_HINT is gone; the chip vocabulary is no longer mapped');
  const hints = [...block[1].matchAll(/^\s*'?([a-z-]+)'?:\s*'([a-z-]+)'/gm)].map((m) => m[2]);
  assert.ok(hints.length >= 8, `only ${hints.length} chips mapped`);

  const claimed = new Set(browserTiles.flatMap((t) => t.audiences));
  const orphans = [...new Set(hints)].filter((h) => h !== 'all' && !claimed.has(h));
  assert.deepEqual(orphans, [], 'a chip maps to an audience tag no tile claims: it penalizes every tile equally and culls results');
});
