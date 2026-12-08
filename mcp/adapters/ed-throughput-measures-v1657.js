// spec-v1657 MCP adapter: ed-throughput-measures in lib/ed-throughput-measures-v1657.js. The dom keys mirror
// views/group-v1657.js and META['ed-throughput-measures'].example.

import * as EDT from '../../lib/ed-throughput-measures-v1657.js';

export default [
  {
    id: 'ed-throughput-measures',
    summary: 'CMS OP-18 median minutes from ED arrival to ED departure, overall and by its three strata, from pasted visits; or OP-22, the percent who left without being seen.',
    compute: EDT.edThroughput,
    fields: [
      { dom: 'edt-measure', arg: 'measure', kind: 'enum', required: true, values: EDT.MEASURE_OPTIONS.map((x) => x.value), label: 'Measure' },
      { dom: 'edt-visits', arg: 'visits', kind: 'string', required: false, label: 'OP-18 visits, one per line: arrival, ED departure, discharge code, and yes for a psychiatric or mental health principal diagnosis' },
      { dom: 'edt-lwbs', arg: 'lwbs', kind: 'number', min: 0, max: 10000000, required: false, label: 'OP-22: patients who left without being evaluated by a physician, APN or PA' },
      { dom: 'edt-presented', arg: 'presented', kind: 'number', min: 1, max: 10000000, required: false, label: 'OP-22: patients who presented to the ED' },
    ]
  },
];
