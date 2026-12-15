// spec-v183 MCP wave 6: adapters for the five lib/renal-v128.js renal-physiology
// formulas (fractional excretion of phosphate and magnesium, the normalized
// protein catabolic rate, the standard Kt/V, and electrolyte-free water
// clearance). dom keys mirror views/group-v128.js; every input is a continuous
// number.

import * as F from '../../lib/renal-v128.js';

export default [
  {
    id: 'fepo4',
    summary: 'Fractional excretion of phosphate: FEPO4 = (urine PO4 x plasma Cr) / (plasma PO4 x urine Cr) x 100; above ~5% in hypophosphatemia indicates renal phosphate wasting.',
    compute: F.fepo4,
    fields: [
      { dom: 'fp-up', arg: 'urinePhos', kind: 'number', required: true, label: 'Urine phosphate', unit: 'mg/dL' },
      { dom: 'fp-pp', arg: 'plasmaPhos', kind: 'number', required: true, label: 'Plasma phosphate', unit: 'mg/dL', bound: 'phosphate' },
      { dom: 'fp-uc', arg: 'urineCr', kind: 'number', required: true, label: 'Urine creatinine', unit: 'mg/dL', bound: 'urineCreatinine' },
      { dom: 'fp-pc', arg: 'plasmaCr', kind: 'number', required: true, label: 'Plasma creatinine', unit: 'mg/dL', bound: 'scr' },
    ],
  },
  {
    id: 'femg',
    summary: 'Fractional excretion of magnesium: FEMg = (urine Mg x plasma Cr) / (0.7 x plasma Mg x urine Cr) x 100; above ~2% (Elisaf cutoff ~4%) in hypomagnesemia indicates renal magnesium wasting.',
    compute: F.femg,
    fields: [
      { dom: 'fm-um', arg: 'urineMg', kind: 'number', required: true, label: 'Urine magnesium', unit: 'mg/dL' },
      { dom: 'fm-pm', arg: 'plasmaMg', kind: 'number', required: true, label: 'Plasma magnesium', unit: 'mg/dL', bound: 'magnesium' },
      { dom: 'fm-uc', arg: 'urineCr', kind: 'number', required: true, label: 'Urine creatinine', unit: 'mg/dL', bound: 'urineCreatinine' },
      { dom: 'fm-pc', arg: 'plasmaCr', kind: 'number', required: true, label: 'Plasma creatinine', unit: 'mg/dL', bound: 'scr' },
    ],
  },
  {
    id: 'npcr-pna',
    summary: 'Normalized protein catabolic rate (nPCR / nPNA) from the interdialytic BUN rise: a surrogate of dietary protein intake in g/kg/day against the ~1.0-1.2 g/kg/day nutrition target.',
    compute: F.npcrPna,
    fields: [
      { dom: 'np-post', arg: 'postBun', kind: 'number', required: true, label: 'Post-dialysis BUN', unit: 'mg/dL', bound: 'bun' },
      { dom: 'np-pre', arg: 'preBun', kind: 'number', required: true, label: 'Pre-dialysis BUN (next session)', unit: 'mg/dL', bound: 'bun' },
      { dom: 'np-hr', arg: 'hours', kind: 'number', required: true, label: 'Interdialytic interval', unit: 'hours' },
    ],
  },
  {
    id: 'std-ktv',
    summary: 'Standard (weekly) Kt/V via the Leypoldt / Daugirdas equilibrated conversion from single-pool Kt/V, session length, and weekly frequency, against the KDOQI 2015 target of 2.3/week and minimum of 2.1/week.',
    compute: F.stdKtv,
    fields: [
      { dom: 'sk-sp', arg: 'spKtv', kind: 'number', required: true, label: 'Single-pool Kt/V' },
      { dom: 'sk-min', arg: 'minutes', kind: 'number', required: true, label: 'Session length', unit: 'minutes' },
      { dom: 'sk-n', arg: 'sessions', kind: 'number', required: true, label: 'Sessions per week' },
    ],
  },
];
