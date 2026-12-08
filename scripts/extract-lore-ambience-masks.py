#!/usr/bin/env python3
"""LORE-LAND-AMBIENCE-001 — reproducible effect masks.

Each mask = (hand-placed effect region, softly feathered)
          x (colour selector: only the pixels that really are water / crystal / lamp light)
          x (the artwork's own PNG alpha).
So no effect can reach rock, vegetation or transparent background.

Deterministic: same Pillow + same artwork -> byte-identical masks.
Usage:  python3 scripts/extract-lore-ambience-masks.py          (write masks + manifest)
        python3 scripts/extract-lore-ambience-masks.py --check  (verify, exit 1 on drift)
Artwork files are only read, never written.
"""
import hashlib, io, json, sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / "ui/assets/tobyworld"
OUT = ART / "ambience"
SIZE = 1254
MASK_SIZE = 627  # hero renders <= 430 css px; half resolution is ample

# Regions in source pixels: ("e", cx, cy, rx, ry) ellipse, ("r", x0, y0, x1, y1) rounded box.
REGIONS = {
    "imagined-lore-world-03-cutout.png": {
        "water": [("r", 560, 900, 720, 1200), ("e", 625, 925, 120, 32)],
        "crystal": [("e", 640, 810, 95, 70), ("e", 985, 835, 20, 34), ("e", 380, 950, 22, 34),
                    ("e", 300, 950, 22, 38), ("e", 885, 1042, 22, 38)],
        "lantern": [("e", 765, 270, 22, 26), ("e", 612, 420, 18, 22), ("e", 930, 455, 20, 24),
                    ("e", 527, 535, 20, 24), ("e", 98, 597, 16, 18), ("e", 790, 865, 18, 22),
                    ("e", 940, 300, 40, 30)],
    },
    "imagined-lore-land-890.png": {
        "water": [("r", 200, 590, 270, 910), ("r", 1112, 525, 1180, 790)],
        "crystal": [("e", 598, 800, 115, 80)],  # the red sigil itself
        "lantern": [("e", 220, 345, 22, 30), ("e", 1150, 190, 22, 30), ("e", 1192, 680, 22, 30),
                    ("e", 170, 870, 22, 30), ("e", 942, 1018, 22, 30)],
    },
    "imagined-lore-land-715.png": {
        "water": [("r", 225, 690, 375, 1150), ("r", 1055, 440, 1150, 660), ("r", 945, 760, 1105, 1085),
                  ("e", 270, 665, 70, 30)],
        "crystal": [("e", 680, 905, 55, 55), ("e", 430, 960, 18, 30), ("e", 868, 1000, 18, 30)],
        "lantern": [("e", 310, 545, 18, 24), ("e", 472, 590, 18, 24), ("e", 1017, 330, 18, 24),
                    ("e", 730, 245, 18, 18), ("e", 915, 330, 20, 26)],
    },
    "imagined-lore-land-717.png": {
        "water": [("r", 265, 560, 375, 1140)],
        "crystal": [("e", 680, 840, 85, 72), ("e", 870, 505, 40, 48)],
    },
}


def selector(kind, r, g, b):
    mx, mn = max(r, g, b), min(r, g, b)
    if kind == "water":  # cyan/blue water or white foam, never brown rock or green moss
        if b >= 150 and b >= r + 25 and b >= g - 20:
            return 255
        if mn >= 200 and mx - mn <= 40:
            return 200
        return 0
    if kind == "crystal":  # saturated, luminous gem pixels (blue, green or red)
        return 255 if mx >= 150 and mx - mn >= 70 else 0
    if kind == "lantern":  # warm lamp light
        return 255 if r >= 210 and g >= 150 and b <= 150 and r - b >= 90 else 0
    raise ValueError(kind)


def region_mask(shapes):
    m = Image.new("L", (SIZE, SIZE), 0)
    d = ImageDraw.Draw(m)
    for s in shapes:
        if s[0] == "e":
            _, cx, cy, rx, ry = s
            d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=255)
        else:
            _, x0, y0, x1, y1 = s
            d.rounded_rectangle([x0, y0, x1, y1], radius=min(x1 - x0, y1 - y0) // 3, fill=255)
    return m.filter(ImageFilter.GaussianBlur(10))  # soft feathered edge


def build(name, kind, shapes):
    art = Image.open(ART / name).convert("RGBA")
    alpha = art.getchannel("A")
    rgb = art.convert("RGB")
    r, g, b = (bytes(c.tobytes()) for c in rgb.split())
    sel = Image.frombytes("L", (SIZE, SIZE), bytes(selector(kind, *p) for p in zip(r, g, b)))
    sel = sel.filter(ImageFilter.GaussianBlur(1.5))
    m = ImageChops.multiply(ImageChops.multiply(region_mask(shapes), sel), alpha)
    small = m.resize((MASK_SIZE, MASK_SIZE), Image.LANCZOS)
    # Final hard guarantee: zero wherever the artwork is fully transparent.
    a_small = alpha.resize((MASK_SIZE, MASK_SIZE), Image.BOX)
    small = ImageChops.multiply(small, a_small.point(lambda v: 255 if v > 0 else 0))
    out = Image.new("LA", small.size, 255)
    out.putalpha(small)
    buf = io.BytesIO()
    out.save(buf, format="PNG", optimize=True)
    return buf.getvalue()


def main():
    check = "--check" in sys.argv
    manifest = {"version": 1, "maskSize": MASK_SIZE, "artwork": {}, "masks": {}}
    drift = []
    OUT.mkdir(exist_ok=True)
    for name, kinds in REGIONS.items():
        manifest["artwork"][name] = hashlib.sha256((ART / name).read_bytes()).hexdigest()
        for kind, shapes in kinds.items():
            stem = name.removesuffix(".png").replace("imagined-", "")
            fname = f"{stem}.{kind}.png"
            data = build(name, kind, shapes)
            manifest["masks"][fname] = hashlib.sha256(data).hexdigest()
            p = OUT / fname
            if check:
                if not p.exists() or p.read_bytes() != data:
                    drift.append(fname)
            else:
                p.write_bytes(data)
    text = json.dumps(manifest, indent=2, sort_keys=True) + "\n"
    mp = OUT / "manifest.json"
    if check:
        if not mp.exists() or mp.read_text() != text:
            drift.append("manifest.json")
        print("drift: " + ", ".join(drift) if drift else "masks reproducible: OK")
        sys.exit(1 if drift else 0)
    mp.write_text(text)
    print(f"wrote {len(manifest['masks'])} masks")


if __name__ == "__main__":
    main()
