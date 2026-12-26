#!/usr/bin/env python3
"""Construit le site public Béton Vaison à partir de src/.

Usage : python3 outils/build.py DOSSIER_DE_SORTIE [--date AAAA-MM-JJ]

DOSSIER_DE_SORTIE = une copie de la branche main (celle que GitHub Pages publie).
Le script écrit les pages et les fichiers du site, sans toucher au reste
(CNAME, .nojekyll, outils internes comme live-camion/ ou toupies/).

Sources :
  src/layout.html        gabarit commun (en-tête, menu, pied de page)
  src/pages/*.html       contenu de chaque page
  src/footer.html        pied de page
  src/produits.json      sables & graviers (liste, formulaire, densités du calculateur)
  src/assets/            site.css, site.js
  src/static/            404, mentions légales, manifest, sw.js, robots.txt
  img/, vendor/          images et Leaflet
"""
import argparse, datetime, hashlib, html, json, re, shutil, sys
from pathlib import Path

from PIL import Image

ICI = Path(__file__).resolve().parent.parent
SRC = ICI / "src"
SITE = "https://www.beton-vaison.fr"

NAV = [("beton", "/beton/", "Béton"), ("pompe-a-beton", "/pompe-a-beton/", "Pompe à béton"),
       ("sables-graviers", "/sables-graviers/", "Sables &amp; graviers"), ("blocs-beton", "/blocs-beton/", "Blocs béton"),
       ("calculateur", "/calculateur/", "Calculer un volume"), ("contact", "/contact/", "Contact")]

# Icônes du bandeau téléphone (traits, 32 x 24)
ICONES = {
    "beton": '<path d="M2 18V9h5l3 4v5M2 18h28v-3"/><path d="M12 14 15 5l11-2 4 8-6 4Z"/><path d="m19 4.3 4 11"/><circle cx="7" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><circle cx="25.5" cy="19" r="2.5"/>',
    "pompe-a-beton": '<path d="M3 21h14v-5H3Z"/><path d="M8 16 5 6l12-4 10 6v7"/><path d="M27 15v3M24 21h6"/><circle cx="5" cy="6" r="1"/><circle cx="17" cy="2.5" r="1"/>',
    "sables-graviers": '<path d="M2 21 11 8l4 4 4-7 11 16Z"/><path d="M10 16h.01M15 18h.01M20 15h.01M19 10.500h.01M24 18h.01"/>',
    "blocs-beton": '<path d="M4 21V12h24v9Z"/><path d="M16 12v9M10 12V4h12v8"/>',
    "calculateur": '<rect x="8" y="2" width="16" height="20" rx="2"/><path d="M12 6.500h8M12 12h.01M16 12h.01M20 12h.01M12 17h.01M16 17h.01M20 17h.01"/>',
    "contact": '<rect x="5" y="4" width="22" height="16" rx="2"/><path d="m6 6 10 8 10-8"/>',
}

