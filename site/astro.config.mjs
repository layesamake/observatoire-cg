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
  image: {
    // Photos et couvertures reprises de ccc-cg.com : optimisées au build (AVIF/WebP, tailles adaptées).
    domains: ['www.ccc-cg.com'],
  },
});
