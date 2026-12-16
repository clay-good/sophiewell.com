// spec-v229: CBC-derived count & inflammation indices — the absolute eosinophil
// count and the neutrophil-to-lymphocyte, platelet-to-lymphocyte, and systemic
// immune-inflammation ratios. Each computes from complete-blood-count values
// already in hand. Every id was verified absent by a direct scan of app.js first
// (spec-v85 §6.2). v229 runs no AI and makes no runtime network call. Carries the
// catalog to the 1000-tile milestone.
//
// These compute / stratify a lab value — they are NOT a diagnosis and NOT a
// treatment order (spec-v11 §5.3).
//
//   aec  - absolute eosinophil count with eosinophilia grading
//   nlr  - neutrophil-to-lymphocyte ratio
//   plr  - platelet-to-lymphocyte ratio
//   sii  - systemic immune-inflammation index
//
// FORMULAS AND BANDS RE-FETCHED, NEVER RECALLED (spec-v97), cross-verified across
// >= 2 independent open sources at implementation (see per-function headers).

import { num, gradeFault } from './num.js';
import { boundsAdvisory, BOUNDS } from './bounds.js';
import { dpSafe } from './cut-display.js';

function pos(v, lo, hi) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < lo || n > hi) return null;
  return n;
}
// spec-v1236: the local reader above returns one `null` for a blank field, a
// non-number AND a value outside its own bounds, and every caller reads `null`
// as absent -- so a reader who typed an impossible number was told to *enter* it,
// retyped it, and got the same sentence. `gradeFault` (lib/num.js, spec-v1209)
// SKIPS a blank, so it goes BEFORE each function's own branch: a blank falls
// through to the caller's message, which still names every empty field at once,
// and only the out-of-range value is called out here.
//
// The bounds are the callers' own. The LABELS come from the field registry each
// tile already publishes to agents, read per CALCULATOR and never merged across
// the catalog -- two tiles can both have an arg called `pre`, and an arg name
// means nothing outside the tile it belongs to.


// --- Absolute eosinophil count -----------------------------------------------
// AEC = total WBC x eosinophil fraction. Eosinophilia grading (Valent P, et al.
// J Allergy Clin Immunol. 2012;130(3):607-612; NIH StatPearls): < 500 normal,
// 500-1500 mild, 1500-5000 moderate, > 5000 severe. Hypereosinophilia (HE) is an
// AEC >= 1500 (on >= 2 occasions >= 1 month apart, or tissue). WBC in 10^3/uL,
// eosinophils as a percent -> AEC = WBC(10^3/uL) x 1000 x eos%/100 = WBC x eos% x 10.
const AEC_NOTE = 'Absolute eosinophil count = total WBC x eosinophil fraction. Grading (Valent P, et al. J Allergy Clin Immunol. 2012;130(3):607-612; NIH StatPearls): < 500 normal, 500-1500 mild, 1500-5000 moderate, > 5000 severe (cells/uL). Hypereosinophilia is an AEC >= 1500 on >= 2 occasions >= 1 month apart, or tissue eosinophilia. A lab value, not a diagnosis or treatment order.';
export function aec(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  // spec-v1763: the envelope, not a narrower copy.
  const wbc = pos(o.wbc, 0, BOUNDS.wbc.max);
  const eos = pos(o.eosPct, 0, 100);
  const fault = gradeFault([
    ['Total WBC (×10⁹/L)', o.wbc, 0, BOUNDS.wbc.max],
    ['Eosinophil percentage (%)', o.eosPct, 0, 100],
  ]);
  if (fault) return { valid: false, message: fault };
  if (wbc === null || eos === null) {
    return { valid: false, message: 'Enter total WBC (10^3/uL) and eosinophils (%).' };
  }
  // spec-v1753: an envelope lib/bounds.js already declares; the tool refused ten times the ceiling but answered just past it.
  const wbcEnv = boundsAdvisory('wbc', wbc);
  if (wbcEnv) return { valid: false, message: wbcEnv };
  // spec-v2037: graded on the unrounded value and printed with dpSafe; rounded first, a value just past the cut-off
  // printed as the cut-off and read as the other side.
  const raw = Number(num('AEC', wbc * eos * 10, { min: 0, max: 5000000 }).toPrecision(12));
  const score = dpSafe(raw, [500, 1500, 5000], 0);
  let tier; let abnormal = true;
  if (raw > 5000) tier = 'severe eosinophilia (> 5000)';
  else if (raw >= 1500) tier = 'moderate eosinophilia (1500-5000)';
  else if (raw >= 500) tier = 'mild eosinophilia (500-1500)';
  else { tier = 'within the normal range (< 500)'; abnormal = false; }
  const he = raw >= 1500 ? ' Meets the count threshold for hypereosinophilia (>= 1500).' : '';
  return { valid: true, score, abnormal, unit: 'cells/uL', bandLabel: `AEC ${score}`, band: `Absolute eosinophil count ${score} cells/uL — ${tier}.`, detail: `WBC ${wbc} x 10^3/uL x eosinophils ${eos}%.${he}`, note: AEC_NOTE };
}