PAGES = [
    dict(key="accueil", path="/", image="pompe-hero.jpg", org=True,
         title="Béton, Sables & graviers à Vaison-la-Romaine · Béton Vaison",
         desc="Béton prêt à l'emploi, pompes à béton, sables & graviers et blocs béton à Vaison-la-Romaine. Livraison dans un rayon de 40 km. Devis gratuit."),
    dict(key="beton", path="/beton/", image="deux-toupies.jpg", nom="Béton",
         title="Béton prêt à l'emploi, Vaison-la-Romaine · Béton Vaison",
         desc="Béton prêt à l'emploi fabriqué à la demande (NF EN 206) : fondations, dalles, planchers, murs, piscines, béton désactivé ou imprimé. Devis gratuit."),
    dict(key="pompe-a-beton", path="/pompe-a-beton/", image="pompe-rue.jpg", nom="Pompe à béton",
         title="Pompe à béton de 24 à 42 m · Béton Vaison Matériaux",
         desc="Pompes à béton de 24 à 42 m et pompe à tuyaux pour couler là où le camion ne passe pas. Livraison en toupie, accès 6x4. Devis gratuit."),
    dict(key="sables-graviers", path="/sables-graviers/", image="graviers.jpg", nom="Sables & graviers",
         title="Sables & graviers, au dépôt ou livrés · Béton Vaison",
         desc="Sables, graviers roulés, concassés, graviers décoratifs, terre végétale et recyclés, vendus à la tonne : au dépôt, en big bag ou livrés en camion benne."),
    dict(key="blocs-beton", path="/blocs-beton/", image="bloc-picots.jpg", nom="Blocs béton",
         title="Blocs béton à picots ou plats · Béton Vaison Matériaux",
         desc="Blocs béton fabriqués dans notre centrale : 160 × 80 × 80 et 180 × 60 × 60 cm, entiers ou demi-blocs, picot ou plat. Murs de soutènement, box de stockage."),
    dict(key="calculateur", path="/calculateur/", image="pompe-dalle.jpg", nom="Calculer un volume",
         title="Calculer un volume : béton, sables & graviers · Béton Vaison",
         desc="Calculez le volume de béton ou le tonnage de sables & graviers de votre dalle, allée, fondation, mur ou plancher, et la quantité à commander."),
    dict(key="contact", path="/contact/", image="pompe-hero.jpg", nom="Contact", org=True, nocta=True,
         title="Contact et devis gratuit · Béton Vaison Matériaux",
         desc="Demandez un devis gratuit pour du béton, une pompe à béton, des sables & graviers ou des blocs béton. Centrale au 905 quai Maréchal Foch, Vaison-la-Romaine."),
]
ROULE = {"accueil", "beton", "pompe-a-beton", "calculateur"}  # pages où la toupie arrive en bas
AUTRES = ["/mentions-legales.html"]  # pages hors gabarit, ajoutées au sitemap

