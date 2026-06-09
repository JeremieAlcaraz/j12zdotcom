#!/usr/bin/env python3
from pathlib import Path
import argparse
import cv2
import numpy as np


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--src', required=True)
    parser.add_argument('--out', required=True)
    parser.add_argument('--feather', type=int, default=2)
    args = parser.parse_args()

    bgr = cv2.imread(args.src, cv2.IMREAD_COLOR)
    if bgr is None:
        raise SystemExit(f'Cannot read {args.src}')

    h, w = bgr.shape[:2]
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    # Background checkerboard is very bright and almost neutral. Flood-fill only
    # from canvas edges, so enclosed white face/hand areas are preserved.
    bg_candidate = ((hsv[:, :, 1] < 34) & (hsv[:, :, 2] > 215)).astype(np.uint8) * 255

    # Close tiny antialias interruptions in the checkerboard background.
    kernel = np.ones((3, 3), np.uint8)
    bg_candidate = cv2.morphologyEx(bg_candidate, cv2.MORPH_CLOSE, kernel)

    flood = bg_candidate.copy()
    mask = np.zeros((h + 2, w + 2), np.uint8)
    for x in range(w):
        if flood[0, x]: cv2.floodFill(flood, mask, (x, 0), 128)
        if flood[h-1, x]: cv2.floodFill(flood, mask, (x, h-1), 128)
    for y in range(h):
        if flood[y, 0]: cv2.floodFill(flood, mask, (0, y), 128)
        if flood[y, w-1]: cv2.floodFill(flood, mask, (w-1, y), 128)

    bg = flood == 128
    alpha = np.where(bg, 0, 255).astype(np.uint8)

    # Slightly feather alpha to avoid jagged checkerboard remnants.
    if args.feather > 0:
        alpha = cv2.GaussianBlur(alpha, (args.feather * 2 + 1, args.feather * 2 + 1), 0)
        alpha[alpha < 16] = 0
        alpha[alpha > 239] = 255

    rgba = cv2.cvtColor(bgr, cv2.COLOR_BGR2BGRA)
    rgba[:, :, 3] = alpha
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(str(out), rgba)
    print(f'Wrote {out}')

if __name__ == '__main__':
    main()
