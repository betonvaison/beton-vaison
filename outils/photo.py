#!/usr/bin/env python3
"""Prépare une photo pour le site Béton Vaison.

Usage : python3 outils/photo.py PHOTO_SOURCE img/nom-de-la-photo.jpg

- remet la photo à l'endroit (orientation du téléphone)
- redimensionne : 1600 px maximum sur le grand côté (belle sur grand écran, légère)
- ajoute le logo HD (outils/logo-photo.png) en bas à droite, sur une petite plaque blanche
  aux coins arrondis avec ombre douce : lisible sur tout fond
- enregistre en JPEG qualité 86, progressif
- supprime les métadonnées (position GPS du téléphone, date, appareil…)
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps, ImageFilter, ImageDraw

LOGO = Path(__file__).resolve().parent / "logo-photo.png"  # logo avec le B noir, fourni par le client
MAXI = 1600


def prepare(src, dst):
    if not LOGO.exists():
        sys.exit("Logo manquant : déposer le logo (B noir) dans outils/logo-photo.png")
    im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    im.thumbnail((MAXI, MAXI), Image.LANCZOS)
    w, h = im.size
    logo = Image.open(LOGO).convert("RGBA")
    lw = round(min(w, h) * 0.17)                     # largeur du logo
    logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    pad = round(lw * 0.11)                           # marge blanche autour du logo
    cw, ch = logo.width + 2 * pad, logo.height + 2 * pad
    m = round(min(w, h) * 0.03)                      # distance au bord de la photo
    x, y = w - cw - m, h - ch - m
    r = round(lw * 0.08)                             # coins arrondis
    # ombre douce de la plaque
    sh = Image.new("RGBA", (cw + 8 * r, ch + 8 * r), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((4 * r, 4 * r + r // 2, 4 * r + cw, 4 * r + ch + r // 2), r, fill=(0, 0, 0, 90))
    sh = sh.filter(ImageFilter.GaussianBlur(r * 1.2))
    base = im.convert("RGBA")
    base.alpha_composite(sh, (x - 4 * r, y - 4 * r))
    # plaque blanche légèrement transparente + logo
    card = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    ImageDraw.Draw(card).rounded_rectangle((0, 0, cw - 1, ch - 1), r, fill=(255, 255, 255, 235))
    card.alpha_composite(logo, (pad, pad))
    base.alpha_composite(card, (x, y))
    base.convert("RGB").save(dst, "JPEG", quality=86, optimize=True, progressive=True)
    print(f"{dst} : {w}×{h}, {Path(dst).stat().st_size // 1024} Ko")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    prepare(sys.argv[1], sys.argv[2])
