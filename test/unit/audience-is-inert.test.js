// spec-v1893: the audience is carried in the URL (lib/hash.js, DEFAULT_AUDIENCE 'nurse'), threaded through
// resolvePrompt, rankTilesAll and matchSynonym, and scored in two rubrics -- and it cannot change a single
// answer. Both halves were measured, not argued:
//
//   1. THE TILE RANKER. lib/prompt.js scores audienceAligned +2 and audienceMisaligned -2 off
//      `doc.audiences`. 0 of 2,348 tiles declare `audiences`, so `doc.audiences` is always [], the
//      `includes` is always false and the `else if (doc.audiences.length)` never fires. Both halves of the
//      rubric are dead. 6 queries x 5 audiences: 0 of 30 results moved.
//
//   2. THE SYNONYM MATCHER. lib/synonyms.js scores +50 for an entry whose audience matches and -25 for one
//      that mismatches. Every one of 1,266 entries carries an audience, so that part is wired -- but each of
//      6,283 phrases is owned by EXACTLY ONE audience, so there is never a second entry to reorder against.
//      400 phrases x 3 audiences: 0 of 400 results moved.
//
// And the mechanism behind the second: the two vocabularies disagree. The URL's default is 'nurse'; the
// synonym data knows only 'patients', 'clinicians' and 'billers'. So under the default audience EVERY entry
// mismatches and takes the same -25, and a uniform penalty reorders nothing.
//
// This test pins that as the CURRENT state, not as a good one. Picking the vocabulary is a product decision
// and not this session's to make. The day a tile declares `audiences`, or a phrase is claimed by two
// audiences, or 'nurse' enters the data, one of these assertions fails -- and whoever did it gets to decide
// what the +-2 and the +50/-25 should then do, instead of discovering years later that neither ever ran.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { matchSynonym } from '../../lib/synonyms.js';
import { _testing } from '../../lib/prompt.js';
import { allCalculators } from '../../mcp/catalog.js';

const entries = (() => {
  const raw = JSON.parse(readFileSync('data/synonyms.json', 'utf8'));
  return Array.isArray(raw) ? raw : (raw.entries || []);
})();

test('no tile declares an audience, so the ranker audience rubric cannot fire', () => {
  const tiles = allCalculators();
  const declaring = tiles.filter((t) => Array.isArray(t.audiences) && t.audiences.length);
  assert.deepEqual(declaring.map((t) => t.id), [], 'a tile now declares audiences: check the +-2 rubric in lib/prompt.js');

  let moved = 0;
  for (const q of ['creatinine clearance', 'sepsis', 'bmi', 'anion gap', 'warfarin', 'gcs']) {
    const base = JSON.stringify(_testing.rankTilesAll(q, tiles, 'all'));
    for (const a of ['nurse', 'patients', 'clinicians', 'billers', 'coders']) {
      if (JSON.stringify(_testing.rankTilesAll(q, tiles, a)) !== base) moved += 1;
    }
  }
  assert.equal(moved, 0, 'the audience moved a tile ranking; the rubric is live now and this note is stale');
});

test('each synonym phrase has one audience, so its +50/-25 has nothing to reorder', () => {
  assert.ok(entries.length >= 1266, `only ${entries.length} synonym entries; the sweep has lost reach`);
  assert.equal(entries.filter((e) => !e.audience).length, 0, 'an entry with no audience');

  const byPhrase = new Map();
  for (const e of entries) {
    for (const p of (e.phrases || [])) {
      const k = String(p).toLowerCase();
      if (!byPhrase.has(k)) byPhrase.set(k, new Set());
      byPhrase.get(k).add(e.audience);
    }
  }
  assert.ok(byPhrase.size >= 6283, `only ${byPhrase.size} phrases; the sweep has lost reach`);
  const contested = [...byPhrase].filter(([, a]) => a.size > 1).map(([p]) => p);
  assert.deepEqual(contested, [], 'a phrase is now claimed by two audiences: the +50/-25 can reorder, so check it');

  const phrases = [];
  for (const e of entries) for (const p of (e.phrases || [])) phrases.push(String(p));
  let moved = 0;
  for (const p of phrases.slice(0, 400)) {
    const base = JSON.stringify(matchSynonym(p, entries, 'all'));
    for (const a of ['patients', 'clinicians', 'billers']) {
      if (JSON.stringify(matchSynonym(p, entries, a)) !== base) { moved += 1; break; }
    }
  }
  assert.equal(moved, 0, 'the audience changed a synonym match; the scoring is live now and this note is stale');
});

test('the default audience is not a value the synonym data knows', () => {
  // lib/hash.js: DEFAULT_AUDIENCE = 'nurse'. This is the mechanism, so it is pinned where it can be seen.
  const known = new Set(entries.map((e) => e.audience));
  assert.deepEqual([...known].sort(), ['billers', 'clinicians', 'patients']);
  assert.ok(!known.has('nurse'), "'nurse' is now in the data: every entry no longer takes the same -25");
});
