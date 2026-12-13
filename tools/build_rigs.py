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
    # new sheet (Dec 2026): the base body is drawn already wearing the suit ("clothed"), so outfit 1 needs no fitting
    1: dict(body=(64, 228, 624, 1596), neck=682, clothed=True,
            outfit=[(1265, 256, 1794, 1140)], special=[(1863, 364, 2415, 1174)],
            face_scale=0.8, face_over=True, faces=[(1304, 1294, 1664, 1633), (1695, 1294, 2053, 1633), (2083, 1293, 2439, 1633)],
            extras={"watch": (746, 864, 879, 1398), "badge": (905, 905, 1204, 1278), "shades": (865, 1299, 1199, 1392)}),
    2: dict(body=(79, 263, 570, 1336), neck=600, fist=0.53,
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
            shoes={"outfit": (6, (640, 1330, 1160, 1520)), "special": (1, (700, 1430, 1200, 1600))},
            outfit=[(1219, 258, 1661, 638), (1247, 664, 1643, 1089)], special=[(1787, 470, 2245, 980)],
            special_head=(1893, 252, 2140, 425),
            faces=[],
            extras={"watch": (1826, 1291, 1931, 1480)}),
    6: dict(body=(80, 138, 583, 1094), neck=543, shoes={"outfit": (6, (640, 1330, 1160, 1520))},
            outfit=[(1193, 223, 1690, 640), (1256, 647, 1650, 1071)], special=[(1741, 408, 2279, 1104)],
            face_scale=0.72, face_from=0.4, faces=[(1235, 1223, 1565, 1533), (1600, 1223, 1932, 1533), (1966, 1223, 2296, 1533)],
            extras={"sword": (702, 741, 830, 1280), "shield": (855, 856, 1132, 1201)}),
}

# outfits whose (long) sleeves are anchored to the wrists so the hands come out of the cuffs.
# Short sleeves (rolled shirt, maid dress) and outfits with their own hands keep the plain chest-width fit.
ANCHOR = {(4, "outfit"), (5, "outfit"), (6, "outfit")}
# outfits whose forearms / hands are slid sideways to hang from the sleeve openings
MOVE_ARMS = ANCHOR | {(3, "outfit"), (5, "special")}

# outfits that already have their own hands / arms / legs drawn in: the body is hidden completely
COVERED = {(1, "special"), (2, "special"), (3, "special"), (4, "special"), (6, "special")}

PAD = 40  # transparent margin around the canvas
SCALE = 0.5  # export size (all layers scaled the same, so they stay aligned)


def save(img, path, specks=60):
    """Scale down and save. Tiny detached specks (stray pixels from cutting / scaling) are removed."""
    img = img.resize((round(img.width * SCALE), round(img.height * SCALE)), Image.LANCZOS)
    if specks and not path.name.startswith(("head", "face", "extra")):
        al = np.asarray(img.split()[3]).copy()
        lab, n = ndimage.label(al > 40)
        if n:
            sz = ndimage.sum(al > 40, lab, range(1, n + 1))
            objs = ndimage.find_objects(lab)
            thin = lambda sl: min(sl[0].stop - sl[0].start, sl[1].stop - sl[1].start) <= 8
            small = np.isin(lab, [i + 1 for i, z in enumerate(sz) if z < specks or (z < 400 and thin(objs[i]))]) | ((al <= 40) & (ndimage.binary_dilation(lab > 0, iterations=1) == 0))
            al[small] = 0
            img.putalpha(Image.fromarray(al))
    img.save(path, optimize=True)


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
    # fists: the widest point of each arm between 30% and 68% of the body height
    fists = []
    for side in (0, 1):
        best = None
        for y in range(neck + int(H * 0.3), neck + int(H * 0.68)):
            xs = np.flatnonzero(b[y])
            if not len(xs): continue
            v = xs.min() if side == 0 else -xs.max()
            if best is None or v < best[0]: best = (v, y)
        fists.append(best[1])
    return dict(neck=neck, feet=feet, H=H, chest_l=l, chest_r=r, cx=cx, feet_runs=feet_runs, fists=fists,
                waist=neck + int(H * 0.5), ankle=feet - int(H * 0.075))


def cuff_row(a):
    """Row where the sleeves end on a garment piece: the outer edge jumps inward (sleeve -> body of the garment)."""
    h, w = a.shape
    lx = np.array([np.flatnonzero(r).min() if r.any() else w for r in a])
    rx = np.array([np.flatnonzero(r).max() if r.any() else -1 for r in a])
    res = []
    for e, sign in ((lx, 1), (rx, -1)):
        c = h - 1
        for y in range(int(h * 0.25), h - 1):
            if sign * (e[y + 1] - e[y]) > w * 0.04: c = y; break
        res.append(c)
    c = min(res)
    return c, lx[c], rx[c]


