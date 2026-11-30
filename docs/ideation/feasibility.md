# Grimoire — Étude de faisabilité

**Le réseau social qui s'adapte à ses utilisateurs, et non l'inverse.**

> **Statut : V1, 30/11/2026.** Étude préliminaire, établie à partir du cadrage ([framing.md](framing.md), [One_Pager.md](One_Pager.md)) et d'un terrain encore mince : 1 auto-observation ([Observation 00](field-evidence/00-observation-fondateur.md)), 0 entretien externe sur un objectif d'au moins 10. Elle identifie ce que le problème impose et les options qu'il laisse ouvertes. **Aucune technologie n'est choisie ici** : ce choix appartient à la phase 2. Les montants sont des ordres de grandeur, chacun repose sur une hypothèse écrite à côté ; les points juridiques marqués *à vérifier* doivent être confirmés par un juriste avant tout lancement.

**Périmètre étudié :** le cœur du MVP envisagé, c'est-à-dire un réseau social (publications, communautés, messages) avec fils par profils et routines, recommandations expliquées et Dual View, sur web et mobile. Les jeux, les Orbes, la marketplace et l'auto-hébergement sont traités à part, comme des perspectives (section 4).

---

## 1. Faisabilité technique

### 1.1 Ce que le problème impose

| Besoin produit | Données ou services qu'il impose |
|---|---|
| Publier, suivre des communautés, discuter | Comptes, graphe social (abonnements, communautés), contenus texte et médias, messages en temps quasi réel |
| Fils par profils et routines | Configuration des profils (sujets, formats, plages horaires), signaux d'interaction pour le classement |
| Décrire ses intentions (« ce que je veux voir ») | Interprétation de texte libre : règles par mots-clés, ou modèle de langage (API externe ou modèle hébergé) |
| Recommandations expliquées | Conserver, pour chaque contenu proposé, la règle ou le signal qui l'a fait remonter |
| Dual View | Deux vues indépendantes à l'écran : deux flux de données, deux lecteurs média, un seul son actif |
| Maîtrise des données | Export dans un format exploitable, suppression effective, registre des traitements |
| Veille sur des sources externes | Flux publics ouverts (RSS, Atom) ; les API des grandes plateformes sont exclues (voir 1.2) |

### 1.2 Dépendances externes

