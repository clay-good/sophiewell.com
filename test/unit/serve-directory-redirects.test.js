import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

test('preview directory URLs preserve relative links and query strings', { timeout: 10000 }, async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'preview-redirect-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(join(root, 'topic space'));
  await mkdir(join(root, 'empty'));
  await writeFile(join(root, 'index.html'), 'home');
  await writeFile(join(root, 'topic space', 'index.html'), '<a href="child.txt">Child</a>');
  await writeFile(join(root, 'topic space', 'child.txt'), 'child');
  const child = spawn(process.execPath, [fileURLToPath(new URL('../../scripts/serve.mjs', import.meta.url))], {
    env: { ...process.env, SERVE_ROOT: root, PORT: '0' }, stdio: ['ignore', 'pipe', 'pipe'],
  });
  t.after(async () => {
    if (child.exitCode !== null || child.signalCode !== null) return;
    const exited = once(child, 'exit');
    child.kill();
    await exited;
  });
  const [output] = await Promise.race([
    once(child.stdout, 'data'),
    once(child, 'exit').then(([code]) => { throw new Error(`preview server exited: ${code}`); }),
  ]);
  const origin = String(output).match(/http:\/\/localhost:\d+/)?.[0];
  assert.ok(origin, String(output));

  const response = await fetch(`${origin}/topic%20space?from=preview%20test`, { redirect: 'manual' });
  assert.equal(response.status, 308);
  assert.equal(response.headers.get('location'), '/topic%20space/?from=preview%20test');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  const page = await fetch(new URL(response.headers.get('location'), origin));
  assert.equal(page.status, 200);
  assert.match(await page.text(), /href="child.txt"/);
  const asset = await fetch(new URL('child.txt', page.url));
  assert.equal(await asset.text(), 'child');

  for (const [path, status] of [['/', 200], ['/topic%20space/', 200], ['/topic%20space/child.txt', 200], ['/empty', 403], ['/missing', 404]]) {
    const result = await fetch(`${origin}${path}`, { redirect: 'manual' });
    assert.equal(result.status, status, path);
    await result.arrayBuffer();
  }
});