def place_split(layer, piece, x, y, w, c, h1, h2):
    """Place a piece whose rows [0, c) are stretched to h1 and rows [c, end) to h2 (cuff anchored)."""
    a = piece.crop((0, 0, piece.width, c)); b = piece.crop((0, c, piece.width, piece.height))
    place(layer, a, x, y, w, h1)
    if b.height and h2 >= 1: place(layer, b, x, y + int(h1), w, h2)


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


def fit_outfit(sheet, boxes, L, canvas, shoes=None, anchor=False):
    """Dress the body. One box = one-piece outfit; two boxes = top + bottom.
    Everything uses one horizontal scale (chest width) so proportions match the sheet;
    pieces are stretched vertically to reach the waist / ankles. Optional shoes go on the feet."""
    L = dict(L)
    layer = Image.new("RGBA", canvas)
    chest_w = (L["chest_r"] - L["chest_l"]) * 1.08
    end = L["ankle"] if shoes else L["feet"]
    P = PAD
    top_y = L["neck"] - int(L["H"] * 0.04)
    if anchor:
        # sleeves end exactly at the wrists: cuff row -> wrist row, sleeve outer edges -> wrist outer edges (+ margin)
        H = L["H"]; b = BODY_ALPHA[PAD:, PAD:]
        wrist = int(sum(L["fists"]) / 2 - H * 0.055)
        top = clean_thin(cut(sheet, boxes[0])[0]) if len(boxes) == 2 else combine(sheet, boxes)
        c, sl, sr = cuff_row(np.asarray(top.split()[3]) > 0)
        sx = chest_w / top.width                  # same width as the plain fit: only the sleeve length is anchored
        x0 = L["cx"] - chest_w / 2
        h1 = wrist - top_y
        if len(boxes) == 2:
            bot = clean_thin(cut(sheet, boxes[1])[0])
            th = top.height * h1 / c
            hem = top_y + th
            pants_top = hem - th * 0.14
            L["waist"] = int(hem - th * 0.05)
            bw = bot.width * chest_w / top.width        # trousers keep the chest-width proportion
            place(layer, bot, L["cx"] - bw / 2 + P, pants_top + P, bw, end - pants_top)
            place_split(layer, top, x0 + P, top_y + P, top.width * sx, c, h1, th - h1)
        else:
            place_split(layer, top, x0 + P, top_y + P, top.width * sx, c, h1, end - wrist)
            L["waist"] = wrist
        sleeve_end = wrist
    elif len(boxes) == 2:
        top = clean_thin(cut(sheet, boxes[0])[0]); bot = clean_thin(cut(sheet, boxes[1])[0])
        sx = chest_w / top.width
        th = top.height * sx
        hem = top_y + th
        pants_top = hem - th * 0.14              # trousers tucked under the hem
        L["waist"] = int(hem - th * 0.05)
        place(layer, bot, L["cx"] - bot.width * sx / 2 + P, pants_top + P, bot.width * sx, end - pants_top)
        place(layer, top, L["cx"] - chest_w / 2 + P, top_y + P, chest_w, th)
        sleeve_end = int(top_y + cuff_row(np.asarray(top.split()[3]) > 0)[0] * th / top.height)
    else:
        one = combine(sheet, boxes)
        sx = chest_w / one.width
        sy = max(min((end - top_y) / one.height, sx * 1.35), sx * 0.8)
        place(layer, one, L["cx"] - chest_w / 2 + P, top_y + P, chest_w, one.height * sy)
        sleeve_end = int(top_y + cuff_row(np.asarray(one.split()[3]) > 0)[0] * sy)
    # centre of each sleeve opening, just above where the sleeve ends (canvas coords): arms are moved under these
    o = np.asarray(layer.split()[3]) > 0
    xs = np.flatnonzero(o[sleeve_end + P - 3])
    inset = L["H"] * 0.065                        # half a sleeve opening, measured in from the garment's outer edge
    L["cuffs"] = [xs.min() + inset, xs.max() - inset] if len(xs) else None
    L["sleeve_end"] = sleeve_end
    if shoes:
        pair = pieces_from(*shoes)
        legs = L["feet_runs"]
        o = np.asarray(layer.split()[3]) > 0
        r = sorted(sorted(runs(o[end + P - 3]), key=lambda t: t[1] - t[0], reverse=True)[:2])
        fw = min(x1 - x0 for x0, x1 in L["feet_runs"])
        if len(r) == 2 and all(0.7 * fw < t[1] - t[0] < 2.5 * fw for t in r):   # trousers reach the ankles: shoes under the trouser legs
            legs = [(x0 - P, x1 - P) for x0, x1 in r]
        fw = sum(x1 - x0 for x0, x1 in L["feet_runs"]) / 2
        for (x0, x1), shoe in zip(legs, pair):
            w = fw * 1.12                          # both shoes the same size, centred under each leg
            h = shoe.height * w / shoe.width
            cx = (x0 + x1) / 2
            place(layer, shoe, cx - w / 2 + P, L["feet"] + P - h + 4, w, h)
    return layer, L


