from __future__ import annotations

import sys
from pathlib import Path

from collections import deque

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "assets" / "music-graduation-bear-cutout-v51.png"


def make_cutout(source_path: Path, out_path: Path = OUT) -> None:
    source = Image.open(source_path).convert("RGBA")
    alpha_extrema = source.getchannel("A").getextrema()
    if alpha_extrema == (255, 255):
        source = remove_border_checkerboard(source)

    if source_path.name.startswith("pngaaa-949331"):
        crop = polish_existing_alpha(source)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        crop.save(out_path)
        print(out_path)
        return

    # Tight source crop around the bear from the supplied Graduation reference.
    crop_box = (42, 14, 148, 184)
    crop = source.crop(crop_box)
    upscale = 6
    resample = Image.Resampling.LANCZOS if hasattr(Image, "Resampling") else Image.LANCZOS
    crop = crop.resize((crop.width * upscale, crop.height * upscale), resample)

    # A generous lasso mask keeps the pose/chain/shoes while removing the album sky.
    points = [
        (27, 30),
        (128, 0),
        (263, 22),
        (344, 82),
        (396, 164),
        (540, 204),
        (630, 286),
        (586, 352),
        (454, 330),
        (424, 458),
        (538, 610),
        (466, 704),
        (342, 596),
        (318, 794),
        (200, 874),
        (134, 736),
        (158, 590),
        (38, 552),
        (0, 436),
        (72, 332),
        (18, 244),
        (44, 158),
        (18, 84),
    ]
    lasso = Image.new("L", crop.size, 0)
    ImageDraw.Draw(lasso).polygon(points, fill=255)

    pixels = crop.load()
    alpha = Image.new("L", crop.size, 0)
    alpha_pixels = alpha.load()
    lasso_pixels = lasso.load()
    for y in range(crop.height):
        for x in range(crop.width):
            if not lasso_pixels[x, y]:
                continue
            r, g, b, _ = pixels[x, y]
            max_c = max(r, g, b)
            min_c = min(r, g, b)
            sat = 0 if max_c == 0 else (max_c - min_c) / max_c
            purple_sky = b > 105 and r > 85 and g < 120 and sat > 0.22
            pink_cloud = r > 155 and b > 115 and g < 145 and sat > 0.18
            if purple_sky or pink_cloud:
                continue
            alpha_pixels[x, y] = 255

    alpha = keep_largest_component(alpha, threshold=24)
    alpha = alpha.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.0))
    crop.putalpha(alpha)

    # Trim transparent padding and normalize to a texture size that embeds cleanly in GLB.
    bbox = crop.getbbox()
    if bbox:
        crop = crop.crop(bbox)
    target_height = 1024
    scale = target_height / crop.height
    crop = crop.resize((round(crop.width * scale), target_height), resample)
    opacity = crop.getchannel("A")
    color = crop.convert("RGB")
    color = ImageEnhance.Brightness(color).enhance(0.88)
    color = ImageEnhance.Contrast(color).enhance(1.18)
    color = ImageEnhance.Color(color).enhance(1.08)
    crop = color.convert("RGBA")
    crop.putalpha(opacity)
    crop = crop.filter(ImageFilter.UnsharpMask(radius=1.4, percent=120, threshold=2))

    out_path.parent.mkdir(parents=True, exist_ok=True)
    crop.save(out_path)
    print(out_path)


def remove_border_checkerboard(source: Image.Image) -> Image.Image:
    width, height = source.size
    source_pixels = source.load()
    visited = bytearray(width * height)
    alpha = Image.new("L", source.size, 255)
    alpha_pixels = alpha.load()
    queue: deque[tuple[int, int]] = deque()

    def looks_like_checker(x: int, y: int) -> bool:
        r, g, b, _ = source_pixels[x, y]
        neutral = abs(r - g) <= 12 and abs(r - b) <= 12 and abs(g - b) <= 12
        return neutral and r >= 206 and g >= 206 and b >= 206

    for x in range(width):
        for y in (0, height - 1):
            if looks_like_checker(x, y):
                index = y * width + x
                visited[index] = 1
                queue.append((x, y))
    for y in range(height):
        for x in (0, width - 1):
            if looks_like_checker(x, y):
                index = y * width + x
                if not visited[index]:
                    visited[index] = 1
                    queue.append((x, y))

    while queue:
        cx, cy = queue.popleft()
        alpha_pixels[cx, cy] = 0
        for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
            if nx < 0 or ny < 0 or nx >= width or ny >= height:
                continue
            index = ny * width + nx
            if visited[index] or not looks_like_checker(nx, ny):
                continue
            visited[index] = 1
            queue.append((nx, ny))

    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.55))
    result = source.copy()
    result.putalpha(alpha)
    return result


def polish_existing_alpha(source: Image.Image) -> Image.Image:
    bbox = source.getbbox()
    if bbox:
        source = source.crop(bbox)
    target_height = 1024
    scale = target_height / source.height
    resample = Image.Resampling.LANCZOS if hasattr(Image, "Resampling") else Image.LANCZOS
    source = source.resize((round(source.width * scale), target_height), resample)

    alpha = source.getchannel("A").filter(ImageFilter.MaxFilter(3))
    color = source.convert("RGB")
    color = ImageEnhance.Brightness(color).enhance(0.92)
    color = ImageEnhance.Contrast(color).enhance(1.14)
    color = ImageEnhance.Color(color).enhance(1.08)
    result = color.convert("RGBA")
    result.putalpha(alpha)
    return result.filter(ImageFilter.UnsharpMask(radius=1.15, percent=95, threshold=2))


def keep_largest_component(alpha: Image.Image, threshold: int = 16) -> Image.Image:
    width, height = alpha.size
    source = alpha.load()
    visited = bytearray(width * height)
    largest: list[int] = []

    for y in range(height):
        for x in range(width):
            index = y * width + x
            if visited[index] or source[x, y] <= threshold:
                continue
            component: list[int] = []
            queue: deque[tuple[int, int]] = deque([(x, y)])
            visited[index] = 1
            while queue:
                cx, cy = queue.popleft()
                c_index = cy * width + cx
                component.append(c_index)
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if nx < 0 or ny < 0 or nx >= width or ny >= height:
                        continue
                    n_index = ny * width + nx
                    if visited[n_index] or source[nx, ny] <= threshold:
                        continue
                    visited[n_index] = 1
                    queue.append((nx, ny))
            if len(component) > len(largest):
                largest = component

    result = Image.new("L", alpha.size, 0)
    result_pixels = result.load()
    for index in largest:
        x = index % width
        y = index // width
        result_pixels[x, y] = 255
    return result


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Usage: prepare_music_bear_cutout.py /path/to/reference.png")
    make_cutout(Path(sys.argv[1]))
