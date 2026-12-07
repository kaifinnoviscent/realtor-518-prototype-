"""Generate web-optimised derivatives of the demonstration photography.

Full-size source images live in assets-src/images/*.jpg (kept out of public/ so they are
not copied into the production build) and are left untouched. Output goes to
public/images/web/: a full-width version (<name>.jpg) and a card-size version
(<name>-640.jpg) used via srcset. Requires Pillow (already available locally;
not a project dependency).

Usage: python scripts/optimize-images.py
"""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets-src" / "images"
OUT = ROOT / "public" / "images" / "web"
OUT.mkdir(exist_ok=True)

FULL_WIDTH = {"hero-estate.jpg": 1600}
DEFAULT_FULL = 1200
CARD_WIDTH = 640


def save(img: Image.Image, width: int, path: Path, quality: int) -> None:
    copy = img.copy()
    if copy.width > width:
        ratio = width / copy.width
        copy = copy.resize((width, round(copy.height * ratio)), Image.LANCZOS)
    copy.save(path, "JPEG", quality=quality, optimize=True, progressive=True)


for src in sorted(SRC.glob("*.jpg")):
    img = Image.open(src).convert("RGB")
    full = OUT / src.name
    card = OUT / f"{src.stem}-{CARD_WIDTH}.jpg"
    save(img, FULL_WIDTH.get(src.name, DEFAULT_FULL), full, quality=80)
    save(img, CARD_WIDTH, card, quality=78)
    print(f"{src.name}: {src.stat().st_size // 1024} KB -> {full.stat().st_size // 1024} KB / {card.stat().st_size // 1024} KB")
