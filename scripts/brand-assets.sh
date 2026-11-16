#!/usr/bin/env bash
# Regenerates the brand assets from the site itself, so they never drift from the design:
#   static/og.jpg                  the home page's final poster, shot with headless Chromium from a `hugo -e og` build
#                                  (layouts/_partials/head.html hides header, form and ruler in that environment)
#   static/favicon.svg / .ico      the moka of layouts/_partials/home/moka.html as pixel art, one dot per pixel
#   static/apple-touch-icon.png    the same moka, dots with gaps as on the site
# Requires: hugo, python3, Chromium (chromium-browser, chromium or google-chrome), ImageMagick 7 (magick).
# Usage: scripts/brand-assets.sh
set -euo pipefail
cd "$(dirname "$0")/.."

# Colours from assets/css/base.css, converted from OKLCH: --cedro (background) and --nero (ink)
BG="#DDF46E"
INK="#0C0F05"

chrome=""
for c in chromium-browser chromium google-chrome; do command -v "$c" >/dev/null && { chrome=$c; break; }; done
[ -n "$chrome" ] || { echo "Chromium not found" >&2; exit 1; }

tmp=$(mktemp -d)
server=""
cleanup() { [ -n "$server" ] && kill "$server" 2>/dev/null; rm -rf "$tmp"; }
trap cleanup EXIT

# --- og.jpg -------------------------------------------------------------------------------------------
hugo --quiet -e og -d "$tmp/site"
port=$(python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1",0)); print(s.getsockname()[1])')
python3 -m http.server "$port" --bind 127.0.0.1 --directory "$tmp/site" >/dev/null 2>&1 &
server=$!
sleep 1
# Shot at 2x and scaled down, for smoother edges on the dots and the type
"$chrome" --headless=new --disable-gpu --hide-scrollbars --window-size=1200,630 --force-device-scale-factor=2 \
  --virtual-time-budget=8000 --screenshot="$tmp/og.png" "http://127.0.0.1:$port/#2028" 2>/dev/null
magick "$tmp/og.png" -resize 1200x630 -strip -sampling-factor 4:2:0 -quality 86 static/og.jpg

# --- favicons -----------------------------------------------------------------------------------------
# Every dot of the moka body sits on a 20-unit grid in the SVG (24 columns × 25 rows): each dot becomes one cell.
python3 - "$tmp" "$BG" "$INK" <<'EOF'
import re, sys
tmp, bg, ink = sys.argv[1:]
svg = open("layouts/_partials/home/moka.html").read()
body = svg[svg.index('class="corpo"'):]
cells = set()
for x, y, w in re.findall(r'<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)"', body):
    cells.add((round((float(x) + float(w) / 2 - 80) / 20), round((float(y) + float(w) / 2 - 90) / 20)))
# For 16 px the grid is halved: a cell is ink when at least 2 of its 4 source cells are, which keeps the handle's hole
half = {(c // 2, r // 2) for c, r in cells
        if sum((c // 2 * 2 + i, r // 2 * 2 + j) in cells for i in (0, 1) for j in (0, 1)) >= 2}

def layout(size, cell, dot, grid=cells):
    """Rectangles (x0, y0, x1, y1) for an icon of `size` px: cells of `cell` px, dots of `dot` px, centred."""
    cols = max(c for c, _ in grid) + 1
    rows = max(r for _, r in grid) + 1
    ox = (size - cols * cell) // 2
    oy = (size - rows * cell) // 2
    pad = (cell - dot) // 2
    return [(ox + c * cell + pad, oy + r * cell + pad, ox + c * cell + pad + dot - 1, oy + r * cell + pad + dot - 1)
            for c, r in sorted(grid)]

def draw(size, rects):
    return " ".join(f"rectangle {a},{b} {c},{d}" for a, b, c, d in rects)

# favicon.svg: a 32-unit pixel moka, solid, crisp at any size
rects = layout(32, 1, 1)
with open("static/favicon.svg", "w") as f:
    f.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">'
            f'<rect width="32" height="32" fill="{bg}"/><path fill="{ink}" d="'
            + "".join(f"M{a} {b}h1v1h-1z" for a, b, _, _ in rects) + '"/></svg>\n')

# Raster sizes for favicon.ico and apple-touch-icon.png, as ImageMagick -draw scripts
specs = {"16": (16, 1, 1, half), "32": (32, 1, 1, cells), "48": (48, 1, 1, cells), "180": (180, 6, 5, cells)}
for name, (size, cell, dot, grid) in specs.items():
    open(f"{tmp}/draw-{name}.txt", "w").write(draw(size, layout(size, cell, dot, grid)))
EOF
for s in 16 32 48; do
  magick -size "${s}x${s}" "xc:$BG" -fill "$INK" -draw "@$tmp/draw-$s.txt" "PNG32:$tmp/fav-$s.png"
done
magick "$tmp/fav-16.png" "$tmp/fav-32.png" "$tmp/fav-48.png" static/favicon.ico
magick -size 180x180 "xc:$BG" -fill "$INK" -draw "@$tmp/draw-180.txt" -strip static/apple-touch-icon.png

echo "Updated static/og.jpg, static/favicon.svg, static/favicon.ico, static/apple-touch-icon.png"
