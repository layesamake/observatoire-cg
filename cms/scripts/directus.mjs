// Client minimal pour l'API REST de Directus (fetch natif de Node.js).
const URL_DIRECTUS = (process.env.DIRECTUS_URL ?? 'http://localhost:8055').replace(/\/$/, '');
let jeton = process.env.DIRECTUS_TOKEN ?? null;

export async function connexion() {
  if (jeton) return;
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
  if (!email || !password) throw new Error('Définissez DIRECTUS_TOKEN, ou ADMIN_EMAIL et ADMIN_PASSWORD.');
  const r = await fetch(`${URL_DIRECTUS}/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password }) });
  if (!r.ok) throw new Error(`Connexion à Directus refusée (${r.status}) : ${await r.text()}`);
  jeton = (await r.json()).data.access_token;
}

export async function api(methode, chemin, corps) {
  const r = await fetch(`${URL_DIRECTUS}${chemin}`, {
    method: methode,
    headers: { authorization: `Bearer ${jeton}`, ...(corps !== undefined && { 'content-type': 'application/json' }) },
    body: corps === undefined ? undefined : JSON.stringify(corps),
  });
  if (r.status === 204) return null;
  const texte = await r.text();
  if (!r.ok) throw new Error(`${methode} ${chemin} → ${r.status} ${texte}`);
  return texte ? JSON.parse(texte).data : null;
}

// Envoie un fichier distant dans Directus (import par URL), dans un dossier donné.
export async function importerFichier(url, { dossier, titre } = {}) {
  return api('POST', '/files/import', { url, data: { folder: dossier ?? null, title: titre ?? undefined } });
}

export { URL_DIRECTUS };
