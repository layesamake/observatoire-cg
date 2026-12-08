# Refonte du site de l'Observatoire National des Transports (ONT)

Document d'architecture, étape 1 du plan de refonte. Version du 8 décembre 2026.

## 1. Objectifs

| Objectif | Réponse technique |
|---|---|
| Performance | Site public généré en statique par **Astro**, servi derrière un CDN ou un cache. Très peu de JavaScript côté navigateur. |
| Sécurité | Plus de WordPress ni de plugins exposés. Le CMS (**Directus**) est isolé sur un sous-domaine d'administration, la base de données n'est pas accessible depuis Internet. |
| Design | Nouvelle charte graphique dérivée du logo actuel (étape 2). |
| Facilité d'édition | Interface Directus en français, formulaires simples, aperçu avant publication, rôles et droits par profil. |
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

| Page source | Contenu | Volume | Destination dans Directus |
|---|---|---|---|
| [/chargeurs](https://www.ccc-cg.com/chargeurs) | Répertoire des chargeurs : raison sociale, ville, e-mail, téléphone, filière | **1 079 entreprises**, 17 filières environ (Commerce général 480, Transit 146, Industrie 91, Produits pétroliers 76…) | `chargeurs` + `filieres` (nouvelles collections) |
| [/statistiquedossier](https://www.ccc-cg.com/statistiquedossier) | Bulletins statistiques | 3 (2023, 2024, 2025), avec image de couverture | `publications`, type Bulletin statistique |
| [/autresdocument](https://www.ccc-cg.com/autresdocument) | Études, rapports, notes, guides en PDF | 18 documents | `publications`, type selon le document (Étude, Note de conjoncture, Autre publication) |
| [/actualites](https://www.ccc-cg.com/actualites) | Actualités avec photo | 17 articles (un doublon dans la liste) | `actualites` |

**Constats techniques :**

- Le site ccc-cg.com est une application PHP (probablement Laravel) **sans API publique**. La reprise se fera par extraction des pages HTML (script de migration), une seule fois, puis les éditeurs travailleront dans Directus.
- **Bulletins statistiques :** les pages n'exposent que les images de couverture, pas les fichiers. Les PDF des bulletins 2023, 2024 et 2025 doivent être fournis par le CCC ou récupérés depuis le visualiseur du site.
- **Autres publications :** les 18 PDF sont en ligne sous `/pdf/`, mais sans date, sans résumé et avec des titres parfois techniques (« Bulletin A », « Rapportdddd.pdf »). Chaque document devra être qualifié : titre, type, date, année, mode de transport, résumé.
- **Actualités :** les dates sont relatives (« il y a 9 mois ») et les articles n'ont pas d'URL propre. Le script lira les pages détaillées quand elles existent ; sinon les dates seront à confirmer par l'équipe.
- **Répertoire :** des téléphones sont vides ou mal formés (« 2420 65 29 11 76 »). Le script normalisera les numéros au format +242, dédoublonnera les entreprises et signalera les lignes à vérifier.
- Le contenu du WordPress `observatoire.samatech.cloud` (4 publications, 4 actualités) n'est plus la source principale. Les documents absents de ccc-cg.com (PND 2022-2026, stratégie ZLECAf, perspectives 2023-2024) seront repris s'ils restent pertinents.

### Nouvelles collections

| Collection | Champs principaux |
|---|---|
| `chargeurs` | raison sociale, slug, filière, ville, adresse, e-mail, téléphone (format international), site web, position GPS (optionnelle), statut, source, date d'import |
| `filieres` | nom, slug, ordre (Commerce général, Transit et autres, Industrie, Produits pétroliers, Mobilier et matériaux de construction, Produits agricoles, etc.) |

Côté site, le répertoire devient une rubrique **Annuaire des chargeurs** : recherche par nom, filtres par filière et par ville, et fiche par entreprise. Avec plus de 1 000 entrées, la liste est paginée (50 par page), et la recherche passe par l'index Pagefind ou par un petit index JSON chargé à la demande, pour rester sous le budget de performance.

## 3. Architecture cible

```
                 Éditeurs                         Visiteurs / Membres
                    │                                     │
                    ▼                                     ▼
       admin.<domaine>  (Directus)            <domaine>  (Astro)
                    │   API REST + fichiers               │
                    ├────────────────────────────────────►│
                    │                                     │
         PostgreSQL + PostGIS                 Pages statiques (public)
         Stockage fichiers (PDF, images)      Routes serveur (espace membre)
                    │                                     ▲
                    └── Flow « publié » ──► webhook ──► reconstruction du site
```

Tout tourne sur le serveur cloud, avec Docker Compose :

| Service | Rôle |
|---|---|
| `directus` | CMS headless, interface d'édition, API, authentification des membres |
| `postgres` (avec PostGIS) | Base de données, y compris les coordonnées géographiques pour les cartes |
| `astro` | Site public en mode Node (`@astrojs/node`) : pages statiques pré-générées, plus quelques routes serveur pour l'espace membre |
| `caddy` | Reverse proxy, certificats HTTPS automatiques, en-têtes de sécurité, cache |
| sauvegardes | Dump quotidien de PostgreSQL et des fichiers, copie hors du serveur |

**Publication :** quand un éditeur publie un contenu, un Flow Directus appelle un webhook qui reconstruit les pages statiques (environ une minute). Le contenu réservé aux membres n'est jamais intégré dans les pages statiques : il est lu à la demande, avec les droits du membre connecté.

## 4. Modèles de contenu Directus

Tous les champs texte destinés au public ont une traduction FR/EN (interface « Translations » de Directus). Chaque contenu a un statut : brouillon, en relecture, publié, archivé.

| Collection | Champs principaux |
|---|---|
| `pages` | titre, slug, page parente, blocs de contenu (texte, image, chiffres clés, appel à l'action, liste de publications), SEO |
| `actualites` | titre, slug, date, image de couverture, chapô, contenu, catégorie |
| `publications` | titre, slug, type, date, année de référence, mode de transport, couverture, résumé, fichier PDF, **niveau d'accès** (public / membres) |
| `types_publication` | Bulletin statistique, Note de conjoncture, Étude, Autre publication |
| `textes_juridiques` | titre, nature (loi, décret, arrêté, convention), référence, date, PDF, niveau d'accès |
| `services` | titre, description, icône, ordre |
| `equipe` | nom, fonction, photo, ordre |
| `liens_utiles` | nom, URL, catégorie, logo |
| `entreprises_transport` | raison sociale, mode (maritime, routier, ferroviaire, aérien, fluvial), activité, ville, **position GPS**, contacts |
| `institutions` | nom, rôle, tutelle, ville, position GPS, site web |
| `jeux_de_donnees` | titre, description, source, unité, fréquence, niveau d'accès, graphique par défaut |
| `observations` | jeu de données, période, indicateur, dimensions (produit, port, pays, mode), valeur |
| `chargeurs`, `filieres` | Voir section 2 bis (répertoire des chargeurs) |
| `parametres` (singleton) | coordonnées, réseaux sociaux, liens du pied de page, logo |

Les jeux de données pourront être importés depuis Excel ou CSV directement dans l'interface Directus.

## 4 bis. Couche de données indépendante de la source

Les statistiques viennent aujourd'hui de la plateforme **4D Vision**, et une plateforme propre à l'ONT doit la remplacer plus tard. Le site ne doit donc dépendre d'aucune des deux.

- Les collections `jeux_de_donnees` et `observations` de Directus sont le format commun. Le site Astro ne lit que ce format.
- Un **connecteur d'import** par source alimente ces collections : d'abord 4D Vision (API ou exports CSV/Excel, à vérifier), puis la future plateforme. Changer de source revient à remplacer le connecteur, sans toucher au site.
- Chaque observation garde sa source et sa date d'import, pour la traçabilité.
- En attendant le connecteur, les éditeurs peuvent importer un fichier CSV ou Excel dans Directus, et le site peut garder un lien vers 4D Vision pour les consultations avancées.
- La future plateforme pourra elle-même s'appuyer sur ce schéma, voire sur Directus, pour éviter une double saisie.

## 5. Espace membre

Rôles Directus :

| Rôle | Droits |
|---|---|
| Public | Lecture des contenus publiés et publics |
| Membre | En plus : documents réservés, jeux de données détaillés, téléchargements CSV |
| Éditeur | Création et modification de contenus, sans publier |
| Administrateur éditorial | Publication, gestion des membres |
| Administrateur technique | Tout |

Côté site, les pages `/espace-membre/*` sont rendues par le serveur Astro. La connexion se fait par e-mail et mot de passe via l'API d'authentification Directus, avec un cookie de session `HttpOnly`. Les PDF réservés sont servis par Directus avec vérification des droits, jamais par une URL publique.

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

1. **Domaine final :** pas encore réservé (8 décembre 2026). Ce n'est pas bloquant : le développement et la recette se font sur un sous-domaine de test du serveur cloud. Le domaine doit être réservé avant l'étape 4 (mise en ligne). Prévoir aussi `admin.<domaine>` pour Directus.
2. **Source des statistiques :** réglé (8 décembre 2026). Aujourd'hui la plateforme 4D Vision ; à terme, une plateforme statistique propre à l'ONT. Voir section 4 bis. Sources de contenu éditorial : ccc-cg.com (section 2 bis).
6. **Contacts du répertoire des chargeurs :** les e-mails et téléphones des 1 079 entreprises sont-ils affichés à tous, comme sur ccc-cg.com, ou réservés aux membres ? Les réserver limite la collecte automatique d'adresses (spam).
7. **PDF des bulletins statistiques 2023 à 2025 :** qui peut les fournir ?
8. **Contenus du WordPress actuel :** les documents qui ne sont pas sur ccc-cg.com (PND, ZLECAf, perspectives 2023-2024) doivent-ils être repris ?
3. **Traductions anglaises :** qui les rédige ? Une pré-traduction automatique relue par l'équipe est possible.
4. **Membres :** qui peut devenir membre, et l'inscription est-elle libre, sur validation, ou uniquement créée par un administrateur ?
5. **Logo :** le logo reçu est une image matricielle. Une version vectorielle (SVG, AI ou PDF) donnerait un rendu plus net ; sinon il sera redessiné en SVG à l'étape 2.

## 9. Suite du plan

| Étape | Contenu |
|---|---|
| 2. Design et prototype | Charte graphique à partir du logo, maquettes des pages clés, prototype Astro |
| 3. Développement et migration | Docker Compose sur le serveur cloud, schéma Directus, script de migration **ccc-cg.com vers Directus** (répertoire des chargeurs, publications et PDF, actualités et photos), reprise éventuelle des contenus WordPress, site Astro complet |
| 4. Mise en ligne | Redirections 301, tests de performance et de sécurité, guide des éditeurs, bascule du domaine |
