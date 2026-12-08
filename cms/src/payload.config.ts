import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { en } from '@payloadcms/translations/languages/en'
import { fr } from '@payloadcms/translations/languages/fr'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Documents } from './collections/Documents'
import { Medias } from './collections/Medias'
import { Membres } from './collections/Membres'
import { Utilisateurs } from './collections/Utilisateurs'
import {
  Actualites, Chargeurs, Equipe, Filieres, JeuxDeDonnees, LiensUtiles, Observations, Pages, Publications, TextesJuridiques,
} from './collections/contenus'
import { Parametres } from './globals/Parametres'
import { migrations } from './migrations'
import { demanderReconstruction } from './outils'
import { synchroniserActualites } from './synchro/actualitesCcc'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const origines = [process.env.SITE_URL, process.env.PAYLOAD_PUBLIC_URL].filter(Boolean) as string[]

export default buildConfig({
  serverURL: process.env.PAYLOAD_PUBLIC_URL || '',
  admin: {
    user: Utilisateurs.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' · Administration ONT' },
    dateFormat: 'd MMMM yyyy, HH:mm',
  },
  i18n: { supportedLanguages: { fr, en }, fallbackLanguage: 'fr' },
  localization: {
    locales: [
      { label: 'Français', code: 'fr' },
      { label: 'English', code: 'en' },
    ],
    defaultLocale: 'fr',
    fallback: true,
  },
  collections: [
    Publications, Actualites, Pages, TextesJuridiques, LiensUtiles, Equipe,
    Chargeurs, Filieres,
    JeuxDeDonnees, Observations,
    Medias, Documents,
    Membres, Utilisateurs,
  ],
  globals: [Parametres],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  cors: origines,
  csrf: origines,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // En développement, le schéma suit le code ; en production, il passe par les migrations.
    push: process.env.NODE_ENV !== 'production',
    // Au démarrage en production, les migrations en attente sont appliquées automatiquement.
    prodMigrations: migrations,
  }),
  // E-mails (mot de passe oublié) : actifs dès que SMTP_HOST est renseigné
  email: process.env.SMTP_HOST
    ? nodemailerAdapter({
        defaultFromAddress: process.env.EMAIL_FROM || 'no-reply@localhost',
        defaultFromName: 'Observatoire National des Transports',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        },
      })
    : undefined,
  // Tâches planifiées : import automatique des nouvelles actualités de ccc-cg.com.
  // SYNCHRO_ACTUALITES=0 désactive l'import ; SYNCHRO_STATUT=draft les importe en brouillon.
  jobs: {
    tasks: [
      {
        slug: 'synchroniser-actualites-ccc',
        label: 'Importer les nouvelles actualités de ccc-cg.com',
        retries: 1,
        // Toutes les heures, à la minute 15
        schedule: [{ cron: process.env.SYNCHRO_CRON || '0 15 * * * *', queue: 'synchro' }],
        outputSchema: [
          { name: 'lues', type: 'number' },
          { name: 'nouvelles', type: 'number' },
          { name: 'titres', type: 'text' },
        ],
        handler: async ({ req }) => {
          const statut = process.env.SYNCHRO_STATUT === 'draft' ? 'draft' : 'published'
          const r = await synchroniserActualites(req.payload, { statut })
          if (r.nouvelles.length) {
            req.payload.logger.info(`Actualités ccc-cg.com : ${r.nouvelles.length} nouvelle(s) importée(s)`)
            if (statut === 'published') await demanderReconstruction(req.payload)
          }
          return { output: { lues: r.lues, nouvelles: r.nouvelles.length, titres: r.nouvelles.join(' · ') } }
        },
      },
    ],
    autoRun: [{ cron: '0 * * * * *', queue: 'synchro' }],
    shouldAutoRun: () => process.env.SYNCHRO_ACTUALITES !== '0',
    jobsCollectionOverrides: ({ defaultJobsCollection }) => ({
      ...defaultJobsCollection,
      admin: { ...defaultJobsCollection.admin, hidden: ({ user }) => (user as { role?: string } | null)?.role !== 'admin' },
    }),
  },
  sharp,
  telemetry: false,
})
