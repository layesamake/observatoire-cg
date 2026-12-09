import type { CollectionConfig } from 'payload'
import {
  champMembres, equipe, estEquipe, lectureLibre, lecturePublie, MODES, publicationReservee, reconstruireSite, redaction, slug,
} from '../outils'

const versions = { drafts: true, maxPerDoc: 20 } as const
const hooks = { beforeChange: [publicationReservee], afterChange: [reconstruireSite] }
const accesContenu = { read: lecturePublie, create: equipe, update: equipe, delete: redaction }
const source = { name: 'source', type: 'text', admin: { readOnly: true, position: 'sidebar', description: 'Adresse d’origine (migration)' } } as const

// ---------------------------------------------------------------------------
// Annuaire des chargeurs
// ---------------------------------------------------------------------------
export const Filieres: CollectionConfig = {
  slug: 'filieres',
  labels: { singular: 'Filière', plural: 'Filières' },
  admin: { useAsTitle: 'nom', group: 'Annuaire', defaultColumns: ['nom', 'ordre'] },
  defaultSort: 'ordre',
  access: { read: lectureLibre, create: equipe, update: equipe, delete: redaction },
  hooks: { afterChange: [reconstruireSite] },
  fields: [{ name: 'nom', type: 'text', required: true, localized: true }, slug('nom'), { name: 'ordre', type: 'number' }],
}

export const Chargeurs: CollectionConfig = {
  slug: 'chargeurs',
  labels: { singular: 'Chargeur', plural: 'Chargeurs' },
  admin: {
    useAsTitle: 'raison_sociale',
    group: 'Annuaire',
    defaultColumns: ['raison_sociale', 'filiere', 'ville', 'a_verifier', '_status'],
    listSearchableFields: ['raison_sociale', 'ville', 'email'],
    description: 'E-mail et téléphone ne sont visibles que des membres connectés.',
  },
  defaultSort: 'raison_sociale',
  versions,
  access: accesContenu,
  hooks,
  fields: [
    { name: 'raison_sociale', label: 'Raison sociale', type: 'text', required: true, index: true },
    slug('raison_sociale'),
    {
      type: 'row',
      fields: [
        { name: 'filiere', label: 'Filière', type: 'relationship', relationTo: 'filieres', index: true },
        { name: 'ville', type: 'text', index: true },
      ],
    },
    { name: 'adresse', type: 'text' },
    {
      type: 'row',
      fields: [
        { name: 'email', label: 'E-mail', type: 'email', access: { read: champMembres } },
        { name: 'telephone', label: 'Téléphone', type: 'text', access: { read: champMembres }, admin: { description: 'Format +242 06 123 45 67' } },
      ],
    },
    { name: 'site_web', label: 'Site web', type: 'text' },
    { name: 'position', label: 'Position sur la carte', type: 'point' },
    {
      name: 'a_verifier',
      label: 'À vérifier',
      type: 'checkbox',
      defaultValue: false,
      access: { read: ({ req: { user } }) => estEquipe(user) },
      admin: { position: 'sidebar', description: 'Coché par l’import si une donnée semble incorrecte' },
    },
    { name: 'remarques', type: 'textarea', access: { read: ({ req: { user } }) => estEquipe(user) }, admin: { position: 'sidebar' } },
    source,
  ],
}

