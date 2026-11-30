# Prompts Google Flow pour les vidéos de Grimoire

Ces prompts servent à générer, avec Google Flow, des vidéos courtes à intégrer dans la maquette (fil « Pause ») et dans le teaser. Les vidéos remplacent ou complètent les illustrations fixes actuelles.

## Règles pour toutes les vidéos

- **Contenus fictifs uniquement.** Pas de personne réelle reconnaissable, pas de marque, pas de série, film, artiste ou jeu existant. Le brief demande aussi que rien ne permette d'identifier les personnes interrogées.
- **Pas de texte dans l'image.** Les modèles vidéo écrivent mal : les titres, sous-titres et interfaces s'ajoutent ensuite (maquette, teaser).
- **Prompts en anglais.** Ils donnent de meilleurs résultats. Les notes autour sont en français.
- **Format.** Les vidéos du fil sont en 9:16 ; si le portrait n'est pas proposé, générer en 16:9 et recadrer au centre. Les plans du teaser sont en 16:9.
- **Durée.** Un plan fait 8 secondes. Pour une boucle, demander un mouvement lent et régulier, puis couper au montage.
- **Mention.** Dans la maquette et la vitrine, garder la mention « contenus fictifs » et préciser que ces vidéos sont générées.

## Bibliothèque (ingrédients) à préparer dans Flow

À importer une fois dans la bibliothèque du projet Flow, pour garder une cohérence d'un plan à l'autre :

| Ingrédient | Fichier du dépôt | Sert à |
|---|---|---|
| Le chat roux du carton | l’illustration source `art/pause-videos.html`, scène 1 (dossier d’ingrédients : `00-personnage-chat-roux-gros-plan.jpg`) | Garder le même chat dans les plans 1, 4 et 7 |
| La palette Océan | une capture du fil Pause en thème Océan, `assets/prototype/screens/n-pause-feed.jpg` | Donner la lumière bleu-vert des plans du teaser |
| La mage Archiviste | `site/img/teaser-poster.jpg` ou une image fixe tirée de `demo.html` | Le plan de jeu (plan 12), pour coller au rendu du teaser |
| L'écran de téléphone vert | à générer dans Flow (plan 9) | Incruster ensuite l'interface de la maquette |

Ne pas importer de photo de vraie personne. Pour un chat réel, une photo de son propre animal est possible.

## A · Fil « Pause » (maquette), 9:16

**1. Le carton**
> Handheld smartphone video, vertical 9:16. A fluffy orange tabby cat slowly peeks its head out of a cardboard box on a wooden floor in a warm living room. Late afternoon sunlight comes through a window, dust floats in the light. The cat blinks slowly at the camera, then ducks back inside the box. Natural colors, shallow depth of field, gentle handheld sway. Ambient room sound and a soft cat chirp. No text, no people, no logos.

**2. Le rapport terminé**
> Vertical 9:16 smartphone video at night. A grey cat is asleep, curled like a loaf on the keyboard of an open laptop on a desk. The laptop screen glows blue and shows only blurred abstract shapes. A warm desk lamp on the left, a yellow mug on the right. The cat's ears twitch, it sighs and keeps sleeping. Slow push-in. Quiet room tone, faint purring. No readable text, no brand, no people.

**3. Le rayon de soleil**
> Vertical 9:16 video, locked-off tripod shot. A black and white cat sleeps curled up on a green sofa in a single diagonal beam of sunlight. The light slowly moves across its fur, its belly rises and falls. Calm Sunday afternoon mood, soft film grain. Ambient birdsong from outside. No text, no people.

**4. L'épisode final**
> Vertical 9:16 video in a dark living room. Seen from behind, a cat sits on the back of a sofa, facing a television. The TV shows an abstract glowing sunset over a fantasy skyline, no recognizable show or characters. The colored light flickers on the cat's ears. A bowl of popcorn in the foreground. Cozy evening mood. Soft TV ambience, no dialogue. No text, no logos, no people.

**5. Dans la fosse**
> Vertical 9:16 handheld video from inside a concert crowd at night. Silhouettes of raised hands, a few phone screens glowing, magenta and cyan stage beams sweeping through haze, confetti falling. The performer is only a distant backlit silhouette, not identifiable. Energetic, joyful. Muffled live crowd cheering, no recognizable song. No text, no logos, no faces in focus.

