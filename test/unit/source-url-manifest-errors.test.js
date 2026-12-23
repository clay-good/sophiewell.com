import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const script = fileURLToPath(new URL('../../scripts/check-source-urls.mjs', import.meta.url));

function check(t, manifest) {
  const root = mkdtempSync(join(tmpdir(), 'source-url-gate-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dataset = join(root, 'data', 'example');
  mkdirSync(dataset, { recursive: true });
  if (manifest === 'directory') mkdirSync(join(dataset, 'manifest.json'));
  else if (manifest !== undefined) writeFileSync(join(dataset, 'manifest.json'), manifest);
  return spawnSync(process.execPath, [script], { cwd: root, encoding: 'utf8' });
}

test('source URL gate still skips a dataset folder with no manifest', (t) => {
  const result = check(t);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /clean \(0 manifests/);
});

test('source URL gate checks a readable manifest', (t) => {
  const result = check(t, '{"sourceUrl":"https://example.org/"}');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /1 manifests, 1 linkable/);
});

for (const manifest of ['{"sourceUrl":', 'directory']) {
  test(`source URL gate fails instead of skipping ${manifest === 'directory' ? 'an unreadable' : 'a malformed'} manifest`, (t) => {
    const result = check(t, manifest);
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, /example/);
    assert.doesNotMatch(result.stdout, /clean/);
  });
}
