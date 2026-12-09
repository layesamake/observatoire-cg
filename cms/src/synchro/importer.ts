// Outils communs aux imports (migration initiale et synchronisation régulière).
import type { Payload, Where } from 'payload'

export const contexteImport = { migration: true } // pas de reconstruction du site à chaque élément

export const slugifier = (t: string) =>
  t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/['’]/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90).replace(/-+$/, '')

/** Paragraphes de texte → texte riche Lexical */
export function lexicalDepuisParagraphes(paragraphes: string[]) {
  return {
    root: {
      type: 'root', format: '', indent: 0, version: 1, direction: 'ltr',
      children: paragraphes.filter(Boolean).map((t) => ({
        type: 'paragraph', format: '', indent: 0, version: 1, direction: 'ltr', textFormat: 0, textStyle: '',
        children: [{ type: 'text', text: t, format: 0, style: '', mode: 'normal', detail: 0, version: 1 }],
      })),
    },
  }
}

/** Télécharge un fichier distant et le range dans Payload, une seule fois par adresse d'origine. */
export async function televerser(
  payload: Payload,
  collection: 'medias' | 'documents',
  url: string | null,
  extra: Record<string, unknown> = {},
): Promise<number | null> {
  if (!url) return null
  const nom = decodeURIComponent(url.split('/').pop() ?? 'fichier')
  const where: Where = collection === 'documents' ? { source: { equals: url } } : { filename: { equals: nom } }
  const { docs } = await payload.find({ collection, where, limit: 1, overrideAccess: true, depth: 0 })
  if (docs[0]) return docs[0].id as number
  for (let essai = 1; essai <= 3; essai++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (site ONT)' } })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      const data = Buffer.from(await r.arrayBuffer())
      const doc = await payload.create({
        collection,
        data: { ...(collection === 'documents' ? { source: url, acces: 'public' } : { alt: '' }), ...extra } as never,
        file: { data, mimetype: r.headers.get('content-type')?.split(';')[0] ?? 'application/octet-stream', name: nom, size: data.length },
        overrideAccess: true,
        context: contexteImport,
      })
      return doc.id as number
    } catch (e) {
      if (essai === 3) {
        payload.logger.warn(`Fichier ignoré (${(e as Error).message}) : ${url}`)
        return null
      }
      await new Promise((ok) => setTimeout(ok, 1500 * essai))
    }
  }
  return null
}
