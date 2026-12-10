#!/usr/bin/env node
// spec-v1916: a tile that sets `interpretation.sourceQuoted: true` is CLAIMING
// that its interpretation bands are its source's, not the house's. spec-v1915
// found one where that was false in the plainest way: the Edmonton Frail Scale
// credited five frailty cut-points to a paper that publishes none.
//
// That defect is only visible by reading the source, so this probe reads the
// ones it can: the tiles whose citation points at an open-access PMC article.
// For each, it fetches the article and asks whether the NUMBERS the band text
// states appear in it at all.
//
// A finding is a CANDIDATE, never a verdict. A source may write "six" for 6, or
// state a cut-off in other units, or carry the table as an image. Every hit has
// to be read before it is believed -- the rule that made spec-v1915 leave a
// contested threshold alone instead of "correcting" it.
//
// Reach is printed on stderr so the gate can read it without the findings
// parser mistaking it for a row (spec-v1911).
import { REGISTRY } from '../mcp/catalog.js';

const PMC = /pmc\.ncbi\.nlm\.nih\.gov\/articles\/PMC(\d+)/;

function bandNumbers(bands) {
  const text = bands.map((b) => b && b.text).filter(Boolean).join(' ');
  const out = new Set();
  for (const m of text.matchAll(/-?\d+(?:\.\d+)?/g)) {
    const n = m[0];
    // A lone 0 or 1 appears in every paper ever written, and a four-digit
    // number is almost always a year: neither discriminates.
    if (Number(n) <= 1) continue;
    if (/^(19|20)\d\d$/.test(n)) continue;
    out.add(n);
  }
  return [...out];
}

// AN ABSTRACT IS NOT THE SOURCE. PMC carries many older articles as metadata and
// abstract only -- PMC1228750 (McIsaac 1998) is 3,083 characters of abstract --
// and the first version of this probe accepted anything over 2,000 characters.
// It duly "found" that the McIsaac bands state probabilities absent from their
// source, which is true of the abstract and says nothing about the paper. The
// presence of a <body> element is the reliable signal that PMC holds the full
// text; a length floor is not.
async function sourceText(pmcid) {
  const url = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi'
    + `?db=pmc&id=${pmcid}&rettype=xml`;
  const res = await fetch(url, { headers: { 'User-Agent': 'sophiewell-band-probe' } });
  if (!res.ok) return null;
  const raw = await res.text();
  if (!/<body[\s>]/.test(raw)) return null;
  return raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
}

const all = process.argv.includes('--all');
const only = process.argv.find((a) => a.startsWith('--id='));

const candidates = [];
let quotedWithNumbers = 0;
for (const t of REGISTRY.values()) {
  const i = t.interpretation;
  if (!i || i.sourceQuoted !== true || !Array.isArray(i.bands)) continue;
  const nums = bandNumbers(i.bands);
  if (!nums.length) continue;
  // Counted here, BEFORE the PMC filter: this is the population making the
  // claim. Counting it after the filter would describe the sample and call it
  // the denominator -- the error spec-v1911 made about its own finders.
  quotedWithNumbers += 1;
  const urls = [t.citationUrl, ...(i.sourceUrl ? [i.sourceUrl] : []),
    ...((t.citationUrls || []).map((u) => u && u.url))].filter(Boolean);
  const hit = urls.map((u) => PMC.exec(u)).find(Boolean);
  if (!hit) continue;
  candidates.push({ id: t.id, pmcid: hit[1], nums });
}

const picked = only ? candidates.filter((c) => c.id === only.slice(5)) : candidates;
let examined = 0;
let unreadable = 0;
const findings = [];

for (const c of picked) {
  const text = await sourceText(c.pmcid);
  if (!text || text.length < 4000) { unreadable += 1; continue; }
  examined += 1;
  const missing = c.nums.filter((n) => !new RegExp(`(?<![\\w.])${n.replace('.', '\\.')}(?![\\w])`).test(text));
  if (missing.length) {
    findings.push({ id: c.id, pmcid: c.pmcid, missing, of: c.nums.length });
  }
}

for (const f of findings.sort((a, b) => b.missing.length - a.missing.length)) {
  console.log(`${f.id}: ${f.missing.length} of ${f.of} band number(s) absent from PMC${f.pmcid} `
    + `-- ${f.missing.join(', ')}`);
}
console.log(`${findings.length} tile(s) state a band number their own open-access source does not contain.`);
// The denominator that matters is not the catalog: it is how much of the
// sourceQuoted claim this probe can actually test. Printed so a clean report is
// never read as a clean bill of health for the claim surface (spec-v1912).
console.error(`Reach: ${examined} tile(s) with sourceQuoted bands and FULL TEXT on PMC `
  + `(${candidates.length} matched a PMC article, ${unreadable} of those are abstract-only or `
  + `unfetchable), out of ${quotedWithNumbers} tiles that claim their numeric bands are their `
  + `source's, in ${REGISTRY.size} exposed.`);
if (!all && !only) console.error('Pass --all to confirm you want every candidate fetched.');
