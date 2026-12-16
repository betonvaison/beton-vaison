# Site Béton Vaison Matériaux — consignes permanentes

## Branches
- `site-complet` : le site complet (branche de travail). Ce fichier et `outils/` n'existent qu'ici.
- `main` : servie par GitHub Pages. Page d'attente « Bientôt en ligne » + aperçu caché
  `apercu-e5a172ae/` (index.html = celui de site-complet avec `<meta name="robots" content="noindex, nofollow">`).
- Le site ne doit pas être public tant que le client ne l'a pas dit.

## Règles absolues
- **Aucun prix sur le site** (ni dans le dépôt) : la grille tarifaire reste interne.
- Ne jamais écrire d'e-mail personnel, de mot de passe ou d'identifiant dans le code.
- Ton : sobre, classe, simple d'utilisation (clients pas toujours à l'aise avec l'informatique).

## Photos envoyées par le client
Chaque photo ajoutée au site passe par le script, sans exception :

    python3 outils/photo.py PHOTO_SOURCE img/nom-explicite.jpg

Le script : remet à l'endroit, 1600 px max, ajoute **le logo HD au B gris foncé** (`outils/logo-photo.png`, tiré de LOGO_BV_HD.pdf)
en bas à droite sur une petite plaque blanche aux coins arrondis, JPEG qualité 86, supprime les métadonnées (GPS…).
Ne jamais utiliser `img/logo.png` sur les photos (le B blanc ne se voit pas assez : refusé par le client).
Les photos déjà en ligne portent déjà le logo : ne pas les retraiter.
Toujours regarder le résultat avant de publier, puis ajouter la photo dans « Nos réalisations »
(`#gal` : 5 visibles, les autres avec `hidden data-plus`) avec un `alt` descriptif.
