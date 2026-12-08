import { readFileSync } from 'node:fs';
import { REGISTRY } from '../mcp/catalog.js';
// Not tools: audience labels, CI gate names, group modules, programme words.
const NOT_A_TOOL = /^(internal-medicine|emergency-medicine|critical-care|primary-care|family-medicine|hospital-medicine|nursing-[a-z]+|physical-(medicine-rehabilitation|therapy)|occupational-therapy|respiratory-therapy|speech-language-pathology|social-work|sports-medicine|pain-medicine|trauma-surgery|cardiac-surgery|vascular-surgery|burn-surgery|transplant-medicine|interventional-radiology|medical-physics|clinical-epidemiology|movement-disorders|neurocritical-care|sleep-medicine|dialysis-nursing|maternal-fetal-medicine|infectious-disease|pediatric-[a-z-]+|heart-failure|wound-care|long-term-care|palliative-care|example-correctness|mobile-no-hscroll|mobile-touch-targets|tool-interactions|no-network|grep-check|all-tools|group-v\d+|[a-z-]+-v\d+)$/;
// Named in a spec under a working name; shipped under another id.
const RENAMED = { 'chads-vasc': 'chads', 'finnegan-nas': 'finnegan', 'new-ballard': 'ballard', 'mecki-score': 'mecki', 'four-ts': 'four-ts-hit', 'edmonton-frail': 'edmonton-frail-scale', 'calcium-correction': 'corrected-calcium', 'valproate-correction': 'valproate-albumin-normalized', 'qtc-suite': 'qtc', 'corrected-retic': 'retic-index', 'stroke-volume-index': 'hemodynamic-suite', 'mets-activity': 'dasi', 'co-cn-antidote': 'cyanide-antidote-dose' };
const out = [];
for (const f of process.argv.slice(2)) {
  const src = readFileSync(f, 'utf8');
  const named = new Set();
  for (const m of src.matchAll(/`([a-z][a-z0-9]*(?:-[a-z0-9]+){1,6})`/g)) {
    const id = m[1];
    if (/\.(js|mjs|md|json)$/.test(id) || id.startsWith('spec-') || NOT_A_TOOL.test(id)) continue;
    named.add(id);
  }
  const built = []; const renamed = []; const missing = [];
  for (const id of named) {
    if (REGISTRY.has(id)) built.push(id);
    else if (RENAMED[id] && REGISTRY.has(RENAMED[id])) renamed.push(`${id}->${RENAMED[id]}`);
    else missing.push(id);
  }
  out.push({ f: f.replace('docs/', '').replace('.md', ''), built: built.sort(), renamed, missing: missing.sort() });
}
for (const r of out) console.log(`${r.f}\t${r.built.length} built\t${r.renamed.length} renamed\t${r.missing.length ? `MISSING ${r.missing.join(' ')}` : 'none missing'}`);
console.log('\nALL MISSING:', [...new Set(out.flatMap((r) => r.missing))].sort().join(' '));
