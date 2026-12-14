"""Cut the frame-animation sheets into one PNG strip per animation.

Sheets live in assets/frames/sheets/ (team.jpg, dumbbell.jpg). Each sheet has 7 rows
(idle, walk, run, jump, attack, hit, victory) and 6 character groups per row.
Output: assets/frames/<sheet>/c<column>-<row>.png  (frames side by side, equal cells,
        all frames of a strip share one baseline so jumps keep their height)
        js/frames.js  (cell sizes + frame counts for the browser)

Run from the app folder:  python tools/build_frames.py   (Pillow, numpy, scipy)
If you replace the sheets with bigger versions of the same layout, just run it again.

Member grid sheets (made with Gemini, no text, flat grey background, frames not touching):
  memberN-walk.jpg    3x3: row 1 idle (3 frames), rows 2-3 walk cycle (6)
  memberN-jump.jpg    3x2: jump (crouch, take-off, rising, top, falling, landing)
  memberN-emotes.jpg  3x2: wave, thumbs up, surprised, thinking, clap, cheer
  memberN-talk.jpg    3x2: talking gestures    memberN-wait.jpg 3x3: look around / phone / stretch
  memberN-react.jpg   3x2: facepalm, shrug, point, proud nod, laugh, sad
Output: assets/frames/memberN/{idle,walk,jump,emote,...}.png, all scaled to one standing height (STAND px),
so a member is the same size in every animation. Optional later: memberN-run.jpg (3x2), memberN-special.jpg (3x3).
Older 5-row one-character sheets are kept in sheets/old/ and are not read any more.
"""
import re
from pathlib import Path
import json
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "frames" / "sheets"
OUT = ROOT / "assets" / "frames"
ROWS = ["idle", "walk", "run", "jump", "attack", "hit", "victory"]
SKIP_ROWS = {"run", "attack"}  # sprites overlap / mixed characters on these rows
SOLO_ROWS = ["idle", "walk", "run", "jump", "emote"]  # one-character sheets (memberN.jpg)


def bg_level(a):
    """The sheet's background grey, read from the picture border (Gemini's greys vary from ~100 to ~140)."""
    edge = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])[..., 0]
    return float(np.median(edge))


def fg_mask(rgb):
    a = np.asarray(rgb).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    lv = bg_level(a)
    grey = (abs(r - g) < 16) & (abs(g - b) < 16) & (r > min(105, lv - 25)) & (r < max(170, lv + 35))
    return ndimage.binary_opening(~grey, iterations=1)


def detect(img):
    fg = fg_mask(img)
    scale = img.height / 1530
    lab, _ = ndimage.label(ndimage.binary_dilation(fg, iterations=4))
    boxes = []
    for sl in ndimage.find_objects(lab):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if h > 45 * scale and w > 25 * scale:
            boxes.append([sl[1].start, sl[0].start, sl[1].stop, sl[0].stop])
    return boxes, fg, scale


def group_rows(boxes, scale):
    boxes = sorted(boxes, key=lambda b: (b[1] + b[3]) / 2)
    rows, cur = [], [boxes[0]]
    for b in boxes[1:]:
        if (b[1] + b[3]) / 2 - (cur[-1][1] + cur[-1][3]) / 2 > 70 * scale:
            rows.append(cur); cur = [b]
        else:
            cur.append(b)
    rows.append(cur)
    return rows


# column boundaries (as a fraction of sheet width): the 6 character groups per row
COLS = [0, 0.1728, 0.3364, 0.5018, 0.6618, 0.8254, 1.0]


def group_cols(row, width):
    """Assign each sprite to one of the 6 groups by its center x."""
    groups = [[] for _ in range(6)]
    for b in sorted(row, key=lambda b: b[0]):
        cx = (b[0] + b[2]) / 2 / width
        for i in range(6):
            if COLS[i] <= cx < COLS[i + 1]:
                groups[i].append(b); break
    return groups


