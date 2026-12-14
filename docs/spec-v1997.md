# spec-v1997 — QT dispersion, and CRASH stays blocked

> Status: **SHIPPED** (qt-dispersion); CRASH recorded as blocked

## `qt-dispersion`

Parked by [spec-v162](spec-v162.md) §3 as low-frequency. The arithmetic is the longest minus the shortest QT
across the measurable leads. What the tool adds is how to read it, from two measurement papers (abstracts in
Europe PMC):

| Source | Finding used |
|---|---|
| Malik and Batchvarov, J Am Coll Cardiol 2000;36:1749 | QT dispersion reflects mainly T-loop shape and measurement error; reported normals run 10 to 71 ms; "probably only grossly abnormal values (e.g. ≥100 ms)" may have practical value |
| Kors and van Herpen, Heart 1998;80:453 | measurement error over 12 leads 29.4 (SD 14.9) ms |

So the result reads one line only: 100 ms or more is the grossly abnormal range; below it, the value is not
separable from normal. Each QT is checked against the house QT envelope (200–800 ms). A lead left blank is
named, and below 100 ms the value is a floor, because a lead not measured can only widen the range.

## CRASH (`crash`, spec-v157 / spec-v162)

Not built. Its point table is restated in one open paper (South Asian J Cancer 2021, PMC8687865), which prints
its own high-risk band as "high (<9)"; a second (Oncologist 2023, PMC10243790) confirms only the MAX2 bands.
The rule asks for two independent open sources, and the original (Cancer 2012) has no open copy. It is now in
the source-block registry (`scripts/probe-source-block-stale.mjs`), which reports when that changes.

## Proof

`test/unit/qt-dispersion.test.js`: the range and its leads, the 100 ms line, the floor, the refusals.
`test/unit/source-block-stale.test.js` lists `crash`.
