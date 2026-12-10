"""Build animatable character rigs from the sprite sheets.

Every member gets a folder assets/rigs/memberN/ with layers that all share the
same canvas size, so the browser can stack them and move them separately:
  body.png        base body below the neck (hands / feet)
  outfit.png      outfit 1 fitted to the body
  special.png     special outfit fitted to the body
  head.png        head + hair (neutral)
  face1..3.png    expression heads aligned to the neutral head (if the sheet has them)
  extra-*.png     props (sword, cap, ball...) cut out on their own canvas

Run from the app folder:  python tools/build_rigs.py   (needs Pillow, numpy, scipy)
"""
from pathlib import Path
import json
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SHEETS = ROOT / "assets" / "characters" / "sheets"
OUT = ROOT / "assets" / "rigs"

# Boxes are (left, top, right, bottom) on the sheet. Lists = pieces kept at their sheet positions.
SPEC = {
    1: dict(body=(83, 138, 584, 1094), neck=548, shoes={"outfit": (1, (640, 1330, 1160, 1520))},
            outfit=[(1195, 244, 1688, 1072)], special=[(1758, 346, 2273, 1103)],
            face_scale=0.8, face_from=0.36, faces=[(1234, 1223, 1565, 1536), (1600, 1223, 1932, 1536), (1965, 1222, 2296, 1536)],
            extras={"watch": (706, 817, 826, 1314), "badge": (856, 856, 1132, 1201), "shades": (818, 1227, 1127, 1308)}),
    2: dict(body=(79, 263, 570, 1336), neck=600,
            outfit=[(1169, 282, 1691, 1054)], special=[(1745, 257, 2279, 1054)],
            faces=[(1164, 1145, 1519, 1478), (1543, 1145, 1899, 1478), (1917, 1145, 2273, 1479)],
            extras={"cap": (698, 900, 1042, 1109), "diploma": (661, 1304, 833, 1464), "backpack": (863, 1292, 1066, 1489)}),
    3: dict(body=(99, 195, 564, 1155), neck=569, hands_end=0.63, shoes={"outfit": (3, (1300, 1260, 1745, 1440))},
            outfit=[(1247, 317, 1682, 697), (1320, 713, 1654, 1121)], special=[(1831, 356, 2261, 1060)],
            faces=[],
            extras={"sword": (1765, 1282, 1921, 1444), "thumb": (1964, 1288, 2082, 1429)}),
    4: dict(erase=[(397, 340, 434, 540)], body=(106, 206, 554, 1155), neck=569,
            outfit=[(1264, 377, 1688, 1136)], special=[(1859, 422, 2294, 1114)],
            faces=[(680, 206, 1114, 597), (690, 690, 1103, 1087)],
            extras={"ball": (1692, 873, 1872, 1053), "backpack": (1659, 361, 1866, 580)}),
    5: dict(body=(116, 220, 565, 1164), neck=611,
            shoes={"outfit": (6, (640, 1330, 1160, 1520)), "special": (1, (640, 1330, 1160, 1520))},
            outfit=[(1219, 258, 1661, 638), (1247, 664, 1643, 1089)], special=[(1787, 470, 2245, 980)],
            special_head=(1893, 252, 2140, 425),
            faces=[],
            extras={"watch": (1826, 1291, 1931, 1480)}),
    6: dict(body=(80, 138, 583, 1094), neck=543, shoes={"outfit": (6, (640, 1330, 1160, 1520))},
            outfit=[(1193, 223, 1690, 640), (1256, 647, 1650, 1071)], special=[(1741, 408, 2279, 1104)],
            face_scale=0.72, face_from=0.4, faces=[(1235, 1223, 1565, 1533), (1600, 1223, 1932, 1533), (1966, 1223, 2296, 1533)],
            extras={"sword": (702, 741, 830, 1280), "shield": (855, 856, 1132, 1201)}),
}

# outfits that already have their own hands / arms / legs drawn in: the body is hidden completely
COVERED = {(1, "special"), (2, "special"), (3, "special"), (4, "special"), (6, "special")}

PAD = 40  # transparent margin around the canvas
SCALE = 0.5  # export size (all layers scaled the same, so they stay aligned)


