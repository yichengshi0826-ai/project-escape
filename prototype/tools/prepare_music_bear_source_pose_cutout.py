from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public" / "assets" / "music-graduation-bear-cutout-v51.png"
OUT = ROOT / "public" / "assets" / "music-graduation-bear-cutout-v51-source-pose-clean.png"
OUT_POSE_V2 = ROOT / "public" / "assets" / "music-graduation-bear-cutout-v51-source-pose-v2.png"


def in_vinyl_region(x: int, y: int) -> bool:
    ellipse = ((x - 190) / 286) ** 2 + ((y - 704) / 156) ** 2 < 1.0
    lower_left = x < 300 and 590 < y < 850
    left_sweep = x < 455 and 625 < y < 820
    return ellipse or lower_left or left_sweep


def in_yellow_fragment_region(x: int, y: int) -> bool:
    return x > 735 and y > 610


def is_lower_body_color(r: int, g: int, b: int) -> bool:
    is_blue = b > 105 and g > 75 and r < 135
    is_white = r > 168 and g > 168 and b > 155
    is_gray = 64 < r < 185 and 62 < g < 185 and 62 < b < 190 and abs(r - g) < 38 and abs(g - b) < 52
    is_fur = 60 < r < 155 and 30 < g < 112 and b < 92
    return is_blue or is_white or is_gray or is_fur


def make_source_pose_cutout() -> None:
    image = Image.open(SOURCE).convert("RGBA")
    original = image.copy()
    erase = Image.new("L", image.size, 0)
    protect = Image.new("L", image.size, 0)
    erase_draw = ImageDraw.Draw(erase)
    protect_draw = ImageDraw.Draw(protect)

    erase_draw.ellipse((-50, 575, 455, 870), fill=255)
    erase_draw.polygon([(735, 630), (1075, 590), (1075, 1024), (710, 1024)], fill=255)

    # Restore the actual source-pose legs and sneakers after removing nearby props.
    protect_draw.polygon([(250, 560), (565, 600), (580, 790), (420, 825), (270, 735)], fill=255)
    protect_draw.polygon([(125, 765), (250, 695), (480, 730), (405, 930), (185, 1000), (58, 930), (74, 835)], fill=255)

    pixels = image.load()
    source_pixels = original.load()
    erase_pixels = erase.load()
    protect_pixels = protect.load()

    for y in range(image.height):
        for x in range(image.width):
            r, g, b, a = pixels[x, y]
            if a == 0:
                continue

            is_dark_prop = r < 55 and g < 55 and b < 55
            is_vinyl_prop = r < 108 and g < 112 and b < 116 and not is_lower_body_color(r, g, b)
            is_yellow_spark = r > 145 and g > 105 and b < 95
            is_low_alpha_dust = a < 120

            is_vinyl_edge_residue = r < 32 and g < 32 and b < 38 and x < 175 and 790 < y < 852
            is_left_shoe_hairline = 80 <= x <= 132 and 820 <= y <= 828

            if x < 245 and 600 < y < 770:
                pixels[x, y] = (r, g, b, 0)
            elif is_vinyl_edge_residue or is_left_shoe_hairline:
                pixels[x, y] = (r, g, b, 0)
            elif in_vinyl_region(x, y) and is_vinyl_prop:
                pixels[x, y] = (r, g, b, 0)
            elif erase_pixels[x, y] and not protect_pixels[x, y]:
                pixels[x, y] = (r, g, b, 0)
            elif erase_pixels[x, y] and protect_pixels[x, y]:
                if is_dark_prop and x < 430 and y < 820:
                    pixels[x, y] = (r, g, b, 0)
                else:
                    pixels[x, y] = source_pixels[x, y]
            elif in_vinyl_region(x, y) and is_dark_prop:
                pixels[x, y] = (r, g, b, 0)
            elif in_yellow_fragment_region(x, y) and (is_yellow_spark or is_dark_prop or is_low_alpha_dust):
                pixels[x, y] = (r, g, b, 0)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    image.save(OUT)
    image.save(OUT_POSE_V2)
    print(OUT)
    print(OUT_POSE_V2)


if __name__ == "__main__":
    make_source_pose_cutout()
