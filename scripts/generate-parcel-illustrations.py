"""Generate original vector parcel illustrations for land listings.

No land photography exists in the demonstration asset set, so land listings
use these clearly illustrative plan graphics instead of house photography.
Output: public/images/web/land-parcel-<variant>.svg

Usage: python scripts/generate-parcel-illustrations.py
"""
import math
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "images" / "web"
OUT.mkdir(parents=True, exist_ok=True)

W, H = 1200, 900


def contour(cx, cy, rx, ry, wobble, seed, steps=72):
    rnd = random.Random(seed)
    phases = [rnd.uniform(0, math.tau) for _ in range(3)]
    pts = []
    for i in range(steps):
        t = math.tau * i / steps
        r = 1 + sum(wobble / (k + 1) * math.sin((k + 2) * t + phases[k]) for k in range(3))
        pts.append((cx + rx * r * math.cos(t), cy + ry * r * math.sin(t)))
    d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts) + " Z"
    return d


def trees(seed, clusters, count):
    rnd = random.Random(seed)
    shapes = []
    palette = ["#163026", "#1f4234", "#2c5241", "#3d6350", "#6c8776"]
    for cx, cy, spread in clusters:
        for _ in range(count):
            x = rnd.gauss(cx, spread)
            y = rnd.gauss(cy, spread * 0.7)
            r = rnd.uniform(14, 30)
            fill = rnd.choice(palette)
            shapes.append(
                f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{fill}" fill-opacity="{rnd.uniform(0.55, 0.9):.2f}"/>'
            )
    return "\n    ".join(shapes)


def build(variant):
    if variant == "meadow":
        ground = ("#e8efe0", "#d9e2cf")
        contours = [contour(560, 470, 120 + i * 70, 80 + i * 52, 0.08, 10 + i) for i in range(7)]
        tree_clusters = [(220, 220, 70), (980, 200, 60), (1040, 680, 70), (170, 720, 55)]
        stream = "M -20 640 C 220 600, 360 720, 560 690 S 900 600, 1220 660"
        parcel = "M 300 170 L 900 150 L 960 560 L 820 760 L 330 740 L 250 430 Z"
    else:
        ground = ("#ece7da", "#dcd6c4")
        contours = [contour(720, 360, 90 + i * 62, 60 + i * 46, 0.12, 40 + i) for i in range(9)]
        tree_clusters = [(420, 260, 90), (820, 240, 80), (640, 470, 95), (300, 520, 70)]
        stream = "M -20 810 C 260 760, 520 840, 760 800 S 1060 760, 1220 790"
        parcel = "M 260 140 L 1010 190 L 1060 620 L 600 700 L 220 610 Z"

    contour_paths = "\n    ".join(
        f'<path d="{d}" fill="none" stroke="#785826" stroke-opacity="{0.16 + 0.03 * (i % 3):.2f}" stroke-width="{2 if i % 3 == 0 else 1.2}"/>'
        for i, d in enumerate(contours)
    )

    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="Illustrative parcel plan graphic (not photography, not to scale)">
  <defs>
    <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{ground[0]}"/>
      <stop offset="1" stop-color="{ground[1]}"/>
    </linearGradient>
    <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#163026" stroke-opacity="0.05" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="{W}" height="{H}" fill="url(#ground)"/>
  <rect width="{W}" height="{H}" fill="url(#grid)"/>
  <g>
    {contour_paths}
  </g>
  <path d="{stream}" fill="none" stroke="#264d66" stroke-opacity="0.35" stroke-width="16" stroke-linecap="round"/>
  <path d="{stream}" fill="none" stroke="#e8f0f5" stroke-opacity="0.6" stroke-width="4" stroke-linecap="round"/>
  <g>
    {trees(7 if variant == "meadow" else 11, tree_clusters, 26)}
  </g>
  <path d="{parcel}" fill="#faf7f2" fill-opacity="0.18" stroke="#785826" stroke-width="5" stroke-dasharray="18 12" stroke-linejoin="round"/>
  <g fill="#faf7f2" stroke="#785826" stroke-width="4">
    {" ".join(f'<circle cx="{p.split()[0]}" cy="{p.split()[1]}" r="9"/>' for p in [seg.strip().lstrip("ML ").strip() for seg in parcel.replace("Z", "").split("L")])}
  </g>
  <g transform="translate(1110 90)">
    <circle r="38" fill="#faf7f2" fill-opacity="0.85" stroke="#163026" stroke-opacity="0.4"/>
    <path d="M 0 -26 L 9 4 L 0 0 L -9 4 Z" fill="#163026"/>
    <text y="24" text-anchor="middle" font-family="Georgia, serif" font-size="16" fill="#163026">N</text>
  </g>
</svg>
"""


for name in ("meadow", "ridge"):
    path = OUT / f"land-parcel-{name}.svg"
    path.write_text(build(name), encoding="utf-8")
    print(path.relative_to(ROOT), path.stat().st_size // 1024, "KB")
