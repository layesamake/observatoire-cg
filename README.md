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
