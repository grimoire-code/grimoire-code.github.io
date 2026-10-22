# GRIMOIRE — Cadrage détaillé

**Le réseau social qui s'adapte à ses utilisateurs, et non l'inverse.**

> **Statut : V5 de travail, version détaillée** pour l'équipe et la préparation des entretiens. La version synthétique destinée au jury se trouve dans `docs/ideation/framing.md`. Les affirmations ci-dessous restent des **hypothèses**. Chaque section distingue ce que le terrain dit déjà de ce qui reste à prouver, et les problèmes observés des solutions envisagées.

> **Boussole :** les communautés geek sont notre porte d'entrée. La liberté de choisir son expérience est notre proposition de valeur. Le grand public est notre ambition.

> **État des preuves au 22/10/2026 :** 1 auto-observation d'un fondateur ([Observation 00](field-evidence/00-observation-fondateur.md)) ; 0 entretien externe sur un objectif d'au moins 10. Les signaux ci-dessous orientent les entretiens, ils ne valent pas preuve.

---

## 1. Le problème

Les membres des communautés geek (joueurs, collectionneurs de jeux de cartes, passionnés de manga, de dev ou de culture pop) font vivre leur passion sur des plateformes qui ne sont pas conçues pour eux. Ce sont eux qui s'adaptent aux plateformes, et non l'inverse.

Nous supposons quatre frustrations :

- **Une personnalisation peu contextuelle :** les recommandations sont peu maîtrisables, rarement expliquées et optimisées par chaque plateforme selon ses propres objectifs. Certains services permettent déjà de choisir un fil, mais rarement d'orchestrer librement plusieurs profils et routines selon le moment de la journée, l'espace consulté ou l'usage du moment (se détendre, se tenir informé, suivre sa communauté).
  - *Signal terrain (Obs. 00, déclaratif) :* chercher chaque jour un contenu précis dans son fil sans jamais le trouver.
- **Une veille coûteuse :** se tenir informé sur ses sujets demande de trier soi-même un défilement sans fin, et le résultat est vite périmé.
  - *Signal terrain (Obs. 00) :* environ **1 heure par jour** pour constituer une veille déjà dépassée le lendemain, avec le souhait de pouvoir simplement « écrire ce qu'on veut voir ».
- **Une vie numérique éclatée :** Discord pour discuter, Instagram pour se détendre, Reddit pour débattre, un jeu à côté. Les contenus sont dispersés, et passer d'une activité à l'autre fait perdre le fil de l'une ou de l'autre.
  - *Signal terrain (Obs. 00, événement daté) :* une partie impossible à mettre en pause, perdue pour avoir répondu à un proche.
- **Une maîtrise limitée des données :** les utilisateurs disposent de peu de choix concernant leur hébergement, leur exploitation et leur portabilité, tandis que certaines plateformes reposent sur des modèles publicitaires qu'ils ne maîtrisent pas.
  - *Signal terrain :* aucun pour l'instant.

**À prouver sur le terrain :** que ces gênes sont réellement vécues au-delà de l'équipe (et pas seulement approuvées quand on les cite), laquelle pèse le plus, et si elle suffit à faire essayer une autre plateforme.

---

## 2. Cible et personas

**Segment visé en premier : les communautés geek étudiantes** (clubs, associations, groupes de joueurs, communautés de passionnés), accessibles directement par l'équipe pour les premiers entretiens.

| | Persona A — Le membre passionné | Persona B — L'animateur de communauté |
|---|---|---|
| **Profil** | 18-25 ans, étudiant, joueur, membre actif de plusieurs communautés | Étudiant qui gère un club, une association ou un serveur communautaire |
| **Journée type supposée** | Fait sa veille le matin, se détend sur Instagram, suit ses passions sur Reddit et Discord, joue le soir en gardant un œil sur ses messages | Anime les échanges, publie les annonces et les événements, modère, relaie sur plusieurs plateformes |
| **Contournements actuels** | Trie lui-même ses sources pour sa veille ; utilise chaque application comme un « mode » (détente, veille, communauté) ; bascule entre le jeu et le téléphone pour répondre ; bricole avec les réglages et filtres existants | Copie la même annonce sur plusieurs réseaux, épingle des messages, centralise des liens dans un salon Discord |
| **Limites de ces contournements** | Veille chronophage et vite périmée (≈ 1 h/jour, Obs. 00) ; fil toujours largement subi ; partie perdue ou message ignoré lors des bascules (Obs. 00) ; allers-retours permanents entre applications | Publications répétées, informations noyées dans le flux de discussion, visibilité dépendante des classements de chaque plateforme |

