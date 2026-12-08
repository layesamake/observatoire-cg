// Accès aux contenus du site. Aujourd'hui : fichiers JSON issus de l'extraction de ccc-cg.com.
// Demain : API du CMS. Les pages n'appellent que ces fonctions, la source peut donc changer
// sans toucher aux pages.
import pubsJson from '../data/publications.json';
import actusJson from '../data/actualites.json';
import chargeursJson from '../data/chargeurs.json';
import filieresJson from '../data/filieres.json';

export interface Publication {
  slug: string;
  titre: string;
  type: string;
  date: string | null;
  annee: number | null;
  mode: string;
  acces: 'public' | 'membres';
  resume: string | null;
  pdf: string | null;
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

const parDate = (a: { date: string | null; annee?: number | null }, b: typeof a) =>
  (b.date ?? String(b.annee ?? '')).localeCompare(a.date ?? String(a.annee ?? ''));

export async function publications(): Promise<Publication[]> {
  return ([...pubsJson] as Publication[]).sort(parDate);
}
export async function actualites(): Promise<Actualite[]> {
  return ([...actusJson] as Actualite[]).sort(parDate);
}
export async function filieres(): Promise<Filiere[]> {
  return [...filieresJson].sort((a, b) => a.ordre - b.ordre);
}
export async function chargeurs(): Promise<Chargeur[]> {
  return ([...chargeursJson] as Chargeur[]).sort((a, b) => a.raison_sociale.localeCompare(b.raison_sociale, 'fr'));
}
export async function nomsFilieres(): Promise<Map<string, string>> {
  return new Map((await filieres()).map((f) => [f.slug, f.nom]));
}
