# Site public de l'Observatoire (Astro). Le site est généré au démarrage à partir du CMS,
# puis à nouveau après chaque publication (voir scripts/serveur.mjs).
FROM node:22.23.5-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ENV NODE_ENV=production PORT=4321 REBUILD_PORT=4322 ASTRO_TELEMETRY_DISABLED=1
EXPOSE 4321
RUN chown -R node:node /app
USER node
CMD ["node", "scripts/serveur.mjs"]
