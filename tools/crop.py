"""Crop the character sheets into head + face PNGs with a transparent background.

Run from the app folder:  python tools/crop.py
Needs Pillow (pip install pillow). Boxes are (left, top, right, bottom) in sheet pixels.
"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SHEETS = ROOT / "assets" / "characters" / "sheets"
OUT = ROOT / "assets" / "characters"

BOXES = {
    "member1": {"body": (64, 228, 624, 1596), "head": (64, 220, 624, 668),     # new sheet, Dec 2026
                "faces": [(1300, 1285, 1668, 1640), (1690, 1285, 2058, 1640), (2078, 1285, 2444, 1640)]},
    "member2": {"body": (60, 240, 590, 1350), "head": (80, 250, 570, 650),
                "faces": [(1160, 1135, 1525, 1485), (1540, 1135, 1905, 1485), (1915, 1135, 2290, 1485)]},
    "member3": {"body": (90, 180, 580, 1165), "head": (95, 185, 580, 590),
                "faces": [(465, 1250, 695, 1465), (2095, 1280, 2295, 1465)]},
    "member4": {"body": (95, 190, 570, 1165), "head": (100, 195, 560, 600),
                "faces": [(475, 1250, 675, 1460), (1920, 1275, 2100, 1460), (2100, 1275, 2280, 1460)]},
    "member5": {"body": (100, 200, 580, 1175), "head": (110, 210, 570, 620), "faces": []},
    "member6": {"body": (70, 120, 600, 1110), "head": (80, 130, 600, 580),
                "faces": [(1225, 1215, 1575, 1545), (1595, 1215, 1935, 1545), (1955, 1215, 2305, 1545)]},
}


def knock_out_background(img, tol=26):
    """Flood-fill the flat grey background from every border pixel and make it transparent."""
    img = img.convert("RGBA")
    w, h = img.size
    marker = (255, 0, 255, 0)
    seeds = [(x, 0) for x in range(0, w, 8)] + [(x, h - 1) for x in range(0, w, 8)] \
        + [(0, y) for y in range(0, h, 8)] + [(w - 1, y) for y in range(0, h, 8)]
    for s in seeds:
        r, g, b, a = img.getpixel(s)
        if a == 0:
            continue
        # only start from greyish pixels (the sheet background)
        if max(r, g, b) - min(r, g, b) < 18 and 90 < r < 170:
            ImageDraw.floodfill(img, s, marker, thresh=tol)
    px = img.load()
    for y in range(h):
        for x in range(w):
            if px[x, y] == marker:
                px[x, y] = (0, 0, 0, 0)
    return img


def main(only=None):
    for member, boxes in BOXES.items():
        if only and member not in only:
            continue
        sheet = Image.open(SHEETS / f"{member}.jpg").convert("RGB")
        knock_out_background(sheet.crop(boxes["head"])).save(OUT / f"{member}-head.png")
        for i, box in enumerate(boxes["faces"], 1):
            knock_out_background(sheet.crop(box)).save(OUT / f"{member}-face{i}.png")
        print("cropped", member)


if __name__ == "__main__":
    import sys
    main(sys.argv[1:])   # e.g.  python tools/crop.py member1   (no argument = all members)
