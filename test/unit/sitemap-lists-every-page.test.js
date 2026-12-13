// spec-v1967: the sitemap lists every hub and topic page the build makes. build-sitemap.mjs kept its own copy
// of the hub list, and /for/case-managers/ -- built, and linked from every other hub -- was never in it. The
// sitemap now reads the HUBS and TOPICS maps that build those pages; this checks the committed sitemap.xml
// against them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HUBS } from '../../scripts/build-hub-pages.mjs';
import { TOPICS } from '../../scripts/lib/topics.mjs';

const locs = new Set([...readFileSync(new URL('../../sitemap.xml', import.meta.url), 'utf8')
  .matchAll(/<loc>https:\/\/sophiewell\.com(\/[^<]*)<\/loc>/g)].map((m) => m[1]));

test('every audience hub page is in the sitemap', () => {
  const missing = Object.values(HUBS).map((h) => `/for/${h.slug}/`).filter((u) => !locs.has(u));
  assert.deepEqual(missing, []);
});

test('every topic page is in the sitemap', () => {
  const missing = Object.values(TOPICS).map((t) => `/topics/${t.slug}/`).filter((u) => !locs.has(u));
  assert.deepEqual(missing, []);
});
