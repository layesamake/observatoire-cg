# Charte graphique de l'ONT

Charte dérivée du logo actuel (globe, navire, camion, train, avion). Les valeurs sont définies une seule fois, dans `site/src/styles/global.css`.

## Couleurs

| Rôle | Nom | Valeur | Usage |
|---|---|---|---|
| Principale | Bleu ardoise | `#4A5774` | Couleur du globe. Liens, séries de graphiques, bordures actives |
| Principale foncée | Bleu marine | `#2E3850` | Boutons secondaires, en-têtes de tableaux |
| Fond sombre | Bleu nuit | `#1D2436` | Bandeau d'accueil, pied de page |
| Accent 1 | Rouge | `#D6261D` | Boutons d'action principaux, surtitres |
| Accent 2 | Vert | `#058F42` | Hausse, exportations, transport routier (texte : `#04723A`) |
| Accent 3 | Jaune | `#F7C404` | Mises en avant, focus clavier, contenus réservés |
| Neutres | Encre, gris, bordure, fond | `#1F2533`, `#5B6478`, `#DDE1EA`, `#F6F7FA` | Texte, texte secondaire, séparateurs, fond de page |

La **bande tricolore** vert, jaune, rouge (reprise des formes du logo et des couleurs nationales) souligne l'en-tête et le pied de page.

Toutes les combinaisons de texte respectent le contraste AA des WCAG (4,5:1 au minimum).

### Code couleur des modes de transport

| Mode | Couleur |
|---|---|
| Maritime | Bleu ardoise `#4A5774` |
| Routier | Vert `#058F42` |
| Ferroviaire | Jaune foncé `#C79D00` (lisible sur fond blanc) |
| Aérien | Rouge `#D6261D` |
| Fluvial | Bleu fleuve `#2B7BB9` |
| Multimodal | Bleu marine `#2E3850` |

Ce code est utilisé partout : pastilles des publications, graphiques, carte des acteurs.

## Typographie

Mise à jour du 9 décembre 2026 (demande de BACARY) : Poppins pour les titres, Inter pour le texte.

- **Titres :** Poppins, graisse 700 (`--font-family-heading`). Titres, grand titre de l'accueil et éléments d'affichage.
- **Texte :** Inter, graisse 400 (`--font-family-body`). Paragraphes, étiquettes, navigation, champs de formulaire. La graisse 600 d'Inter est aussi chargée pour le texte en gras de l'interface (boutons, étiquettes), afin d'éviter un gras simulé par le navigateur.
- **Chargement :** les polices sont les mêmes que sur Google Fonts, mais servies par le site (alphabet latin, `font-display: swap`, préchargement de Poppins 700 et d'Inter 400). Poids total : environ 56 Ko. Un chargement depuis Google Fonts ajouterait une connexion à un domaine tiers avant l'affichage du texte, ce qui retarde le premier affichage sur mobile.

### Échelle typographique (fluide, `clamp()`)

| Jeton | Taille | Usage dans le site |
|---|---|---|
| `--title-size-1` | `clamp(3rem, 2.6151rem + 1.7105vw, 3.8125rem)` | Grand titre de l'accueil |
| `--title-size-2` | `clamp(2.5rem, 2.2336rem + 1.1842vw, 3.0625rem)` | Titre de page (`h1`) |
| `--title-size-3` | `clamp(2.0625rem, 1.8849rem + 0.7895vw, 2.4375rem)` | Titres de section (`h2`) |
| `--title-size-4` | `clamp(1.75rem, 1.6612rem + 0.3947vw, 1.9375rem)` | Disponible |
| `--title-size-5` | `clamp(1.4375rem, 1.3783rem + 0.2632vw, 1.5625rem)` | Sous-titres (`h3`, `h4`) |
| `--title-size-6` | `clamp(1.1875rem, 1.1579rem + 0.1316vw, 1.25rem)` | Titres de cartes, plus petits titres |
| `--sub-title` | `0.875rem` | Surtitres en capitales, espacées |
| Corps L / M / S | `1.125rem` / `1rem` / `0.875rem` | Introductions / texte courant / légendes |

## Composants

- **Boutons** en pilule, hauteur minimale de 44 px : rouge (action principale), contour (action secondaire), clair (sur fond sombre).
- **Cartes** blanches à coins arrondis (10 px), ombre légère ; la carte entière est cliquable.
- **Pastilles** pour le type de document, le mode de transport et la mention « Réservé aux membres ».
- **Tableaux** défilables horizontalement sur mobile, chiffres alignés, évolution en vert ou rouge.
- **Graphiques** en SVG générés au build, sans JavaScript.
- **Carte interactive** chargée seulement au clic du visiteur.

## Logo

Le logo actuel est conservé. Le fichier reçu est une image matricielle (`docs/brand/logo-ccc.webp`), recadrée pour le site. Une version vectorielle (SVG, AI ou PDF) est recommandée pour un rendu net sur tous les écrans.
