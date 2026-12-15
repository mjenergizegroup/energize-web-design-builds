"""Brand assets from a supplied stacked logo (monogram above wordmark).

Usage:
  python3 brand_assets.py <logo.png> <out_dir> [--photo <wide photo>] [--split 0.6] [--prefix logo-practice]

Writes to out_dir:
  <prefix>.png             transparent, trimmed tight
  <prefix>-light.png       dark strokes recoloured ivory, for navy footers
  <prefix>-horizontal.png  monogram left + wordmark right, for the header
  site-icon.png            512x512 monogram on white (WordPress Site Icon / favicon)
  share.jpg                1200x630 crop of --photo (Open Graph / social share image)

Run WITHOUT `python3 -I`: isolated mode hides Pillow.
--split is where the monogram ends, as a fraction of the trimmed logo height (auto-detected if omitted).
"""
import argparse
import pathlib

from PIL import Image

IVORY = (246, 241, 234)


def tight(im):
    box = im.split()[3].point(lambda a: 255 if a > 8 else 0).getbbox()
    return im.crop(box) if box else im


def load_transparent(path):
    im = Image.open(path).convert("RGBA")
    # Many supplied logos are already transparent. Only knock out white if the corners are opaque.
    corners = [im.getpixel(p)[3] for p in [(0, 0), (im.width - 1, 0), (0, im.height - 1), (im.width - 1, im.height - 1)]]
    if min(corners) > 0:
        px = im.load()
        for y in range(im.height):
            for x in range(im.width):
                r, g, b, _ = px[x, y]
                a = 255 - min(r, g, b)
                if a < 12:
                    px[x, y] = (0, 0, 0, 0)
                else:  # un-premultiply against white so anti-aliased edges keep their true colour
                    k = a / 255
                    px[x, y] = tuple(round(255 - (255 - c) / k) for c in (r, g, b)) + (a,)
    return tight(im)


def find_split(im):
    # The largest fully transparent row gap separates the monogram from the wordmark
    a = im.split()[3]
    rows = [any(a.getpixel((x, y)) > 8 for x in range(0, im.width, 2)) for y in range(im.height)]
    gaps, start = [], None
    for y, filled in enumerate(rows):
        if not filled and start is None:
            start = y
        if filled and start is not None:
            gaps.append((y - start, start, y))
            start = None
    return max(gaps)[1] if gaps else int(im.height * 0.6)


def lighten(im):
    out = im.copy()
    px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            r, g, b, a = px[x, y]
            if a and r < 90:  # dark navy strokes; lighter accent colours (r > ~110) stay as they are
                px[x, y] = IVORY + (a,)
    return out


def horizontal(im, split):
    mark = tight(im.crop((0, 0, im.width, split)))
    text = tight(im.crop((0, split, im.width, im.height)))
    H = mark.height
    th = round(H * 0.5)
    text = text.resize((round(text.width * th / text.height), th), Image.LANCZOS)
    gap = round(H * 0.18)
    out = Image.new("RGBA", (mark.width + gap + text.width, H), (0, 0, 0, 0))
    out.paste(mark, (0, 0), mark)
    out.paste(text, (mark.width + gap, (H - th) // 2), text)
    return out


def site_icon(im, split, size=512, pad=0.14):
    mark = tight(im.crop((0, 0, im.width, split)))
    s = min(size * (1 - 2 * pad) / mark.width, size * (1 - 2 * pad) / mark.height)
    mark = mark.resize((round(mark.width * s), round(mark.height * s)), Image.LANCZOS)
    icon = Image.new("RGBA", (size, size), (255, 255, 255, 255))
    icon.paste(mark, ((size - mark.width) // 2, (size - mark.height) // 2), mark)
    return icon.convert("RGB")


def share_image(photo, top=0.12):
    src = Image.open(photo).convert("RGB")
    w, h = src.size
    ch = round(w * 630 / 1200)
    t = min(round(h * top), max(0, h - ch))
    return src.crop((0, t, w, t + ch)).resize((1200, 630), Image.LANCZOS)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("logo")
    ap.add_argument("out_dir")
    ap.add_argument("--photo")
    ap.add_argument("--split", type=float)
    ap.add_argument("--prefix", default="logo")
    a = ap.parse_args()
    out = pathlib.Path(a.out_dir)
    out.mkdir(parents=True, exist_ok=True)

    logo = load_transparent(a.logo)
    split = int(logo.height * a.split) if a.split else find_split(logo)
    logo.save(out / f"{a.prefix}.png", optimize=True)
    light = lighten(logo)
    light.save(out / f"{a.prefix}-light.png", optimize=True)
    horizontal(logo, split).save(out / f"{a.prefix}-horizontal.png", optimize=True)
    horizontal(light, split).save(out / f"{a.prefix}-light-horizontal.png", optimize=True)
    site_icon(logo, split).save(out / "site-icon.png", optimize=True)
    if a.photo:
        share_image(a.photo).save(out / "share.jpg", quality=84, optimize=True)
    print(f"logo {logo.size}, split at {split}px -> {out}")


if __name__ == "__main__":
    main()
