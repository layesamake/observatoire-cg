// Téléchargement d'un document réservé : le serveur du site le récupère auprès du CMS
// avec le jeton du membre connecté, puis le transmet. L'adresse du fichier n'est jamais exposée.
export const prerender = false;
import type { APIRoute } from 'astro';
import { cms, jeton, membreConnecte } from '../../../lib/membre';

export const GET: APIRoute = async ({ params, cookies, redirect, url }) => {
  const membre = await membreConnecte(cookies);
  if (!membre) return redirect(`/espace-membre/?retour=${encodeURIComponent(url.pathname)}`, 303);
  const t = jeton(cookies);
  const id = String(params.id ?? '').replace(/\D/g, '');
  const meta = await cms(`/api/documents/${id}?depth=0`, t);
  if (!meta.ok) return new Response('Document introuvable', { status: 404 });
  const doc = await meta.json();
  const fichier = await cms(new URL(doc.url, 'http://x').pathname, t);
  if (!fichier.ok || !fichier.body) return new Response('Document indisponible', { status: 502 });
  return new Response(fichier.body, {
    headers: {
      'content-type': doc.mimeType ?? 'application/pdf',
      'content-disposition': `inline; filename="${String(doc.filename).replace(/"/g, '')}"`,
      'cache-control': 'private, no-store',
    },
  });
};
