// spec-v1843 MCP adapter: epts-score in lib/epts-score-v1843.js. The dom keys mirror views/group-v1843.js and
// META['epts-score'].example.

import * as E from '../../lib/epts-score-v1843.js';

export default [
  {
    id: 'epts-score',
    summary: 'EPTS for an adult kidney candidate from age, diabetes, any prior transplant and years on dialysis, mapped with OPTN\'s 2025 table. Diabetes of any type and any number of prior solid organ transplants count the same. EPTS 20% or less earns priority for KDPI 20% or less kidneys.',
    compute: E.eptsScore,
    fields: [
      { dom: 'epts-age', arg: 'age', kind: 'number', min: 18, max: 99, required: true, label: 'Candidate age (years)' },
      { dom: 'epts-dm', arg: 'diabetes', kind: 'enum', values: ['none', 'type1', 'type2', 'other'], required: true, label: 'Current diabetes status (the type does not change the score)' },
      { dom: 'epts-yod', arg: 'yearsOnDialysis', kind: 'number', min: 0, max: 90, required: true, label: 'Years on dialysis (0 if never on dialysis)' },
      { dom: 'epts-prior', arg: 'priorTransplants', kind: 'number', min: 0, max: 10, required: true, label: 'Number of previous solid organ transplants (any prior counts; the number does not change the score)' },
    ],
  },
];
