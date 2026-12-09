import type { Access, CollectionBeforeChangeHook, CollectionAfterChangeHook, FieldAccess, Where } from 'payload'
import { APIError, slugField } from 'payload'

// ---------------------------------------------------------------------------
// Qui est connecté ?
// ---------------------------------------------------------------------------
type Utilisateur = { collection?: string; role?: string } | null | undefined

export const estEquipe = (u: Utilisateur) => u?.collection === 'utilisateurs'
export const estMembre = (u: Utilisateur) => u?.collection === 'membres'
export const aRole = (u: Utilisateur, ...roles: string[]) => estEquipe(u) && roles.includes(u?.role ?? '')

// ---------------------------------------------------------------------------
// Règles d'accès réutilisables
// ---------------------------------------------------------------------------
const publie: Where = { _status: { equals: 'published' } }

/** Lecture : l'équipe voit tout (brouillons compris) ; le public et les membres, seulement le publié. */
export const lecturePublie: Access = ({ req: { user } }) => (estEquipe(user) ? true : publie)
/** Lecture libre (collections sans brouillons) */
export const lectureLibre: Access = () => true
/** Écriture par toute l'équipe éditoriale */
export const equipe: Access = ({ req: { user } }) => estEquipe(user)
/** Suppression et réglages : rédaction en chef et administrateurs */
export const redaction: Access = ({ req: { user } }) => aRole(user, 'admin', 'redaction')
export const admin: Access = ({ req: { user } }) => aRole(user, 'admin')

/** Champ visible seulement des membres connectés et de l'équipe (contacts des chargeurs) */
export const champMembres: FieldAccess = ({ req: { user } }) => estEquipe(user) || estMembre(user)

/** Les éditeurs enregistrent des brouillons ; seule la rédaction en chef publie. */
export const publicationReservee: CollectionBeforeChangeHook = ({ req, data }) => {
  if (data?._status === 'published' && aRole(req.user, 'editeur')) {
    throw new APIError('Seule la rédaction en chef peut publier. Enregistrez un brouillon et demandez une validation.', 403)
  }
  return data
}

// ---------------------------------------------------------------------------
// Reconstruction du site public après une modification
// ---------------------------------------------------------------------------
let minuterie: NodeJS.Timeout | null = null
/** Demande tout de suite une reconstruction du site public (utilisé par les tâches planifiées). */
export async function demanderReconstruction(payload: { logger: { warn: (m: string) => void } }) {
  const url = process.env.SITE_REBUILD_URL
  if (!url) return
  await fetch(url, { method: 'POST', headers: { authorization: `Bearer ${process.env.REBUILD_TOKEN ?? ''}` } }).catch((e) =>
    payload.logger.warn(`Reconstruction du site impossible : ${e.message}`),
  )
}

export const reconstruireSite: CollectionAfterChangeHook = ({ doc, req }) => {
  const url = process.env.SITE_REBUILD_URL
  if (!url || req.context?.migration) return doc
  // Plusieurs enregistrements rapprochés ne déclenchent qu'une reconstruction.
  if (minuterie) clearTimeout(minuterie)
  minuterie = setTimeout(() => {
    fetch(url, { method: 'POST', headers: { authorization: `Bearer ${process.env.REBUILD_TOKEN ?? ''}` } }).catch((e) =>
      req.payload.logger.warn(`Reconstruction du site impossible : ${e.message}`),
    )
  }, 5000)
  return doc
}

// ---------------------------------------------------------------------------
// Champs communs
// ---------------------------------------------------------------------------
export const slugifier = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90)
    .replace(/-+$/, "")

export const slug = (source = 'titre') =>
  slugField({
    useAsSlug: source,
    position: 'sidebar',
    slugify: ({ valueToSlugify }) => (typeof valueToSlugify === 'string' ? slugifier(valueToSlugify) : undefined),
  })

export const MODES = [
  { label: 'Maritime', value: 'maritime' },
  { label: 'Routier', value: 'routier' },
  { label: 'Ferroviaire', value: 'ferroviaire' },
  { label: 'Aérien', value: 'aerien' },
  { label: 'Fluvial', value: 'fluvial' },
  { label: 'Multimodal', value: 'multimodal' },
]
