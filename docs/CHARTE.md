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

- **Titres :** Josefin Sans (600 et 700), la police du site actuel, hébergée sur le site et limitée à l'alphabet latin (environ 20 Ko par graisse).
- **Texte courant :** police système (San Francisco, Segoe UI, Roboto selon l'appareil). Aucun téléchargement, rendu immédiat et très lisible sur mobile.
- Tailles fluides : les titres s'adaptent à la largeur de l'écran (`clamp()`).

## Composants

- **Boutons** en pilule, hauteur minimale de 44 px : rouge (action principale), contour (action secondaire), clair (sur fond sombre).
- **Cartes** blanches à coins arrondis (10 px), ombre légère ; la carte entière est cliquable.
- **Pastilles** pour le type de document, le mode de transport et la mention « Réservé aux membres ».
- **Tableaux** défilables horizontalement sur mobile, chiffres alignés, évolution en vert ou rouge.
- **Graphiques** en SVG générés au build, sans JavaScript.
- **Carte interactive** chargée seulement au clic du visiteur.

## Logo

Le logo actuel est conservé. Le fichier reçu est une image matricielle (`docs/brand/logo-ccc.webp`), recadrée pour le site. Une version vectorielle (SVG, AI ou PDF) est recommandée pour un rendu net sur tous les écrans.
