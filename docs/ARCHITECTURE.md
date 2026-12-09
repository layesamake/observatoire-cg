# Refonte du site de l'Observatoire National des Transports (ONT)

Document d'architecture, étape 1 du plan de refonte. Version du 8 décembre 2026.

## 1. Objectifs

| Objectif | Réponse technique |
|---|---|
| Performance | Site public généré en statique par **Astro**, servi derrière un CDN ou un cache. Très peu de JavaScript côté navigateur. |
| Sécurité | Plus de WordPress ni de plugins exposés. Le CMS (**Payload**) est isolé sur un sous-domaine d'administration, la base de données n'est pas accessible depuis Internet. |
| Design | Nouvelle charte graphique dérivée du logo actuel (étape 2). |
| Facilité d'édition | Interface d'administration Payload en français, formulaires simples, aperçu avant publication, rôles et droits par profil. |
| Nouvelles fonctions | Cartes, tableaux de données, graphiques, recherche, espace membre, site bilingue FR/EN. |

## 2. Inventaire du site actuel

Relevé via l'API publique WordPress (`/wp-json/wp/v2`) le 8 décembre 2026.

**Pile actuelle :** WordPress, thème Hello Elementor, Elementor Pro, LiteSpeed Cache, Duplicator, Code Snippets, plugins ZipWP / Starter Templates. Hébergement Hostinger. Nom du site dans WordPress : `observatoire-ccc.cg`. Police : Josefin Sans. Couleur d'accent repérée : `#F03D3D`, plus une variable « jaune menu ».

| Type de contenu | Nombre | Remarques |
|---|---|---|
| Pages | 19 | Dont 2 pages qui semblent être des tests (`statis`, `configuration`) |
| Actualités (articles) | 4 | Catégorie « actualites ». Un article a un slug technique (`101-2`) |
| Publications (type personnalisé) | 4 | Taxonomie « Type publications » : Bulletin (1), Publications (3) |
| Équipe (staff) | 3 | |
| Liens utiles | 17 | Institutions publiques et partenaires |
| Médias | environ 43 | 4 PDF, le reste en images (PNG, JPEG, AVIF) |

**Points à corriger pendant la migration :**

- La publication `/publication/244/` a un slug numérique, et son contenu est un copier-coller d'une conversation ChatGPT. Le texte est à réécrire.
- Les rubriques « bases de données » pointent vers un domaine de test externe (`4dtest.4dvision.be`). Il faut savoir d'où viennent ces données (voir section 8).
- Les sous-rubriques de Publications (Bulletins statistiques, Notes de conjoncture, Études, Autres publications) sont des pages séparées. Elles deviendront des filtres d'une seule liste.
- Le logo est celui du CCC (`logo-ccc.png`), alors que le pied de page nomme l'ONT. À confirmer à l'étape 2.

## 2 bis. Nouvelles sources de contenu (ccc-cg.com)

Mise à jour du 8 décembre 2026 : les contenus à reprendre viennent désormais du site du **Conseil Congolais des Chargeurs**, ccc-cg.com. Les pages ont été relevées le même jour.