def frame_mask(img, b):
    """Background = grey pixels connected to the frame border (outlines protect light clothes)."""
    a = np.asarray(img.crop(b)).astype(int)
    r, g, bb = a[..., 0], a[..., 1], a[..., 2]
    lv = bg_level(a)
    grey = (abs(r - g) < 18) & (abs(g - bb) < 18) & (r > min(100, lv - 28)) & (r < max(175, lv + 40))
    lab, _ = ndimage.label(grey)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
    # background trapped inside the figure (e.g. between an arm and the head): background grey, ringed by black outline
    tight = (abs(r - g) < 10) & (abs(g - bb) < 10) & (abs(r - lv) < 10) & ~bg
    hl, hn = ndimage.label(tight)
    dark = a.max(2) < 70
    for i, sl in enumerate(ndimage.find_objects(hl), 1):
        if sl is None:
            continue
        hole = hl[sl] == i
        if hole.sum() < 150:
            continue
        pad_sl = tuple(slice(max(0, x.start - 3), x.stop + 3) for x in sl)
        hole_p = hl[pad_sl] == i
        ring = ndimage.binary_dilation(hole_p, iterations=3) & ~hole_p
        if dark[pad_sl][ring].mean() > 0.6:
            bg[pad_sl] |= hole_p
    fg = ndimage.binary_opening(~bg, iterations=1)
    lab, n = ndimage.label(fg)
    if n > 1:  # drop crumbs and slivers of the neighbouring frame
        sizes = ndimage.sum(fg, lab, range(1, n + 1))
        keep = [i + 1 for i, sz in enumerate(sizes) if sz >= 0.06 * sizes.max()]
        fg = np.isin(lab, keep)
    return fg


def split_merged(frames, med_w):
    out = []
    for b in frames:
        w = b[2] - b[0]
        k = max(1, round(w / med_w)) if w > 1.45 * med_w else 1
        for j in range(k):
            out.append([b[0] + round(j * w / k), b[1], b[0] + round((j + 1) * w / k), b[3]])
    return out


def strip(img, frames, pad=6):
    base = max(b[3] for b in frames)  # shared baseline for the whole animation
    top = min(b[1] for b in frames)
    cw = max(b[2] - b[0] for b in frames) + 2 * pad
    ch = base - top + 2 * pad
    out = Image.new("RGBA", (cw * len(frames), ch))
    heights = []
    for i, b in enumerate(frames):
        m = frame_mask(img, b)
        piece = img.crop(b).convert("RGBA")
        piece.putalpha(Image.fromarray((m * 255).astype("uint8")))
        bb = piece.getbbox() or (0, 0, piece.width, piece.height)
        heights.append(bb[3] - bb[1])
        x = i * cw + (cw - piece.width) // 2
        out.alpha_composite(piece, (x, pad + (b[1] - top)))
    return out, {"n": len(frames), "w": cw, "h": ch, "pad": pad, "stand": int(np.median(heights))}


def solo(img, boxes, scale, name):
    """One character per sheet: drop the title (top 9%) and the row labels (left 15%), then cut 5 rows."""
    W, H = img.size
    boxes = [b for b in boxes if (b[0] + b[2]) / 2 > 0.15 * W and (b[1] + b[3]) / 2 > 0.09 * H and b[3] - b[1] > 0.08 * H]
    med_w = float(np.median([b[2] - b[0] for b in boxes]))
    rows = group_rows(boxes, scale)
    if len(rows) != len(SOLO_ROWS):
        print(f"! {name}: found {len(rows)} rows instead of {len(SOLO_ROWS)}, skipped"); return {}
    d = OUT / name; d.mkdir(parents=True, exist_ok=True)
    meta = {}
    for rname, row in zip(SOLO_ROWS, rows):
        frames = split_merged(sorted(row, key=lambda b: b[0]), med_w)
        s, info = strip(img, frames)
        s.save(d / f"{rname}.png", optimize=True)
        meta[rname] = info
        print(name, rname, len(frames))
    return meta


