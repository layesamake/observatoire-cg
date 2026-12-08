import type { CollectionConfig } from 'payload'
import { reconstruireSite, equipe, lectureLibre, redaction } from '../outils'

// Images publiques (photos d'actualités, couvertures, portraits)
export const Medias: CollectionConfig = {
  slug: 'medias',
  labels: { singular: 'Image', plural: 'Images' },
  admin: { group: 'Fichiers' },
  access: { read: lectureLibre, create: equipe, update: equipe, delete: redaction },
  hooks: { afterChange: [reconstruireSite] },
  upload: {
    staticDir: process.env.UPLOADS_DIR ? `${process.env.UPLOADS_DIR}/medias` : 'media',
    mimeTypes: ['image/*'],
    imageSizes: [
      { name: 'vignette', width: 640, height: 360, position: 'centre' },
      { name: 'grande', width: 1280 },
    ],
    adminThumbnail: 'vignette',
    focalPoint: true,
  },
  fields: [{ name: 'alt', label: 'Texte alternatif', type: 'text', admin: { description: 'Décrit l’image pour les personnes malvoyantes. Laisser vide si décorative.' } }],
}
