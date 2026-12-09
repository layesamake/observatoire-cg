// Charge dans Payload les données extraites de ccc-cg.com (migration/donnees/*.json).
// Idempotent : un contenu déjà présent (même slug) est mis à jour, pas dupliqué.
//
// Usage : npm run extraire && npm run charger
// Options (variables d'environnement) :
//   STATUT=draft        importer en brouillon au lieu de publier (défaut : published)
//   SANS_FICHIERS=1     ne pas télécharger les PDF et les images

import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPayload, type Payload } from 'payload'
import config from '@payload-config'

const ICI = path.dirname(fileURLToPath(import.meta.url))
const DONNEES = path.join(ICI, 'donnees')
const STATUT = (process.env.STATUT ?? 'published') as 'published' | 'draft'
const AVEC_FICHIERS = !process.env.SANS_FICHIERS
const contexte = { migration: true } // désactive la reconstruction du site pendant l'import

const lire = async <T>(nom: string): Promise<T> => JSON.parse(await readFile(path.join(DONNEES, `${nom}.json`), 'utf8'))

type Filiere = { nom: string; slug: string; ordre: number }
type Chargeur = { raison_sociale: string; slug: string; filiere: string | null; ville: string | null; email: string | null; telephone: string | null; a_verifier: boolean; problemes: string[]; source: string }
type Publication = { titre: string; slug: string; type: string; annee: number | null; date_publication: string | null; mode: string; acces: string; resume: string | null; fichier_url: string | null; liseuse_url: string | null; couverture_url: string | null; source: string }
type Actualite = { titre: string; slug: string; date_publication: string; date_estimee: boolean; chapo: string; contenu_html: string; image_url: string | null; galerie_urls: string[]; source: string }

async function upsert(payload: Payload, collection: any, slug: string, data: Record<string, unknown>, brouillons = true) {
  const { docs } = await payload.find({ collection, where: { slug: { equals: slug } }, limit: 1, overrideAccess: true, draft: brouillons, depth: 0 })
  const corps = { ...data, slug, ...(brouillons && { _status: STATUT }) }
  if (docs[0]) return payload.update({ collection, id: docs[0].id, data: corps, overrideAccess: true, context: contexte, depth: 0 })
  return payload.create({ collection, data: corps, overrideAccess: true, context: contexte, depth: 0 })
}

// Télécharge un fichier distant et le range dans Payload (une seule fois par adresse d'origine).
const fichiers = new Map<string, number>()
async function televerser(payload: Payload, collection: 'medias' | 'documents', url: string | null, extra: Record<string, unknown> = {}) {
  if (!url || !AVEC_FICHIERS) return null
  if (fichiers.has(url)) return fichiers.get(url)!
  const champ = collection === 'documents' ? 'source' : 'alt'
  if (collection === 'documents') {
    const { docs } = await payload.find({ collection, where: { source: { equals: url } }, limit: 1, overrideAccess: true, depth: 0 })
    if (docs[0]) return fichiers.set(url, docs[0].id as number).get(url)!
  } else {
    const nom = decodeURIComponent(url.split('/').pop()!)
    const { docs } = await payload.find({ collection, where: { filename: { equals: nom } }, limit: 1, overrideAccess: true, depth: 0 })
    if (docs[0]) return fichiers.set(url, docs[0].id as number).get(url)!
  }
  for (let essai = 1; essai <= 3; essai++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (migration du site ONT)' } })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      const data = Buffer.from(await r.arrayBuffer())
      const doc = await payload.create({
        collection,
        data: { ...(collection === 'documents' ? { [champ]: url, acces: 'public' } : {}), ...extra } as any,
        file: { data, mimetype: r.headers.get('content-type')?.split(';')[0] ?? 'application/octet-stream', name: decodeURIComponent(url.split('/').pop()!), size: data.length },
        overrideAccess: true,
        context: contexte,
      })
      fichiers.set(url, doc.id as number)
      return doc.id as number
    } catch (e: any) {
      if (essai === 3) {
        payload.logger.warn(`Fichier ignoré (${e.message}) : ${url}`)
        return null
      }
      await new Promise((ok) => setTimeout(ok, 1500 * essai))
    }
  }
  return null
}

