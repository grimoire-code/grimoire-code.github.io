<p align="center">
  <img src="assets/branding/banner.png" alt="Grimoire" />
</p>

# Grimoire

**Le réseau social qui s'adapte à ses utilisateurs, et non l'inverse.**

*Simple by default. Powerful by choice. Freedom by design.*

Grimoire est un projet de réseau social open source où chacun garde la main sur ce qu'il voit, sur la façon dont il le voit et sur ses données. Il est développé dans le cadre de l'End of Study Project (ESP) d'Epitech.

> **Statut : phase 1, idéation (T7).** Le projet est au stade de cadrage : aucune ligne de code produit, aucune stack arrêtée. Toutes les affirmations des documents sont des hypothèses à confronter au terrain.

## Documents

| Document | Contenu |
|---|---|
| [docs/ideation/framing.md](docs/ideation/framing.md) | Cadrage synthétique (une page) : problème, personas, proposition de valeur, alternatives |
| [docs/ideation/One_Pager.md](docs/ideation/One_Pager.md) | Cadrage détaillé, pour l'équipe et la préparation des entretiens |
| [docs/ideation/field-evidence/](docs/ideation/field-evidence/) | Notes d'entretiens et d'observations, anonymisées |
| [docs/ideation/feasibility.md](docs/ideation/feasibility.md) | Étude de faisabilité technique, juridique et économique, et hypothèse la plus risquée |
| [docs/recruitment/job-descriptions/](docs/recruitment/job-descriptions/) | Profils recherchés pour le Mercato : six fiches, prérequis et compétences à acquérir |
| [assets/branding/](assets/branding/) | Logo, bannière et charte graphique |
| [presentations/pitch-t7.pdf](presentations/pitch-t7.pdf) | Support de soutenance (18 diapositives), source dans [presentations/pitch-t7/](presentations/pitch-t7/) et [notes d'oral](presentations/pitch-t7-notes.md) |
| [site/](site/) | Vitrine publique, en ligne sur [grimoire-code.github.io](https://grimoire-code.github.io/) et déployée par [.github/workflows/pages.yml](.github/workflows/pages.yml). Tous les documents du dépôt y sont consultables |
| [Maquette du Dual View](https://claude.ai/artifact/XsV6P2SCSiTXQKNwCza4bh) | Maquette interactive (mobile et ordinateur) : deux panneaux indépendants, formats de fil, son, plein écran, mini-jeu animé avec pause ; écrans intentions, routines, algorithme, apparence et données. Contenus fictifs, aucune fonctionnalité réelle |
| [assets/prototype/dual-view.pdf](assets/prototype/dual-view.pdf) | Export PDF de la maquette, 29 écrans commentés : Dual View sur mobile et ordinateur, intentions, routines, algorithme, apparence et données |
| [assets/teaser.mp4](assets/teaser.mp4) | Teaser vidéo (1 min 44) : la friction, la vision, l'appel à rejoindre l'équipe |
| [assets/teaser-discord.mp4](assets/teaser-discord.mp4) | Le même teaser en 720p, sous 8 Mo, pour le partager sur Discord |
| [assets/teaser-src/](assets/teaser-src/) | Sources du teaser et du mini-jeu « Les Archives », avec la procédure pour régénérer la vidéo |

## Dépôts

- **Dépôt de référence :** [grimoire-code/grimoire-code.github.io](https://github.com/grimoire-code/grimoire-code.github.io). C'est ici qu'on pousse et qu'on ouvre les pull requests.
- **Dépôt Epitech :** recopié automatiquement à chaque push sur `main` (branches et tags) par [.github/workflows/mirror.yml](.github/workflows/mirror.yml). On n'y pousse rien directement : ce serait écrasé au push suivant.

Après un clone : `git config core.hooksPath .githooks`.