STAND = 420  # standing height of every member in the cut strips (px)
GRIDS = {  # picture -> rows, and which cells make which strip
    "walk": (3, {"idle": range(0, 3), "walk": range(3, 9)}),
    "jump": (2, {"jump": range(0, 6)}),
    "emotes": (2, {"emote": range(0, 6)}),
    "run": (2, {"run": range(0, 6)}),
    "talk": (2, {"talk": range(0, 6)}),
    "wait": (3, {"wait-look": range(0, 3), "wait-phone": range(3, 6), "wait-stretch": range(6, 9)}),
    "react": (2, {"react": range(0, 6)}),  # facepalm, shrug, point, proud nod, laugh, sad
    "voice": (2, {"voice": range(0, 6)}),  # listen, OK, point forward, thumb back, watch, reveal
    "time": (2, {"time-back": range(0, 3), "time-skip": range(3, 6)}),  # M4 only: pocket-watch rewind / time-skip poses
    "special": (3, {"special-idle": range(0, 3), "special-victory": range(3, 6), "special-pose": range(6, 9)}),
}


def grid_cells(img, rows, cols=3):
    """Every figure on a grid picture, merged per grid cell (sparkles etc. join their figure)."""
    boxes, _, _ = detect(img)
    W, H = img.size
    areas = [(b[2] - b[0]) * (b[3] - b[1]) for b in boxes]
    big = max(areas)
    cells = {}
    for b, a in zip(boxes, areas):
        if a < 0.08 * big:
            continue
        cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
        k = min(rows - 1, int(cy / H * rows)) * cols + min(cols - 1, int(cx / W * cols))
        c = cells.get(k)
        cells[k] = b if c is None else [min(c[0], b[0]), min(c[1], b[1]), max(c[2], b[2]), max(c[3], b[3])]
    return cells, H / rows


def cut_piece(img, b):
    m = frame_mask(img, b)
    piece = img.crop(b).convert("RGBA")
    piece.putalpha(Image.fromarray((m * 255).astype("uint8")))
    return piece


