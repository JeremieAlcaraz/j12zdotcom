#!/usr/bin/env python3
"""Prototype CLI vectorization helper.

Segments the source image into rough color masks and exports contour metadata.
This intentionally does NOT produce the final SVG: it gives raw material that an
AI/human consolidation step can map to the rigorous layer list.
"""
from pathlib import Path
import argparse, json

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SRC = ROOT / "input" / "badge-ticket-rose-double.png"

PALETTES = {
    "pink_ticket_candidates": ((220, 70, 120), (255, 190, 220)),   # RGB min/max
    "dark_face_candidates": ((90, 20, 40), (160, 70, 100)),
    "white_shapes_candidates": ((245, 245, 245), (255, 255, 255)),
}


def mask_for_rgb(img_rgb, lo, hi):
    lo = np.array(lo, dtype=np.uint8)
    hi = np.array(hi, dtype=np.uint8)
    return cv2.inRange(img_rgb, lo, hi)


def contour_summary(mask, min_area=80):
    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    rows = []
    for c in contours:
        area = float(cv2.contourArea(c))
        if area < min_area:
            continue
        x, y, w, h = cv2.boundingRect(c)
        peri = cv2.arcLength(c, True)
        approx = cv2.approxPolyDP(c, 0.01 * peri, True)
        rows.append({
            "bbox": [int(x), int(y), int(w), int(h)],
            "area": round(area, 2),
            "points_approx": int(len(approx)),
        })
    return sorted(rows, key=lambda r: r["area"], reverse=True)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--src", default=str(DEFAULT_SRC))
    p.add_argument("--out", default=str(ROOT / "output" / "raw-contours.json"))
    args = p.parse_args()

    bgr = cv2.imread(args.src, cv2.IMREAD_COLOR)
    if bgr is None:
        raise SystemExit(f"Cannot read image: {args.src}")
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)

    report = {"source": args.src, "size": [int(rgb.shape[1]), int(rgb.shape[0])], "groups": {}}
    for name, (lo, hi) in PALETTES.items():
        mask = mask_for_rgb(rgb, lo, hi)
        # Smooth anti-aliased speckles.
        kernel = np.ones((5, 5), np.uint8)
        mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel)
        mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel)
        report["groups"][name] = contour_summary(mask)

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"Wrote {out}")


if __name__ == "__main__":
    main()
