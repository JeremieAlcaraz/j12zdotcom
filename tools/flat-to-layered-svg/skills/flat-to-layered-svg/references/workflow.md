# Workflow reference

```txt
image source
  ↓
CLI analysis
  ↓
raw color/contour candidates
  ↓
optional noisy tracing
  ↓
AI/human consolidation
  ↓
semantic layer plan
  ↓
programmatic SVG rebuild
  ↓
layered editable SVG
  ↓
optional optimization
```

## CLI role

The CLI provides measurement and repeatability:

- color segmentation;
- contour extraction;
- bounding boxes;
- rough masks;
- optional potrace/imagetracer/inkscape traces;
- SVG optimization.

## AI role

The AI provides semantic consolidation:

- identify which paths represent the same shape;
- name layers;
- decide when to replace paths with primitives;
- detect visual roles such as shadow, body, text, decoration, cutout;
- check stacking order;
- compare final SVG to the source.

## Programmatic SVG role

The generator provides stable output:

- predictable IDs;
- reproducible geometry;
- editable primitives;
- clean layer order;
- no accidental path explosion.
