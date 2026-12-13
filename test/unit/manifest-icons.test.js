// spec-v1977: the web app manifest is what an install reads. It named logo.png (512x512) as its 192x192 icon --
// a mismatch Chrome reports, leaving no real 192 icon -- declared that 512 logo maskable although its wings
// reach almost to the edges (Android keeps only the center circle, so most of the wings were cut away), and
// named the installed app "sophiewell" where every other surface says "Sophie Well".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const manifest = JSON.parse(readFileSync('site.webmanifest', 'utf8'));
const pngSize = (path) => { const b = readFileSync(path); return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`; };

test('every manifest icon exists at the size it declares', () => {
  for (const icon of manifest.icons) {
    assert.equal(pngSize(icon.src.replace(/^\//, '')), icon.sizes, `${icon.src} declares ${icon.sizes}`);
  }
  const sizes = manifest.icons.map((i) => i.sizes);
  assert.ok(sizes.includes('192x192') && sizes.includes('512x512'), 'an install needs a 192 and a 512 icon');
});

test('no icon claims to be maskable, and the app is named as the site is', () => {
  for (const icon of manifest.icons) assert.doesNotMatch(icon.purpose || 'any', /maskable/, icon.src);
  assert.equal(manifest.name, 'Sophie Well');
});
