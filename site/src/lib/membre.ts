// Espace membre : session côté serveur. Le jeton Payload du membre est gardé dans un cookie
// HttpOnly (inaccessible au JavaScript du navigateur) et n'est utilisé que par le serveur du site.
import type { AstroCookies } from 'astro';
import { CMS_URL } from './contenu';

export const COOKIE = 'ont_session';
const DUREE = 60 * 60 * 8; // 8 heures, comme le jeton côté CMS

export interface Membre { id: number; nom: string; email: string; organisation?: string }

export const jeton = (cookies: AstroCookies) => cookies.get(COOKIE)?.value ?? null;

export async function cms(chemin: string, token: string | null, init: RequestInit = {}) {
  return fetch(`${CMS_URL}${chemin}`, { ...init, headers: { ...(init.headers ?? {}), ...(token && { authorization: `JWT ${token}` }) } });
}

/** Membre connecté, ou null si la session est absente ou expirée */
export async function membreConnecte(cookies: AstroCookies): Promise<Membre | null> {
  const t = jeton(cookies);
  if (!t || !CMS_URL) return null;
  const r = await cms('/api/membres/me', t);
  if (!r.ok) return null;
  const { user } = await r.json();
  if (!user) {
    cookies.delete(COOKIE, { path: '/' });
    return null;
  }
  return user;
}

export async function connecter(cookies: AstroCookies, email: string, motDePasse: string): Promise<string | null> {
  if (!CMS_URL) return 'La connexion n’est pas disponible sur cette version du site.';
  const r = await cms('/api/membres/login', null, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password: motDePasse }),
  });
  if (!r.ok) {
    const j = await r.json().catch(() => ({}));
    const m = j?.errors?.[0]?.message ?? '';
    return /suspendu/i.test(m) ? m : /verrouill|locked/i.test(m) ? 'Trop de tentatives. Réessayez dans 15 minutes.' : 'E-mail ou mot de passe incorrect.';
  }
  const { token } = await r.json();
  cookies.set(COOKIE, token, { path: '/', httpOnly: true, secure: import.meta.env.PROD, sameSite: 'lax', maxAge: DUREE });
  return null;
}

export const deconnecter = (cookies: AstroCookies) => cookies.delete(COOKIE, { path: '/' });

/** Pour revenir à la page demandée après connexion, sans redirection vers un autre site */
export const retourSur = (v: string | null | undefined) => (v && v.startsWith('/') && !v.startsWith('//') ? v : '/espace-membre/');
