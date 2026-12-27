# Carte réelle du jeu « Centrale Béton Vaison »

Fabrique `jeu/carte.js` et `jeu/photos.js` à partir des données ouvertes de l'IGN (BD TOPO, RGE ALTI, BD ORTHO, Licence Ouverte 2.0 :
garder la mention « © IGN » sur l'écran d'accueil du jeu). Carré de 14 km centré sur la centrale, à l'échelle 1.
Repère du jeu : x vers l'est, z vers le sud, en mètres, origine = l'adresse de la centrale (`o.txt`, Lambert 93).

Dans un dossier de travail vide (environ 200 Mo, à ne pas mettre dans le dépôt), copier `o.txt` et `villes.json`, puis y lancer :
1. `wfs.py` : routes, bâtiments, végétation, cours d'eau, communes ;
2. `relief.py` : altitudes (20 m autour, 400 m jusqu'au Ventoux) ;
3. `photo.py` puis `photo_pres.py` : photo aérienne (tout, puis 3 km autour et le parc) ;
4. depuis la racine du dépôt : `python3 outils/carte/carte.py <dossier de travail> jeu`.

Réel : tracé, sens et numéros des routes, ronds-points, ponts, bâtiments et hauteurs, bois, vignes, noms.
Inventé : chantiers (posés sur des terrains libres), cases et bascule du dépôt placées d'après la vue aérienne, couleurs des façades, circulation, contrôles, limitations déduites.
Adapté pour la conduite : routes élargies d'un tiers (sauf façade trop proche), relief réduit et lissé près de la centrale (`alt` dans `carte.py`).
Le dépôt est modelé à la main dans `jeu/monde.js` (fonction `depot`) d'après la vue aérienne.

Relief des routes : `lisse()` dans `carte.py` adoucit le profil en long de tout le réseau (moindres carrés), pour une conduite sans bosses.

`adresses.py o.txt ../../jeu/adresses.js` : les adresses de la zone pour la recherche du GPS (Base Adresse Nationale).
