# Todoux semantic SVG pilot — 02-love

Pilot for #1013.

## Files

- `02-love-semantic.svg` — low-path semantic reconstruction with named animation groups.
- `02-love-semantic.png` — raster render of the SVG.
- `02-love-semantic-preview.jpg` — source vs semantic comparison.

## Groups

- `01_body`
- `02_face`
- `03_eyes`
- `04_mouth`
- `05_cheeks`
- `06_props_heart`
- `07_fx_hearts`
- `08_outline`

## Metrics

Current pilot output:

- 8 named groups
- 20 SVG paths
- 2 circles
- 4 ellipses

## Verdict

This proves the low-path semantic approach is technically feasible and animation-ready, but the visual fidelity is currently rough compared with the source raster/VTracer output. The next iteration should test a hybrid strategy: keep VTracer-level visual fidelity but regroup paths semantically, then selectively replace only the most important animated elements with hand-authored primitives.
