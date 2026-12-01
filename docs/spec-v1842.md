# spec-v1842 — The lean body mass nobody bounded

> Status: **SHIPPED (2026-12-01)**: `katch-mcardle` puts the `weightKg` envelope on a directly entered
> lean body mass, the same guard its three sibling equations and its own derived path already apply.

## The defect

`probe-unguarded-sibling` names a module where one exported function guards its measurements and a sibling
that also reads numbers does not — "the half somebody was fixing at the time." In
`lib/nutrition-energy-v152.js`, `mifflinStJeor`, `harrisBenedict`, `pennStateRee` and `iretonJones` all
pass their weight through `bodyFault`, which applies the `weightKg` envelope (0.2–500 kg). `katchMcArdle`
did too — but only on the path that *derives* lean body mass from weight and body-fat. On the path where
lean body mass is entered **directly**, it checked only `lbm > 0`.

The result it reported was bounded only by its own output cap on the BMR. Driven:

```
lbm = 500 kg -> BMR 11,170 kcal/day   (answered)
lbm = 900 kg -> BMR 19,810 kcal/day   (answered, just under the 20,000 cap)
```

A lean body mass of 900 kg is impossible — lean mass cannot exceed total body weight, which the same
module caps at 500 kg — yet it produced a confident BMR.

## The fix

After resolving `lbm` on either path, apply `boundsAdvisory('weightKg', lbm)`. Lean body mass is a weight,
so it takes the weight envelope; the guard is the one the module already imports and the derived path
already uses through `bodyFault`.

```
lbm = 500 kg -> answered (the inclusive ceiling)
lbm = 501 kg -> refused: "above the plausible range for weight (0.2 to 500)"
lbm = 0.1 kg -> refused: below the 0.2 kg floor
```

The derived path is unchanged — its weight was already bounded, so a lean mass computed from it stays in
range.

## Proof

`test/unit/katch-mcardle.test.js` gains a case asserting 500 answers while 501, 900 and 0.1 are refused.
It fails without the guard and passes with it. `probe-unguarded-sibling` drops from 19 functions to 18.