// Paragraphes HTML simples → texte riche Lexical
function lexical(html: string) {
  const texte = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim()
  const paragraphes = [...html.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => texte(m[1])).filter(Boolean)
  return {
    root: {
      type: 'root', format: '', indent: 0, version: 1, direction: 'ltr',
      children: paragraphes.map((t) => ({
        type: 'paragraph', format: '', indent: 0, version: 1, direction: 'ltr', textFormat: 0, textStyle: '',
        children: [{ type: 'text', text: t, format: 0, style: '', mode: 'normal', detail: 0, version: 1 }],
      })),
    },
  }
}

const payload = await getPayload({ config })
const debut = Date.now()

// 1. Filières
const filieres = await lire<Filiere[]>('filieres')
const idFiliere = new Map<string, number>()
for (const f of filieres) {
  const doc = await upsert(payload, 'filieres', f.slug, { nom: f.nom, ordre: f.ordre }, false)
  idFiliere.set(f.slug, doc.id as number)
}
payload.logger.info(`Filières : ${filieres.length}`)

// 2. Chargeurs
const chargeurs = await lire<Chargeur[]>('chargeurs')
let n = 0
for (const c of chargeurs) {
  const donnees = {
    raison_sociale: c.raison_sociale,
    filiere: c.filiere ? idFiliere.get(c.filiere) ?? null : null,
    ville: c.ville,
    email: c.email,
    telephone: c.telephone,
    a_verifier: c.a_verifier,
    remarques: c.problemes.join('\n') || null,
    source: c.source,
  }
  await upsert(payload, 'chargeurs', c.slug, donnees).catch(async (e) => {
    // E-mail refusé par la validation : on l'écarte, on le garde dans les remarques et on signale la fiche.
    if (!JSON.stringify(e.data?.errors ?? '').includes('"email"')) throw new Error(`${c.raison_sociale} : ${e.message}`)
    await upsert(payload, 'chargeurs', c.slug, {
      ...donnees,
      email: null,
      a_verifier: true,
      remarques: [donnees.remarques, `e-mail invalide : ${c.email}`].filter(Boolean).join('\n'),
    })
  })
  if (++n % 200 === 0) payload.logger.info(`Chargeurs : ${n}/${chargeurs.length}`)
}
payload.logger.info(`Chargeurs : ${chargeurs.length}`)

// 3. Publications
const publications = await lire<Publication[]>('publications')
for (const p of publications) {
  await upsert(payload, 'publications', p.slug, {
    titre: p.titre,
    type: p.type,
    mode: p.mode,
    annee: p.annee,
    date_publication: p.date_publication,
    resume: p.resume,
    liseuse: p.liseuse_url,
    fichier: await televerser(payload, 'documents', p.fichier_url, { acces: p.acces }),
    couverture: await televerser(payload, 'medias', p.couverture_url, { alt: '' }),
    source: p.source,
  })
}
payload.logger.info(`Publications : ${publications.length}`)

// 4. Actualités
const actualites = await lire<Actualite[]>('actualites')
for (const a of actualites) {
  // Déjà importée par la synchronisation automatique (même article d'origine) : on n'y touche pas.
  const deja = await payload.find({ collection: 'actualites', where: { source: { equals: a.source } }, limit: 1, depth: 0, overrideAccess: true })
  if (deja.docs[0]) continue
  const galerie: number[] = []
  for (const g of a.galerie_urls) {
    const id = await televerser(payload, 'medias', g, { alt: '' })
    if (id) galerie.push(id)
  }
  await upsert(payload, 'actualites', a.slug, {
    titre: a.titre,
    date_publication: a.date_publication,
    date_estimee: a.date_estimee,
    chapo: a.chapo,
    contenu: lexical(a.contenu_html),
    image: await televerser(payload, 'medias', a.image_url, { alt: '' }),
    galerie,
    source: a.source,
  })
}
payload.logger.info(`Actualités : ${actualites.length}`)
payload.logger.info(`Import terminé en ${Math.round((Date.now() - debut) / 1000)} s (statut : ${STATUT}).`)
process.exit(0)