| Page source | Contenu | Volume | Destination dans le CMS |
|---|---|---|---|
| [/chargeurs](https://www.ccc-cg.com/chargeurs) | Répertoire des chargeurs : raison sociale, ville, e-mail, téléphone, filière | **1 079 entreprises**, 17 filières environ (Commerce général 480, Transit 146, Industrie 91, Produits pétroliers 76…) | `chargeurs` + `filieres` (nouvelles collections) |
| [/statistiquedossier](https://www.ccc-cg.com/statistiquedossier) | Bulletins statistiques | 3 (2023, 2024, 2025), avec image de couverture | `publications`, type Bulletin statistique |
| [/autresdocument](https://www.ccc-cg.com/autresdocument) | Études, rapports, notes, guides en PDF | 18 documents | `publications`, type selon le document (Étude, Note de conjoncture, Autre publication) |
| [/actualites](https://www.ccc-cg.com/actualites) | Actualités avec photo | 17 articles (un doublon dans la liste) | `actualites` |

**Constats techniques :**

- Le site ccc-cg.com est une application PHP (probablement Laravel) **sans API publique**. La reprise se fera par extraction des pages HTML (script de migration), une seule fois, puis les éditeurs travailleront dans Payload.
- **Bulletins statistiques :** les pages n'exposent que les images de couverture, pas les fichiers. Les PDF des bulletins 2023, 2024 et 2025 doivent être fournis par le CCC ou récupérés depuis le visualiseur du site.
- **Autres publications :** les 18 PDF sont en ligne sous `/pdf/`, mais sans date, sans résumé et avec des titres parfois techniques (« Bulletin A », « Rapportdddd.pdf »). Chaque document devra être qualifié : titre, type, date, année, mode de transport, résumé.
- **Actualités :** les dates sont relatives (« il y a 9 mois ») et les articles n'ont pas d'URL propre. Le script lira les pages détaillées quand elles existent ; sinon les dates seront à confirmer par l'équipe.
- **Synchronisation continue des actualités** (décision du 8 décembre 2026) : une tâche planifiée du CMS (`synchroniser-actualites-ccc`, Payload Jobs) relit /actualites toutes les heures, à la minute 15. Chaque article est reconnu par son identifiant d'origine (`#post63`, champ `source`) : un article nouveau est importé avec ses photos et publié, puis le site est reconstruit ; un article déjà présent n'est jamais modifié, pour préserver les corrections de l'équipe. Un article supprimé dans le CMS revient à la synchronisation suivante ; pour l'écarter durablement, le passer en brouillon. Réglages : `SYNCHRO_ACTUALITES=0` (arrêt), `SYNCHRO_STATUT=draft` (relecture avant publication), `SYNCHRO_CRON`. Les exécutions sont visibles par les administrateurs dans la collection « Payload Jobs ». Si la mise en page de ccc-cg.com change, la tâche échoue avec un message clair au lieu d'importer des données fausses.
- **Répertoire :** des téléphones sont vides ou mal formés (« 2420 65 29 11 76 »). Le script normalisera les numéros au format +242, dédoublonnera les entreprises et signalera les lignes à vérifier.
- Le contenu du WordPress `observatoire.samatech.cloud` n'est **pas repris** (décision du 8 décembre 2026). Seules les redirections 301 de ses anciennes URL seront conservées.

### Nouvelles collections

| Collection | Champs principaux |
|---|---|
| `chargeurs` | raison sociale, slug, filière, ville, adresse, e-mail, téléphone (format international), site web, position GPS (optionnelle), statut, source, date d'import |
| `filieres` | nom, slug, ordre (Commerce général, Transit et autres, Industrie, Produits pétroliers, Mobilier et matériaux de construction, Produits agricoles, etc.) |

Côté site, le répertoire devient une rubrique **Annuaire des chargeurs**. Raison sociale, filière et ville sont publiques ; **e-mail et téléphone sont réservés aux membres connectés** (ils ne figurent jamais dans les pages statiques). On y trouve : recherche par nom, filtres par filière et par ville, et fiche par entreprise. Avec plus de 1 000 entrées, la liste est paginée (50 par page), et la recherche passe par l'index Pagefind ou par un petit index JSON chargé à la demande, pour rester sous le budget de performance.

## 3. Architecture cible

> **Choix du CMS (8 décembre 2026) : Payload CMS** (licence MIT), à la place de Directus. Depuis la version 12, Directus ignore sans clé de licence les règles d'accès dont le projet a besoin (brouillons masqués, contacts et PDF réservés aux membres, éditeurs sans droit de publier). Payload offre tout cela gratuitement, sans seuil de chiffre d'affaires ni renouvellement annuel.

```
                 Éditeurs                         Visiteurs / Membres
                    │                                     │
                    ▼                                     ▼
       admin.<domaine>  (Payload)             <domaine>  (Astro)
                    │   API REST + fichiers               │
                    ├────────────────────────────────────►│
                    │                                     │
         PostgreSQL + PostGIS                 Pages statiques (public)
         Fichiers (PDF, images)               Routes serveur (espace membre)
                    │                                     ▲
                    └── après publication ──► reconstruction du site
```

Tout tourne sur le serveur cloud, avec Docker Compose (`infra/docker-compose.yml`) :

| Service | Rôle |
|---|---|
| `cms` | Payload CMS (Next.js) : interface d'administration en français, API, comptes de l'équipe et des membres. Les migrations de la base s'appliquent au démarrage. |
| `db` | PostgreSQL avec PostGIS, jamais exposé à Internet |
| `site` | Site public Astro avec l'adaptateur Node : pages statiques générées depuis le CMS, plus les routes serveur de l'espace membre |
| `caddy` | Reverse proxy, certificats HTTPS automatiques, en-têtes de sécurité, cache des fichiers statiques |
| sauvegardes | Dump quotidien de PostgreSQL et du volume des fichiers, copie hors du serveur (à mettre en place à l'étape 4) |

**Publication :** à chaque création ou modification, Payload appelle le service `site` sur son port interne (4322, non exposé). Le site se régénère à côté de la version en ligne puis la remplace d'un coup (une dizaine de secondes à une minute). Les contenus réservés aux membres ne sont jamais intégrés aux pages statiques : ils sont lus à la demande, avec le jeton du membre connecté.

## 4. Modèles de contenu (Payload)

Les champs destinés au public (titres, résumés, textes) sont traduisibles en anglais grâce à la localisation de Payload (français par défaut, repli sur le français si la traduction manque). Les contenus éditoriaux ont des brouillons et un historique des versions.

| Collection | Champs principaux |
|---|---|
| `publications` | titre, slug, type (bulletin, note de conjoncture, étude, autre), mode de transport, date, année, résumé, fichier PDF, couverture, lien de lecture en ligne |
| `actualites` | titre, slug, date (exacte ou approximative), photo, chapô, contenu riche, galerie |
| `pages` | titre, slug, contenu riche |
| `textes-juridiques` | titre, nature, référence, date, PDF |
| `chargeurs` | raison sociale, slug, filière, ville, adresse, **e-mail et téléphone (membres seulement)**, site web, position, case « à vérifier » et remarques (équipe seulement) |
| `filieres` | nom, slug, ordre |
| `jeux-de-donnees`, `observations` | séries statistiques au format commun (voir 4 bis) |
| `liens-utiles`, `equipe` | listes simples |
| `medias` | images publiques, déclinées en vignette et grand format |
| `documents` | PDF, CSV, Excel, avec un **niveau d'accès** (public ou membres) vérifié par Payload avant tout téléchargement |
| `membres` | comptes des membres (connexion sur le site public uniquement) |
| `utilisateurs` | comptes de l'équipe (administration) |
| `parametres` (global) | coordonnées, réseaux sociaux |

## 4 bis. Couche de données indépendante de la source

Les statistiques viennent aujourd'hui de la plateforme **4D Vision**, et une plateforme propre à l'ONT doit la remplacer plus tard. Le site ne doit donc dépendre d'aucune des deux.

- Les collections `jeux-de-donnees` et `observations` sont le format commun. Le site Astro ne lit que ce format.
- Un **connecteur d'import** par source alimente ces collections : d'abord 4D Vision (API ou exports CSV/Excel, à vérifier), puis la future plateforme. Changer de source revient à remplacer le connecteur, sans toucher au site.
- Chaque observation garde sa source, pour la traçabilité.
- La future plateforme pourra s'appuyer sur ce schéma, voire sur l'API de Payload, pour éviter une double saisie.

## 5. Rôles et espace membre

| Rôle | Où | Droits |
|---|---|---|
| Public | site | Contenus publiés ; annuaire sans e-mail ni téléphone ; PDF publics |
| Membre | site (espace membre) | En plus : coordonnées des chargeurs, documents réservés, données détaillées |
| Éditeur | administration | Crée et modifie, enregistre des **brouillons** ; ne peut pas publier |
| Rédaction en chef | administration | Publie, supprime, gère les comptes membres |
| Administrateur | administration | Tout, y compris les comptes de l'équipe |

Ces règles sont appliquées par Payload lui-même (API comprise), pas seulement par l'interface. Elles ont été vérifiées : une requête anonyme ne reçoit ni e-mail ni téléphone et ne peut pas filtrer sur ces champs ; un PDF réservé renvoie 403 sans connexion ; un éditeur qui tente de publier reçoit un refus.

Côté site, `/espace-membre/` est rendu par le serveur Astro. La connexion appelle l'API de Payload ; le jeton est gardé dans un cookie `HttpOnly`, `SameSite=Lax`, sécurisé en production, valable 8 heures. Après 5 tentatives échouées, le compte est bloqué 15 minutes. Les coordonnées d'un chargeur (`/espace-membre/chargeurs/<slug>/`) et les documents réservés (`/espace-membre/documents/<id>/`) sont récupérés par le serveur du site avec le jeton du membre : l'adresse réelle des fichiers n'est jamais exposée.

## 6. Site public (Astro)

- **Rendu :** statique par défaut, routes serveur seulement pour l'espace membre et les téléchargements protégés.
- **Bilingue :** routage i18n d'Astro, français à la racine (`/publications`), anglais sous `/en/` (`/en/publications`), avec balises `hreflang`.
- **Recherche :** Pagefind, index généré au build, sans serveur de recherche à maintenir.
- **Graphiques :** Apache ECharts, chargé uniquement sur les pages qui en contiennent.
- **Cartes :** MapLibre GL avec un fond OpenStreetMap, pour les entreprises de transport et les institutions.
- **Tableaux :** tri, filtres et export CSV.
- **Accessibilité et SEO :** objectif Lighthouse 95+ sur mobile, plan du site XML, données structurées, images optimisées par Astro.

### Exigences mobile et performance

Le site est conçu **mobile d'abord** : chaque page est pensée pour un téléphone, puis élargie pour la tablette et l'ordinateur. Le budget de performance ci-dessous est une exigence, vérifiée automatiquement à chaque modification.

| Indicateur (mobile, réseau 4G) | Objectif |
|---|---|
| Score Lighthouse Performance | 95 ou plus |
| LCP (affichage du contenu principal) | moins de 1,5 s |
| CLS (stabilité de la mise en page) | moins de 0,05 |
| INP (réactivité) | moins de 150 ms |
| JavaScript sur une page de contenu | moins de 30 Ko compressés (zéro sur la plupart des pages) |
| Poids total d'une page de contenu | moins de 500 Ko |

Moyens retenus :

- Pages HTML pré-générées, servies avec compression Brotli et cache long sur les fichiers statiques.
- Images converties en AVIF et WebP, à plusieurs tailles (`srcset`), chargées en différé sauf l'image principale.
- Police Josefin Sans hébergée sur le site, réduite aux caractères utilisés, avec `font-display: swap` ; texte courant en police système.
- Composants interactifs (graphiques, cartes, filtres) chargés seulement quand ils deviennent visibles (îlots Astro).
- Menu, recherche et tableaux utilisables au doigt, avec des cibles tactiles d'au moins 44 px.
- Contrôle automatique Lighthouse dans GitHub Actions : une modification qui dépasse le budget est signalée.

## 7. Arborescence proposée et redirections

| Nouvelle URL | Ancienne URL (redirection 301) |
|---|---|
| `/` | `/accueil/` |
| `/a-propos/` | `/reglementations/`, `/contexte-et-justification-de-la-creation-de-lobservatoire-national-des-transports-ont/` |
| `/a-propos/organisation/` | `/organisation/` |
| `/a-propos/missions/` | `/missions/` |
| `/a-propos/fonctionnement/` | `/fonctionnement/` |
| `/a-propos/equipe/` | `/equipe/` |
| `/services/` | `/prestations-et-services/` |
| `/publications/` | `/publications/` |
| `/publications/?type=bulletins-statistiques` | `/bulletins-statistiques/` |
| `/publications/?type=notes-de-conjoncture` | `/notes-de-conjoncture/` |
| `/publications/?type=etudes` | `/etudes/` |
| `/publications/?type=autres` | `/autres-publications/` |
| `/publications/<slug>/` | `/publication/<slug>/` (et `/publication/244/` vers son nouveau slug) |
| `/actualites/` | `/actualites/` |
| `/actualites/<slug>/` | `/<slug-article>/` (4 articles) |
| `/donnees/` | `/donnees-et-analyses/`, `/statis/` |
| `/textes-juridiques/` | à confirmer |
| `/mediatheque/` | `/mediatheque/` |
| `/contact/` | `/contacts/` |
| (supprimée) | `/configuration/` vers `/` |

La table complète sera générée automatiquement par le script de migration (étape 3).

## 7 bis. Couleurs du logo

Relevées sur le logo fourni (`docs/brand/logo-ccc.webp`). Elles serviront de base à la charte graphique de l'étape 2.

| Couleur | Valeur | Usage envisagé |
|---|---|---|
| Bleu ardoise (globe) | `#4A5774` | Couleur principale : en-tête, titres, liens |
| Vert (transport routier) | `#058F42` | Couleur secondaire, indicateurs positifs |
| Jaune (transport ferroviaire) | `#F7C404` | Accent, mises en avant |
| Rouge (transport aérien) | `#D6261D` | Accent, alertes, appels à l'action |

Le vert, le jaune et le rouge sont aussi les couleurs du drapeau du Congo. Elles pourront servir de code couleur par mode de transport dans les graphiques et les cartes.

## 8. Questions ouvertes

1. **Domaine final :** pas encore réservé (8 décembre 2026). Ce n'est pas bloquant : le développement et la recette se font sur un sous-domaine de test du serveur cloud. Le domaine doit être réservé avant l'étape 4 (mise en ligne). Prévoir aussi `admin.<domaine>` pour le CMS.
2. **Source des statistiques :** réglé (8 décembre 2026). Aujourd'hui la plateforme 4D Vision ; à terme, une plateforme statistique propre à l'ONT. Voir section 4 bis. Sources de contenu éditorial : ccc-cg.com (section 2 bis).
6. **Contacts du répertoire des chargeurs :** réglé (8 décembre 2026). E-mails et téléphones **réservés aux membres** ; raison sociale, filière et ville restent publiques.
7. **PDF des bulletins statistiques 2023 à 2025 :** à fournir par le Conseil Congolais des Chargeurs.
8. **Contenus du WordPress actuel :** réglé (8 décembre 2026). Ils ne sont **pas** repris.
3. **Traductions anglaises :** qui les rédige ? Une pré-traduction automatique relue par l'équipe est possible.
4. **Membres :** qui peut devenir membre, et l'inscription est-elle libre, sur validation, ou uniquement créée par un administrateur ?
5. **Logo :** le logo reçu est une image matricielle. Une version vectorielle (SVG, AI ou PDF) donnerait un rendu plus net ; sinon il sera redessiné en SVG à l'étape 2.

## 9. Suite du plan

| Étape | Contenu |
|---|---|
| 2. Design et prototype | Charte graphique à partir du logo, maquettes des pages clés, prototype Astro |
| 3. Développement et migration | Docker Compose sur le serveur cloud, schéma Payload, script de migration **ccc-cg.com vers Payload** (répertoire des chargeurs, publications et PDF, actualités et photos), site Astro complet |
| 4. Mise en ligne | Redirections 301, tests de performance et de sécurité, guide des éditeurs, bascule du domaine |
