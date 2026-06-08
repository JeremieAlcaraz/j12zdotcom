#!/usr/bin/env python3
"""Generate pilot semantic, animation-ready SVGs for Todoux reactions.

This first pass intentionally targets `02-love`: it converts broad visual roles
(body, face, eyes, heart prop, small FX, outline) into named SVG groups with a
small number of paths/primitives instead of VTracer's hundreds of anonymous
paths.
"""
from __future__ import annotations

import argparse
import subprocess
from dataclasses import dataclass
from pathlib import Path
from xml.sax.saxutils import escape

import cv2
import numpy as np
from PIL import Image, ImageDraw


@dataclass(frozen=True)
class Component:
    area: int
    bbox: tuple[int, int, int, int]
    centroid: tuple[float, float]
    contour: np.ndarray


REQUIRED_GROUPS = [
    "01_body",
    "02_face",
    "03_eyes",
    "04_mouth",
    "05_cheeks",
    "06_props_heart",
    "07_fx_hearts",
    "08_outline",
]


def components_from_mask(mask: np.ndarray, min_area: int = 80) -> list[Component]:
    contours, _ = cv2.findContours(mask.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    components: list[Component] = []
    for contour in contours:
        area = int(cv2.contourArea(contour))
        if area < min_area:
            continue
        x, y, w, h = cv2.boundingRect(contour)
        moments = cv2.moments(contour)
        if moments["m00"]:
            centroid = (moments["m10"] / moments["m00"], moments["m01"] / moments["m00"])
        else:
            centroid = (x + w / 2, y + h / 2)
        components.append(Component(area, (x, y, w, h), centroid, contour))
    return sorted(components, key=lambda c: c.area, reverse=True)


def contour_to_path(contour: np.ndarray, epsilon_ratio: float = 0.006) -> str:
    perimeter = cv2.arcLength(contour, True)
    approx = cv2.approxPolyDP(contour, max(0.8, epsilon_ratio * perimeter), True)
    points = approx.reshape(-1, 2)
    if len(points) == 0:
        return ""
    commands = [f"M{points[0][0]:.1f},{points[0][1]:.1f}"]
    for x, y in points[1:]:
        commands.append(f"L{x:.1f},{y:.1f}")
    commands.append("Z")
    return " ".join(commands)


def compound_path_from_mask(mask: np.ndarray, min_area: int = 20, epsilon_ratio: float = 0.0025) -> str:
    """Convert a mask with holes into one even-odd compound SVG path."""
    contours, _ = cv2.findContours(mask.astype(np.uint8), cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE)
    paths = []
    for contour in sorted(contours, key=cv2.contourArea, reverse=True):
        if cv2.contourArea(contour) < min_area:
            continue
        path = contour_to_path(contour, epsilon_ratio)
        if path:
            paths.append(path)
    return " ".join(paths)


def path_elements(components: list[Component], fill: str, opacity: float = 1.0, epsilon: float = 0.006) -> list[str]:
    attrs = f' fill="{fill}"'
    if opacity < 1:
        attrs += f' opacity="{opacity:.2f}"'
    elements = []
    for component in components:
        path = contour_to_path(component.contour, epsilon)
        if path:
            elements.append(f'    <path d="{path}"{attrs}/>')
    return elements


def build_love_svg(src: Path, out_svg: Path) -> None:
    image = Image.open(src).convert("RGBA")
    rgba = np.array(image)
    rgb = rgba[:, :, :3]
    alpha = rgba[:, :, 3]
    height, width = alpha.shape
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    visible = alpha > 20

    green = ((hsv[:, :, 0] > 35) & (hsv[:, :, 0] < 95) & (hsv[:, :, 1] > 45) & (hsv[:, :, 2] > 80) & visible)
    pink = (((hsv[:, :, 0] < 8) | (hsv[:, :, 0] > 160)) & (hsv[:, :, 1] > 45) & (hsv[:, :, 2] > 120) & visible)
    dark = ((hsv[:, :, 2] < 72) & visible)
    cream = ((hsv[:, :, 1] < 48) & (hsv[:, :, 2] > 215) & visible)

    kernel = np.ones((3, 3), np.uint8)
    green = cv2.morphologyEx(green.astype(np.uint8), cv2.MORPH_CLOSE, kernel)
    pink = cv2.morphologyEx(pink.astype(np.uint8), cv2.MORPH_CLOSE, kernel)
    dark = cv2.morphologyEx(dark.astype(np.uint8), cv2.MORPH_CLOSE, kernel)
    cream = cv2.morphologyEx(cream.astype(np.uint8), cv2.MORPH_OPEN, kernel)

    green_components = components_from_mask(green, 120)
    pink_components = components_from_mask(pink, 80)
    dark_components = components_from_mask(dark, 120)
    cream_components = components_from_mask(cream, 120)

    body = [c for c in green_components if c.area > 300]
    face = [cream_components[0]] if cream_components else []
    outline_path = compound_path_from_mask(dark, min_area=18, epsilon_ratio=0.0018)

    props_heart = []
    eyes = []
    fx_hearts = []
    mouth_bits = []
    for component in pink_components:
        x, y, w, h = component.bbox
        cx, cy = component.centroid
        if component.area > 12000 or (y > 260 and x < 280 and w > 120):
            props_heart.append(component)
        elif 180 <= y <= 285 and 90 <= x <= 350 and component.area > 1200:
            eyes.append(component)
        elif 230 <= y <= 310 and 190 <= x <= 240:
            mouth_bits.append(component)
        else:
            fx_hearts.append(component)

    title = "Todoux 02-love semantic animation-ready SVG"
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-label="{escape(title)}">',
        f'  <title>{escape(title)}</title>',
        '  <desc>Semantic pilot reconstruction from color-role contours. Groups are intentionally named for animation.</desc>',
        '  <defs>',
        '    <filter id="soft-shadow" x="-20%" y="-20%" width="140%" height="140%">',
        '      <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#2f2a1f" flood-opacity="0.12"/>',
        '    </filter>',
        '  </defs>',
        '  <g id="01_body" data-animate="costume-body" filter="url(#soft-shadow)">',
        *path_elements(body, "#9fcd82", epsilon=0.0025),
        '  </g>',
        '  <g id="02_face" data-animate="face">',
        *path_elements(face, "#fff6ee", epsilon=0.0025),
        '  </g>',
        '  <g id="03_eyes" data-animate="heart-eyes">',
        *path_elements(eyes, "#f45f85", epsilon=0.006),
        '    <circle cx="143" cy="216" r="7" fill="#ffb2c3" opacity="0.70"/>',
        '    <circle cx="291" cy="229" r="7" fill="#ffb2c3" opacity="0.70"/>',
        '  </g>',
        '  <g id="04_mouth" data-animate="mouth">',
        *path_elements(mouth_bits, "#f45f85", epsilon=0.006),
        '    <path d="M218 270 C216 286 226 298 237 283" fill="none" stroke="#17140f" stroke-width="5" stroke-linecap="round"/>',
        '  </g>',
        '  <g id="05_cheeks" data-animate="cheeks">',
        '    <ellipse cx="119" cy="265" rx="34" ry="14" fill="#f6a9b8" opacity="0.48"/>',
        '    <ellipse cx="330" cy="276" rx="34" ry="14" fill="#f6a9b8" opacity="0.48"/>',
        '  </g>',
        '  <g id="06_props_heart" data-animate="main-heart">',
        *path_elements(props_heart, "#f56586", epsilon=0.004),
        '    <ellipse cx="105" cy="306" rx="18" ry="8" fill="#ffb3c1" opacity="0.65" transform="rotate(-28 105 306)"/>',
        '    <ellipse cx="184" cy="318" rx="20" ry="9" fill="#ffb3c1" opacity="0.45" transform="rotate(-15 184 318)"/>',
        '  </g>',
        '  <g id="07_fx_hearts" data-animate="floating-hearts">',
        *path_elements(fx_hearts, "#f56586", opacity=0.95, epsilon=0.006),
        '  </g>',
        '  <g id="08_outline" data-animate="ink-outline" fill="#15140e">',
        f'    <path d="{outline_path}" fill="#15140e" fill-rule="evenodd"/>',
        '  </g>',
        '</svg>',
    ]
    out_svg.parent.mkdir(parents=True, exist_ok=True)
    out_svg.write_text("\n".join(lines) + "\n")


