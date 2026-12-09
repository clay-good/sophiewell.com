// spec-v1892: which backticked token in a spec is a tool id at all. Both scripts/check-spec-status.mjs
// and test/unit/spec-built-is-exact.test.js have to answer that the same way, and a second copy would
// drift. It lives here rather than in the gate because the gate calls process.exit(1) on failure, and a
// unit test importing it would die with it.
export const ID = /`([a-z][a-z0-9]*(?:-[a-z0-9]+){1,6})`/g;

export const NOT_A_TOOL = new RegExp('^(?:'
  + 'internal-medicine|emergency-medicine|critical-care|primary-care|family-medicine|hospital-medicine'
  + '|nursing-[a-z]+|physical-medicine-rehabilitation|physical-therapy|occupational-therapy'
  + '|respiratory-therapy|speech-language-pathology|social-work|sports-medicine|pain-medicine'
  + '|trauma-surgery|cardiac-surgery|vascular-surgery|burn-surgery|transplant-medicine'
  + '|interventional-radiology|medical-physics|clinical-epidemiology|movement-disorders'
  + '|neurocritical-care|sleep-medicine|dialysis-nursing|maternal-fetal-medicine|infectious-disease'
  + '|pediatric-[a-z-]+|heart-failure|wound-care|long-term-care|palliative-care'
  + '|example-correctness|mobile-no-hscroll|mobile-touch-targets|tool-interactions|no-network|grep-check'
  + '|all-tools|group-v\\d+|[a-z-]+-v\\d+'
  + ')$');

// spec-v1905: ID above requires a hyphen, which is right for guessing whether a backticked word is a tool
// name when nothing else is known -- a bare lowercase word in prose is far more often a field, a flag or a
// CSS property. But 414 of the 2,348 tools in the catalog have no hyphen in their id (`ttkg`, `psi`, `hamd`,
// `madrs`, `chads2`), so a spec that names only those reads as naming no tool at all, and every sweep built
// on ID skips it in silence. That is how spec-v96 sat at PROPOSED for six months with all six of its tiles
// live, and how three more kept a lesser status with nothing outstanding.
//
// Where the catalog is to hand there is a better oracle than the shape of the word: whether it IS an id.
// namedTools asks that, so a hyphen-free name counts only when a tool of exactly that name exists -- which
// is precision, not a loosening. Callers without a catalog keep using ID.
export function namedTools(src, catalogIds) {
  const have = catalogIds instanceof Set ? catalogIds : new Set(catalogIds);
  const out = new Set();
  for (const m of src.matchAll(ID)) {
    const id = m[1];
    if (!NOT_A_TOOL.test(id)) out.add(id);
  }
  for (const m of src.matchAll(/`([a-z][a-z0-9]*)`/g)) {
    if (have.has(m[1])) out.add(m[1]);
  }
  return out;
}
