#!/usr/bin/env python3
"""Prépare une photo pour le site Béton Vaison.

Usage :
  python3 outils/photo.py SOURCE img/nom.jpg --analyse      -> propose les meilleurs emplacements
  python3 outils/photo.py SOURCE img/nom.jpg --pos bd       -> pose le logo (après avoir regardé la photo)

Emplacements : hg hc hd (haut gauche/centre/droite), mg md (milieu), bg bc bd (bas)
               ou --xy 0.80,0.90 (centre du logo, en fraction de largeur/hauteur)
Options      : --version auto|fonce|clair   (auto : selon la luminosité de l'endroit)
               --taille 0.17                (largeur du logo / petit côté de la photo)

- remet la photo à l'endroit, 1600 px maximum sur le grand côté
- logo posé directement sur la photo, sans fond :
    fonce = logo HD (B gris foncé)           pour un endroit clair (ciel, mur clair, béton)
    clair = variante officielle (B blanc)    pour un endroit sombre (terre, ombre, arbres)
- JPEG qualité 86, progressif, métadonnées supprimées (GPS, date, appareil)
"""
import argparse
import sys
from pathlib import Path
from PIL import Image, ImageOps, ImageFilter, ImageStat

ICI = Path(__file__).resolve().parent
LOGOS = {"fonce": ICI / "logo-photo.png", "clair": ICI / "logo-photo-clair.png"}
MAXI = 1600
POS = {"hg": (0, 0), "hc": (.5, 0), "hd": (1, 0), "mg": (0, .5), "md": (1, .5),
       "bg": (0, 1), "bc": (.5, 1), "bd": (1, 1)}


def ouvrir(src):
    im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    im.thumbnail((MAXI, MAXI), Image.LANCZOS)
    return im


def taille_logo(im, logo, t):
    lw = round(min(im.size) * t)
    return lw, round(logo.height * lw / logo.width)


def boite(im, lw, lh, pos=None, xy=None):
    w, h = im.size
    m = round(min(w, h) * 0.035)
    if xy:
        cx, cy = xy
        x, y = round(cx * w - lw / 2), round(cy * h - lh / 2)
    else:
        fx, fy = POS[pos]
        x = round(m + fx * (w - lw - 2 * m))
        y = round(m + fy * (h - lh - 2 * m))
    return max(0, min(x, w - lw)), max(0, min(y, h - lh))


def zone(im, x, y, lw, lh):
    z = im.crop((x, y, x + lw, y + lh)).convert("L")
    lum = ImageStat.Stat(z).mean[0] / 255
    detail = ImageStat.Stat(z.filter(ImageFilter.FIND_EDGES)).mean[0]
    return lum, detail


def analyse(im, t):
    lw, lh = taille_logo(im, Image.open(LOGOS["fonce"]), t)
    res = []
    for k in POS:
        x, y = boite(im, lw, lh, k)
        lum, det = zone(im, x, y, lw, lh)
        res.append((det, k, lum))
    print("Emplacement  détails (bas = calme)  luminosité  version auto")
    for det, k, lum in sorted(res):
        print(f"  {k:<10} {det:8.1f}            {lum:5.2f}       {'fonce' if lum > .55 else 'clair'}")
    print("-> regarder la photo : ne jamais couvrir le camion, la pompe, l'ouvrage ni les personnes.")


def poser(im, pos, xy, version, t):
    probe = Image.open(LOGOS["fonce"])
    lw, lh = taille_logo(im, probe, t)
    x, y = boite(im, lw, lh, pos, xy)
    lum, _ = zone(im, x, y, lw, lh)
    if version == "auto":
        version = "fonce" if lum > .55 else "clair"
    logo = Image.open(LOGOS[version]).convert("RGBA")
    lw2, lh2 = taille_logo(im, logo, t)
    logo = logo.resize((lw2, lh2), Image.LANCZOS)
    x, y = boite(im, lw2, lh2, pos, xy)
    base = im.convert("RGBA")
    # léger halo pour détacher le logo du décor (sombre sous le logo clair, clair sous le logo foncé)
    r = max(3, lw2 // 40)
    teinte = (0, 0, 0) if version == "clair" else (255, 255, 255)
    halo = Image.new("RGBA", (lw2 + 6 * r, lh2 + 6 * r), teinte + (0,))
    a = Image.new("L", halo.size, 0)
    a.paste(logo.split()[3].point(lambda v: v * (0.55 if version == "clair" else 0.45)), (3 * r, 3 * r))
    halo.putalpha(a.filter(ImageFilter.GaussianBlur(r * 1.3)))
    base.alpha_composite(halo, (x - 3 * r, y - 3 * r + (r // 2 if version == "clair" else 0)))
    base.alpha_composite(logo, (x, y))
    return base.convert("RGB"), version, (x, y)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("source"); ap.add_argument("sortie")
    ap.add_argument("--analyse", action="store_true")
    ap.add_argument("--pos", choices=POS)
    ap.add_argument("--xy")
    ap.add_argument("--version", default="auto", choices=["auto", "fonce", "clair"])
    ap.add_argument("--taille", type=float, default=0.17)
    a = ap.parse_args()
    for f in LOGOS.values():
        if not f.exists():
            sys.exit(f"Logo manquant : {f}")
    im = ouvrir(a.source)
    if a.analyse or not (a.pos or a.xy):
        analyse(im, a.taille)
        return
    xy = tuple(float(v) for v in a.xy.split(",")) if a.xy else None
    out, version, (x, y) = poser(im, a.pos, xy, a.version, a.taille)
    out.save(a.sortie, "JPEG", quality=86, optimize=True, progressive=True)
    print(f"{a.sortie} : {out.width}×{out.height}, logo {version} en ({x},{y}), "
          f"{Path(a.sortie).stat().st_size // 1024} Ko")


if __name__ == "__main__":
    main()