def make_icon(m=1):
    """Square app icon (browser tab / home screen) from a member's head: cropped to the head, centred on a round
    paper-coloured badge, so it is never squeezed. Writes assets/icon.png (256) and assets/icon-180.png."""
    head = Image.open(OUT / f"member{m}" / "head.png").convert("RGBA")
    head = head.crop(head.getbbox())
    S = 256
    icon = Image.new("RGBA", (S, S))
    from PIL import ImageDraw
    ImageDraw.Draw(icon).ellipse((4, 4, S - 5, S - 5), fill=(246, 236, 216, 255), outline=(232, 87, 46, 255), width=10)
    k = (S * 0.78) / max(head.size)
    head = head.resize((round(head.width * k), round(head.height * k)), Image.LANCZOS)
    icon.alpha_composite(head, ((S - head.width) // 2, (S - head.height) // 2 + 6))
    icon.save(ROOT / "assets" / "icon.png", optimize=True)
    icon.resize((180, 180), Image.LANCZOS).save(ROOT / "assets" / "icon-180.png", optimize=True)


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
        if s.get("fist"):
            L["fists"] = [neck + int(L["H"] * s["fist"])] * 2

        def body_for(layer, name, L, covered=False, move_arms=False):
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
            # hand zones: from the wrist to below the fist, on the outer side of each arm (never hidden as "leg")
            hands = np.zeros_like(b)
            H = L["H"]
            for side, fy in enumerate(L["fists"]):
                y0, y1 = fy + PAD - int(H * 0.07), fy + PAD + int(H * 0.11)
                xs = np.flatnonzero(b[fy + PAD])
                if side == 0: hands[y0:y1, max(0, xs.min() - 16): xs.min() + int(H * 0.15)] = True
                else: hands[y0:y1, xs.max() - int(H * 0.15): xs.max() + 16] = True
            wy = L["waist"] + PAD
            bare_legs = not (o[L["ankle"] + PAD - 4].sum() > 0 and len(runs(o[L["ankle"] + PAD - 4])) >= 2)
            for y in range(wy, canvas[1]):
                if y >= L["ankle"] + PAD:      # feet: always covered by shoes
                    keep[y] = False; continue
                if bare_legs:
                    continue
                if y >= L["neck"] + PAD + int(L["H"] * s.get("hands_end", 0.72)):  # below the hands: only legs live here
                    keep[y] &= hands[y]; continue
                xs = np.flatnonzero(o[y])
                if len(xs):
                    keep[y, max(0, xs.min() - 24):xs.max() + 24] = keep[y, max(0, xs.min() - 24):xs.max() + 24] & hands[y, max(0, xs.min() - 24):xs.max() + 24]
            skin = ndimage.binary_opening(keep & free, structure=np.ones((25, 25)))  # slivers left by the cuts
            keep = (ndimage.binary_dilation(skin, iterations=3) & keep & free)
            keep |= b & o  # under the clothes (hidden anyway, avoids holes at edges)
            # drop leftover crumbs
            lab, n = ndimage.label(keep & free)
            for i, sl in enumerate(ndimage.find_objects(lab), 1):
                if (lab[sl] == i).sum() < 600:
                    keep[sl][lab[sl] == i] = False
            ba = np.asarray(below.split()[3])
            if L.get("cuffs") and move_arms:
                # cut each hand out (outer zone, wrist down) and slide it sideways so it hangs from its cuff
                moved = []
                for side, fy in enumerate(L["fists"]):
                    zone = np.zeros_like(b)
                    y0, y1 = L["sleeve_end"] + PAD - int(H * 0.04), fy + PAD + int(H * 0.11)
                    for y in range(y0 - 20, y1 + 20):   # follow the arm's outer edge row by row (arms slant)
                        xs = np.flatnonzero(b[y])
                        if not len(xs): continue
                        if side == 0: zone[y, max(0, xs.min() - 16): xs.min() + int(H * 0.15)] = True
                        else: zone[y, xs.max() - int(H * 0.15): xs.max() + 16] = True
                    hand = zone & b & keep
                    hand[: y0] = False
                    hand = ndimage.binary_opening(hand, structure=np.ones((5, 5)))
                    if not hand.any(): continue
                    top_rows = [y for y in range(y0, y1) if hand[y].any()][:12]
                    hx = np.mean([np.flatnonzero(hand[y]).mean() for y in top_rows])
                    moved.append((hand, int(round(L["cuffs"][side] - hx))))
                    keep &= ~zone
                out = below.copy(); out.putalpha(Image.fromarray((keep * ba).astype("uint8")))
                for hand, dx in moved:
                    pc = below.copy(); pc.putalpha(Image.fromarray((hand * ba).astype("uint8")))
                    out.alpha_composite(pc, (dx, 0))
                # drop specks the cuts left behind (bits of outline that are not under the clothes)
                al = np.asarray(out.split()[3]) > 0
                al &= ndimage.binary_dilation(ndimage.binary_opening(al, structure=np.ones((9, 9))), iterations=5) | o  # thin outline slivers
                lab, n = ndimage.label(al & ~o)
                for i, sl in enumerate(ndimage.find_objects(lab), 1):
                    if (lab[sl] == i).sum() < 900:
                        al[sl][lab[sl] == i] = False
                out.putalpha(Image.fromarray((al * np.asarray(out.split()[3])).astype("uint8")))
                return save(out, d / name)
            out = below.copy()
            out.putalpha(Image.fromarray((keep * ba).astype("uint8")))
            save(out, d / name)

        def shoes_for(kind):
            sh = s.get("shoes", {}).get(kind)
            if not sh: return None
            return (Image.open(SHEETS / f"member{sh[0]}.jpg").convert("RGB"), sh[1])

        if s.get("clothed"):  # the base already wears outfit 1: empty outfit layer, the whole base is the body
            of, Lo = Image.new("RGBA", canvas), dict(L)
        else:
            of, Lo = fit_outfit(sheet, s["outfit"], L, canvas, shoes_for("outfit"), (m, "outfit") in ANCHOR)
        for e in s.get("erase", []):  # hand-picked stray pixels (canvas coordinates)
            of.paste((0, 0, 0, 0), e)
        save(of, d / "outfit.png")
        if s.get("clothed"): save(below, d / "body.png")
        else: body_for(of, "body.png", Lo, move_arms=(m, "outfit") in MOVE_ARMS)
        sp, Ls = fit_outfit(sheet, s["special"], L, canvas, shoes_for("special"), (m, "special") in ANCHOR)
        if s.get("special_head"):
            piece, _ = cut(sheet, s["special_head"])
            k = (hb[2] - hb[0]) * 0.75 / piece.width
            piece = piece.resize((int(piece.width * k), int(piece.height * k)), Image.NEAREST)
            sp.alpha_composite(piece, (int((hb[0] + hb[2]) / 2 - piece.width / 2), hb[1] - piece.height // 3))
        save(sp, d / "special.png"); body_for(sp, "body-special.png", Ls, (m, "special") in COVERED, (m, "special") in MOVE_ARMS)

        # expression heads: scale to the neutral head width, chin on the same line
        for i, fb in enumerate(s["faces"], 1):
            face, _ = cut(sheet, fb)
            k = (hb[2] - hb[0]) / face.width * s.get("face_scale", 0.98)
            face = face.resize((int(face.width * k), int(face.height * k)), Image.NEAREST)
            if s.get("face_from"):  # keep the neutral hair: only paste the lower face
                cut_y = int(face.height * s["face_from"])
                face = face.crop((0, cut_y, face.width, face.height))
            lay = head.copy() if (s.get("face_from") or s.get("face_over")) else Image.new("RGBA", canvas)
            x = int((hb[0] + hb[2]) / 2 - face.width / 2)
            y = hb[3] - face.height
            if s.get("face_over"):  # whole expression head (own hair) over the neutral head: clear the neutral face below the hair
                lay.paste((0, 0, 0, 0), (x + face.width // 6, max(0, y) + face.height // 3, x + face.width * 5 // 6 + 30, hb[3] + 1))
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
    make_icon(4)   # tab icon: member 4
    (OUT / "rigs.json").write_text(json.dumps(meta, indent=1))
    (ROOT / "js" / "rigs.js").write_text("window.RIGS = " + json.dumps(meta) + ";\n")


if __name__ == "__main__":
    main()
