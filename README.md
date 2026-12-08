# Observatoire National des Transports du Congo — refonte du site

Nouvelle version du site de l'ONT : front-end **Astro**, CMS headless **Payload** (licence MIT).

- [Architecture et plan](docs/ARCHITECTURE.md)
- [Charte graphique](docs/CHARTE.md)

## Démarrer en local

```bash
# 1. Base de données
docker compose -f infra/docker-compose.dev.yml up -d

# 2. CMS (administration sur http://localhost:3000/admin)
cd cms
cp .env.example .env          # puis renseigner PAYLOAD_SECRET
npm install
npm run dev
# Premier lancement : créer le compte administrateur sur http://localhost:3000/admin

# 3. Contenus repris de ccc-cg.com
npm run extraire              # télécharge ccc-cg.com dans cms/migration/donnees/
npm run charger               # charge les données dans Payload (relançable sans doublon)
npm run synchro               # importe tout de suite les nouvelles actualités de ccc-cg.com
                              # (le CMS le fait seul toutes les heures, à la minute 15)

# 4. Site public (http://localhost:4321)
cd ../site
npm install
CMS_URL=http://localhost:3000 npm run build
CMS_URL=http://localhost:3000 node dist/server/entry.mjs
```

Sans `CMS_URL`, le site se génère à partir des fichiers de `site/src/data/` (champs publics seulement) : pratique pour travailler sur le design sans CMS. L'espace membre a besoin du CMS.

## Mise en production

Sur le serveur cloud : copier `infra/.env.example` en `infra/.env`, renseigner les domaines et les secrets, puis `docker compose up -d --build` dans `infra/`. Caddy obtient les certificats HTTPS automatiquement. Lancer ensuite l'import une fois (`npm run extraire && npm run charger` dans `cms/`, avec `DATABASE_URL` pointant vers la base).

## Migration depuis ccc-cg.com (étape 3)

```bash
cd cms
npm install
npm run extraire        # télécharge ccc-cg.com et écrit cms/migration/donnees/*.json
```

Le script produit les filières, les 1 078 chargeurs (téléphones normalisés au format +242, doublons fusionnés), les bulletins et autres publications, et les actualités avec leurs photos, plus un `rapport.json` des données à vérifier. Les contacts des chargeurs restent dans `cms/migration/donnees/`, exclu du dépôt. Seuls les champs publics (raison sociale, filière, ville) sont copiés dans `site/src/data/` pour le site.