def member_grids(m, files):
    """Cut one member's grid pictures into strips that share one scale and keep each figure's height in its cell."""
    pics = {}
    for kind, f in files.items():
        img = Image.open(f).convert("RGB")
        rows, _ = GRIDS[kind]
        cells, ch = grid_cells(img, rows)
        if len(cells) != rows * 3:
            print(f"! member{m}-{kind}: found {len(cells)} figures instead of {rows * 3}, skipped"); continue
        pics[kind] = (img, cells, ch)
    if "walk" not in pics:
        return {}
    # pixels per standing figure on each picture: idle frames on the walk picture, standing emotes on the others
    hts = lambda kind, ks: sorted(pics[kind][1][k][3] - pics[kind][1][k][1] for k in ks)
    stand = {"walk": float(np.median(hts("walk", range(3))))}
    if "emotes" in pics:
        stand["emotes"] = float(hts("emotes", range(6))[1])  # 2nd lowest: thumbs/thinking/clap stand straight
    # pictures of standing figures: their standing height (frames where the arms stay below the head)
    for kind, ks in (("talk", range(6)), ("wait", range(6)), ("react", (0, 1, 3)), ("voice", range(6)), ("time", range(6))):
        if kind in pics:
            stand[kind] = float(np.median(hts(kind, ks)))
    if "special" in pics:
        stand["special"] = float(np.median(hts("special", range(3))))  # row 1 = standing idle in the costume
    def head_w(kind, ks, s):
        """median width of the hair/head band (8-20% of a standing height below the top of each figure)"""
        img, cells, _ = pics[kind]
        ws = []
        for i in ks:
            mk = frame_mask(img, cells[i])
            ys = np.where(mk.any(1))[0]
            band = mk[ys[0] + int(0.08 * s): ys[0] + int(0.20 * s)]
            xs = np.where(band.any(0))[0]
            ws.append(xs[-1] - xs[0] if len(xs) else 0)
        return float(np.median(ws))
    ref_hw = head_w("walk", range(3), stand["walk"]) / stand["walk"]
    for kind in pics:  # jump/run/special have no plain standing frame: scale them so the head is as big as in idle
        if kind not in stand:
            twin = next((k for k in ("emotes", "walk") if k in stand and pics[k][0].size == pics[kind][0].size), "walk")
            guess = stand[twin] * (pics[kind][2] / pics[twin][2] if twin == "walk" else 1)
            stand[kind] = head_w(kind, range(len(pics[kind][1])), guess) / ref_hw
            print(f"member{m}", kind, "head-size correction", round(stand[kind] / guess, 3))
    d = OUT / f"member{m}"; d.mkdir(parents=True, exist_ok=True)
    meta, pad = {}, 6
    for kind, (img, cells, ch) in pics.items():
        k = STAND / stand[kind]
        for strip_name, ks in GRIDS[kind][1].items():
            ks = list(ks)
            pieces = []
            for i in ks:
                b = cells[i]
                piece = cut_piece(img, b)
                piece = piece.resize((max(1, round(piece.width * k)), max(1, round(piece.height * k))), Image.LANCZOS)
                y_in_cell = (b[1] - (i // 3) * ch) * k  # keeps a jump's height inside its cell
                pieces.append((piece, y_in_cell))
            top = min(y for _, y in pieces)
            base = max(y + p.height for p, y in pieces)
            cw = max(p.width for p, _ in pieces) + 2 * pad
            chh = round(base - top) + 2 * pad
            out = Image.new("RGBA", (cw * len(pieces), chh))
            for j, (p, y) in enumerate(pieces):
                out.alpha_composite(p, (j * cw + (cw - p.width) // 2, pad + round(y - top)))
            out.save(d / f"{strip_name}.png", optimize=True)
            meta[strip_name] = {"n": len(pieces), "w": cw, "h": chh, "pad": pad, "stand": STAND}
        print(f"member{m}", kind, "scale", round(k, 3))
    return meta


def main():
    meta = {}
    members = {}
    for f in sorted(SRC.glob("member*.jp*g")) + sorted(SRC.glob("member*.png")):
        mt = re.fullmatch(r"member(\d+)-(\w+)", f.stem)
        if mt and mt.group(2) in GRIDS:
            members.setdefault(int(mt.group(1)), {})[mt.group(2)] = f
    for m, files in sorted(members.items()):
        meta[f"member{m}"] = member_grids(m, files)
    for sheet in sorted(SRC.glob("*.jp*g")) + sorted(SRC.glob("*.png")):
        name = sheet.stem
        if name.startswith("member"):
            continue
        img = Image.open(sheet).convert("RGB")
        boxes, fg, scale = detect(img)
        med_w = float(np.median([b[2] - b[0] for b in boxes]))
        rows = group_rows(boxes, scale)
        if len(rows) != 7:
            print(f"! {name}: found {len(rows)} rows instead of 7, skipped"); continue
        d = OUT / name; d.mkdir(parents=True, exist_ok=True)
        meta[name] = {}
        for ri, row in enumerate(rows):
            rname = ROWS[ri]
            if rname in SKIP_ROWS:
                continue
            for ci, grp in enumerate(group_cols(row, img.width), 1):
                if not grp:
                    continue
                grp = split_merged(grp, med_w)
                s, info = strip(img, grp)
                s.save(d / f"c{ci}-{rname}.png", optimize=True)
                meta[name][f"c{ci}-{rname}"] = info
            print(name, rname, [len(split_merged(g, med_w)) for g in group_cols(row, img.width)])
    (ROOT / "js" / "frames.js").write_text("window.FRAMEDATA = " + json.dumps(meta) + ";\n")


if __name__ == "__main__":
    main()
