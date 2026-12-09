// Accès aux contenus du site.
// - Si CMS_URL est défini : lecture dans Payload (API REST), au moment de la génération des pages.
// - Sinon : fichiers JSON de src/data (extraction de ccc-cg.com), pratique pour travailler sans CMS.
// Les pages n'appellent que ces fonctions : la source peut changer sans toucher aux pages.
import pubsJson from '../data/publications.json';
import actusJson from '../data/actualites.json';
import chargeursJson from '../data/chargeurs.json';
import filieresJson from '../data/filieres.json';
import { lexicalVersHtml } from './lexical';

export const CMS_URL = (import.meta.env.CMS_URL ?? process.env.CMS_URL ?? '').replace(/\/$/, '');
const CMS_PUBLIC_URL = (import.meta.env.CMS_PUBLIC_URL ?? process.env.CMS_PUBLIC_URL ?? CMS_URL).replace(/\/$/, '');

export interface Publication {
  id?: number | string;
  slug: string;
  titre: string;
  type: string;
  date: string | null;
  annee: number | null;
  mode: string;
  acces: 'public' | 'membres';
  resume: string | null;
  pdf: string | null;
  idDocument?: number | string | null;
  liseuse: string | null;
  couverture: string | null;
}
export interface Actualite {
  slug: string;
  titre: string;
  date: string | null;
  date_estimee?: boolean;
  chapo: string;
  contenu: string;
  image: string | null;
  galerie: string[];
}
export interface Chargeur { raison_sociale: string; slug: string; filiere: string | null; ville: string | null }
export interface Filiere { nom: string; slug: string; ordre: number }

// ---------------------------------------------------------------------------
// Lecture dans Payload
// ---------------------------------------------------------------------------
const cache = new Map<string, Promise<any[]>>();
async function tout(collection: string, depth = 1): Promise<any[]> {
  const cle = `${collection}:${depth}`;
  if (!cache.has(cle)) {
    cache.set(cle, (async () => {
      const docs: any[] = [];
      for (let page = 1; ; page++) {
        const r = await fetch(`${CMS_URL}/api/${collection}?limit=500&page=${page}&depth=${depth}&locale=fr`);
        if (!r.ok) throw new Error(`CMS : ${collection} → ${r.status}`);
        const j = await r.json();
        docs.push(...j.docs);
        if (!j.hasNextPage) break;
      }
      return docs;
    })());
  }
  return cache.get(cle)!;
}
// Images : téléchargées et optimisées par Astro au build, via l'adresse interne du CMS
const image = (m: any): string | null => (m?.url ? `${CMS_URL}${new URL(m.url, 'http://x').pathname}` : null);
// PDF publics : lien direct vers l'adresse publique du CMS
const fichierPublic = (d: any): string | null => (d?.url ? `${CMS_PUBLIC_URL}${new URL(d.url, 'http://x').pathname}` : null);
const jour = (d: string | null | undefined) => (d ? d.slice(0, 10) : null);

const parDate = (a: { date: string | null; annee?: number | null }, b: typeof a) =>
  (b.date ?? String(b.annee ?? '')).localeCompare(a.date ?? String(a.annee ?? ''));

export async function publications(): Promise<Publication[]> {
  if (!CMS_URL) return ([...pubsJson] as Publication[]).sort(parDate);
  return (await tout('publications')).map((p) => {
    // Le document lié n'est renvoyé que s'il est public (contrôle d'accès du CMS)
    const doc = p.fichier && typeof p.fichier === 'object' ? p.fichier : null;
    const reserve = !doc && p.fichier != null;
    return {
      id: p.id,
      slug: p.slug,
      titre: p.titre,
      type: p.type,
      date: jour(p.date_publication),
      annee: p.annee ?? null,
      mode: p.mode ?? 'multimodal',
      acces: reserve || doc?.acces === 'membres' ? 'membres' : 'public',
      resume: p.resume ?? null,
      pdf: reserve ? null : fichierPublic(doc),
      idDocument: typeof p.fichier === 'object' ? p.fichier?.id : p.fichier,
      liseuse: p.liseuse ?? null,
      couverture: image(p.couverture),
    } satisfies Publication;
  }).sort(parDate);
}

export async function actualites(): Promise<Actualite[]> {
  if (!CMS_URL) return ([...actusJson] as Actualite[]).sort(parDate);
  return (await tout('actualites')).map((a) => ({
    slug: a.slug,
    titre: a.titre,
    date: jour(a.date_publication),
    date_estimee: !!a.date_estimee,
    chapo: a.chapo ?? '',
    contenu: lexicalVersHtml(a.contenu),
    image: image(a.image),
    galerie: (a.galerie ?? []).map(image).filter(Boolean),
  })).sort(parDate);
}

export async function filieres(): Promise<Filiere[]> {
  if (!CMS_URL) return [...filieresJson].sort((a, b) => a.ordre - b.ordre);
  return (await tout('filieres', 0)).map((f) => ({ nom: f.nom, slug: f.slug, ordre: f.ordre ?? 0 })).sort((a, b) => a.ordre - b.ordre);
}

export async function chargeurs(): Promise<Chargeur[]> {
  const liste: Chargeur[] = !CMS_URL
    ? [...chargeursJson]
    : await (async () => {
        const fs = new Map((await tout('filieres', 0)).map((f) => [f.id, f.slug]));
        return (await tout('chargeurs', 0)).map((c) => ({ raison_sociale: c.raison_sociale, slug: c.slug, filiere: fs.get(c.filiere) ?? null, ville: c.ville ?? null }));
      })();
  return liste.sort((a, b) => a.raison_sociale.localeCompare(b.raison_sociale, 'fr'));
}

export async function nomsFilieres(): Promise<Map<string, string>> {
  return new Map((await filieres()).map((f) => [f.slug, f.nom]));
}
