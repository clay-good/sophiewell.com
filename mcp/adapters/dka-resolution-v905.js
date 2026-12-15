// spec-v905 MCP adapter: DKA resolution criteria in lib/dka-resolution-v905.js. The dom keys
// mirror the browser renderer (views/group-v905.js) and META['dka-resolution'].example.
//
// spec-v2029: the 2024 consensus definition. The blood ketone is required; the pH and the
// bicarbonate are each optional because either one meets the acid-base half. A value that is
// missing is not a value that is met. Clinical domain.

import { dkaResolution } from '../../lib/dka-resolution-v905.js';

export default [
  {
    id: 'dka-resolution',
    summary: 'Applies the 2024 ADA/EASD/JBDS consensus definition of resolution of diabetic ketoacidosis: a blood beta-hydroxybutyrate below 0.6 mmol/L together with a venous pH of 7.3 or more or a serum bicarbonate of 18 mmol/L or more. The glucose should ideally also be below 200 mg/dL but does not decide it. The anion gap is NOT a criterion (saline leaves a hyperchloremic acidosis that keeps it misleading), and urine ketones are not a substitute for a blood ketone. Basal-bolus insulin is started 1 to 2 hours before the intravenous insulin is stopped.',
    compute: dkaResolution,
    fields: [
      { dom: 'dr-bhb', arg: 'betaHydroxybutyrate', kind: 'number', required: true, label: 'Blood beta-hydroxybutyrate, mmol/L (met below 0.6)', unit: 'mmol/L', min: 0, max: 30 },
      { dom: 'dr-venousph', arg: 'venousPh', kind: 'number', required: false, label: 'Venous pH (met at 7.3 or above; this or the bicarbonate)', bound: 'pH' },
      { dom: 'dr-bicarbonate', arg: 'bicarbonate', kind: 'number', required: false, label: 'Serum bicarbonate, mmol/L (met at 18 or above; this or the pH)', unit: 'mmol/L', bound: 'bicarbonate' },
      { dom: 'dr-glucosemgdl', arg: 'glucoseMgDl', kind: 'number', required: false, label: 'Glucose, mg/dL (ideally below 200; does not decide resolution)', unit: 'mg/dL', min: 1, max: 3000 },
    ],
  },
];
