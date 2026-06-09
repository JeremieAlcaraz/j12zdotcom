---
name: flat-to-layered-svg
description: Builds clean layered SVG reconstructions from flat raster illustrations by combining CLI contour extraction, optional noisy tracing, AI consolidation, and programmatic SVG primitives. Use for badges, stickers, icons, logos, pictograms, labels, and simple flat illustrations. Do not use for photorealistic images, dense textures, or complex paintings where faithful vector editing is not the goal.
---

# Flat to Layered SVG

## Goal

Convert a simple raster illustration into a clean, editable SVG with one named layer per visual shape.

Prefer a hybrid workflow:

1. Analyze the image with CLI tools.
2. Extract candidate contours and colors.
3. Optionally create a noisy vector trace.
4. Consolidate the result into a semantic layer plan.
5. Rebuild the SVG with primitives and curated paths.
6. Preserve layer names and stacking order.

## When to use

Use this skill for:

- badges;
- stickers;
- icons;
- logos;
- labels;
- tickets;
- pictograms;
- simple mascots;
- flat UI illustrations.

Avoid it for:

- photos;
- complex textures;
- detailed paintings;
- highly realistic objects;
- scenes where hundreds of vector shapes are acceptable or desired.

## Procedure

### 1. Inspect the project

Run:

```bash
just --list
```

Read:

- `AGENTS.md`
- `README.md`
- `prompts/consolidate-vector-paths.md`

### 2. Confirm the source image

Check that the source image is in `input/`.

For the included demo, use:

```txt
input/badge-ticket-rose-double.png
```

### 3. Run contour analysis

Run:

```bash
just setup
just analyze
```

Inspect:

```txt
output/raw-contours.json
```

Use the report to identify candidate blobs by color, area, and bounding box.

### 4. Create or update the layer plan

Build a strict stack of named layers. For every visible shape, define:

- layer id;
- shape role;
- approximate geometry;
- fill/stroke/filter;
- whether it should be primitive, path, text, or filter.

Prefer stable names with numeric prefixes, for example:

```txt
01_background_white
02_shadow_main_soft
03_main_body
04_detail_left
```

### 5. Rebuild with primitives first

Use primitives for simple shapes:

- `rect` or path with rounded corners for panels;
- `circle` for eyes/dots;
- `ellipse` for cheeks/shadows;
- `line` plus `stroke-dasharray` for dashed dividers;
- stroked Bézier paths for smiles and curves;
- SVG filters for soft shadows;
- `<text>` while editing text.

Use traced paths only when the silhouette is genuinely irregular.

### 6. Consolidate noisy traces

If a raw trace creates many paths:

- merge similar adjacent paths by color and role;
- remove anti-aliasing fragments;
- replace soft pixel shadows with filters;
- replace repeated tiny dashes with a dashed stroke;
- replace approximate circles/ellipses with real primitives;
- keep only meaningful irregular silhouettes as paths.

### 7. Generate and preview

Run:

```bash
just generate
just open
```

For the demo project, this writes:

```txt
output/badge-ticket-clean-layered.svg
```

### 8. Validate the SVG

Ensure that:

- all visible elements are inside named `<g id="...">` groups;
- no anonymous visible path exists outside a named group;
- layer order matches the raster image;
- primitives are used where possible;
- cutouts are integrated into silhouettes when cleaner than white overlays;
- IDs survive optimization.

### 9. Optimize only at the end

Run:

```bash
just optimize
```

If SVGO removes important IDs, adjust optimization settings or keep the readable SVG as the canonical artifact.

## Quality bar

A good result is not merely visually similar. It must be:

- editable;
- readable;
- layered;
- named;
- compact;
- reproducible;
- semantically close to the original illustration.