def save(img, path):
    img.resize((round(img.width * SCALE), round(img.height * SCALE)), Image.LANCZOS).save(path, optimize=True)


def mask_of(rgb):
    a = np.asarray(rgb).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    grey = (abs(r - g) < 14) & (abs(g - b) < 14) & (r > 95) & (r < 150)
    fg = ~grey
    # keep only regions that touch real content: fill holes so dark-grey details inside survive
    fg = ndimage.binary_opening(fg, iterations=1)
    lab, n = ndimage.label(fg)
    if n:
        sizes = ndimage.sum(fg, lab, range(1, n + 1))
        keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > 400])
        fg = ndimage.binary_fill_holes(keep)
    return fg


def cut(sheet, box):
    """Crop a box and return an RGBA image with the grey background removed, trimmed to content."""
    rgb = sheet.crop(box)
    m = mask_of(rgb)
    rgba = rgb.convert("RGBA")
    alpha = Image.fromarray((m * 255).astype("uint8"))
    rgba.putalpha(alpha)
    bb = rgba.getbbox()
    return rgba.crop(bb), (box[0] + bb[0], box[1] + bb[1])


def combine(sheet, boxes):
    """Cut several pieces and keep their relative sheet positions in one image."""
    parts = [cut(sheet, b) for b in boxes]
    x0 = min(p[1][0] for p in parts); y0 = min(p[1][1] for p in parts)
    x1 = max(p[1][0] + p[0].width for p in parts); y1 = max(p[1][1] + p[0].height for p in parts)
    img = Image.new("RGBA", (x1 - x0, y1 - y0))
    for im, (x, y) in parts:
        img.alpha_composite(im, (x - x0, y - y0))
    return clean_thin(img)


def clean_thin(img, r=11):
    """Drop thin stray lines (e.g. backpack straps) that stick out of a piece of clothing."""
    a = np.asarray(img.split()[3]) > 0
    core = ndimage.binary_opening(a, structure=np.ones((r, r)))
    keep = ndimage.binary_dilation(core, iterations=r) & a
    img.putalpha(Image.fromarray((keep * 255).astype("uint8")))
    return img


def row_extent(alpha, y):
    xs = np.where(alpha[y] > 0)[0]
    return (xs.min(), xs.max()) if len(xs) else None


def runs(row):
    """(start, end) of every horizontal run of True pixels in a row."""
    xs = np.flatnonzero(np.diff(np.concatenate([[0], row.astype(int), [0]])))
    return list(zip(xs[::2], xs[1::2]))


def landmarks(b, neck):
    """Body measurements on the canvas: chest width/centre, waist, crotch, ankle, feet."""
    feet = np.where(b.any(axis=1))[0].max()
    H = feet - neck
    chest = neck + int(H * 0.22)
    l, r = row_extent(b, chest)
    cx = (l + r) // 2
    foot_row = feet - int(H * 0.035)
    feet_runs = sorted(sorted(runs(b[foot_row]), key=lambda r: r[1] - r[0], reverse=True)[:2])
    return dict(neck=neck, feet=feet, H=H, chest_l=l, chest_r=r, cx=cx, feet_runs=feet_runs,
                waist=neck + int(H * 0.5), ankle=feet - int(H * 0.075))


def place(layer, piece, x, y, w, h):
    piece = piece.resize((max(1, int(w)), max(1, int(h))), Image.NEAREST)
    layer.alpha_composite(piece, (int(x), int(y)))


def pieces_from(sheet, box):
    """Cut a region and return its biggest separate pieces (left to right)."""
    rgb = sheet.crop(box)
    fg = mask_of(rgb)
    lab, n = ndimage.label(fg)
    objs = sorted(((ndimage.sum(fg, lab, i + 1), sl, i + 1) for i, sl in enumerate(ndimage.find_objects(lab))), key=lambda t: -t[0])[:2]
    out = []
    for _, sl, i in sorted(objs, key=lambda t: t[1][1].start):
        im = rgb.crop((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop)).convert("RGBA")
        m = (lab[sl] == i)
        im.putalpha(Image.fromarray((m * 255).astype("uint8")))
        out.append(im)
    return out