def render_svg(svg: Path, png: Path) -> bool:
    converter = shutil_which("rsvg-convert")
    if not converter:
        return False
    png.parent.mkdir(parents=True, exist_ok=True)
    with png.open("wb") as handle:
        subprocess.run([converter, str(svg)], check=True, stdout=handle)
    return True


def shutil_which(command: str) -> str | None:
    from shutil import which

    return which(command)


def write_preview(source_png: Path, semantic_png: Path, out_preview: Path) -> None:
    src = Image.open(source_png).convert("RGBA")
    sem = Image.open(semantic_png).convert("RGBA")
    cell_w = max(src.width, sem.width) + 40
    cell_h = max(src.height, sem.height) + 70
    sheet = Image.new("RGB", (cell_w * 2, cell_h), "white")
    draw = ImageDraw.Draw(sheet)
    for index, (label, image) in enumerate([("source transparent", src), ("semantic svg", sem)]):
        x0 = index * cell_w
        # checkerboard
        for y in range(30, cell_h, 20):
            for x in range(x0, x0 + cell_w, 20):
                color = (236, 236, 236) if ((x - x0) // 20 + y // 20) % 2 else (255, 255, 255)
                draw.rectangle([x, y, x + 19, y + 19], fill=color)
        sheet.paste(image, (x0 + (cell_w - image.width) // 2, 40), image)
        draw.text((x0 + 20, 10), label, fill=(20, 20, 20))
    out_preview.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_preview, quality=95, optimize=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--reaction", default="02-love", choices=["02-love"])
    parser.add_argument("--src", default="output/reactions-todoux/02-love/02-love-transparent.png")
    parser.add_argument("--out-dir", default="output/reactions-todoux-semantic/02-love")
    args = parser.parse_args()

    src = Path(args.src)
    out_dir = Path(args.out_dir)
    svg = out_dir / "02-love-semantic.svg"
    png = out_dir / "02-love-semantic.png"
    preview = out_dir / "02-love-semantic-preview.jpg"
    build_love_svg(src, svg)
    if render_svg(svg, png):
        write_preview(src, png, preview)
    print(f"Wrote {svg}")


if __name__ == "__main__":
    main()
