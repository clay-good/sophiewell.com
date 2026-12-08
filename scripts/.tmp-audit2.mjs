import { readFileSync } from 'node:fs';
import { REGISTRY } from '../mcp/catalog.js';
const files = process.argv.slice(2);
const ID = /`([a-z][a-z0-9]*(?:-[a-z0-9]+){1,6})`/g;
const rows = [];
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  const named = new Set();
  for (const line of src.split('\n')) {
    // A tool is named in a heading, or in the FIRST cell of a table row.
    let scope = null;
    if (/^#{2,5}\s/.test(line)) scope = line;
    else if (/^\|/.test(line)) scope = line.split('|')[1] || '';
    if (!scope) continue;
    for (const m of scope.matchAll(ID)) {
      const id = m[1];
      if (/\.(js|mjs|md|json)$/.test(id) || id.startsWith('spec-')) continue;
      named.add(id);
    }
  }
  const built = [...named].filter((id) => REGISTRY.has(id));
  const missing = [...named].filter((id) => !REGISTRY.has(id));
  rows.push({ f: f.replace('docs/', '').replace('.md', ''), named: named.size, built, missing });
}
for (const r of rows) {
  console.log(`${r.f}\t${r.built.length}/${r.named} built${r.missing.length ? `\tMISSING: ${r.missing.join(', ')}` : '\tALL BUILT'}`);
}
