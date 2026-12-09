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
import { allCalculators } from '../../mcp/catalog.js';
import * as SPEC_IDS from '../../scripts/lib/spec-ids.mjs';

const { namedTools } = SPEC_IDS;

// Specs whose lesser status is correct despite naming only tools that exist, with the reason. Empty: the two
// that were wrong are corrected, and nothing else claims to have shipped while saying it has not.
const JUDGED = new Map();

const LESSER = /^(PROPOSED|PARTIALLY SHIPPED|IN PROGRESS|DEFERRED|BUILT|IMPLEMENTED|ACCEPTED|SHIPPED PARTIAL)\b/;

test('a lesser status is not contradicted by its own body', async () => {
  const ids = allCalculators().map((t) => t.id);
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
