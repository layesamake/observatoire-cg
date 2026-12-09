// Synchronisation des actualités publiées sur https://www.ccc-cg.com/actualites.
// Chaque article de la source a un identifiant (#post63). Un article déjà importé n'est jamais
// modifié : les corrections faites par l'équipe dans le CMS sont préservées.
import * as cheerio from 'cheerio'
import type { Payload } from 'payload'
import { contexteImport, lexicalDepuisParagraphes, slugifier, televerser } from './importer'

const BASE = 'https://www.ccc-cg.com'
const propre = (t?: string) => (t ?? '').replace(/\s+/g, ' ').trim()

/** « il y a 3 jours » → date ; précise pour les heures, jours et semaines, approximative au-delà */
export function dateDepuisRelative(texte: string, ref = new Date()): { date: string; estimee: boolean } {
  const m = propre(texte).match(/il y a (\d+|un|une)\s+(seconde|minute|heure|jour|semaine|mois|an)s?/i)
  const d = new Date(ref)
  if (!m) return { date: d.toISOString(), estimee: true }
  const n = /^\d+$/.test(m[1]) ? Number(m[1]) : 1
  const u = m[2].toLowerCase()
  if (u === 'heure') d.setHours(d.getHours() - n)
  else if (u === 'jour') d.setDate(d.getDate() - n)
  else if (u === 'semaine') d.setDate(d.getDate() - 7 * n)
  else if (u === 'mois') d.setMonth(d.getMonth() - n)
  else if (u === 'an') d.setFullYear(d.getFullYear() - n)
  return { date: d.toISOString(), estimee: u === 'mois' || u === 'an' || u === 'semaine' }
}

export type ResultatSynchro = { lues: number; nouvelles: string[]; deja: number }

export async function synchroniserActualites(payload: Payload, { statut = 'published' as 'published' | 'draft' } = {}): Promise<ResultatSynchro> {
  const r = await fetch(`${BASE}/actualites`, { headers: { 'user-agent': 'Mozilla/5.0 (site ONT)' } })
  if (!r.ok) throw new Error(`ccc-cg.com/actualites : HTTP ${r.status}`)
  const $ = cheerio.load(await r.text())
  const cartes = $('.news-card[id^="post"]').toArray()
  if (!cartes.length) throw new Error('Aucun article trouvé : la mise en page de ccc-cg.com a peut-être changé.')

  const resultat: ResultatSynchro = { lues: cartes.length, nouvelles: [], deja: 0 }
  // Du plus ancien au plus récent, pour garder l'ordre de publication
  for (const el of cartes.reverse()) {
    const c = $(el)
    const id = c.attr('id')!.replace('post', '')
    const source = `${BASE}/actualites#post${id}`
    const existe = await payload.find({ collection: 'actualites', where: { source: { equals: source } }, limit: 1, depth: 0, overrideAccess: true })
    if (existe.docs[0]) {
      resultat.deja++
      continue
    }

    const titre = propre(c.find('.news-card-body h5').first().text()) || `Actualité du CCC n° ${id}`
    const complet = c.find('.full-text').first()
    const paragraphes = (complet.length ? complet : c.find('.short-text').first()).text().split(/\n+/).map(propre).filter(Boolean)
    const texteComplet = paragraphes.join(' ')
    const chapo = texteComplet.length <= 280 ? texteComplet : texteComplet.slice(0, texteComplet.lastIndexOf(' ', 280)).replace(/[\s,;:.]+$/, '') + '…'
    const { date, estimee } = dateDepuisRelative(c.find('.news-card-header small').first().text())
    let images: string[] = []
    try {
      images = JSON.parse(c.find('[data-images]').first().attr('data-images') ?? '[]').map((p: string) => `${BASE}/storage/${p}`)
    } catch {
      images = c.find('.fb-gallery img').toArray().map((i) => $(i).attr('src')!).filter(Boolean)
    }

    // Slug unique, même si deux articles ont le même titre
    let slug = slugifier(titre)
    const homonyme = await payload.find({ collection: 'actualites', where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })
    if (homonyme.docs[0]) slug = `${slug}-${id}`

    const galerie: number[] = []
    for (const g of images.slice(1)) {
      const idImage = await televerser(payload, 'medias', g)
      if (idImage) galerie.push(idImage)
    }
    await payload.create({
      collection: 'actualites',
      data: {
        titre,
        slug,
        date_publication: date,
        date_estimee: estimee,
        chapo,
        contenu: lexicalDepuisParagraphes(paragraphes),
        image: await televerser(payload, 'medias', images[0] ?? null),
        galerie,
        source,
        _status: statut,
      } as never,
      draft: statut === 'draft',
      overrideAccess: true,
      context: contexteImport,
    })
    resultat.nouvelles.push(titre)
  }
  return resultat
}
