from __future__ import annotations

from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public" / "assets" / "music-graduation-bear-cutout-v51-source-pose-v2.png"
UPPER = ROOT / "public" / "assets" / "music-graduation-bear-cutout-v51-upper.png"
OUT = ROOT / "public" / "assets" / "music-graduation-bear-cutout-v69-natural-flight-step.png"
DIAGNOSTIC = ROOT / "tmp" / "music-graduation-bear-cutout-v69-natural-flight-step-magenta-diagnostic.png"


def lower_body_color(r: int, g: int, b: int) -> bool:
    is_denim = b > 92 and g > 55 and r < 155
    is_shoe = r > 155 and g > 155 and b > 145
    is_gray = 62 < r < 190 and 62 < g < 190 and 62 < b < 195 and abs(r - g) < 44 and abs(g - b) < 58
    is_fur = 54 < r < 155 and 28 < g < 116 and b < 98
    return is_denim or is_shoe or is_gray or is_fur


def make_lower_layer(source: Image.Image) -> Image.Image:
    width, height = source.size
    source_pixels = source.load()
    chroma_mask = Image.new("L", source.size, 0)
    mask_pixels = chroma_mask.load()

    for y in range(545, min(height, 1010)):
        for x in range(40, min(width, 620)):
            r, g, b, a = source_pixels[x, y]
            if a == 0:
                continue
            if lower_body_color(r, g, b):
                mask_pixels[x, y] = 255

    outline_mask = chroma_mask.filter(ImageFilter.MaxFilter(7))
    outline_pixels = outline_mask.load()
    alpha = Image.new("L", source.size, 0)
    alpha_pixels = alpha.load()

    for y in range(545, min(height, 1010)):
        for x in range(40, min(width, 620)):
            r, g, b, a = source_pixels[x, y]
            if a == 0:
                continue
            is_outline = r < 70 and g < 75 and b < 82 and outline_pixels[x, y] > 0
            if mask_pixels[x, y] or is_outline:
                alpha_pixels[x, y] = a

    alpha = alpha.filter(ImageFilter.GaussianBlur(0.35))
    lower = Image.new("RGBA", source.size, (0, 0, 0, 0))
    lower.alpha_composite(source)
    lower.putalpha(alpha)
    return lower


def transform_lower(lower: Image.Image) -> Image.Image:
    bbox = lower.getbbox()
    if not bbox:
        return lower

    array = np.asarray(lower).astype(np.uint8)
    height, width = array.shape[:2]
    ys, xs = np.mgrid[0:height, 0:width].astype(np.float32)

    # Localize the correction to the lower leg and shoes. This keeps the v51
    # face/read intact while giving the near foot a little more airborne drift.
    map_x = xs.copy()
    map_y = ys.copy()
    for _ in range(5):
        dx, dy = pose_displacement(map_x, map_y, bbox)
        map_x = xs - dx
        map_y = ys - dy

    warped = cv2.remap(
        array,
        map_x.astype(np.float32),
        map_y.astype(np.float32),
        interpolation=cv2.INTER_CUBIC,
        borderMode=cv2.BORDER_CONSTANT,
        borderValue=(0, 0, 0, 0),
    )
    result = Image.fromarray(np.clip(warped, 0, 255).astype(np.uint8), "RGBA")
    result.putalpha(result.getchannel("A").filter(ImageFilter.GaussianBlur(0.12)))
    return result


def pose_displacement(
    xs: np.ndarray,
    ys: np.ndarray,
    bbox: tuple[int, int, int, int],
) -> tuple[np.ndarray, np.ndarray]:
    left, top, right, bottom = bbox
    u = (xs - left) / (right - left)
    v = (ys - top) / (bottom - top)
    foot_weight = smoothstep(0.52, 0.98, v) * (1 - smoothstep(0.36, 0.78, u))
    rear_weight = smoothstep(0.38, 0.86, v) * smoothstep(0.34, 0.86, u) * (1 - smoothstep(0.82, 1.0, u))
    dx = -42 * foot_weight + 12 * rear_weight + 1.4 * (v - 0.58) * (1 - u)
    dy = 30 * foot_weight - 10 * rear_weight - 0.72 * smoothstep(0.62, 1.0, v) * (u - 0.38)
    return dx, dy


def smoothstep(edge0: float, edge1: float, value: np.ndarray) -> np.ndarray:
    value = np.clip((value - edge0) / (edge1 - edge0), 0, 1)
    return value * value * (3 - 2 * value)


def make_cutout() -> None:
    if not SOURCE.exists():
        raise SystemExit(f"Missing source cutout: {SOURCE}")
    if not UPPER.exists():
        raise SystemExit(f"Missing upper cutout: {UPPER}")

    source = Image.open(SOURCE).convert("RGBA")
    upper = Image.open(UPPER).convert("RGBA")
    lower = transform_lower(make_lower_layer(source))

    result = Image.new("RGBA", source.size, (0, 0, 0, 0))
    result.alpha_composite(lower)
    result.alpha_composite(upper)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    result.save(OUT)

    DIAGNOSTIC.parent.mkdir(parents=True, exist_ok=True)
    diagnostic = Image.new("RGBA", result.size, (255, 0, 255, 255))
    diagnostic.alpha_composite(result)
    diagnostic.save(DIAGNOSTIC)
    print(OUT)
    print(DIAGNOSTIC)


if __name__ == "__main__":
    make_cutout()
