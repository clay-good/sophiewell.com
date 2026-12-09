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