// ---------------------------------------------------------------------------
// Publications et actualités
// ---------------------------------------------------------------------------
export const Publications: CollectionConfig = {
  slug: 'publications',
  labels: { singular: 'Publication', plural: 'Publications' },
  admin: { useAsTitle: 'titre', group: 'Contenus', defaultColumns: ['titre', 'type', 'annee', 'acces', '_status'] },
  defaultSort: '-date_publication',
  versions,
  access: accesContenu,
  hooks,
  fields: [
    { name: 'titre', type: 'text', required: true, localized: true },
    slug(),
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          type: 'select',
          required: true,
          defaultValue: 'autres-publications',
          options: [
            { label: 'Bulletin statistique', value: 'bulletins-statistiques' },
            { label: 'Note de conjoncture', value: 'notes-de-conjoncture' },
            { label: 'Étude', value: 'etudes' },
            { label: 'Autre publication', value: 'autres-publications' },
          ],
        },
        { name: 'mode', label: 'Mode de transport', type: 'select', defaultValue: 'multimodal', options: MODES },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'date_publication', label: 'Date de publication', type: 'date', admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' } } },
        { name: 'annee', label: 'Année couverte', type: 'number' },
      ],
    },
    { name: 'resume', label: 'Résumé', type: 'textarea', localized: true, admin: { description: 'Trois à cinq phrases, affichées sur le site.' } },
    {
      type: 'row',
      fields: [
        { name: 'fichier', label: 'Fichier PDF', type: 'upload', relationTo: 'documents', admin: { description: 'L’accès (public ou membres) se règle sur le document lui-même.' } },
        { name: 'couverture', type: 'upload', relationTo: 'medias' },
      ],
    },
    { name: 'liseuse', label: 'Lien de lecture en ligne', type: 'text', admin: { description: 'Facultatif, ex. liseuse FlipHTML5' } },
    source,
  ],
}

export const Actualites: CollectionConfig = {
  slug: 'actualites',
  labels: { singular: 'Actualité', plural: 'Actualités' },
  admin: { useAsTitle: 'titre', group: 'Contenus', defaultColumns: ['titre', 'date_publication', '_status'] },
  defaultSort: '-date_publication',
  versions,
  access: accesContenu,
  hooks,
  fields: [
    { name: 'titre', type: 'text', required: true, localized: true },
    slug(),
    {
      type: 'row',
      fields: [
        { name: 'date_publication', label: 'Date', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' } } },
        { name: 'date_estimee', label: 'Date approximative', type: 'checkbox', admin: { description: 'Reprise d’une mention « il y a 3 mois » : seul le mois est affiché.' } },
      ],
    },
    { name: 'image', label: 'Photo principale', type: 'upload', relationTo: 'medias' },
    { name: 'chapo', label: 'Chapô', type: 'textarea', localized: true },
    { name: 'contenu', type: 'richText', localized: true },
    { name: 'galerie', type: 'upload', relationTo: 'medias', hasMany: true },
    source,
  ],
}

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Page', plural: 'Pages' },
  admin: { useAsTitle: 'titre', group: 'Contenus' },
  versions,
  access: accesContenu,
  hooks,
  fields: [{ name: 'titre', type: 'text', required: true, localized: true }, slug(), { name: 'contenu', type: 'richText', localized: true }],
}

export const TextesJuridiques: CollectionConfig = {
  slug: 'textes-juridiques',
  labels: { singular: 'Texte juridique', plural: 'Textes juridiques' },
  admin: { useAsTitle: 'titre', group: 'Contenus', defaultColumns: ['titre', 'nature', 'date_texte', '_status'] },
  versions,
  access: accesContenu,
  hooks,
  fields: [
    { name: 'titre', type: 'text', required: true, localized: true },
    {
      type: 'row',
      fields: [
        {
          name: 'nature',
          type: 'select',
          options: [
            { label: 'Loi', value: 'loi' },
            { label: 'Décret', value: 'decret' },
            { label: 'Arrêté', value: 'arrete' },
            { label: 'Convention', value: 'convention' },
            { label: 'Autre', value: 'autre' },
          ],
        },
        { name: 'reference', label: 'Référence', type: 'text' },
        { name: 'date_texte', label: 'Date du texte', type: 'date' },
      ],
    },
    { name: 'fichier', type: 'upload', relationTo: 'documents' },
  ],
}

