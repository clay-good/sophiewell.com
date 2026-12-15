// spec-v629 wave 7: adapters for the lib/billing-v82.js patient-responsibility
// calculators (non-clinical / administrative). All take dollars (scaled to cents)
// and return cents; withUsd surfaces a dollar sibling for every *Cents field.

import * as C from '../../lib/billing-v82.js';

const withUsd = (raw) => {
  const out = { ...raw };
  for (const [k, v] of Object.entries(raw)) {
    if (k.endsWith('Cents') && typeof v === 'number' && Number.isFinite(v)) {
      out[`${k.slice(0, -'Cents'.length)}Usd`] = Math.round(v) / 100;
    }
  }
  return out;
};

const usd = (v) => Math.round(v * 100);

export default [
  {
    id: 'medicare-cost-share',
    summary: 'Medicare patient cost-share: Part B deductible then coinsurance (or Part A deductible/coinsurance days) on the allowed amount, before any Medigap/secondary. The CMS amounts follow the year of service (2026 or 2027).',
    // Also surface the amount subject to coinsurance (allowed minus deductible).
    compute: (a) => {
      const r = C.medicareCostShare(a);
      return (typeof r.allowedCents === 'number' && typeof r.deductibleAppliedCents === 'number')
        ? { ...r, coinsuranceBaseCents: r.allowedCents - r.deductibleAppliedCents }
        : r;
    },
    formatResult: withUsd,
    fields: [
      { dom: 'mc-part', arg: 'part', kind: 'enum', values: ['A', 'B', 'SNF'], required: true, label: 'Medicare benefit: A (inpatient hospital), B (outpatient), or SNF' },
      { dom: 'mc-allowed', arg: 'allowedCents', kind: 'number', required: true, label: 'Medicare-allowed amount', unit: '$', to: usd },
      { dom: 'mc-ded', arg: 'deductibleRemainingCents', kind: 'number', label: 'Remaining deductible (defaults to the full Part B deductible for the year)', unit: '$', to: usd, min: 0, max: 10000000 },
      { dom: 'mc-year', arg: 'year', kind: 'number', label: 'Year of service (defaults to this year; CMS amounts for 2026 and 2027 are on file)', min: 1966, max: 2100 },
    ],
  },
  {
    id: 'cob-calc',
    summary: 'Coordination of benefits: what the secondary payer pays under the chosen method (lesser-of, come-out-whole, etc.) and the patient residual after both payers.',
    compute: C.cobCalc,
    formatResult: withUsd,
    fields: [
      { dom: 'cob-method', arg: 'method', kind: 'enum', values: ['lesser-of', 'come-out-whole', 'non-duplication', 'msp'], required: true, label: 'COB method' },
      { dom: 'cob-charge', arg: 'billedChargeCents', kind: 'number', required: true, label: 'Billed charge', unit: '$', to: usd },
      { dom: 'cob-pri-allowed', arg: 'primaryAllowedCents', kind: 'number', required: true, label: 'Primary allowed amount', unit: '$', to: usd },
      { dom: 'cob-pri-paid', arg: 'primaryPaidCents', kind: 'number', required: true, label: 'Primary paid amount', unit: '$', to: usd },
      { dom: 'cob-sec-allowed', arg: 'secondaryAllowedCents', kind: 'number', required: true, label: 'Secondary allowed amount', unit: '$', to: usd },
      { dom: 'cob-sec-would', arg: 'secondaryWouldPayCents', kind: 'number', label: 'What the secondary would pay as primary', unit: '$', to: usd },
    ],
  },
  {
    id: 'allowed-amount',
    summary: 'Allowed-amount split: contractual write-off, patient responsibility (deductible + coinsurance + copay), and payer payment for an in- or out-of-network claim.',
    compute: C.allowedAmount,
    formatResult: withUsd,
    fields: [
      { dom: 'aa-charge', arg: 'billedChargeCents', kind: 'number', required: true, label: 'Billed charge', unit: '$', to: usd },
      { dom: 'aa-allowed', arg: 'allowedCents', kind: 'number', required: true, label: 'Allowed amount', unit: '$', to: usd },
      { dom: 'aa-ded', arg: 'deductibleRemainingCents', kind: 'number', label: 'Remaining deductible', unit: '$', to: usd, min: 0, max: 10000000 },
      { dom: 'aa-coins', arg: 'coinsurancePct', kind: 'number', label: 'Coinsurance percentage', max: 100 },
    ],
  },
  {
    id: 'nsa-cost-share',
    summary: 'No Surprises Act cost-share: the protected patient cost-share on the QPA and the prohibited balance-bill amount for an emergency/out-of-network claim.',
    // Echo the coinsurance percentage applied (the lib returns only the amounts).
    compute: (a) => ({ ...C.nsaCostShare(a), coinsurancePct: a.coinsurancePct }),
    formatResult: withUsd,
    fields: [
      { dom: 'nsa-cat', arg: 'serviceCategory', kind: 'enum', values: ['emergency', 'ancillary-in-network-facility', 'non-protected'], required: true, label: 'Service category under the No Surprises Act' },
      { dom: 'nsa-qpa', arg: 'qpaCents', kind: 'number', required: true, label: 'Qualifying Payment Amount (QPA)', unit: '$', to: usd },
      // spec-v1155: the protected cost-share is computed off the QPA and does not
      // read the billed charge at all -- the charge decides only the prohibited
      // balance-bill figure, which is reported as $0 without it. Declared required,
      // the agent surface refused every call that only wanted the cost-share.
      { dom: 'nsa-charge', arg: 'billedChargeCents', kind: 'number', label: 'Billed charge (sets the prohibited balance bill; a charge below the QPA is the cost-share base)', unit: '$', to: usd },
      { dom: 'nsa-coins', arg: 'coinsurancePct', kind: 'number', label: 'In-network coinsurance percentage', max: 100 },
    ],
  },
];
