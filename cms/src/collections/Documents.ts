import type { CollectionConfig } from 'payload'
import { reconstruireSite, equipe, estEquipe, estMembre, redaction } from '../outils'

// Documents PDF. Le téléchargement d'un document « Réservé aux membres » exige une connexion :
// Payload vérifie ce droit avant de servir le fichier.
export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: 'Document', plural: 'Documents (PDF)' },
  admin: { group: 'Fichiers', useAsTitle: 'filename', defaultColumns: ['filename', 'acces', 'updatedAt'] },
  access: {
    read: ({ req: { user } }) => (estEquipe(user) || estMembre(user) ? true : { acces: { equals: 'public' } }),
    create: equipe,
    update: equipe,
    delete: redaction,
  },
  hooks: { afterChange: [reconstruireSite] },
  upload: {
    staticDir: process.env.UPLOADS_DIR ? `${process.env.UPLOADS_DIR}/documents` : 'documents',
    mimeTypes: ['application/pdf', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv'],
  },
  fields: [
    {
      name: 'acces',
      label: 'Accès',
      type: 'select',
      required: true,
      defaultValue: 'public',
      options: [
        { label: 'Public', value: 'public' },
        { label: 'Réservé aux membres', value: 'membres' },
      ],
    },
    { name: 'source', type: 'text', admin: { readOnly: true, description: 'Adresse d’origine (migration)' } },
  ],
}
