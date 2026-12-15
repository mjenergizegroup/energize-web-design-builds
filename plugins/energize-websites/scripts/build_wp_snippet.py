"""Turn site/index.html into one paste-ready block for WordPress (Custom HTML block or Elementor HTML widget).

Usage:
  python3 -I build_wp_snippet.py <site_dir> <out.html> [--map uploads.json] [--base /wp-content/uploads/YYYY/MM/]
                                 [--legal privacy=/privacy-policy/ terms=/terms-of-service/ cookie=/cookie-policy/]
                                 [--images-out <dir>]

--map    JSON {filename: source_url} from the media upload step. Use it: WordPress renames EXIF-rotated
         photos (e.g. x.jpg -> x-rotated.jpg), so guessed paths break.
--base   Fallback URL prefix for any image not in the map.
--legal  Rewrites footer hrefs "#privacy-policy", "#terms-of-service", "#cookie-policy", "#accessibility-statement".
--images-out  Copies every image the page uses into a folder, ready to upload.

The page should load the stylesheet as  <link rel="stylesheet" href="assets/css/<name>.css">.
"""
import argparse
import json
import pathlib
import re
import shutil

LEGAL_ANCHORS = {"privacy": "#privacy-policy", "terms": "#terms-of-service", "cookie": "#cookie-policy", "accessibility": "#accessibility-statement"}

# Lets the block run edge to edge inside Elementor/WP wrappers, and stops theme link-hover colours leaking in
WRAPPER_RESET = """:where(.ld-preview) a:hover, :where(.ld-preview) a:focus { color: inherit; }
.elementor-widget-html .elementor-widget-container, .e-con:has(.ld-preview), .elementor-section:has(.ld-preview) { padding: 0 !important; margin: 0 !important; max-width: none !important; }
.e-con-inner:has(.ld-preview) { max-width: none !important; padding: 0 !important; }"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("site_dir")
    ap.add_argument("out")
    ap.add_argument("--map")
    ap.add_argument("--base", default="")
    ap.add_argument("--legal", nargs="*", default=[])
    ap.add_argument("--images-out")
    a = ap.parse_args()

    site = pathlib.Path(a.site_dir)
    html = (site / "index.html").read_text()
    head = re.search(r"<head>(.*?)</head>", html, re.S).group(1)
    body = re.search(r"<body[^>]*>(.*?)</body>", html, re.S).group(1)
    css_href = re.search(r'<link rel="stylesheet" href="(assets/css/[^"]+)">', head).group(1)
    css = (site / css_href).read_text()
    fonts = "\n".join(re.findall(r"<link[^>]+fonts\.googleapis[^>]+>", head))
    page_css = "\n".join(re.findall(r"<style>(.*?)</style>", head, re.S))

    used = sorted(set(re.findall(r"assets/img/([^\"')\s]+)", body)))
    mapping = json.loads(pathlib.Path(a.map).read_text()) if a.map else {}
    missing = [f for f in used if f not in mapping and not a.base]
    for f in used:
        body = body.replace("assets/img/" + f, mapping.get(f, a.base + f))
    body = body.replace('href="index.html"', 'href="/"')
    for pair in a.legal:
        key, url = pair.split("=", 1)
        body = body.replace(f'href="{LEGAL_ANCHORS[key]}"', f'href="{url}"')

    snippet = (
        "<!-- Homepage preview: one Custom HTML block / Elementor HTML widget, page template Elementor Canvas. -->\n"
        f"{fonts}\n<style>\n{css}\n{page_css}\n{WRAPPER_RESET}\n</style>\n<div class=\"ld-preview\">\n{body}\n</div>\n"
    )
    out = pathlib.Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(snippet)

    if a.images_out:
        dest = pathlib.Path(a.images_out)
        dest.mkdir(parents=True, exist_ok=True)
        for f in used:
            shutil.copy(site / "assets/img" / f, dest / f)

    print(f"{len(snippet) // 1024} KB, {len(used)} images: {', '.join(used)}")
    if missing:
        print("WARNING, no URL for:", ", ".join(missing))


if __name__ == "__main__":
    main()
