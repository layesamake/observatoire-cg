import type { GlobalConfig } from 'payload'
import { equipe, lectureLibre } from '../outils'

export const Parametres: GlobalConfig = {
  slug: 'parametres',
  label: 'Paramètres du site',
  admin: { group: 'Administration' },
  access: { read: lectureLibre, update: equipe },
  fields: [
    { name: 'description', type: 'textarea', localized: true },
    { name: 'adresse', type: 'textarea' },
    { type: 'row', fields: [{ name: 'telephone', type: 'text' }, { name: 'email', type: 'email' }] },
    { type: 'row', fields: [{ name: 'facebook', type: 'text' }, { name: 'linkedin', type: 'text' }] },
  ],
}