// --- Neutrophil-to-lymphocyte ratio ------------------------------------------
// NLR = ANC / ALC (Zahorec R. Bratisl Lek Listy. 2001;102(1):5-14). A stress /
// systemic-inflammation marker; the typical reference range in healthy adults is
// roughly 1-3, and values > 3 are commonly regarded as elevated. Counts in any
// consistent unit (10^3/uL) since the ratio is unitless.
const NLR_NOTE = 'Neutrophil-to-lymphocyte ratio = absolute neutrophil count / absolute lymphocyte count (Zahorec R. Bratisl Lek Listy. 2001;102(1):5-14). A nonspecific marker of physiologic stress and systemic inflammation; the healthy-adult reference range is roughly 1-3 and higher values track with a worse prognosis across many conditions. Context-dependent — a lab value, not a diagnosis or treatment order.';
export function nlr(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  const anc = pos(o.anc, 0.001, 500);
  const alc = pos(o.alc, 0.001, 500);
  const fault = gradeFault([
    ['Absolute neutrophil count (×10⁹/L)', o.anc, 0.001, 500],
    ['Absolute lymphocyte count (×10⁹/L)', o.alc, 0.001, 500],
  ]);
  if (fault) return { valid: false, message: fault };
  if (anc === null || alc === null) {
    return { valid: false, message: 'Enter absolute neutrophil count and absolute lymphocyte count (10^3/uL).' };
  }
  // spec-v2037: graded on the unrounded value and printed with dpSafe; rounded first, a value just past the cut-off
  // printed as the cut-off and read as the other side.
  const raw = Number(num('NLR', anc / alc, { min: 0, max: 100000 }).toPrecision(12));
  const score = dpSafe(raw, [3], 2);
  const abnormal = raw > 3;
  const tier = abnormal ? 'elevated (> 3; typical reference roughly 1-3)' : 'within the typical reference range (roughly 1-3)';
  return { valid: true, score, abnormal, bandLabel: `NLR ${score}`, band: `Neutrophil-to-lymphocyte ratio ${score} — ${tier}.`, detail: `ANC ${anc} / ALC ${alc}.`, note: NLR_NOTE };
}

