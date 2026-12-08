// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Domaine définitif pas encore réservé : à remplacer avant la mise en ligne.
  site: 'https://observatoire.example.cg',
  trailingSlash: 'always',
  i18n: {
    defaultLocale: 'fr',
    locales: ['fr', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  build: {
    // CSS intégré dans la page : aucune feuille de style bloquante.
    inlineStylesheets: 'always',
  },
  compressHTML: true,
});
