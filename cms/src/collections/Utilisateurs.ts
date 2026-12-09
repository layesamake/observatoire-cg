import type { CollectionConfig } from 'payload'
import { admin, aRole, estEquipe } from '../outils'

// Comptes de l'équipe (accès à l'administration)
export const Utilisateurs: CollectionConfig = {
  slug: 'utilisateurs',
  labels: { singular: 'Membre de l’équipe', plural: 'Équipe (comptes)' },
  admin: { useAsTitle: 'email', group: 'Administration', defaultColumns: ['nom', 'email', 'role'] },
  auth: { maxLoginAttempts: 5, lockTime: 15 * 60 * 1000 },
  access: {
    admin: ({ req: { user } }) => estEquipe(user),
    read: ({ req: { user } }) => (aRole(user, 'admin') ? true : estEquipe(user) ? { id: { equals: user!.id } } : false),
    create: admin,
    update: ({ req: { user } }) => (aRole(user, 'admin') ? true : estEquipe(user) ? { id: { equals: user!.id } } : false),
    delete: admin,
  },
  fields: [
    { name: 'nom', type: 'text', required: true },
    {
      name: 'role',
      label: 'Rôle',
      type: 'select',
      required: true,
      defaultValue: 'editeur',
      saveToJWT: true,
      access: { update: ({ req: { user } }) => aRole(user, 'admin') },
      options: [
        { label: 'Administrateur', value: 'admin' },
        { label: 'Rédaction en chef (publie)', value: 'redaction' },
        { label: 'Éditeur (rédige des brouillons)', value: 'editeur' },
      ],
    },
  ],
}
