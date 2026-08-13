from __future__ import annotations

from pathlib import Path

from collections import deque

from PIL import Image, ImageEnhance, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "tmp" / "reference-downloads" / "vhv-running.png"
OUT = ROOT / "public" / "assets" / "music-graduation-bear-cutout-v53.png"


def remove_checkerboard_background(source: Image.Image) -> Image.Image:
    width, height = source.size
    pixels = source.load()
    visited = bytearray(width * height)
    alpha = Image.new("L", source.size, 255)
    alpha_pixels = alpha.load()
    queue: deque[tuple[int, int]] = deque()

    def looks_like_edge_checker(x: int, y: int) -> bool:
        r, g, b, _ = pixels[x, y]
        neutral = abs(r - g) <= 12 and abs(r - b) <= 12 and abs(g - b) <= 12
        return neutral and r >= 216 and g >= 216 and b >= 216

    for x in range(width):
        for y in (0, height - 1):
            if looks_like_edge_checker(x, y):
                visited[y * width + x] = 1
                queue.append((x, y))
    for y in range(height):
        for x in (0, width - 1):
            index = y * width + x
            if not visited[index] and looks_like_edge_checker(x, y):
                visited[index] = 1
                queue.append((x, y))

    while queue:
        cx, cy = queue.popleft()
        alpha_pixels[cx, cy] = 0
        for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
            if nx < 0 or ny < 0 or nx >= width or ny >= height:
                continue
            index = ny * width + nx
            if visited[index] or not looks_like_edge_checker(nx, ny):
                continue
            visited[index] = 1
            queue.append((nx, ny))

    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.55))
    result = source.copy()
    result.putalpha(alpha)
    return result


def refine_pose() -> None:
    if not SOURCE.exists():
        raise SystemExit(f"Missing source pose image: {SOURCE}")
    result = Image.open(SOURCE).convert("RGBA")
    if result.getchannel("A").getextrema() == (255, 255):
        result = remove_checkerboard_background(result)

    bbox = result.getbbox()
    if bbox:
        result = result.crop(bbox)
    target_height = 1024
    scale = target_height / result.height
    resample = Image.Resampling.LANCZOS if hasattr(Image, "Resampling") else Image.LANCZOS
    result = result.resize((round(result.width * scale), target_height), resample)
    alpha = result.getchannel("A")
    color = ImageEnhance.Contrast(result.convert("RGB")).enhance(1.06)
    color = ImageEnhance.Color(color).enhance(1.04)
    result = color.convert("RGBA")
    result.putalpha(alpha)
    result = result.filter(ImageFilter.UnsharpMask(radius=0.9, percent=80, threshold=2))

    OUT.parent.mkdir(parents=True, exist_ok=True)
    result.save(OUT)
    print(OUT)


if __name__ == "__main__":
    refine_pose()
