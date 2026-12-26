# Site Béton Vaison Matériaux — consignes permanentes

## Branches et publication
- `site-complet` : branche de travail. Les sources du site sont dans `src/` (gabarit `layout.html`,
  une page par fichier dans `src/pages/`, `produits.json` pour les sables & graviers, `assets/`, `static/`)
  et le script `outils/build.py` construit le site. Ce fichier et `outils/` n'existent qu'ici.
- `main` : servie par GitHub Pages (www.beton-vaison.fr). Contient le site construit + l'outil interne
  « Live camion » (`live-camion/`, `toupies*/`, géré dans une autre conversation : ne pas y toucher,
  il garde son `noindex`).
- `ouverture-publique` : ancienne branche de préparation, déjà publiée dans `main` ; ne sert plus.
- Publier une modification : éditer `src/`, puis
  `python3 outils/build.py <copie de main> --date AAAA-MM-JJ`, vérifier, committer dans main.
- Pages : / , /beton/, /pompe-a-beton/, /sables-graviers/, /blocs-beton/, /calculateur/, /contact/,
  /mentions-legales.html. Chacune a son titre, sa description, son H1 et son adresse canonique
  (définis dans `PAGES` de build.py). Le sitemap est généré.

## Règles absolues
- **Aucun prix sur le site** (ni dans le dépôt) : la grille tarifaire reste interne.
- Ne jamais écrire de mot de passe ou d'identifiant dans le code.
- E-mail public choisi par le client : vaisonmateriaux@gmail.com, toujours protégé contre les robots :
  jamais écrit en clair dans le HTML (liens `<a data-m>` remplis par site.js ; script dédié dans les mentions légales).
- Pas de liste de villes sur le site. Toujours « Sables & graviers », dans cet ordre.
- Ton : sobre, classe, simple d'utilisation (clients pas toujours à l'aise avec l'informatique).

## Photos envoyées par le client
Chaque photo ajoutée au site passe par le script, sans exception, en deux temps :

    python3 outils/photo.py SOURCE img/nom-explicite.jpg --analyse   # propose les zones calmes
    python3 outils/photo.py SOURCE img/nom-explicite.jpg --pos hd    # ou --xy 0.8,0.1

1. **Regarder chaque photo** et choisir l'emplacement du logo photo par photo (demande du client) :
   jamais devant le camion, la pompe, l'ouvrage, les personnes ou le sujet principal ;
   de préférence dans le ciel ou une zone calme. `--analyse` aide, mais c'est l'œil qui décide.
2. Logo posé **directement sur la photo, sans fond ni plaque** (demande du client).
   Version auto selon la luminosité de l'endroit :
   - `fonce` = logo HD au B gris foncé (`outils/logo-photo.png`, tiré de LOGO_BV_HD.pdf) sur zone claire ;
   - `clair` = variante officielle au B blanc (`outils/logo-photo-clair.png`, tirée de LOGO_VARIATION_BV.pdf)
     sur zone sombre. Préférer une zone claire avec le logo foncé quand c'est possible.
3. Regarder le résultat avant de publier.

Le script remet à l'endroit, 1600 px max, JPEG qualité 86, supprime les métadonnées (GPS…).
Ne jamais utiliser `img/logo.png` sur les photos (refusé par le client).
Les photos déjà en ligne portent déjà le logo : ne pas les retraiter.
Ajouter ensuite la photo dans « Nos réalisations » (`#gal` dans `src/pages/accueil.html` : 5 visibles, les autres avec
`hidden data-plus`) avec un `alt` descriptif.

## Calculateur sables et graviers
- Densités = grille interne du client (sans les prix). Le client compte le volume **foisonné,
  tel quel dans la benne** : ne pas ajouter de majoration pour couche compactée (refusé par le client).
- Exception validée par le client : Recyclé 30/80 = 1,5 (grille : 1,7 ; sans fines + béton poreux).

## Reste à faire (au 24/12/2026)
- **Site en ligne depuis le 24/12/2026** (accord du client donné ce jour-là, commit c94b8d8 sur `main`).
  Toute nouvelle modification du site public demande de nouveau l'accord du client avant de pousser sur `main`.
- Search Console validé et sitemap envoyé (24/12/2026). Compteur Cloudflare Web Analytics en place (code dans `layout.html`
  et les mentions légales) ; invisible pour les visiteurs, chiffres dans le compte Cloudflare du client.
- Avis clients : `src/avis.json`, uniquement de vrais avis Google recopiés mot pour mot, prénom seul, vraie note.
- Les photos légères (`img/w/*.webp`) sont fabriquées par `build.py` à partir de `img/` : ne pas les créer à la main.
- Animations 3D en haut des pages Béton (toupie), Sables & graviers (chargeuse), Blocs béton (mur) : images dans `src/anim/`,
  modèles Blender dans `outils/3d/` (voir LISEZMOI.md), mouvements dans `site.js`. Validées par le client : fluides, jouées une fois,
  engins aux couleurs BV sans marque de constructeur, jamais bloquantes si le réseau est faible.
- Le client ne veut pas pour l'instant : médiateur dans les mentions légales, polices hébergées sur le site, retouche du conseil BF50.
- Photos des produits sables & graviers (« Photo à venir ») quand le client les enverra.
- Rappeler au client de remplacer www.vaisonmateriaux.fr par www.beton-vaison.fr dans Sage (factures, bons).
