from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public" / "assets" / "music-graduation-bear-cutout-v51.png"
OUT = ROOT / "public" / "assets" / "music-graduation-bear-cutout-v51-upper.png"


def make_upper_cutout() -> None:
    image = Image.open(SOURCE).convert("RGBA")
    alpha = image.getchannel("A")

    erase = Image.new("L", image.size, 0)
    draw = ImageDraw.Draw(erase)

    # Remove the original lower-body/vinyl fragments so the modeled 3D legs are the only legs.
    draw.ellipse((-150, 555, 430, 835), fill=255)
    draw.polygon([(60, 620), (540, 590), (585, 735), (470, 1024), (20, 1024), (0, 850), (0, 690)], fill=255)
    draw.polygon([(90, 780), (430, 770), (430, 1024), (20, 1024)], fill=255)
    draw.polygon([(310, 635), (575, 620), (615, 910), (275, 950)], fill=255)

    # Remove the old yellow star/foot cluster on the right edge; it reads as an extra foot in 3D.
    draw.ellipse((720, 620, 1035, 950), fill=255)
    draw.polygon([(760, 610), (1075, 560), (1075, 1024), (690, 1024)], fill=255)

    erase = erase.filter(ImageFilter.GaussianBlur(3.0))
    alpha = Image.composite(Image.new("L", image.size, 0), alpha, erase)

    # Remove low-opacity lower-body ghosts left by the original album art extraction.
    alpha_pixels = alpha.load()
    for y in range(620, image.height):
        for x in range(image.width):
            if alpha_pixels[x, y] < 120:
                alpha_pixels[x, y] = 0
    image.putalpha(alpha)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    image.save(OUT)
    print(OUT)


if __name__ == "__main__":
    make_upper_cutout()