ORG = {"@context": "https://schema.org", "@type": "HomeAndConstructionBusiness", "@id": SITE + "/#entreprise",
       "name": "Béton Vaison Matériaux", "alternateName": "Béton Vaison", "slogan": "La maison du bon béton",
       "description": "Centrale à béton prêt à l'emploi, pompes à béton, blocs béton, sables & graviers à Vaison-la-Romaine.",
       "url": SITE + "/", "logo": SITE + "/img/icon-512.png", "image": SITE + "/img/pompe-hero.jpg",
       "telephone": "+33614707127", "vatID": "FR85309586550", "taxID": "30958655000019",
       "address": {"@type": "PostalAddress", "streetAddress": "905 quai Maréchal Foch", "postalCode": "84110",
                   "addressLocality": "Vaison-la-Romaine", "addressRegion": "Vaucluse", "addressCountry": "FR"},
       "contactPoint": [{"@type": "ContactPoint", "telephone": "+33614707127", "contactType": "sales", "areaServed": "FR", "availableLanguage": "fr"},
                        {"@type": "ContactPoint", "telephone": "+33490361416", "contactType": "customer service", "availableLanguage": "fr"}],
       "openingHoursSpecification": [
           {"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], "opens": "07:30", "closes": "12:00"},
           {"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], "opens": "13:30", "closes": "17:30"}],
       "areaServed": {"@type": "GeoCircle", "geoMidpoint": {"@type": "GeoCoordinates", "latitude": 44.2411, "longitude": 5.0744}, "geoRadius": "40000"},
       "hasMap": "https://maps.app.goo.gl/SWYmdxQS135BAyum6",
       "sameAs": ["https://www.instagram.com/beton_vaison_materiaux_/", "https://www.facebook.com/share/19yZVqj4L3/"]}

CTA = """<section class="band ctaband">
  <div class="in">
    <div><span class="tag">Contact et devis</span><h2>Un projet ? Devis gratuit et rapide</h2><p class="lead">Dites-nous ce que vous voulez couler ou livrer, où et quand. On vous rappelle avec un prix.</p></div>
    <div class="cta"><a class="btn" href="/contact/#devis">Demander un devis gratuit</a><a class="btn ghost" href="tel:+33614707127">06 14 70 71 27</a></div>
  </div>
</section>
"""


def produits_html(G):
    e = html.escape
    out = []
    for g in G:
        t, l = g["groupe"], g["produits"]
        if t.startswith("Dépose"):  # présentée à part dans la page (bloc #depose)
            continue
        corps = '<div class="cards">' + "".join(
            f'<div class="card"><div class="ph">Photo à venir</div><div><b>{e(p[0])}</b><span>{e(p[1])}</span></div></div>' for p in l) + "</div>"
        out.append(f'    <div class="grp"><h2>{e(t)}</h2>{corps}</div>')
    return "\n".join(out)


def avis_html(A):
    """Avis clients : uniquement de vrais avis Google, recopiés mot pour mot dans src/avis.json
    sous la forme {"texte": "...", "prenom": "...", "note": 5}. Liste vide = pas de rubrique."""
    if not A:
        return ""
    e = html.escape
    f = "".join(f'<figure><div class="et" role="img" aria-label="{x["note"]} sur 5">{"★" * x["note"]}{"☆" * (5 - x["note"])}</div>'
                f'<blockquote>{e(x["texte"])}</blockquote><figcaption>{e(x["prenom"])}, avis Google</figcaption></figure>' for x in A)
    return ('<section class="band" id="avis">\n  <div class="in">\n    <span class="tag">Avis clients</span>\n    <h2>Ils nous ont fait confiance</h2>\n'
            f'    <div class="avisg">{f}</div>\n    <p class="avisl">Une sélection de nos avis Google. <a class="lnk" href="https://maps.app.goo.gl/SWYmdxQS135BAyum6">Voir tous les avis</a></p>\n  </div>\n</section>\n\n')


# Largeur demandée selon l'emplacement de la photo (attribut sizes). Un peu réduite sur téléphone :
# leurs écrans très fins chargeraient sinon des photos deux fois plus lourdes, sans différence visible.
TAILLES = [('class="phead"', "(max-width:820px) 95vw, 100vw"), ('class="pic"', "(max-width:820px) 75vw, 52vw"),
           ('class="door"', "(max-width:700px) 68vw, 50vw"), ('class="pimg"', "(max-width:860px) 75vw, 40vw"),
           ('class="gal"', "(max-width:700px) 40vw, 25vw"), ('class="duo"', "(max-width:860px) 40vw, 30vw"),
           ('class="in trio"', "(max-width:700px) 40vw, 33vw")]


def photos(page, out, faits):
    """Remplace chaque photo par des versions webp légères (img/w/), l'original JPEG reste en secours."""
    def une(m):
        bal, nom = m.group(0), m.group(1)
        src = ICI / "img" / nom
        h = hashlib.sha1(src.read_bytes()).hexdigest()[:6]
        im = Image.open(src)
        L, H = im.size
        logo = nom == "logo.png"
        larg = [160, 520] if logo else [L] if L / H > 2 else [w for w in (480, 800, 1200) if w < L] + [min(L, 1600)]
        jeu = []
        for w in larg:
            f = f"{src.stem}-{h}-{w}.webp"
            faits.add(f)
            jeu.append(f"/img/w/{f} {w}w")
            if not (out / "img/w" / f).exists():
                (out / "img/w").mkdir(parents=True, exist_ok=True)
                im.convert("RGBA" if logo else "RGB").resize((w, round(H * w / L)), Image.LANCZOS).save(out / "img/w" / f, quality=85 if logo else 64, method=4)
        avant = page[:m.start()]
        ctx, tailles = max(((avant.rfind(c), t) for c, t in TAILLES), key=lambda x: x[0])
        if logo:
            tailles = "260px" if 'class="logo"' in bal else "72px"
        elif ctx == avant.rfind('class="gal"') and "<figure>" in avant[ctx:] and avant[ctx:].count("<figure") == 1:
            tailles = "(max-width:700px) 75vw, 50vw"
        elif ctx == avant.rfind('class="in trio"') and avant[ctx:].count("<figure") == 1:
            tailles = "(max-width:700px) 75vw, 33vw"
        aj = f' srcset="{", ".join(jeu)}" sizes="{tailles}"'
        if "width=" not in bal:
            aj += f' width="{L}" height="{H}"'
        if 'class="pic"' in avant[-60:] or 'class="phead"' in avant[-60:]:
            aj += ' fetchpriority="high"'
        elif not logo and "loading=" not in bal:
            aj += ' loading="lazy"'
        return bal[:-1] + aj + ">"
    return re.sub(r'<img [^>]*?src="/img/((?!icon)[^"]+\.(?:jpg|png))"[^>]*>', une, page)


def bloc(x, sol, L, W, picots=0, ombre=True):
    """Dessin en volume d'un bloc béton. 1 unité = 1 cm, donc tous les blocs sont à la même échelle.
    x, sol : coin bas gauche ; L : longueur ; W : largeur et hauteur ; picots : nombre dans la longueur (x 2 rangées)."""
    dx, dy = W * .42, W * .44  # fuite vers l'arrière
    y = sol - W
    f = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")
    p = lambda pts, c, t="#8a8d88": f'<path d="M{"L".join(f(a) + " " + f(b) for a, b in pts)}Z" fill="{c}" stroke="{t}"/>'
    o = f'<path d="M{f(x + 4)} {f(sol)}H{f(x + L)}L{f(x + L + dx)} {f(sol - dy)}l9 3L{f(x + L + 8)} {f(sol + 4)}H{f(x + 8)}Z" fill="#000" opacity=".13" stroke="none"/>'
    if not ombre:
        o = ""
    o += p([(x, y), (x + L, y), (x + L, sol), (x, sol)], "url(#bf)")
    o += p([(x + L, y), (x + L + dx, y - dy), (x + L + dx, sol - dy), (x + L, sol)], "url(#bc)")
    o += p([(x, y), (x + L, y), (x + L + dx, y - dy), (x + dx, y - dy)], "#d6d8d3")
    if picots:
        a, b, h = 9.5, 5, 6.5  # demi-base, demi-sommet, hauteur : tronc de pyramide, comme les vrais
        for rang in (.75, .25):
            for k in range(picots):
                cx, cy = x + (k + .5) * L / picots + dx * rang, y - dy * rang
                P = lambda u, w, z: (cx + u + w * .42, cy - w * .44 - z)
                A, B, C, D = P(-a, -a, 0), P(a, -a, 0), P(a, a, 0), P(-a, a, 0)
                E, F, G, H = P(-b, -b, h), P(b, -b, h), P(b, b, h), P(-b, b, h)
                for pts, c in (((D, C, G, H), "#b9bcb6"), ((A, D, H, E), "#c3c6c0"), ((B, C, G, F), "#858883"),
                               ((A, B, F, E), "#a4a7a1"), ((E, F, G, H), "#eceeea")):
                    o += p(pts, c, "#7f827d")
    return o


DEGR = ('<defs><linearGradient id="bf" x2="0" y2="1"><stop stop-color="#c0c3bd"/><stop offset="1" stop-color="#a9aca6"/></linearGradient>'
        '<linearGradient id="bc" x2="0" y2="1"><stop stop-color="#959892"/><stop offset="1" stop-color="#80837d"/></linearGradient></defs>')


def dessin(l, h, titre, *blocs):
    return (f'<svg class="bloc" viewBox="0 0 {l} {h}" role="img" aria-label="{html.escape(titre)}" stroke-width=".6" stroke-linejoin="round">'
            + DEGR + "".join(blocs) + "</svg>")


TOUPIE = """<div class="route" data-anim aria-hidden="true"><svg class="toupie" viewBox="0 0 270 120">
<defs><clipPath id="cuve"><path d="M-68-13Q-74 0-68 13L-24 33Q4 38 28 33L62 19Q72 0 62-19L28-33Q4-38-24-33Z"/></clipPath>
<linearGradient id="ombre" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".45"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></linearGradient></defs>
<path d="M22 84H246V94H22Z" fill="#2c3431"/><path d="M52 84 60 44H70L74 84ZM168 84V60H180V84Z" fill="#48514d"/>
<path d="M30 50 8 78l5 4 27-26Z" fill="#8d9590"/><path d="M34 14h26l-6 26H42Z" fill="#17853c"/>
<g transform="translate(117 50) rotate(9)"><g clip-path="url(#cuve)"><path d="M-80-45H80V45H-80Z" fill="#f4f6f4"/><g class="raies" fill="#17853c"><path d="M-150 -40h13l26 80h-13Z"/><path d="M-98 -40h13l26 80h-13Z"/><path d="M-46 -40h13l26 80h-13Z"/><path d="M6 -40h13l26 80h-13Z"/><path d="M58 -40h13l26 80h-13Z"/><path d="M110 -40h13l26 80h-13Z"/></g><path d="M-80-45H80V45H-80Z" fill="url(#ombre)"/></g><path d="M-68-13Q-74 0-68 13L-24 33Q4 38 28 33L62 19Q72 0 62-19L28-33Q4-38-24-33Z" fill="none" stroke="#8d9590" stroke-width="1.2"/></g>
<path d="M196 90V38q0-6 6-6h32q7 0 9 7l9 30q1 3 1 7v14Z" fill="#eef1ee" stroke="#8d9590" stroke-width="1.2"/><path d="M196 74h57v8h-57Z" fill="#17853c"/><path d="M218 40h15q4 0 5 4l6 20h-26Z" fill="#22352c"/><path d="M200 40h12v24h-12Z" fill="#22352c"/><path d="M246 84h8v5h-8Z" fill="#ffd76a"/><path d="M194 90h62v6h-62Z" fill="#2c3431"/>
<g transform="translate(50 104)"><circle r="14" fill="#1b211e"/><g class="roue"><circle r="8" fill="#c9cec9"/><path d="M0-7V7M-7 0H7M-5-5 5 5M-5 5 5-5" stroke="#7d847f" stroke-width="1.6"/><circle r="2.6" fill="#4a514d"/></g></g><g transform="translate(82 104)"><circle r="14" fill="#1b211e"/><g class="roue"><circle r="8" fill="#c9cec9"/><path d="M0-7V7M-7 0H7M-5-5 5 5M-5 5 5-5" stroke="#7d847f" stroke-width="1.6"/><circle r="2.6" fill="#4a514d"/></g></g><g transform="translate(176 104)"><circle r="14" fill="#1b211e"/><g class="roue"><circle r="8" fill="#c9cec9"/><path d="M0-7V7M-7 0H7M-5-5 5 5M-5 5 5-5" stroke="#7d847f" stroke-width="1.6"/><circle r="2.6" fill="#4a514d"/></g></g><g transform="translate(226 104)"><circle r="14" fill="#1b211e"/><g class="roue"><circle r="8" fill="#c9cec9"/><path d="M0-7V7M-7 0H7M-5-5 5 5M-5 5 5-5" stroke="#7d847f" stroke-width="1.6"/><circle r="2.6" fill="#4a514d"/></g></g></svg></div>"""


def mur():
    """Mur de blocs qui se monte : premier rang à picots, dernier rang plat, joints décalés."""
    pose = [(2, 252, 160, 4), (162, 252, 160, 4), (2, 172, 80, 0), (82, 172, 160, 0), (242, 172, 80, 0)]
    return dessin(362, 260, "Mur en blocs béton : un rang à picots, puis un rang plat aux joints décalés",
                  *[f'<g class="pose" style="--n:{i}">{bloc(x, sol, l, 80, n, False)}</g>' for i, (x, sol, l, n) in enumerate(pose)]).replace("0 0 362 260", "0 50 362 206")


def dessins_blocs():
    return {
        "@@MUR@@": mur(),
        "@@BLOC_PICOT@@": dessin(204, 128, "Bloc à picots, 4 × 2 picots en pyramide", bloc(3, 122, 160, 80, 4)),
        "@@BLOC_PLAT@@": dessin(204, 128, "Bloc plat, sans picots", bloc(3, 122, 160, 80)),
        "@@BLOCS_80@@": dessin(350, 128, "Bloc 160 × 80 × 80 à 4 × 2 picots et demi-bloc 80 × 80 × 80 à 2 × 2 picots", bloc(2, 122, 160, 80, 4), bloc(226, 122, 80, 80, 2)),
        "@@BLOCS_60@@": dessin(350, 100, "Bloc 180 × 60 × 60 à 6 × 2 picots et demi-bloc 90 × 60 × 60 à 3 × 2 picots", bloc(2, 94, 180, 60, 6), bloc(226, 94, 90, 60, 3)),
    }


def jsonld(obj):
    return '<script type="application/ld+json">\n' + json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "\n</script>"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("sortie")
    ap.add_argument("--date", default=datetime.date.today().isoformat())
    a = ap.parse_args()
    out = Path(a.sortie).resolve()
    if not (out / "CNAME").exists():
        sys.exit(f"{out} ne ressemble pas à une copie de main (pas de CNAME) : arrêt.")

    G = json.loads((SRC / "produits.json").read_text("utf-8"))
    css = (SRC / "assets/site.css").read_text("utf-8")
    js = (SRC / "assets/site.js").read_text("utf-8").replace("/*@@PRODUITS@@*/[]", json.dumps(G, ensure_ascii=False, separators=(",", ":")))
    v = lambda s: hashlib.sha1(s.encode()).hexdigest()[:8]
    (out / "assets").mkdir(exist_ok=True)
    (out / "assets/site.css").write_text(css, "utf-8")
    (out / "assets/site.js").write_text(js, "utf-8")

    avis = avis_html(json.loads((SRC / "avis.json").read_text("utf-8")))
    faits = set()
    layout = (SRC / "layout.html").read_text("utf-8")
    footer = (SRC / "footer.html").read_text("utf-8")
    fnav = " ".join(f'<a href="{h}">{t}</a>' for _, h, t in NAV[:-1]) + ' <a href="/#realisations">Réalisations</a> <a href="/#zone">Zone de livraison</a> <a href="/sables-graviers/#depose">Dépose de déchets inertes</a> <a href="/contact/">Contact</a>'
    footer = footer.replace("@@FNAV@@", fnav)
    for p in PAGES:
        url = SITE + p["path"]
        nav = "".join(f'<a href="{h}"' + (' class="on" aria-current="page"' if k == p["key"] else "") + f">{t}</a>" for k, h, t in NAV)
        sub = "".join(f'<a href="{h}"' + (' class="on" aria-current="page"' if k == p["key"] else "")
                      + f'><svg viewBox="0 0 32 24" aria-hidden="true">{ICONES[k]}</svg><span>{t}</span></a>' for k, h, t in NAV)
        contenu = (SRC / "pages" / (p["key"] + ".html")).read_text("utf-8").replace("@@PRODUITS@@", produits_html(G)).replace("@@AVIS@@", avis)
        for cle, svg in dessins_blocs().items():
            contenu = contenu.replace(cle, svg)
        ld = []
        if p.get("org"):
            ld.append(jsonld(ORG))
        if p["path"] == "/":  # nom du site affiché par Google
            ld.append(jsonld({"@context": "https://schema.org", "@type": "WebSite", "name": "Béton Vaison",
                              "alternateName": ["Béton Vaison Matériaux", "beton-vaison.fr"], "url": SITE + "/"}))
        else:
            ld.append(jsonld({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Accueil", "item": SITE + "/"},
                {"@type": "ListItem", "position": 2, "name": p["nom"], "item": url}]}))
        q = lambda t: html.escape(t, quote=False).replace('"', "&quot;")
        r = {"@@TITLE@@": q(p["title"]), "@@DESC@@": q(p["desc"]), "@@URL@@": url,
             "@@IMAGE@@": p["image"], "@@JSONLD@@": "\n".join(ld), "@@HEADEXTRA@@": "", "@@NAV@@": nav, "@@SUB@@": sub,
             "@@CONTENT@@": contenu.rstrip(), "@@CTABAND@@": "" if p.get("nocta") else CTA.replace("</section>", TOUPIE + "</section>").replace("ctaband", "ctaband avecroute") if p["key"] in ROULE else CTA, "@@FOOTER@@": footer.rstrip(),
             "@@CSSV@@": v(css), "@@JSV@@": v(js)}
        page = layout
        for k, val in r.items():
            page = page.replace(k, val)
        assert "@@" not in page, (p["key"], page[page.index("@@") - 40:page.index("@@") + 40])
        page = photos(page, out, faits)
        dest = out / p["path"].lstrip("/") / "index.html"
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(page, "utf-8")

    for f in (SRC / "static").iterdir():
        shutil.copy2(f, out / f.name)
    for d in ["img", "vendor"]:
        shutil.copytree(ICI / d, out / d, dirs_exist_ok=True)
    for f in (out / "img/w").glob("*.webp"):  # versions qui ne servent plus
        if f.name not in faits:
            f.unlink()
    urls = [p["path"] for p in PAGES] + AUTRES
    prio = {"/": "1.0", "/mentions-legales.html": "0.2"}
    (out / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{SITE}{u}</loc><lastmod>{a.date}</lastmod><priority>{prio.get(u, '0.8')}</priority></url>\n" for u in urls)
        + "</urlset>\n", "utf-8")
    print(f"{len(PAGES)} pages construites dans {out}")


if __name__ == "__main__":
    main()
