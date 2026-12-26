# Images 3D des animations (toupie, chargeuse, mur de blocs)

Modélisées et rendues avec Blender (`pip install bpy==5.1.2 pillow`, Python 3.13), d'après les photos du client.
- `c.py` : outils communs ; `toupie.py`, `charg.py`, `blocs.py` : les modèles ; `tout.sh` : tous les rendus (environ 10 min).
- `prepare.py ../../src/anim` : découpe les rendus et fabrique les webp + `scenes.json`, lus par `scenes()` dans `build.py`.
- Avant de lancer : mettre à côté des scripts les découpes du logo, tirées de `outils/logo-photo*.png` :
  `bv.png` (BV seul), `logo.png` (sans la ligne « professionnels & particuliers »), `bvb.png` (BV tout blanc).
- Pas de marque de constructeur sur les engins.
- `jeu.py` : modèles légers pour le jeu 3D (`jeu/`), avec la benne, la pompe et la Pumi : `SORTIE=../../jeu/modeles.js python jeu.py`.