export const LiensUtiles: CollectionConfig = {
  slug: 'liens-utiles',
  labels: { singular: 'Lien utile', plural: 'Liens utiles' },
  admin: { useAsTitle: 'nom', group: 'Contenus' },
  defaultSort: 'ordre',
  access: { read: lectureLibre, create: equipe, update: equipe, delete: redaction },
  hooks: { afterChange: [reconstruireSite] },
  fields: [{ name: 'nom', type: 'text', required: true, localized: true }, { name: 'url', type: 'text' }, { name: 'ordre', type: 'number' }],
}

export const Equipe: CollectionConfig = {
  slug: 'equipe',
  labels: { singular: 'Personne', plural: 'Équipe de l’Observatoire' },
  admin: { useAsTitle: 'nom', group: 'Contenus' },
  defaultSort: 'ordre',
  access: { read: lectureLibre, create: equipe, update: equipe, delete: redaction },
  hooks: { afterChange: [reconstruireSite] },
  fields: [
    { name: 'nom', type: 'text', required: true },
    { name: 'fonction', type: 'text', localized: true },
    { name: 'photo', type: 'upload', relationTo: 'medias' },
    { name: 'ordre', type: 'number' },
  ],
}

// ---------------------------------------------------------------------------
// Statistiques : format commun, quelle que soit la source (4D Vision, plateforme ONT, CSV)
// ---------------------------------------------------------------------------
export const JeuxDeDonnees: CollectionConfig = {
  slug: 'jeux-de-donnees',
  labels: { singular: 'Jeu de données', plural: 'Jeux de données' },
  admin: { useAsTitle: 'titre', group: 'Statistiques' },
  versions,
  access: accesContenu,
  hooks,
  fields: [
    { name: 'titre', type: 'text', required: true, localized: true },
    slug(),
    { name: 'description', type: 'textarea', localized: true },
    {
      type: 'row',
      fields: [
        { name: 'unite', label: 'Unité', type: 'text', localized: true },
        { name: 'frequence', label: 'Fréquence', type: 'select', defaultValue: 'annuelle', options: [{ label: 'Annuelle', value: 'annuelle' }, { label: 'Trimestrielle', value: 'trimestrielle' }, { label: 'Mensuelle', value: 'mensuelle' }] },
        { name: 'mode', type: 'select', defaultValue: 'multimodal', options: MODES },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'acces', label: 'Accès au détail', type: 'select', defaultValue: 'public', options: [{ label: 'Public', value: 'public' }, { label: 'Réservé aux membres', value: 'membres' }] },
        { name: 'graphique', type: 'select', defaultValue: 'barres', options: [{ label: 'Barres', value: 'barres' }, { label: 'Courbe', value: 'courbe' }, { label: 'Tableau seul', value: 'tableau' }] },
        { name: 'source', type: 'text', admin: { description: 'Ex. 4D Vision' } },
      ],
    },
  ],
}

export const Observations: CollectionConfig = {
  slug: 'observations',
  labels: { singular: 'Observation', plural: 'Observations' },
  admin: { group: 'Statistiques', defaultColumns: ['jeu', 'periode', 'indicateur', 'dimension', 'valeur'] },
  access: {
    // Le détail d'un jeu réservé n'est lisible que par les membres et l'équipe
    read: ({ req: { user } }) => (user ? true : { 'jeu.acces': { equals: 'public' } }),
    create: equipe,
    update: equipe,
    delete: redaction,
  },
  fields: [
    { name: 'jeu', label: 'Jeu de données', type: 'relationship', relationTo: 'jeux-de-donnees', required: true, index: true },
    {
      type: 'row',
      fields: [
        { name: 'periode', label: 'Période', type: 'text', required: true, admin: { description: '2024, 2024-T1 ou 2024-03' } },
        { name: 'indicateur', type: 'text', required: true },
        { name: 'dimension', type: 'text', admin: { description: 'Produit, port, pays… (facultatif)' } },
        { name: 'valeur', type: 'number', required: true },
      ],
    },
    { name: 'source', type: 'text', admin: { readOnly: true } },
  ],
}
