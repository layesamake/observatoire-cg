# Observatoire National des Transports du Congo — refonte du site

Nouvelle version du site de l'ONT : front-end **Astro**, CMS headless **Directus**.

- [Architecture et plan](docs/ARCHITECTURE.md)
- [Charte graphique](docs/CHARTE.md)

## Prototype (étape 2)

```bash
cd site
npm install
npm run dev      # http://localhost:4321
npm run build    # site statique dans site/dist, avec l'index de recherche
```

Les contenus viennent de fichiers JSON d'exemple (`site/src/data`). Les statistiques sont fictives. À l'étape 3, ces données seront lues depuis Directus.

## Migration depuis ccc-cg.com (étape 3)

```bash
cd cms
npm install
npm run extraire        # télécharge ccc-cg.com et écrit cms/migration/donnees/*.json
```

Le script produit les filières, les 1 078 chargeurs (téléphones normalisés au format +242, doublons fusionnés), les bulletins et autres publications, et les actualités avec leurs photos, plus un `rapport.json` des données à vérifier. Les contacts des chargeurs restent dans `cms/migration/donnees/`, exclu du dépôt. Seuls les champs publics (raison sociale, filière, ville) sont copiés dans `site/src/data/` pour le site.
