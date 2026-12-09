// spec-v1901: a status line can outlive the work it describes.
//
// spec-v264 read "two of three; the third still deferred" eight days after the third shipped, and spec-v170
// read "half still deferred" after both halves did. In each case the BODY had been updated when the tool
// landed and the status line had not, so the document contradicted itself on its own first screen -- which
// is the line a reader, and every tally of what is left to build, goes by.
//
// The question asked here is deliberately narrow, because the broader one cannot be asked without crying
// wolf: a spec that still carries a lesser status, every tool it names already in the catalog, must not also
// claim in its body that the work shipped. If all of it shipped, the status says so.
//
// What this does NOT judge, and why:
//   - specs naming no tools at all -- there is nothing to measure them against;
//   - specs still missing a tool they name -- a lesser status is exactly right for those;
//   - the prose of what remains. spec-v264's own stale line said "still deferred", so trusting that wording
//     would have cleared the very defect this came from. Presence in the catalog is the only honest oracle.
//
// spec-v170 is the one it would MISS: its named set includes `crib-ii`, a score it cites as a precedent
// rather than builds, so it reads as having an outstanding tool and is skipped. That is the shape of the
// extractor's noise, and the reason the gate is kept narrow instead of made clever.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { REGISTRY, UNEXPOSED } from '../../mcp/catalog.js';
import * as SPEC_IDS from '../../scripts/lib/spec-ids.mjs';

const { namedTools } = SPEC_IDS;

// Specs whose lesser status is correct despite naming only tools that exist, with the reason. Empty: the two
// that were wrong are corrected, and nothing else claims to have shipped while saying it has not.
const JUDGED = new Map();

const LESSER = /^(PROPOSED|PARTIALLY SHIPPED|IN PROGRESS|DEFERRED|BUILT|IMPLEMENTED|ACCEPTED|SHIPPED PARTIAL)\b/;

// spec-v1909: every tile, not only the MCP-exposed ones. allCalculators() returns the 2,348 tools exposed
// over MCP; the site ships 2,392, the other 44 being reachable pages with an exposure waiver. Measuring
// against the smaller set made a spec naming one of those 44 look like it named a missing tool, so this
// sweep SKIPPED it -- and a skipped spec can hold a lesser status forever. That is the same defect
// spec-v1908 found in scripts/check-spec-status.mjs, in my own gate; it hid spec-v77.
const TILE_IDS = () => [
  ...REGISTRY.keys(),
  ...(UNEXPOSED instanceof Map ? UNEXPOSED.keys() : UNEXPOSED),
];

test('a lesser status is not contradicted by its own body', async () => {
  const ids = TILE_IDS();
  const have = new Set(ids);
  // A spec writes shorthand: `four-ts` shipped as `four-ts-hit`, so match on a hyphen boundary either way.
  const present = (n) => have.has(n) || ids.some((s) => s.startsWith(`${n}-`) || n.startsWith(`${s}-`));

  const files = (await readdir('docs')).filter((n) => /^spec-v\d+[a-z]?\.md$/.test(n));
  let judged = 0;
  const stale = [];

  for (const f of files) {
    const src = await readFile(`docs/${f}`, 'utf8');
    const m = /^> ?Status: \*\*([A-Z][A-Z ]*)/m.exec(src);
    if (!m || !LESSER.test(m[1].trim())) continue;

    // spec-v1905: resolved by catalog membership as well as by shape, because 414 tool ids have no hyphen
    // and a spec naming only those used to read as naming nothing -- and be skipped.
    const named = namedTools(src, have);
    if (named.size === 0) continue;
    if ([...named].some((n) => !present(n))) continue;

    judged += 1;
    if (JUDGED.has(f)) continue;
    if (/\bshipped (?:as|in|from)\b/i.test(src)) {
      stale.push(`${f}: status is "${m[1].trim()}" but every tool it names exists and its body says the work shipped`);
    }
  }

  assert.ok(judged >= 4, `expected to judge at least 4 specs, judged ${judged}`);
  assert.deepEqual(stale, [], `a status line has outlived its work:\n${stale.join('\n')}`);
});

// spec-v1906: the specs no sweep can judge at all, kept countable.
//
// Both gates over spec statuses measure a spec by whether the tools it names exist. A spec that names NO
// tool -- a skip link, an offline precache, a ranker tie-break -- gives them nothing to measure, so it is
// skipped in silence and can keep a lesser status indefinitely. spec-v74 and spec-v84 did exactly that,
// sitting at IMPLEMENTED with the work long done; they were found by hand, because nothing could find them.
//
// There is no honest automatic test for whether such a spec is finished: the only evidence is its own prose,
// and reading prose for that is what makes a finder cry wolf (spec-v96 says "deferred" about work it hands
// to a FUTURE spec, and a prose check clears it). So this does the one thing that is honest -- it keeps the
// unjudgeable set small and known. A third one appearing is a prompt to verify it by hand and record it
// here, not a defect in itself.
const UNJUDGEABLE = new Map([
  ['spec-v289.md', 'BUILT, gated by the spec-v285 golden set -- read 2026-12-09'],
  ['spec-v290.md', 'BUILT, the full BM25 slice still deferred pending probe evidence -- read 2026-12-09'],
]);

test('no spec quietly joins the set that nothing can judge', async () => {
  const have = new Set(TILE_IDS());
  const files = (await readdir('docs')).filter((n) => /^spec-v\d+[a-z]?\.md$/.test(n));
  const bare = [];

  for (const f of files) {
    const src = await readFile(`docs/${f}`, 'utf8');
    const m = /^> ?Status: \*\*([A-Z][A-Z ]*)/m.exec(src);
    if (!m || !LESSER.test(m[1].trim())) continue;
    const named = [...namedTools(src, have)].filter((n) => !n.startsWith('spec-'));
    if (named.length === 0) bare.push(`${f} (${m[1].trim()})`);
  }

  const unexpected = bare.filter((x) => !UNJUDGEABLE.has(x.split(' ')[0]));
  assert.deepEqual(
    unexpected,
    [],
    'a spec keeps a lesser status while naming no tool, so neither status sweep can judge it. '
    + 'Verify it by hand and either mark it SHIPPED or add it to UNJUDGEABLE with what is outstanding:\n'
    + unexpected.join('\n'),
  );
  // And the ledger must not keep entries that no longer need it.
  const stale = [...UNJUDGEABLE.keys()].filter((k) => !bare.some((x) => x.startsWith(k)));
  assert.deepEqual(stale, [], `UNJUDGEABLE lists specs that are now judgeable or SHIPPED: ${stale.join(' ')}`);
});