Les éléments marqués *Obs. 00* proviennent d'une auto-observation ; le reste est **supposé**, pas encore issu d'entretiens.

**Pourquoi l'animateur compte :** convaincre un animateur, c'est potentiellement amener toute sa communauté. C'est notre meilleure piste face au démarrage à froid d'un nouveau réseau.

**Ambition à terme :** une plateforme généraliste, utilisable sans aucune compétence technique.

**À prouver :** les journées types, les contournements décrits ci-dessus et leur coût réel pour les personas.

---

## 3. La proposition de valeur et la vision produit

**Grimoire est un réseau social open source où chacun choisit ce qu'il voit, comment, pourquoi et à quel moment, et garde la main sur ses données.**

Nous distinguons trois niveaux :

| Niveau | Contenu |
|---|---|
| **Le problème d'entrée** | Les communautés étudiantes utilisent des plateformes fragmentées et peu personnalisables, en particulier selon le contexte. |
| **La réponse de Grimoire** | Une expérience sociale unifiée et configurable : publications, discussions et communautés au même endroit, présentées comme chacun le souhaite et selon le moment. |
| **La différenciation durable** | Chaque utilisateur peut personnaliser ses recommandations, son interface et, à terme, l'hébergement de ses données. |

Les communautés sont notre point d'entrée sur le marché, pas l'identité définitive du produit. Grimoire ne cherche pas à devenir un nouveau Discord, ni une plateforme de jeux : il reste avant tout un réseau social.

### Trois axes qui portent la vision

**1. Des algorithmes personnalisables.** L'utilisateur contrôle ce qu'il voit, comment les contenus sont classés et présentés, pourquoi ils lui sont proposés et à quel moment.

- **Décrire ses intentions :** définir un fil en formulant simplement ce qu'on veut voir, plutôt qu'en triant ses sources à la main.
- **Choisir, créer et partager ses algorithmes :** partir d'algorithmes prêts à l'emploi, les ajuster ou en créer, et les partager avec d'autres membres.
- **Profils et routines :** plusieurs profils (détente, veille, communauté…), activables manuellement ou selon le moment de la journée, le jour de la semaine, l'espace ou le type de contenu.
- **Recommandations expliquées :** chaque contenu proposé peut indiquer pourquoi il apparaît.

Par défaut, des profils prêts à l'emploi évitent toute configuration obligatoire.

**2. Le Dual View.** Un écran partagé ergonomique qui combine, en un geste, deux expériences indépendantes de Grimoire : fils, messages, mini-jeux intégrés, modules. Chaque panneau garde son défilement, ses filtres et son son ; on peut les inverser ou en agrandir un temporairement. Ce n'est pas un gestionnaire de fenêtres, et il ne vise pas à intégrer des jeux externes. [Maquette interactive](https://claude.ai/artifact/XsV6P2SCSiTXQKNwCza4bh) (mobile et ordinateur, contenus fictifs).

**3. Un écosystème de jeux facultatif.** Plusieurs jeux partageant une direction artistique, un personnage, des classes et des cosmétiques. Le roguelite, le runner, le tycoon et le tower defense sont des pistes. Le PvE et le jeu hors ligne sont privilégiés, sans pay-to-win. Les jeux ne sont jamais nécessaires pour utiliser le réseau social : ils prolongent l'expérience, notamment dans le Dual View, et parlent directement à notre segment d'entrée.

### Des problèmes observés aux réponses envisagées

| Problème | Ce que le terrain dit | Réponse envisagée (non validée) |
|---|---|---|
| Personnalisation peu contextuelle | Signal déclaratif (Obs. 00) | Profils, routines, recommandations expliquées |
| Veille coûteuse | ≈ 1 h/jour (Obs. 00) | Fils décrits par intentions |
| Vie numérique éclatée | Partie perdue en basculant vers une messagerie (Obs. 00, jeu externe) | Dual View pour combiner les expériences de Grimoire ; ne règle pas les interruptions des jeux externes |
| Maîtrise limitée des données | Aucun signal | Pas de publicité ciblée, export, à terme choix de l'hébergement |
| *Aucun problème identifié* | — | Écosystème de jeux : composante assumée de la vision, pas une réponse à un besoin validé |

