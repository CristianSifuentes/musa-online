#!/usr/bin/env python3
"""Prepares the pieces' photos and lists the ones there are.

  python3 tools/photos.py [folder]      by default ../imagenes-tienda

Reads <code>.png/.jpg/.jpeg/.webp, crops to 3:4 around the centre, saves src/assets/pieces/<code>.webp and rewrites
src/app/core/catalog/photos.ts. A piece without a photo isn't shown in the store. Needs Pillow.
"""
import pathlib, re, sys
from PIL import Image, ImageOps

ROOT = pathlib.Path(__file__).resolve().parents[1]
source = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "imagenes-tienda"
target = ROOT / "src/assets/pieces"
WIDTH = 1200
known = re.findall(r"^  '([A-Z]+-\d+)':", (ROOT / "src/app/core/catalog/pieces.ts").read_text(), re.M)

target.mkdir(parents=True, exist_ok=True)
unknown = []
for file in sorted(f for f in source.iterdir() if f.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}):
    code = file.stem.upper()
    if code not in known:
        unknown.append(file.name)
        continue
    image = ImageOps.exif_transpose(Image.open(file)).convert("RGB")
    width = min(WIDTH, image.width, image.height * 3 // 4)
    image = ImageOps.fit(image, (width, width * 4 // 3), Image.Resampling.LANCZOS)
    image.save(target / f"{code}.webp", quality=84, method=6)
    print(f"{code}: {image.width}x{image.height}, {(target / f'{code}.webp').stat().st_size // 1024} kB")

ready = [code for code in known if (target / f"{code}.webp").exists()]
(ROOT / "src/app/core/catalog/photos.ts").write_text(
    "// Written by tools/photos.py: the pieces that have a photo in assets/pieces.\n"
    "export const PHOTOS: ReadonlySet<string> = new Set([" + ", ".join(f"'{c}'" for c in ready) + "]);\n")
print(f"{len(ready)} of {len(known)} pieces have a photo. Missing: {', '.join(c for c in known if c not in ready) or 'none'}")
if unknown:
    print("Not a piece's code, ignored:", ", ".join(unknown))
