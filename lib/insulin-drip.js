// spec-v629 wave 12: sliding-scale insulin-drip math, extracted from the
// insulin-drip tile view so the browser and the MCP adapter share one
// implementation. Pure: an example protocol and a current blood glucose give a
// sample rate (units/hr) from a fixed ladder. EXAMPLE protocols only — not any
// institution's active protocol. No DOM, no clock, no locale.

import { boundsAdvisory } from './bounds.js';

export const INSULIN_DRIP_PROTOCOLS = {
  low: 'low-intensity sample protocol',
  mod: 'moderate-intensity sample protocol',
};

// Returns { protocol, bg, rate, protocolLabel } or null when the protocol is
// unknown or the blood glucose is not a finite number.
export function insulinDripRate({ protocol, bg } = {}) {
  const protocolLabel = INSULIN_DRIP_PROTOCOLS[protocol];
  if (!protocolLabel) return null;
  // spec-v1013: a blank glucose is not a glucose of zero. `Number(null)` and
  // `Number('')` are both 0, which is finite, so a cleared field used to reach
  // the ladder as a real reading and the tile answered "Suggested rate (example
  // only): 0 units/hr" -- a rate for a patient nobody has measured.
  if (bg === null || bg === undefined || (typeof bg === 'string' && bg.trim() === '')) return null;
  const g = typeof bg === 'number' ? bg : Number(bg);
  if (!Number.isFinite(g) || g < 0) return null; // a negative glucose is an entry error, not a rate of 0
  // spec-v1741: a glucose past its envelope (20000 mg/dL) is refused by name, not given the top rung.
  { const f = boundsAdvisory('glucose', g); if (f) throw new RangeError(f); }
  let rate;
  if (protocol === 'low') rate = g <= 100 ? 0 : (g <= 150 ? 0.5 : (g <= 200 ? 1 : (g <= 250 ? 2 : 3)));
  else rate = g <= 100 ? 0 : (g <= 150 ? 1 : (g <= 200 ? 2 : (g <= 250 ? 3 : 4)));
  // spec-v2007: a glucose of 40 answered "0 units/hr" and nothing else -- the drip's stop, with no word that the
  // reading is hypoglycemia. ADA Standards of Care 2025, section 6 (PMC11635034): level 1 is under 70 mg/dL and
  // at least 54, level 2 under 54 (the same source lib/hypoglycemia-level-v1446.js cites).
  const hypoglycemia = g < 54 ? 'Level 2 hypoglycemia (below 54 mg/dL, ADA): treat it now and follow the protocol\'s hypoglycemia steps.'
    : g < 70 ? 'Level 1 hypoglycemia (below 70 mg/dL, ADA): treat it and follow the protocol\'s hypoglycemia steps.' : null;
  return { protocol, bg: g, rate, protocolLabel, hypoglycemia };
}
