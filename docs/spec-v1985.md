# spec-v1985 — the lung-nodule models say when a lesion is a mass

> Status: **SHIPPED**

The Mayo (Swensen 1997) and Brock/PanCan (McWilliams 2013) models estimate the probability of malignancy in
a pulmonary **nodule**. The Fleischner Society glossary (Hansell DM, et al, Radiology 2008) defines a nodule
as an opacity up to 3 cm; anything larger is a mass. Both tools accepted any size and answered from it:
a 100 mm lesion read "Mayo malignancy probability over 99.9% -- high pretest probability", as if the model
described it.

Above 30 mm both answers now add: "At 100 mm this lesion is a mass, not a nodule (over 30 mm in the Fleischner
Society glossary), so it is outside what this model was built for and the figure extrapolates beyond it." The
entered size is printed because it, not the probability, decides the clause (probe-band-edge). The result carries
`outsidePopulation: true`, as KFRE's does (spec-v1984). At 30 mm or less nothing changes.

## Proof

`test/unit/mayo-spn.test.js` and `test/unit/brock-nodule.test.js` pin the clause at 100 mm and 45 mm and its
absence at 30 mm and 15 mm.
