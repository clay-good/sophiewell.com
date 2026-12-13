// spec-v1979: data shards must revalidate. With max-age=86400 the service worker, which fills each new pack
// cache through the browser's HTTP cache, could store a day-old shard under a new pack version after a data
// refresh -- old facts kept until the next deploy -- while the manifest beside it came down fresh.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// The rule block for one path in _headers: the indented lines after it, up to the next blank line.
function rule(headers, path) {
  const lines = headers.split('\n');
  const at = lines.findIndex((l) => l.trim() === path);
  assert.ok(at >= 0, `_headers has a rule for ${path}`);
  const out = [];
  for (const l of lines.slice(at + 1)) { if (!/^\s+\S/.test(l)) break; out.push(l.trim()); }
  return out;
}

test('data shards revalidate on every request, like app.js', () => {
  const headers = readFileSync('_headers', 'utf8');
  const data = rule(headers, '/data/*');
  assert.ok(data.some((l) => /^Cache-Control:.*\bmax-age=0\b.*\bmust-revalidate\b/.test(l)), data.join(' | '));
  assert.ok(!data.some((l) => /max-age=[1-9]/.test(l)), 'no lifetime that lets a stale shard be served');
});
