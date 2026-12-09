// spec-v1892: 40 specs stand at BUILT, IMPLEMENTED or ACCEPTED rather than SHIPPED, and the question is
// whether that is drift or precision. Measuring it says: precision, mostly.
//
// Of the seven whose every named tool is in the catalog, FOUR name a branch they did not build --
// spec-v279's "UISS metastatic branch parked", spec-v278's eight-organ research variant, spec-v280's
// peripheral-SpA criteria, spec-v281's dose reductions -- each parked under the >=2-source rule of
// spec-v97 rather than approximated. For those, BUILT IS THE EXACT WORD and SHIPPED would overclaim. The
// other three (spec-v291, spec-v293, spec-v70) deferred nothing, so they were marked SHIPPED on evidence.
//
// This pins the distinction: a spec that has everything it names and admits to nothing outstanding should
// say SHIPPED; one that keeps a lesser word has to say what is still out.
//
// It fires ONLY where the measurement can be trusted -- where every id the spec names is in the catalog. The
// other ~33 are infrastructure specs (theming, a11y, search, CI gates) whose backticked tokens are CSS
// properties, ARIA attributes, DOM field ids and gate names: `prefers-color-scheme`, `script-src`,
// `check-catalog-truth`, `bw-hin`. An id extractor cannot tell those from a tool, so they fall out of the
// `allPresent` test on their own and are never judged here. That is the gate's reach, stated plainly rather
// than left as a silent zero.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { REGISTRY, UNEXPOSED } from '../../mcp/catalog.js';
// Shared, not copied: these two decide which backticked tokens are tool ids at all, and a second copy of
// that judgement would drift away from the gate's. They live in their own module because the gate itself
// calls process.exit(1) on failure, which would take this test process down with it.
import { namedTools } from '../../scripts/lib/spec-ids.mjs';

// spec-v1909: every tile, not only the MCP-exposed ones. allCalculators() returns the 2,348 tools exposed
// over MCP; the site ships 2,392, the other 44 being reachable pages with an exposure waiver. Measuring
// against the smaller set made a spec naming one of those 44 look like it named a missing tool, so this
// sweep SKIPPED it -- and a skipped spec can hold a lesser status forever. That is the same defect
// spec-v1908 found in scripts/check-spec-status.mjs, in my own gate; it hid spec-v77.
const TILE_IDS = () => [
  ...REGISTRY.keys(),
  ...(UNEXPOSED instanceof Map ? UNEXPOSED.keys() : UNEXPOSED),
];

const LESSER = ['BUILT', 'IMPLEMENTED', 'ACCEPTED'];
// The words a spec uses when it is holding something back, per spec-v97's "parked, not approximated".
const OUTSTANDING = /\b(deferred|parked|not built|unbuilt|a later slice|still out)\b/i;

test('a spec that keeps a lesser status has something outstanding to point at', () => {
  const ids = new Set(TILE_IDS());
  const offenders = [];
  let judged = 0;

  for (const f of readdirSync('docs').filter((x) => /^spec-v\d+\.md$/.test(x))) {
    const src = readFileSync(`docs/${f}`, 'utf8');
    const m = /^>?\s*Status:\s*\*\*([A-Z][A-Z ]*)/m.exec(src);
    if (!m) continue;
    const word = m[1].trim();
    if (!LESSER.includes(word)) continue;

    // spec-v1905: by catalog membership as well as by shape. ID requires a hyphen, and 414 of the catalog's
    // ids have none, so a spec naming only `ttkg` or `hamd` read as naming NOTHING and was skipped here in
    // silence -- which is how three specs kept IMPLEMENTED with every tool live and nothing outstanding.
    const named = [...namedTools(src, ids)]
      .filter((id) => !/\.(?:js|mjs|md|json)$/.test(id) && !id.startsWith('spec-'));
    const present = named.filter((id) => ids.has(id));
    // Only judge a spec whose every named id resolves to a tool. Anything else is an extractor that cannot
    // tell a tool from a CSS property, and judging it would be reporting correct documents.
    if (!named.length || present.length !== named.length) continue;
    judged += 1;

    if (!OUTSTANDING.test(src)) {
      offenders.push(`${f}: marked ${word}, all ${named.length} tool(s) present, and names nothing outstanding`);
    }
  }

  assert.deepEqual(offenders, [], 'a lesser status with nothing left to point at: say SHIPPED, or say what is out');
  assert.ok(judged >= 4, `only ${judged} specs were judged; the sweep has lost reach`);
});