### Autres fonctions de la plateforme

- **Des filtres fins :** par tags, mots-clés, formats et comptes, ainsi que le contrôle de qui peut interagir avec soi.
- **Une interface qui s'adapte :** thèmes prêts à l'emploi, puis blocs et mises en page modulables pour qui le souhaite.
- **Des communautés au même endroit que le reste :** annonces, publications et discussions d'une communauté, centralisées et consultables dans la durée.
- **Des données mieux maîtrisées :** pas de publicité ciblée, export dans un format exploitable, et à terme le choix de l'hébergement.

Ces fonctions suivent nos trois principes : **Simple by default** (rien à configurer pour commencer), **Powerful by choice** (algorithmes, profils, Dual View, interface réglables), **Freedom by design** (transparence, portabilité, pas de publicité ciblée).

### Bénéfice opérationnel attendu

| Pour… | Ce qu'il gagne concrètement |
|---|---|
| **Le membre** | Du temps de veille rendu (aujourd'hui ≈ 1 h/jour dans le cas observé) ; un seul endroit qui passe du mode veille au mode détente sans changer d'application ; deux expériences de Grimoire côte à côte (par exemple ses messages et un fil) sans basculer de l'une à l'autre ; un fil dont il comprend les choix ; la possibilité de récupérer ses publications et ses données dans un format exploitable |
| **L'animateur** | Un espace où annonces, événements et contenus de la communauté sont centralisés au lieu d'être noyés dans un chat ; des informations qui restent consultables dans la durée ; des publications consultables dans un ordre prévisible, sans dépendre exclusivement d'un classement algorithmique |

**Différenciation :** l'utilisateur ne choisit pas seulement ce qu'il publie, mais aussi comment, pourquoi et à quel moment il découvre et consulte les contenus.

**À prouver :** lequel de ces bénéfices déclenche réellement l'envie de changer de plateforme.

---

## 4. Les alternatives existantes

| Alternative | Type | Où elle ne répond pas aux personas | Pourquoi ils l'utilisent quand même |
|---|---|---|---|
| **Discord** | Indirecte, mais concurrent principal du segment | Conçu pour la conversation instantanée : les contenus se perdent dans le flux, peu de découverte publique | Gratuit, déjà adopté par la plupart des communautés geek, outils de gestion et de modération complets |
| **Instagram, TikTok** | Directe (partage visuel, vidéo courte) | Les recommandations occupent une place importante et sont peu expliquées, malgré l'existence de modes de consultation alternatifs ; modèle publicitaire | Tout le monde y est, réseau de proches, divertissement immédiat |
| **Reddit** | Directe (forums) | Permet le partage visuel, mais propose une personnalisation limitée de la présentation des communautés ; modèle publicitaire | Énorme volume de contenu, communautés et archives existantes |
| **Bluesky** | Directe (réseau décentralisé) | Permet déjà de choisir des fils ; l'orchestration de profils selon le contexte et les outils d'organisation communautaire restent à documenter | Fils personnalisables et modération au choix, réseau déjà en place |
| **Agrégateurs de veille** (lecteurs RSS, Google Actualités) | Indirecte (veille) | Organisés par sources plutôt que par intentions ; le tri reste à la charge de l'utilisateur, sans lien avec ses communautés | Gratuits, maîtrisables, déjà installés |
| **Overlays de jeu** (Discord, Steam, consoles) | Indirecte (bascule jeu / messages) | Couverture et confort variables selon les jeux et les supports, à documenter ; ne concerne que la messagerie | Intégrés aux outils déjà utilisés, aucune installation supplémentaire |
| **Amino** | Directe (communautés de fans) | Expérience centrée sur l'application mobile ; situation actuelle à documenter | A réuni précisément notre segment autour de communautés thématiques et personnalisables |
| **Tumblr** | Directe (blogs et fandoms) | Activité et pertinence auprès de notre cible à documenter ; peu orienté animation de groupe | Culture fandom forte, thèmes de blog personnalisables |
| **Mastodon, Pixelfed, Lemmy** (Fédivers) | Directe (réseaux décentralisés) | Le choix d'une instance et la découverte peuvent constituer des freins à l'entrée | Valeurs proches : sans publicité, données décentralisées |

Les limites indiquées sont à confronter aux usages réels des personnes interrogées. L'Obs. 00 ne dit pas encore pourquoi les agrégateurs et les overlays existants ne suffisent pas : c'est une question à poser en entretien. Les overlays restent la réponse aux interruptions des jeux externes, que Grimoire ne prétend pas remplacer.

**Question centrale pour la suite :** pourquoi les réseaux décentralisés et les plateformes communautaires comme Amino n'ont-ils pas remplacé Discord, Instagram et Reddit auprès de nos personas ? La réponse définira le positionnement de Grimoire.

---

## 5. Hypothèses prioritaires et état des preuves

| Hypothèse | Axe | Question | État au 22/10/2026 |
|---|---|---|---|
| **H1 — Frustration** | Problème | Les gênes décrites sont-elles réellement vécues par les membres de communautés geek étudiantes ? | Signal sur trois sous-hypothèses, une seule source interne (voir ci-dessous) |
| ↳ *H-veille* | | La veille coûte du temps pour un résultat vite périmé. | Signal chiffré (≈ 1 h/jour), Obs. 00 |
| ↳ *H-jeu* | | Basculer entre un jeu et une messagerie fait perdre le fil de l'un ou de l'autre. | Signal daté (partie perdue), Obs. 00 |
| ↳ *H-fil* | | Le fil ne permet pas de retrouver ce qu'on cherche. | Signal déclaratif, à préciser (quoi, où, quand), Obs. 00 |
| **H2 — Usage** | Produit | Adopteraient-ils des profils de fil prêts à l'emploi, au lieu de garder le fil par défaut ? | Aucune donnée |
| **H3 — Adoption** | Marché | Ces bénéfices justifient-ils l'essai d'une nouvelle plateforme malgré leurs habitudes et leurs réseaux existants ? | Aucune donnée |
| **H4 — Animateurs** | Distribution | Un animateur pourrait-il entraîner sa communauté dans l'adoption de Grimoire ? | Aucune donnée |

**Question exploratoire, hors H1–H4 :** des jeux intégrés renforceraient-ils l'attachement des membres au réseau, sans détourner Grimoire de son identité de réseau social ? Aucune donnée à ce stade ; à aborder en entretien sans orienter les réponses.

**Limite majeure :** l'unique source est un membre de l'équipe, d'où un biais de confirmation possible. Ces signaux justifient les questions d'entretien, pas les conclusions.

**H4 est notre hypothèse la plus stratégique :** elle permet d'envisager un lancement sans convaincre individuellement des centaines d'utilisateurs. Elle soulève une question clé pour les entretiens : pourquoi un animateur prendrait-il le risque de déplacer sa communauté sur une plateforme encore vide ? Une piste à explorer, sans préjuger de la solution : un bénéfice suffisant pour que Grimoire soit utilisé **en complément** de Discord, plutôt qu'en remplacement immédiat.

**Prochaine étape :** au moins 10 entretiens externes (membres et animateurs), en recoupant en priorité H-veille et H-jeu, les deux signaux les plus concrets, puis analyse des contournements existants et identification du bénéfice prioritaire à démontrer dans le MVP.

---

## 6. Perspectives hors cadrage

Ces pistes font partie de la vision mais ne sont pas des engagements du MVP. Elles ne figurent pas dans la version jury pour garder le pitch centré sur le problème utilisateur.

- **Marketplace communautaire :** thèmes, algorithmes, widgets, mises en page et presets, partagés gratuitement.
- **Auto-hébergement** de ses propres données.
- **Réplication communautaire** volontaire des contenus publics.
- **Orbes :** récompenses contributives et cosmétiques (notamment pour l'écosystème de jeux), sans fonctionnalité payante. Piste de modèle économique, à étudier dans `feasibility.md`.

---

## Sources

- [Observation 00 — Vécu d'un fondateur](field-evidence/00-observation-fondateur.md) (22/10/2026, auto-observation)
- Entretiens externes : *à venir* (`field-evidence/`)

---

**Grimoire — Your network. Your rules. Your experience.**
