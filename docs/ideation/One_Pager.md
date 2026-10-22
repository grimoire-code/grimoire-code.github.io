# GRIMOIRE — Cadrage détaillé

**Le réseau social qui s'adapte à ses utilisateurs, et non l'inverse.**

> **Statut : V3 de travail, version détaillée** pour l'équipe et la préparation des entretiens. La version synthétique destinée au jury se trouve dans `docs/ideation/framing.md`. Toutes les affirmations ci-dessous sont des **hypothèses** issues de notre vision. Elles seront confirmées, corrigées ou abandonnées à partir des entretiens consignés dans `field-evidence/`. Chaque section indique ce qui reste à prouver.

> **Boussole :** les communautés geek sont notre porte d'entrée. La liberté de personnaliser son expérience est notre proposition de valeur. Le grand public est notre ambition.

---

## 1. Le problème

Les membres des communautés geek (joueurs, collectionneurs de jeux de cartes, passionnés de manga, de dev ou de culture pop) font vivre leur passion sur des plateformes qui ne sont pas conçues pour eux. Ce sont eux qui s'adaptent aux plateformes, et non l'inverse.

Nous supposons trois frustrations principales :

- **Une expérience imposée :** les recommandations sont peu maîtrisables et optimisées par chaque plateforme selon ses propres objectifs. L'interface et les formats mis en avant ne se règlent pas, ou peu.
- **Une vie de communauté éclatée :** Discord pour discuter, Instagram pour montrer, Reddit pour débattre. Les contenus sont dispersés, difficiles à réunir et à retrouver.
- **Une maîtrise limitée des données :** les utilisateurs disposent de peu de choix concernant leur hébergement, leur exploitation et leur portabilité, tandis que certaines plateformes reposent sur des modèles publicitaires qu'ils ne maîtrisent pas.

**À prouver sur le terrain :** que ces gênes sont réellement vécues (et pas seulement approuvées quand on les cite), laquelle pèse le plus, et si elle suffit à faire essayer une autre plateforme.

---

## 2. Cible et personas

**Segment visé en premier : les communautés geek étudiantes** (clubs, associations, groupes de joueurs, communautés de passionnés), accessibles directement par l'équipe pour les premiers entretiens.

| | Persona A — Le membre passionné | Persona B — L'animateur de communauté |
|---|---|---|
| **Profil** | 18-25 ans, étudiant, membre actif de plusieurs communautés | Étudiant qui gère un club, une association ou un serveur communautaire |
| **Journée type supposée** | Discute sur Discord, poste et scrolle sur Instagram, lit et débat sur Reddit | Anime les échanges, publie les annonces et les événements, modère, relaie sur plusieurs plateformes |
| **Contournements actuels supposés** | Multiplie les applis et les comptes secondaires, suit des tags, bricole avec les réglages et filtres existants | Copie la même annonce sur plusieurs réseaux, épingle des messages, centralise des liens dans un salon Discord |
| **Limites de ces contournements** | Fil toujours largement subi, contenus dispersés, temps perdu à passer d'une appli à l'autre | Publications répétées, informations noyées dans le flux de discussion, visibilité dépendante des classements de chaque plateforme |

Ces comportements sont des **hypothèses**, pas des résultats d'entretiens.

**Pourquoi l'animateur compte :** convaincre un animateur, c'est potentiellement amener toute sa communauté. C'est notre meilleure piste face au démarrage à froid d'un nouveau réseau.

**Ambition à terme :** une plateforme généraliste, utilisable sans aucune compétence technique.

**À prouver :** les journées types, les contournements décrits ci-dessus et leur coût réel pour les personas.

---

## 3. La proposition de valeur

**Grimoire est un réseau social open source où chacun garde la main sur ce qu'il voit, sur la façon dont il le voit et sur ses données.**

Nous distinguons trois niveaux :

| Niveau | Contenu |
|---|---|
| **Le problème d'entrée** | Les communautés étudiantes utilisent des plateformes fragmentées et peu personnalisables. |
| **La réponse de Grimoire** | Une expérience sociale unifiée et configurable : publications visuelles, discussions et communautés au même endroit, présentées comme chacun le souhaite. |
| **La différenciation durable** | Chaque utilisateur peut personnaliser son interface, ses recommandations et, à terme, l'hébergement de ses données. |

Les communautés sont notre point d'entrée sur le marché, pas l'identité définitive du produit. Grimoire ne cherche pas à devenir un nouveau Discord.

En termes fonctionnels :

- **Un fil choisi, pas subi :** l'utilisateur sélectionne son algorithme (chronologique, par communauté, ou proposé par d'autres membres), avec une explication lisible de son fonctionnement.
- **Une interface qui s'adapte :** thèmes prêts à l'emploi, puis blocs et mises en page modulables pour qui le souhaite.
- **Des filtres fins :** par tags, mots-clés, formats et comptes, ainsi que le contrôle de qui peut interagir avec soi.
- **Des communautés au même endroit que le reste :** publications, discussions et annonces d'une communauté, consultables dans la durée et dans la présentation choisie par chacun.
- **Des données mieux maîtrisées :** pas de publicité ciblée, export dans un format exploitable, et à terme le choix de l'hébergement.

