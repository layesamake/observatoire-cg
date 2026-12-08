// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// Adresse interne du CMS (Payload), lue au moment du build pour les contenus et les images
const cms = process.env.CMS_URL ? new URL(process.env.CMS_URL) : null;

export default defineConfig({
  // Domaine définitif pas encore réservé : à remplacer avant la mise en ligne.
  site: process.env.SITE_URL || 'https://observatoire.example.cg',
  // Pages statiques par défaut ; seul l'espace membre est rendu à la demande par le serveur Node.
  adapter: node({ mode: 'standalone' }),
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
    remotePatterns: cms ? [{ protocol: cms.protocol.replace(':', ''), hostname: cms.hostname, port: cms.port || undefined }] : [],
  },
});