**6. La théorie**
> Vertical 9:16 close-up video. Hands pin printed photos of fictional drawn characters on a cork board and connect them with red string, then circle a question mark sticky note with a red marker. Warm desk lamp light, playful detective mood. Sounds of pins and string. The photos show simple illustrated silhouettes, no real people, no recognizable characters. No readable text.

**7. Le top des génériques**
> Vertical 9:16 overhead video of a cream-colored record player. A black vinyl record spins with a bright yellow center label without text; the tonearm lowers onto the record. Coral pink background, soft studio light, slow rotation. Warm vinyl crackle, no recognizable music. No text, no logos.

**8. Dix minutes de vagues**
> Vertical 9:16 locked-off video of calm ocean waves at dusk, a low pale moon reflected on the water, teal and deep blue tones, small foam lines rolling onto a sandy beach in the foreground. Very slow, meditative, seamless loop feel. Natural wave sound only. No people, no boats, no text.

## B · Teaser, 16:9

Chaque persona est filmé de dos ou par les mains seulement : personne n'est identifiable, et chacun peut s'y projeter.

**9. Ouverture, le défilement du soir** (avant la scène du fil Pause)
> Cinematic 16:9 shot, over-the-shoulder at night. A person lies on a sofa under a blanket, only their hand and phone are visible. The phone screen is a flat chroma green for compositing. The thumb flicks upward in a steady scrolling rhythm. Teal light from the screen washes over the blanket, the room is dark blue. Shallow depth of field, slow drift. Soft room tone. No face, no text, no logos.

**10. Le joueur interrompu** (scène du jeu perdu)
> Cinematic 16:9 close-up of two hands holding a phone horizontally, playing an intense game, the screen is chroma green. A notification vibration, the hands hesitate, one thumb leaves the game to reach the notification. Warm orange room light, tension. Phone vibration sound. No face, no text, no logos.

**11. La veille du matin** (scène de la veille)
> Cinematic 16:9 shot of a desk in the morning: a coffee cup, a laptop with a chroma green screen, a hand scrolling with a trackpad, then rubbing the eyes. Cool morning light from a window. Slightly tired mood. Keyboard and coffee sounds. No face, no text, no logos.

**12. Les Archives, plan de jeu**
> Use the reference image as the first frame. Isometric fantasy dungeon library, a hooded mage with a yellow scarf stands in a glowing rune circle, holding a staff with a bright crystal; a small open book floats beside her. Torches flicker on stone walls lined with colorful book shelves. The camera slowly orbits a few degrees while the rune circle pulses yellow. Stylized 3D game look matching the reference, dark with warm highlights. Magical hum and torch crackle. No text, no UI.

**13. Le club** (avant l'appel à rejoindre l'équipe)
> Cinematic 16:9 shot of a table during a student club evening: hands moving board game pieces, snacks, laughter, warm light, a phone on the table showing a chroma green screen. Faces stay out of frame or out of focus. Friendly, inclusive mood. Ambient chatter and laughter, no clear words. No text, no logos.

## État au 30 novembre 2026

Les 13 plans ont été générés (4 s chacun, 720p) et intégrés :

- les 8 vidéos du fil Pause remplacent les illustrations dans la maquette et dans le teaser ;
- les plans 9, 10, 11 et 13 sont incrustés avec `tools/composite.py` (le plan 10 reçoit la mage animée du plan 12) ;
- les visages du plan 13 sont recadrés hors champ.

Le plan 6 a été régénéré avec de vrais mots (« INDICE », « PREUVE », « SUSPECT ») ; le passage où « SUSPECT » s'écrit par à-coups est remplacé par un fondu vers le post-it déjà entouré.

## Intégrer les vidéos

- **Encodage.** Garder les originaux hors du dépôt. Pour le dépôt et la maquette, réencoder en 720p :
  `ffmpeg -i plan.mp4 -vf scale=-2:1280 -c:v libx264 -crf 28 -preset slow -an -movflags +faststart plan-720.mp4` (9:16), ou `scale=1280:-2` pour le 16:9.
- **Maquette.** Téléverser chaque vidéo dans les ressources du canvas (15 Mo maximum par fichier), puis remplacer l'image de l'élément correspondant du fil Pause par une vidéo en lecture automatique, muette et en boucle, avec l'illustration actuelle comme affiche.
- **Teaser.** Ranger les plans dans `assets/teaser-src/flow/`. Le rendu image par image peut piloter une vidéo en réglant `currentTime` à chaque image ; les écrans verts (plans 9, 10, 11, 13) reçoivent les captures de la maquette.
