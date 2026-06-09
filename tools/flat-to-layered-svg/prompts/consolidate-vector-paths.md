# AI consolidation prompt

You are consolidating a noisy SVG/vectorization output into a clean editable layered SVG.

Source image: `input/badge-ticket-rose-double.png`
Raw contour report: `output/raw-contours.json`
Noisy trace SVG, if available: `output/noisy-trace.svg`

Target layer stack, exact names:

1. `01_background_white`
2. `02_shadow_ticket_soft`
3. `03_ticket_body_pink`
4. `04_ticket_bottom_shadow`
5. `05_ticket_cutout_left`
6. `06_ticket_cutout_right`
7. `07_divider_dashed_vertical`
8. `08_sparkle_top_left`
9. `09_text_ticket`
10. `10_face_cheek_left`
11. `11_face_cheek_right`
12. `12_face_eye_left`
13. `13_face_eye_right`
14. `14_face_mouth_smile`
15. `15_sparkle_bottom_center`
16. `16_heart_white`
17. `17_text_event`
18. `18_badge_shadow_soft`
19. `19_badge_outline_white`
20. `20_badge_body_pink`
21. `21_badge_text_x2`

Rules:

- Prefer primitives over traced paths: circles, ellipses, rounded rectangles, lines, text, Bézier strokes.
- Replace soft shadows with SVG filters instead of hundreds of traced translucent paths.
- Replace dashed divider with one `<line>` using `stroke-dasharray`.
- Replace eyes and cheeks with circles/ellipses.
- Replace mouth with one stroked Bézier path.
- Keep text as `<text>` during editing; optionally convert to paths only at export time.
- If raw vectorization creates many adjacent paths with similar pink colors, merge them into `03_ticket_body_pink` unless they represent the bottom shadow or badge.
- Preserve the stack order exactly so overlapping areas match the raster.

Output requirements:

- A single SVG file.
- Every visible shape must be inside one of the named `<g id="...">` groups.
- No anonymous paths outside named groups except `<defs>`.
- Keep the SVG readable before running SVGO.
