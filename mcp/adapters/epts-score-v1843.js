// spec-v1843 MCP adapter: epts-score in lib/epts-score-v1843.js. The dom keys mirror views/group-v1843.js and
// META['epts-score'].example.

import * as E from '../../lib/epts-score-v1843.js';

export default [
  {
    id: 'epts-score',
    summary: 'The Estimated Post-Transplant Survival (EPTS) percentage for an adult kidney candidate, from OPTN\'s formula (age, current diabetes of any type, any prior solid organ transplant, years on dialysis) and its 2025 mapping table. EPTS 20% or less earns priority for KDPI 20% or less kidneys.',
    compute: E.eptsScore,
    fields: [
      { dom: 'epts-age', arg: 'age', kind: 'number', min: 18, max: 99, required: true, label: 'Candidate age (years)' },
      { dom: 'epts-dm', arg: 'diabetes', kind: 'enum', values: ['none', 'type1', 'type2', 'other'], required: true, label: 'Current diabetes status (the type does not change the score)' },
      { dom: 'epts-yod', arg: 'yearsOnDialysis', kind: 'number', min: 0, max: 90, required: true, label: 'Years on dialysis (0 if never on dialysis)' },
      { dom: 'epts-prior', arg: 'priorTransplants', kind: 'number', min: 0, max: 10, required: true, label: 'Number of previous solid organ transplants (any prior counts; the number does not change the score)' },
    ],
  },
];