def fit_outfit(sheet, boxes, L, canvas, shoes=None):
    """Dress the body. One box = one-piece outfit; two boxes = top + bottom.
    Everything uses one horizontal scale (chest width) so proportions match the sheet;
    pieces are stretched vertically to reach the waist / ankles. Optional shoes go on the feet."""
    L = dict(L)
    layer = Image.new("RGBA", canvas)
    chest_w = (L["chest_r"] - L["chest_l"]) * 1.08
    end = L["ankle"] if shoes else L["feet"]
    P = PAD
    top_y = L["neck"] - int(L["H"] * 0.04)
    if len(boxes) == 2:
        top = clean_thin(cut(sheet, boxes[0])[0]); bot = clean_thin(cut(sheet, boxes[1])[0])
        sx = chest_w / top.width
        th = top.height * sx
        hem = top_y + th
        pants_top = hem - th * 0.14              # trousers tucked under the hem
        L["waist"] = int(hem - th * 0.05)
        place(layer, bot, L["cx"] - bot.width * sx / 2 + P, pants_top + P, bot.width * sx, end - pants_top)
        place(layer, top, L["cx"] - chest_w / 2 + P, top_y + P, chest_w, th)
    else:
        one = combine(sheet, boxes)
        sx = chest_w / one.width
        sy = max(min((end - top_y) / one.height, sx * 1.35), sx * 0.8)
        place(layer, one, L["cx"] - chest_w / 2 + P, top_y + P, chest_w, one.height * sy)
    if shoes:
        pair = pieces_from(*shoes)
        for (x0, x1), shoe in zip(L["feet_runs"], pair):
            w = (x1 - x0) * 1.12
            h = shoe.height * w / shoe.width
            cx = (x0 + x1) / 2
            place(layer, shoe, cx - w / 2 + P, L["feet"] + P - h + 4, w, h)
    return layer, L


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    meta = {}
    for m, s in SPEC.items():
        sheet = Image.open(SHEETS / f"member{m}.jpg").convert("RGB")
        d = OUT / f"member{m}"; d.mkdir(exist_ok=True)
        for f in d.glob("*.png"):
            f.unlink()

        bx = s["body"]
        body_rgba = sheet.crop(bx).convert("RGBA")
        bmask = mask_of(sheet.crop(bx))
        body_rgba.putalpha(Image.fromarray((bmask * 255).astype("uint8")))
        bw, bh = body_rgba.size
        canvas = (bw + 2 * PAD, bh + 2 * PAD)
        neck = s["neck"] - bx[1]
        alpha = np.asarray(body_rgba.split()[3])

        # head = everything above the neck line (+ a few px so it overlaps the collar)
        head = Image.new("RGBA", canvas)
        head.alpha_composite(body_rgba.crop((0, 0, bw, neck + 10)), (PAD, PAD))
        save(head, d / "head.png")
        hb = head.getbbox()  # head box on canvas

        # body below the neck
        below = Image.new("RGBA", canvas)
        below.alpha_composite(body_rgba.crop((0, neck - 6, bw, bh)), (PAD, PAD + neck - 6))

        global BODY_ALPHA
        BODY_ALPHA = np.asarray(below.split()[3]) > 0
        L = landmarks(BODY_ALPHA[PAD:, PAD:], neck)

        def body_for(layer, name, L, covered=False):
            """Show only the skin the clothes don't cover: arms, hands, (bare legs under a dress).
            Leg skin peeking beside trousers and feet under shoes are hidden."""
            b = BODY_ALPHA
            o = np.asarray(layer.split()[3]) > 0
            free = b & ~o
            if covered:
                out = below.copy()
                vis = b & o
                vis[: L["neck"] + PAD + int(L["H"] * 0.08)] |= b[: L["neck"] + PAD + int(L["H"] * 0.08)]  # neck
                out.putalpha(Image.fromarray((vis * np.asarray(below.split()[3])).astype("uint8")))
                return save(out, d / name)
            keep = ndimage.binary_opening(free, structure=np.ones((35, 35)))  # hands / forearms are wider than arm slivers
            keep = ndimage.binary_dilation(keep, iterations=4) & free
            # below the waist, skin within the clothes' width (+ margin) belongs to legs -> hide it,
            # unless the outfit leaves the legs bare (dress): then only the feet go
            wy = L["waist"] + PAD
            bare_legs = not (o[L["ankle"] + PAD - 4].sum() > 0 and len(runs(o[L["ankle"] + PAD - 4])) >= 2)
            for y in range(wy, canvas[1]):
                if y >= L["ankle"] + PAD:      # feet: always covered by shoes
                    keep[y] = False; continue
                if bare_legs:
                    continue
                if y >= L["neck"] + PAD + int(L["H"] * s.get("hands_end", 0.72)):  # below the hands: only legs live here
                    keep[y] = False; continue
                xs = np.flatnonzero(o[y])
                if len(xs):
                    keep[y, max(0, xs.min() - 24):xs.max() + 24] = False
            skin = ndimage.binary_opening(keep & free, structure=np.ones((25, 25)))  # slivers left by the cuts
            keep = (ndimage.binary_dilation(skin, iterations=3) & keep & free)
            keep |= b & o  # under the clothes (hidden anyway, avoids holes at edges)
            # drop leftover crumbs
            lab, n = ndimage.label(keep & free)
            for i, sl in enumerate(ndimage.find_objects(lab), 1):
                if (lab[sl] == i).sum() < 600:
                    keep[sl][lab[sl] == i] = False
            out = below.copy()
            out.putalpha(Image.fromarray((keep * np.asarray(below.split()[3])).astype("uint8")))
            save(out, d / name)

        def shoes_for(kind):
            sh = s.get("shoes", {}).get(kind)
            if not sh: return None
            return (Image.open(SHEETS / f"member{sh[0]}.jpg").convert("RGB"), sh[1])

        of, Lo = fit_outfit(sheet, s["outfit"], L, canvas, shoes_for("outfit"))
        for e in s.get("erase", []):  # hand-picked stray pixels (canvas coordinates)
            of.paste((0, 0, 0, 0), e)
        save(of, d / "outfit.png"); body_for(of, "body.png", Lo)
        sp, Ls = fit_outfit(sheet, s["special"], L, canvas, shoes_for("special"))
        if s.get("special_head"):
            piece, _ = cut(sheet, s["special_head"])
            k = (hb[2] - hb[0]) * 0.75 / piece.width
            piece = piece.resize((int(piece.width * k), int(piece.height * k)), Image.NEAREST)
            sp.alpha_composite(piece, (int((hb[0] + hb[2]) / 2 - piece.width / 2), hb[1] - piece.height // 3))
        save(sp, d / "special.png"); body_for(sp, "body-special.png", Ls, (m, "special") in COVERED)

        # expression heads: scale to the neutral head width, chin on the same line
        for i, fb in enumerate(s["faces"], 1):
            face, _ = cut(sheet, fb)
            k = (hb[2] - hb[0]) / face.width * s.get("face_scale", 0.98)
            face = face.resize((int(face.width * k), int(face.height * k)), Image.NEAREST)
            if s.get("face_from"):  # keep the neutral hair: only paste the lower face
                cut_y = int(face.height * s["face_from"])
                face = face.crop((0, cut_y, face.width, face.height))
            lay = head.copy() if s.get("face_from") else Image.new("RGBA", canvas)
            x = int((hb[0] + hb[2]) / 2 - face.width / 2)
            y = hb[3] - face.height
            lay.alpha_composite(face, (x, max(0, y)))
            save(lay, d / f"face{i}.png")

        for name, eb in s["extras"].items():
            piece, _ = cut(sheet, eb)
            save(piece, d / f"extra-{name}.png")

        k = SCALE
        meta[m] = {"w": round(canvas[0] * k), "h": round(canvas[1] * k), "faces": len(s["faces"]),
                   "extras": list(s["extras"].keys()),
                   "head": {"x": round(hb[0] * k), "y": round(hb[1] * k), "w": round((hb[2] - hb[0]) * k), "h": round((hb[3] - hb[1]) * k)},
                   "neck": round((neck + PAD) * k)}
        print("rig", m, canvas)
    (OUT / "rigs.json").write_text(json.dumps(meta, indent=1))
    (ROOT / "js" / "rigs.js").write_text("window.RIGS = " + json.dumps(meta) + ";\n")


if __name__ == "__main__":
    main()