| Dépendance | Pourquoi | Point de blocage possible |
|---|---|---|
| Hébergement, stockage objet, CDN | Médias (images, vidéos courtes), base de données, diffusion | La vidéo domine le coût et la complexité (transcodage, bande passante) |
| Magasins d'applications (Apple, Google) | Distribution mobile | Règles sur les contenus générés par les utilisateurs : signalement, blocage et modération exigés ; commission sur les achats numériques (voir 3.3) |
| Notifications push (services d'Apple et de Google) | Messages, annonces de communauté | Dépendance imposée par les plateformes mobiles, sans alternative sur iOS |
| E-mail transactionnel | Inscription, récupération de compte | Délivrabilité ; coût faible |
| Modèle de langage ou d'embeddings (optionnel) | Fils décrits par intentions | Coût par requête, données envoyées à un tiers, transferts hors UE si le fournisseur n'est pas européen |
| Outils de détection de contenus illégaux | Réagir aux contenus pédocriminels ou terroristes | Accès aux bases de hachage soumis à conditions ; *à documenter* |
| Flux RSS et Atom | Veille sur des sources externes | Droits d'auteur : afficher un extrait et un lien, pas l'article complet |
| API de Reddit, Discord, Instagram, X | *Non retenues* | Accès restreint ou payant, conditions d'utilisation qui limitent l'agrégation : Grimoire ne s'appuie pas dessus |

### 1.3 Contraintes matérielles

Aucun matériel spécifique. Le Dual View sur mobile est la contrainte la plus forte : deux panneaux, potentiellement deux vidéos, sur un téléphone d'entrée ou de milieu de gamme. Pistes : une seule vidéo décodée à la fois, l'autre panneau en pause ; un seul son actif, comme dans la [maquette](https://claude.ai/artifact/XsV6P2SCSiTXQKNwCza4bh) ([export PDF](../../assets/prototype/dual-view.pdf)).

### 1.4 Options laissées ouvertes (décision en phase 2)

| Question | Options | Ce qui fera pencher |
|---|---|---|
| Clients | Web seul d'abord · web et applications natives · application multiplateforme | Usage mobile réel du segment (entretiens), coût de plusieurs bases de code |
| Fils par intentions | Règles et mots-clés · embeddings · modèle de langage | Qualité perçue en test, coût, données envoyées à un tiers |
| Architecture du réseau | Centralisée · fédérée via un protocole ouvert existant | Effort de modération, découverte, cohérence avec les valeurs du projet |
| Messages | Chiffrés de bout en bout ou non | Arbitrage entre confidentialité et capacité de modération |

### 1.5 Risques techniques principaux

1. **Démarrage à froid des recommandations :** peu de contenus et peu de signaux au lancement. *Atténuation :* fils d'abord chronologiques et par abonnements ; la recommandation vient ensuite.
2. **Coût et complexité de la vidéo.** *Atténuation :* vidéos courtes, durée et poids plafonnés, pas de diffusion en direct dans le MVP.
3. **Modération à l'échelle** (voir 2.3). *Atténuation :* outils de modération pour les animateurs dès le départ.
4. **Ergonomie du Dual View sur petit écran.** *Atténuation :* tests d'usage sur la maquette avant toute réalisation.

**Verdict technique :** faisable par une équipe d'environ sept personnes si le MVP reste centré sur le texte, l'image et la vidéo courte, sans fédération ni jeux. Aucune brique ne relève de la recherche ; la difficulté tient au volume (médias, modération), pas à une impossibilité.

---

## 2. Faisabilité juridique et réglementaire

### 2.1 Données personnelles traitées (RGPD)

| Données | Finalité | Base légale envisagée |
|---|---|---|
| Compte : identifiant, e-mail, mot de passe, date de naissance | Fournir le service, vérifier l'âge | Exécution du contrat (art. 6.1.b) ; obligation légale pour l'âge |
| Contenus publiés, communautés rejointes, messages | Fournir le service | Exécution du contrat |
| Interactions (lectures, réactions, temps passé) | Classer les fils | Exécution du contrat pour le fil choisi par l'utilisateur ; consentement pour toute personnalisation au-delà, révocable à tout moment |
| Profils, routines, intentions décrites | Composer les fils | Exécution du contrat |
| Journaux techniques | Sécurité, obligations légales de conservation | Intérêt légitime, obligation légale |

**Données sensibles (art. 9) :** l'appartenance à certaines communautés (religion, santé, orientation sexuelle, opinions politiques) peut révéler des données sensibles, même si Grimoire ne les demande pas. *Conséquences :* ne pas exploiter ces appartenances pour la recommandation sans consentement explicite, et ne pas les rendre publiques par défaut.

**Mineurs :** la cible étudiante est majeure, mais l'ambition grand public inclut des adolescents. En France, un mineur ne peut consentir seul au traitement de ses données qu'à partir de 15 ans (loi Informatique et Libertés, art. 45). Le cadre bouge vite :

- La loi du 7 juillet 2023 sur la « majorité numérique » prévoyait une vérification de l'âge et un accord parental en dessous de 15 ans ; son entrée en application reste *à vérifier*.
- Une loi interdisant les réseaux sociaux aux moins de 15 ans a été adoptée définitivement le 21 juillet 2026. Elle devait s'appliquer au 1er septembre 2026 pour les nouveaux comptes et au 1er janvier 2027 pour les comptes existants, avec une vérification de l'âge.
- Le Conseil constitutionnel a censuré son article 1er, c'est-à-dire l'interdiction elle-même, le 14 août 2026 (décision n° 2026-911 DC). Motifs : une interdiction générale, sans tenir compte de la situation du mineur ni des risques propres à chaque service, et une preuve de l'âge imposée à tous les utilisateurs, majeurs compris, sans garanties pour la vie privée. Un nouveau texte est annoncé pour le printemps 2027.

*Conséquence :* inscription réservée aux 15 ans et plus au lancement, avec une étape de vérification de l'âge prévue dès la conception et respectueuse de la vie privée (prestataire tiers ou solution publique, sans conserver de pièce d'identité). Son coût est chiffré en section 3.2 ; le texte de remplacement est à suivre avant tout lancement.

**Droits des personnes :** accès, rectification, effacement, opposition au profilage (art. 21) et portabilité (art. 20). L'export des données, promis par le projet, répond directement à l'article 20.

**Sous-traitants et transferts :** hébergeur, e-mail, notifications push et un éventuel fournisseur de modèle de langage sont des sous-traitants (contrat au sens de l'art. 28). Un fournisseur situé hors de l'UE implique un transfert encadré (chapitre V). *Préférence :* hébergement dans l'UE.

**Formalités :** registre des traitements ; analyse d'impact (AIPD) probable, puisque le service repose sur du profilage ; désignation d'un DPO à évaluer selon le volume.

### 2.2 Réglementation des plateformes (DSA, règlement UE 2022/2065)

Grimoire serait une « plateforme en ligne » au sens du DSA :

- **Pour tout hébergeur :** mécanisme de signalement des contenus illicites (art. 16), motivation des décisions de modération (art. 17), point de contact, conditions générales claires.
- **Pour les plateformes :** système interne de réclamation (art. 20) ; transparence des systèmes de recommandation, c'est-à-dire en expliquer les principaux paramètres et les options pour les modifier (art. 27) ; protection des mineurs, dont l'interdiction de la publicité ciblée par profilage auprès d'eux (art. 28).
- **Allègements :** les micro et petites entreprises sont dispensées d'une partie de ces obligations (art. 19) ; le périmètre exact est *à vérifier*.

**Point fort pour Grimoire :** l'article 27 demande précisément ce que le projet veut offrir, des recommandations expliquées et réglables. La conformité devient un argument, pas seulement une contrainte.

**Contenus terroristes :** retrait dans l'heure qui suit une injonction d'une autorité (règlement UE 2021/784), ce qui suppose une personne joignable en permanence.

### 2.3 Modération et responsabilité

En tant qu'hébergeur, Grimoire n'est pas responsable des contenus publiés tant qu'il agit promptement après un signalement. Cela suppose des outils (signalement, blocage, file de modération) et des personnes pour traiter les signalements. Les animateurs de communauté peuvent assurer un premier niveau, sans transfert de la responsabilité légale.

### 2.4 Droits sur les contenus et les services tiers

- **Contenus des utilisateurs :** ils en restent propriétaires ; les conditions générales accordent à Grimoire une licence limitée à l'affichage et à la diffusion dans le service.
- **Musique et vidéos protégées :** la maquette montre un format « musique ». Diffuser de la musique protégée exige des licences coûteuses. *Conséquence :* pas de catalogue musical dans le MVP ; seuls les contenus dont l'utilisateur détient les droits sont acceptés. L'application éventuelle de l'article 17 de la directive 2019/790 (plateformes de partage de contenus) est *à évaluer*.
- **Flux RSS :** extrait et lien vers la source, pas de reproduction intégrale.
- **API des grandes plateformes :** non retenues (voir 1.2), ce qui écarte les risques liés à leurs conditions d'utilisation.
- **Licence du code :** le projet sera open source ; le choix de la licence conditionne ce qu'un tiers peut faire du code, notamment l'héberger comme service concurrent. Décision en phase 2.

### 2.5 Intelligence artificielle (règlement UE 2024/1689)

Si les fils par intentions utilisent un modèle de langage, Grimoire en est le **déployeur**. Un système de recommandation de contenus ne figure pas parmi les usages à haut risque ; les obligations portent surtout sur la transparence envers l'utilisateur. Les obligations les plus lourdes pèsent sur le fournisseur du modèle. *À vérifier* au moment du choix d'une option (1.4).

**Verdict juridique :** aucun obstacle rédhibitoire identifié. Les exigences les plus coûteuses sont la modération (DSA, contenus illicites) et la gestion des mineurs. Le positionnement du projet (pas de publicité ciblée, recommandations expliquées, export des données) va dans le sens de la réglementation.

---

## 3. Viabilité économique

### 3.1 Hypothèses de travail

| Hypothèse | Valeur retenue | Justification |
|---|---|---|
| Scénario pilote | 10 communautés étudiantes, environ 1 000 utilisateurs actifs par mois | Cible d'entrée, accessible directement par l'équipe |
| Scénario cible | 50 000 utilisateurs actifs par mois | Ordre de grandeur d'un réseau de niche installé |
| Bande passante consommée | Environ 2 Go par utilisateur actif et par mois | Fil mêlant images et vidéos courtes ; *à mesurer* |
| Stockage ajouté | Environ 50 Mo par utilisateur actif et par mois | Une minorité publie des médias ; *à mesurer* |
| Équipe | Étudiants non rémunérés pendant les phases 2 et 3 (T8 à T10) | Cadre du projet de fin d'études |

Les prix unitaires retenus sont ceux couramment pratiqués par les hébergeurs européens ; ils restent *à vérifier* au moment du choix d'un fournisseur.

### 3.2 Coûts mensuels, ordres de grandeur

| Poste | Pilote (1 000 actifs) | Cible (50 000 actifs) | Hypothèse |
|---|---|---|---|
| Calcul et base de données | 50 à 150 € | 500 à 1 500 € | Quelques serveurs, puis une base répliquée |
| Stockage des médias | moins de 10 € | 100 à 400 € | Environ 2,5 To ajoutés par mois au scénario cible, cumul sur un an |
| Bande passante (CDN) | 10 à 30 € | 500 à 2 000 € | Environ 100 To par mois au scénario cible |
| Interprétation des intentions | 0 à 20 € | 20 à 300 € | Interprétation à la création du fil, pas à chaque contenu ; ou modèle hébergé |
| Modération humaine | bénévole (animateurs et équipe) | 2 000 à 4 000 € | 0,5 à 1 équivalent temps plein, en plus des animateurs |
| Juridique (conditions générales, RGPD, conseil) | 2 000 à 5 000 € une fois | 300 à 800 € | Rédaction initiale, puis DPO ou conseil externalisé |
| Comptes développeur, domaine, e-mail | moins de 20 € | 50 à 150 € | Apple : 99 $ par an ; Google : 25 $ une fois |
| **Total hors salaires** | **environ 100 à 250 € par mois** | **environ 3 500 à 9 000 € par mois** | |
| Vérification de l'âge, si une obligation est rétablie | 0 à 50 € | 300 à 3 000 € | Prestataire tiers, 0,10 à 0,50 € par vérification *à vérifier*, sur 3 000 à 6 000 nouveaux comptes par mois au scénario cible ; plus un rattrapage ponctuel des comptes existants. Non inclus dans le total tant que le cadre n'est pas fixé |

**Le vrai coût est l'équipe.** Après l'école, sept personnes salariées représenteraient de l'ordre de 30 000 à 40 000 € par mois, charges comprises. Aucun des scénarios ci-dessus ne le finance.

### 3.3 Revenus et financement envisagés

Le projet exclut la publicité ciblée. Restent :

| Source | Hypothèse | Ordre de grandeur au scénario cible |
|---|---|---|
| Abonnement de soutien (badge, thèmes, sans fonctionnalité réservée) | 2 à 4 % des actifs, 3 € par mois | 3 000 à 6 000 € par mois |
| Cosmétiques et Orbes (perspective) | Dépend de l'écosystème de jeux | Non chiffré à ce stade |
| Dons et financement participatif | Ponctuel | Quelques milliers d'euros par an |
| Subventions open source et innovation | Programmes européens et nationaux, éligibilité *à vérifier* | 10 000 à 50 000 € par dossier retenu |
| Incubation (école, région) | Accompagnement, locaux | Non monétaire |

**Commission des magasins d'applications :** un achat numérique effectué dans une application mobile supporte 15 à 30 % de commission. Un abonnement souscrit sur le web l'évite.

### 3.4 Lecture croisée des trois axes

- **Juridique et coûts :** la modération est le premier poste qui grandit avec l'audience ; sans publicité, aucun revenu ne croît mécaniquement avec elle.
- **Données et modèle économique :** ne pas exploiter les données pour la publicité est un argument face aux alternatives, mais ferme la source de revenus dominante du secteur.
- **Technique et coûts :** limiter la vidéo (durée, poids) est autant une décision économique que technique.
- **Bilan :** au scénario cible, l'abonnement de soutien couvrirait à peu près l'exploitation hors salaires. Financer une équipe exigerait une audience d'un ordre de grandeur supérieur, des subventions, ou une structure associative avec des contributeurs bénévoles. **La viabilité économique dépend d'abord de l'adoption.**

---

## 4. Perspectives hors MVP

| Piste | Point de faisabilité à retenir |
|---|---|
| Écosystème de jeux | Mini-jeux légers intégrés : faisable. Jeux plus ambitieux : un projet à part entière, hors de portée d'une équipe de sept en parallèle du réseau |
| Orbes | Monnaie non convertible en argent, sans mécanique aléatoire payante, pour rester hors du droit des jeux d'argent ; commission des magasins d'applications sur les achats |
| Marketplace (thèmes, algorithmes partagés) | Exécuter du code de tiers pose des questions de sécurité ; commencer par des configurations déclaratives |
| Auto-hébergement, réplication | Complexité forte, et responsabilité de modération partagée avec des hébergeurs tiers ; à étudier après le MVP |

---

## 5. Hypothèse la plus risquée

**H4, adoption par les animateurs : un animateur de communauté étudiante utilisera Grimoire pour ses annonces, en complément de Discord, et y entraînera ses membres.**

Pourquoi c'est la plus risquée :

- Tout le reste en dépend. Un réseau social vide n'a aucune valeur, et la viabilité économique (section 3) repose entièrement sur l'audience.
- Le terrain n'en dit rien aujourd'hui : aucun animateur interrogé.
- C'est là que l'alternative est la plus forte : Discord est gratuit, déjà adopté et complet.

Une difficulté technique (le Dual View sur mobile) ou juridique (les mineurs) peut se contourner ; une absence d'adoption, non.

**Comment nous comptons la traiter :**

1. **Entretiens (décembre 2026) :** au moins 10 entretiens externes, dont au moins 4 animateurs de clubs ou d'associations, menés selon le Mom Test, c'est-à-dire sur des faits passés plutôt que sur des intentions. Questions clés : où leurs annonces se perdent-elles aujourd'hui, que font-ils pour y remédier, combien de temps cela leur coûte.
2. **Test sans code (janvier 2027) :** avec 2 ou 3 animateurs volontaires, tenir pendant 4 semaines un espace d'annonces centralisé avec des outils existants, à côté de leur Discord, et observer qui y publie et qui le consulte.
3. **Critères de décision, fixés à l'avance :**
   - *Signal positif :* au moins la moitié des animateurs interrogés décrivent spontanément le problème des annonces perdues, et au moins 2 animateurs publient chaque semaine pendant le test.
   - *Signal négatif :* le problème n'est cité qu'après relance, ou le test s'arrête faute de publications. Dans ce cas, nous recentrons la proposition sur le membre (veille, profils) et revoyons la stratégie de distribution avant la phase 2.

---

## Sources

- [Cadrage synthétique](framing.md) et [cadrage détaillé](One_Pager.md)
- [Observation 00 — Vécu d'un fondateur](field-evidence/00-observation-fondateur.md)
- Règlement (UE) 2016/679 (RGPD) ; loi n° 78-17 Informatique et Libertés ; loi n° 2023-566 du 7 juillet 2023 (majorité numérique)
- Conseil constitutionnel, [décision n° 2026-911 DC du 14 août 2026](https://www.conseil-constitutionnel.fr/actualites/communique/decision-n-2026-911-dc-du-14-aout-2026-communique-de-presse) (censure de l'interdiction des réseaux sociaux aux moins de 15 ans adoptée le 21 juillet 2026)
- Règlement (UE) 2022/2065 (DSA) ; règlement (UE) 2021/784 (contenus terroristes en ligne)
- Directive (UE) 2019/790 (droit d'auteur dans le marché unique numérique)
- Règlement (UE) 2024/1689 (règlement sur l'intelligence artificielle)

---

**Grimoire — Your network. Your rules. Your experience.**