// --- Platelet-to-lymphocyte ratio --------------------------------------------
// PLR = platelet count / ALC (Gasparyan AY, et al. Ann Lab Med. 2019;39(4):345-357).
// There is no validated general cut-off: that review reports study-specific values
// from 124.63 to 272 and says cut-offs derived from a single study do not generalize.
// The bounds used here are a healthy reference interval measured in 12,160 adults
// (Lee JS, et al. Medicine 2018;97(26):e11138): mean 132.4, interval 46.8-218.0.
// Platelets and lymphocytes in the same unit (10^3/uL).
const PLR_LOW = 46.8;
const PLR_HIGH = 218;
const PLR_NOTE = 'Platelet-to-lymphocyte ratio = platelet count / absolute lymphocyte count (Gasparyan AY, et al. Ann Lab Med. 2019;39(4):345-357). An inflammatory / prothrombotic marker with no validated general cut-off — that review reports study-specific values from 124.63 to 272 and warns that a cut-off from one study does not carry over. The 46.8-218.0 band here is a healthy reference interval from 12,160 adults (Lee JS, et al. Medicine 2018;97(26):e11138), not a diagnostic threshold. A lab value, not a diagnosis or treatment order.';
export function plr(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  // spec-v1763: the envelope, not a narrower copy.
  const plt = pos(o.plt, 0.1, BOUNDS.platelets.max);
  const alc = pos(o.alc, 0.001, 500);
  const fault = gradeFault([
    ['Platelet count (×10⁹/L)', o.plt, 0.1, BOUNDS.platelets.max],
    ['Absolute lymphocyte count (×10⁹/L)', o.alc, 0.001, 500],
  ]);
  if (fault) return { valid: false, message: fault };
  if (plt === null || alc === null) {
    return { valid: false, message: 'Enter platelet count and absolute lymphocyte count (10^3/uL).' };
  }
  // spec-v1753: an envelope lib/bounds.js already declares; the tool refused ten times the ceiling but answered just past it.
  const pltEnv = boundsAdvisory('platelets', plt);
  if (pltEnv) return { valid: false, message: pltEnv };
  // spec-v2037: graded on the unrounded ratio; rounded first, 218.04 printed "218" and read "within".
  const raw = Number(num('PLR', plt / alc, { min: 0, max: 1000000 }).toPrecision(12));
  const score = dpSafe(raw, [PLR_LOW, PLR_HIGH], 1);
  const abnormal = raw < PLR_LOW || raw > PLR_HIGH;
  const tier = raw > PLR_HIGH
    ? 'above the healthy reference interval (46.8-218.0)'
    : raw < PLR_LOW
      ? 'below the healthy reference interval (46.8-218.0)'
      : 'within the healthy reference interval (46.8-218.0)';
  return { valid: true, score, abnormal, bandLabel: `PLR ${score}`, band: `Platelet-to-lymphocyte ratio ${score} — ${tier}.`, detail: `platelets ${plt} / ALC ${alc}.`, note: PLR_NOTE };
}

// --- Systemic immune-inflammation index --------------------------------------
// SII = platelets x ANC / ALC (Hu B, et al. Clin Cancer Res. 2014;20(23):6212-6222).
// A composite inflammation index with no universal cutoff; higher values reflect a
// more pro-inflammatory state. Counts in 10^3/uL (10^9/L).
const SII_NOTE = 'Systemic immune-inflammation index = platelets x absolute neutrophil count / absolute lymphocyte count (Hu B, et al. Clin Cancer Res. 2014;20(23):6212-6222). A composite inflammation index; higher values reflect a more pro-inflammatory state and track with a worse prognosis across many conditions. No universal cutoff — context-dependent, a lab value, not a diagnosis or treatment order.';
export function sii(input = {}) {
  const o = input && typeof input === 'object' ? input : {};
  // spec-v1763: the envelope, not a narrower copy.
  const plt = pos(o.plt, 0.1, BOUNDS.platelets.max);
  const anc = pos(o.anc, 0.001, 500);
  const alc = pos(o.alc, 0.001, 500);
  const fault = gradeFault([
    ['Platelet count (×10⁹/L)', o.plt, 0.1, BOUNDS.platelets.max],
    ['Absolute neutrophil count (×10⁹/L)', o.anc, 0.001, 500],
    ['Absolute lymphocyte count (×10⁹/L)', o.alc, 0.001, 500],
  ]);
  if (fault) return { valid: false, message: fault };
  if (plt === null || anc === null || alc === null) {
    return { valid: false, message: 'Enter platelet count, absolute neutrophil count, and absolute lymphocyte count (10^3/uL).' };
  }
  // spec-v1753: an envelope lib/bounds.js already declares; the tool refused ten times the ceiling but answered just past it.
  const pltEnv = boundsAdvisory('platelets', plt);
  if (pltEnv) return { valid: false, message: pltEnv };
  const score = Math.round(num('SII', (plt * anc) / alc, { min: 0, max: 100000000 }));
  return { valid: true, score, abnormal: false, bandLabel: `SII ${score}`, band: `Systemic immune-inflammation index ${score} — interpretation is context-dependent.`, detail: `platelets ${plt} x ANC ${anc} / ALC ${alc}.`, note: SII_NOTE };
}
