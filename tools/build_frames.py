"""Cut the frame-animation sheets into one PNG strip per animation.

Sheets live in assets/frames/sheets/ (team.jpg, dumbbell.jpg). Each sheet has 7 rows
(idle, walk, run, jump, attack, hit, victory) and 6 character groups per row.
Output: assets/frames/<sheet>/c<column>-<row>.png  (frames side by side, equal cells,
        all frames of a strip share one baseline so jumps keep their height)
        js/frames.js  (cell sizes + frame counts for the browser)

Run from the app folder:  python tools/build_frames.py   (Pillow, numpy, scipy)
If you replace the sheets with bigger versions of the same layout, just run it again.
"""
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


def fg_mask(rgb):
    a = np.asarray(rgb).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    grey = (abs(r - g) < 16) & (abs(g - b) < 16) & (r > 105) & (r < 170)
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
    grey = (abs(r - g) < 18) & (abs(g - bb) < 18) & (r > 100) & (r < 175)
    lab, _ = ndimage.label(grey)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(edge))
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


def main():
    meta = {}
    for sheet in sorted(SRC.glob("*.jp*g")) + sorted(SRC.glob("*.png")):
        name = sheet.stem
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
