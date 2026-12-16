#!/usr/bin/env python3
"""Prépare une photo pour le site Béton Vaison.

Usage : python3 outils/photo.py PHOTO_SOURCE img/nom-de-la-photo.jpg

- remet la photo à l'endroit (orientation du téléphone)
- redimensionne : 1600 px maximum sur le grand côté (belle sur grand écran, légère)
- ajoute le logo (outils/logo-photo.png) en bas à droite, avec une ombre douce pour qu'il se lise sur tout fond
- enregistre en JPEG qualité 86, progressif
- supprime les métadonnées (position GPS du téléphone, date, appareil…)
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps, ImageFilter

LOGO = Path(__file__).resolve().parent / "logo-photo.png"  # logo avec le B noir, fourni par le client
MAXI = 1600


def prepare(src, dst):
    if not LOGO.exists():
        sys.exit("Logo manquant : déposer le logo (B noir) dans outils/logo-photo.png")
    im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    im.thumbnail((MAXI, MAXI), Image.LANCZOS)
    w, h = im.size
    logo = Image.open(LOGO).convert("RGBA")
    lw = round(min(w, h) * 0.19)                     # ~14 % de la largeur en portrait, comme les photos actuelles
    logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    m = round(min(w, h) * 0.035)                     # marge au bord
    x, y = w - logo.width - m, h - logo.height - m
    # ombre douce sous le logo
    a = logo.split()[3].point(lambda v: v * 0.55)
    ombre = Image.new("RGBA", logo.size, (0, 0, 0, 0))
    ombre.putalpha(a)
    pad = max(4, lw // 25)
    big = Image.new("RGBA", (logo.width + 4 * pad, logo.height + 4 * pad), (0, 0, 0, 0))
    big.paste(ombre, (2 * pad, 2 * pad))
    big = big.filter(ImageFilter.GaussianBlur(pad))
    base = im.convert("RGBA")
    base.alpha_composite(big, (x - 2 * pad + pad // 3, y - 2 * pad + pad // 2))
    base.alpha_composite(logo, (x, y))
    base.convert("RGB").save(dst, "JPEG", quality=86, optimize=True, progressive=True)
    print(f"{dst} : {w}×{h}, {Path(dst).stat().st_size // 1024} Ko")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    prepare(sys.argv[1], sys.argv[2])
