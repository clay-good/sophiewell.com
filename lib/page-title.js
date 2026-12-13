// The browser tab, and the first line of every search result.
//
// Two things belong there: what the tool is, and whose site it is. The title
// used to be built as `<name> - Free, in your browser · Sophie Well` and
// clamped afterwards, so on 1336 of 1564 pages the cut landed inside the
// boilerplate and the tab read "Wells Score for DVT - Free, in your brows…" --
// the pitch half-said, the brand gone. Dropping the boilerplate whole costs
// nothing and keeps both the name and the brand.
//
// Shared by the pre-rendered pages (scripts/build-tool-pages.mjs) and the app
// (app.js), because they are the same tab. They were separate: the builder
// clamped and the app did not, so /tools/thakar-aki/ opened a 65-character tab
// and #thakar-aki opened a 91-character one for the same tool, with a
// different separator between the name and the brand.

import { cutInsideBracket, outsideBrackets } from './brackets.js';

export const TITLE_MAX = 65;
export const BRAND = 'Sophie Well';

export function clampTitle(s, max = TITLE_MAX) {
  if (s.length <= max) return s;
  const clamped = `${s.slice(0, outsideBrackets(s, max - 1)).trimEnd().replace(/[,;:([-]+$/, '').trimEnd()}…`;
  // spec-v1974: the cut backed out to before a bracket, so "Opioid Display Measures (High Dosage, Multiple
  // Providers, ...)" titled its tab "Opioid Display Measures…". Keep the bracket's first items when they fit.
  if (clamped.length < max * 0.6) return cutInsideBracket(s, max) || wordInsideBracket(s, max) || clamped;
  return clamped;
}

// spec-v1975: a bracket with no list to cut at -- "pc-ASPECTS (Posterior Circulation Acute Stroke Prognosis Early
// CT Score)" -- still holds the words people search for, and the tab read "pc-ASPECTS…". Cut at the last word
// inside the bracket and close it. A name is a short phrase, so a word cut reads fine there; running text keeps
// the list-only rule.
function wordInsideBracket(s, max) {
  const open = outsideBrackets(s, max - 1);
  if (open >= s.length || (s[open] !== '(' && s[open] !== '[')) return null;
  const sp = s.slice(0, max - 2).lastIndexOf(' ');
  if (sp <= open + 1 || sp < max * 0.6) return null;
  return `${s.slice(0, sp).replace(/[,;:]$/, '')} …${s[open] === '(' ? ')' : ']'}`;
}

export function pageTitle(name) {
  const withBrand = `${name} · ${BRAND}`;
  if (withBrand.length <= TITLE_MAX) return withBrand;
  // A name long enough to crowd out the brand keeps the tab honest on its own.
  if (name.length <= TITLE_MAX) return name;
  return clampTitle(name);
}
