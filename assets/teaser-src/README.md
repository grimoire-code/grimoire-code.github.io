# Sources du teaser et du mini-jeu

Tout ce qu'il faut pour régénérer [`assets/teaser.mp4`](../teaser.mp4) (1 min 44, 1080p, 30 i/s) et pour faire tourner la scène de jeu « Les Archives ». Ce n'est pas du code produit : ce sont des supports de présentation, au même titre que la maquette.

## Contenu

| Fichier | Rôle |
|---|---|
| `index.html` | Le teaser, animé avec la Web Animations API. Il s'ouvre sur un plan filmé (défilement du soir), puis 10 s de défilement dans le fil « Pause » avec les vraies vidéos ; la variable `OFF` décale ce qui suit, et `GAPS` insère les plans filmés (`remap()` recalcule chaque image clé). Toutes les animations sont en pause et pilotées par `window.seek(t)`, ce qui rend chaque image déterministe. |
| `game.js` | Le rendu du jeu (canvas 2D, vue isométrique, éclairage, HUD). `GrimoireGame.create(canvas, { layout, script, dpr }).draw(t)` dessine l'image au temps `t`. |
| `demo.html` | Le jeu en temps réel dans le navigateur, avec les trois scripts. |
| `blank.html` | Page vide qui charge `game.js`, utilisée par `tools/gamestill.mjs`. |
| `assets/` | Captures de la maquette utilisées par le teaser (fil Pause, fil, intentions, routines, algorithme, réglages, messages). |
| `art/pause-videos.html` | Les huit illustrations originales des vidéos du fil Pause (SVG), exportées avec `tools/svgshots.mjs`. |
| `assets/flow/` | Vidéos Google Flow : les 8 vidéos du fil Pause (720p, sans son) et les 4 plans filmés déjà incrustés (`broll-*.mp4`, avec leur son d'ambiance en `.wav`). |
| `tools/composite.py` | Incruste les écrans de la maquette dans les écrans verts des plans Flow (détection du vert, perspective, masque doux). Il faut les originaux Flow, gardés hors du dépôt (`teaser.zip`). |
| `flow-prompts.md` | Prompts Google Flow pour générer les vidéos du fil Pause et des plans du teaser, avec les ingrédients à préparer. |
| `tools/` | Pilote Chrome sans dépendance (`cdp.mjs`), rendu image par image (`frames.mjs`), musique procédurale (`music.py`), image fixe du jeu (`gamestill.mjs`), impression PDF (`print.mjs`). |

Le jeu accepte trois mises en page (`full`, `panel`, `cine`) et quatre scripts :

- `lose` : ouverture du teaser, la partie est perdue quand le message arrive ;
- `win` : la partie se met en pause pendant la réponse, puis le Gardien tombe ;
- `cine` : exploration sans combat, pour les images fixes ;
- `live` : boucle sans fin, une salle toutes les 8,4 s, utilisée dans le panneau Jeu de la [maquette interactive](https://claude.ai/artifact/XsV6P2SCSiTXQKNwCza4bh). L'appelant tient l'horloge : mettre en pause revient à ne plus avancer `t`.

## Voir sans rien installer

Ouvrir `index.html?play` dans Chrome lit le teaser en temps réel (sans le son). Ouvrir `demo.html` montre le jeu.

## Régénérer la vidéo

Prérequis : Google Chrome, Node.js 22 ou plus, Python 3 avec NumPy, ffmpeg. Pour refaire les incrustations : OpenCV et Pillow, puis `python3 tools/composite.py <originaux Flow> assets/flow assets <sortie>` et copier les `broll-*` dans `assets/flow/`.

```sh
cd assets/teaser-src
python3 tools/music.py /tmp/grimoire-music.wav
FMT=png node tools/frames.mjs "file://$PWD/index.html" /tmp/grimoire-frames 30   # environ 3 100 images sans perte
sh tools/export.sh /tmp/grimoire-frames /tmp/grimoire-music.wav ../../exports
cp ../../exports/teaser.mp4 ../teaser.mp4 && cp ../../exports/teaser-discord.mp4 ../teaser-discord.mp4
```

`tools/export.sh` produit trois versions : `teaser-master.mov` (H.264 sans perte et son PCM, la version non compressée, plusieurs Go, gardée hors du dépôt dans `exports/`), `teaser.mp4` (1080p, CRF 18, pour la vitrine) et `teaser-discord.mp4` (720p en deux passes, toujours sous 8 Mo, pour Discord).

Pour prévisualiser quelques instants seulement : `node tools/frames.mjs "file://$PWD/index.html" /tmp/apercu 30 3.1,52.5,55.2`.

L'affiche du site se tire de la vidéo : `ffmpeg -y -ss 19.6 -i ../teaser.mp4 -frames:v 1 -vf scale=1280:-1 -q:v 4 ../../site/img/teaser-poster.jpg`.

## Modifier

- **Un texte ou un timing :** les scènes sont décrites en haut du script de `index.html` ; chaque élément a ses images clés en secondes.
- **Le jeu :** les scripts sont dans `makeScript()` en tête de `game.js` (ennemis, sorts, coups reçus, instants de pause, de butin et d'étage). Après une modification, reporter `game.js` dans les artboards `Main.dc.html` et `Desktop.dc.html` de la maquette, où il est intégré tel quel.
- **La musique :** les notes et les bruitages sont posés à la main dans `tools/music.py`, calés sur les mêmes instants que le teaser.
- **Les captures :** elles viennent de la maquette interactive ; les remplacer garde les mêmes noms de fichiers.