Ces fonctions suivent nos trois principes : **Simple by default** (rien à configurer pour commencer), **Powerful by choice** (fil, filtres et interface réglables), **Freedom by design** (transparence, portabilité, pas de publicité ciblée).

### Bénéfice opérationnel attendu

| Pour… | Ce qu'il gagne concrètement |
|---|---|
| **Le membre** | Moins d'applications à ouvrir pour suivre ses passions ; un fil qui reflète mieux ses centres d'intérêt ; moins de contenus indésirables ; la possibilité de récupérer ses publications et ses données dans un format exploitable |
| **L'animateur** | Une annonce publiée une fois au lieu de trois ; des informations qui restent retrouvables au lieu d'être noyées dans un chat ; des publications consultables dans un ordre prévisible, sans dépendre exclusivement d'un classement algorithmique |

**Différenciation :** l'utilisateur ne choisit pas seulement ce qu'il publie, mais aussi comment il découvre, organise et consulte les contenus. À terme, thèmes, algorithmes, widgets et extensions communautaires pourront enrichir cette personnalisation.

**À prouver :** lequel de ces bénéfices déclenche réellement l'envie de changer de plateforme.

---

## 4. Les alternatives existantes

| Alternative | Type | Où elle ne répond pas aux personas | Pourquoi ils l'utilisent quand même |
|---|---|---|---|
| **Discord** | Indirecte, mais concurrent principal du segment | Conçu pour la conversation instantanée : les contenus se perdent dans le flux, peu de découverte publique | Gratuit, déjà adopté par la plupart des communautés geek, outils de gestion et de modération complets |
| **Instagram** | Directe (partage visuel) | Les recommandations occupent une place importante, malgré l'existence de modes de consultation alternatifs ; modèle publicitaire | Tout le monde y est, réseau de proches, habitude ancrée |
| **Reddit** | Directe (forums) | Permet le partage visuel, mais propose une personnalisation limitée de la présentation des communautés ; modèle publicitaire | Énorme volume de contenu, communautés et archives existantes |
| **Amino** | Directe (communautés de fans) | Expérience centrée sur l'application mobile ; situation actuelle à documenter | A réuni précisément notre segment autour de communautés thématiques et personnalisables |
| **Tumblr** | Directe (blogs et fandoms) | Activité et pertinence auprès de notre cible à documenter ; peu orienté animation de groupe | Culture fandom forte, thèmes de blog personnalisables |
| **Mastodon, Pixelfed, Lemmy** (Fédivers) | Directe (réseaux décentralisés) | Le choix d'une instance et la découverte peuvent constituer des freins à l'entrée | Valeurs proches : sans publicité, données décentralisées |
| **Bluesky** | Directe (réseau décentralisé) | Ne propose pas nécessairement les mêmes outils d'organisation communautaire que Discord ou Reddit | Fils personnalisables et modération au choix, réseau déjà en place |

Les limites indiquées sont à confronter aux usages réels des personnes interrogées.

**Question centrale pour la suite :** pourquoi les réseaux décentralisés et les plateformes communautaires comme Amino n'ont-ils pas remplacé Discord, Instagram et Reddit auprès de nos personas ? La réponse définira le positionnement de Grimoire.

---

## 5. Hypothèses prioritaires à vérifier

| Hypothèse | Axe | Question |
|---|---|---|
| **H1 — Frustration** | Problème | Les membres de communautés geek étudiantes rencontrent-ils réellement des difficultés liées aux recommandations, à la fragmentation ou au manque de contrôle ? |
| **H2 — Usage** | Produit | Utiliseraient-ils effectivement des contrôles simples pour adapter leur fil et leur interface, au lieu de garder les réglages par défaut ? |
| **H3 — Adoption** | Marché | Ces bénéfices justifient-ils l'essai d'une nouvelle plateforme malgré leurs habitudes et leurs réseaux existants ? |
| **H4 — Animateurs** | Distribution | Un animateur pourrait-il entraîner sa communauté dans l'adoption de Grimoire ? |

**H4 est notre hypothèse la plus stratégique :** elle permet d'envisager un lancement sans convaincre individuellement des centaines d'utilisateurs. Elle soulève une question clé pour les entretiens : pourquoi un animateur prendrait-il le risque de déplacer sa communauté sur une plateforme encore vide ? Une piste à explorer, sans préjuger de la solution : un bénéfice suffisant pour que Grimoire soit utilisé **en complément** de Discord, plutôt qu'en remplacement immédiat.

**Prochaine étape :** entretiens utilisateurs, analyse des contournements existants et identification du bénéfice prioritaire à démontrer dans le MVP.

---

## Sources

- Entretiens terrain : *à venir* (`field-evidence/`)

---

**Grimoire — Your network. Your rules. Your experience.**
