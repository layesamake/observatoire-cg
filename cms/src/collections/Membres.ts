import type { CollectionConfig } from 'payload'
import { estEquipe, redaction } from '../outils'

// Membres de l'Observatoire : ils se connectent sur le site public, pas dans l'administration.
export const Membres: CollectionConfig = {
  slug: 'membres',
  labels: { singular: 'Membre', plural: 'Membres' },
  admin: { useAsTitle: 'email', group: 'Administration', defaultColumns: ['nom', 'organisation', 'email', 'actif'] },
  auth: {
    tokenExpiration: 60 * 60 * 8,
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
    forgotPassword: { expiration: 60 * 60 * 1000 },
  },
  access: {
    admin: () => false,
    read: ({ req: { user } }) => (estEquipe(user) ? true : user?.collection === 'membres' ? { id: { equals: user.id } } : false),
    create: redaction,
    update: ({ req: { user } }) => (estEquipe(user) ? true : user?.collection === 'membres' ? { id: { equals: user.id } } : false),
    delete: redaction,
  },
  fields: [
    { name: 'nom', type: 'text', required: true },
    { name: 'organisation', type: 'text' },
    {
      name: 'actif',
      type: 'checkbox',
      defaultValue: true,
      access: { update: ({ req: { user } }) => estEquipe(user) },
      admin: { description: 'Décochez pour suspendre l’accès sans supprimer le compte.' },
    },
  ],
  hooks: {
    beforeLogin: [
      ({ user }) => {
        if (user?.actif === false) throw new Error('Compte suspendu. Contactez l’Observatoire.')
        return user
      },
    ],
  },
}
