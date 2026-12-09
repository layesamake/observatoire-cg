#!/usr/bin/env node
// Extraction des contenus de ccc-cg.com vers un format neutre (JSON), indépendant du CMS.
// Sortie : cms/migration/donnees/{filieres,chargeurs,publications,actualites,rapport}.json
//
// Usage : node migration/extraire-ccc.mjs [--cache]
//   --cache : réutilise les pages déjà téléchargées dans migration/cache/ (pratique pour itérer).
//
// Les données produites contiennent les contacts des chargeurs (réservés aux membres) :
// le dossier donnees/ est exclu du dépôt Git.

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

const ICI = dirname(fileURLToPath(import.meta.url));
const SORTIE = join(ICI, 'donnees');
const CACHE = join(ICI, 'cache');
const BASE = 'https://www.ccc-cg.com';
const AVEC_CACHE = process.argv.includes('--cache');
const MAINTENANT = new Date(process.env.DATE_EXTRACTION ?? Date.now());

// ---------------------------------------------------------------------------
// Outils
// ---------------------------------------------------------------------------
async function page(chemin) {
  const fichier = join(CACHE, `${chemin.replace(/\W+/g, '_')}.html`);
  if (AVEC_CACHE && existsSync(fichier)) return readFile(fichier, 'utf8');
  for (let essai = 1; essai <= 4; essai++) {
    try {
      const r = await fetch(BASE + chemin, { headers: { 'user-agent': 'Mozilla/5.0 (migration du site ONT)' } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const html = await r.text();
      await mkdir(CACHE, { recursive: true });
      await writeFile(fichier, html);
      return html;
    } catch (e) {
      if (essai === 4) throw new Error(`Téléchargement impossible de ${chemin} : ${e.message}`);
      await new Promise((ok) => setTimeout(ok, 2000 * essai));
    }
  }
}

const propre = (t) => (t ?? '').replace(/\s+/g, ' ').trim();
const sansEmoji = (t) => propre(t.replace(/[📍📧📞]/gu, ''));
export const slugifier = (t) =>
  propre(t)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90)
    .replace(/-+$/, "");

// « COMMERCE GENERAL » → « Commerce général » (avec quelques accents usuels)
const ACCENTS = { general: 'général', generale: 'générale', petroliers: 'pétroliers', materiaux: 'matériaux', materiels: 'matériels', materiel: 'matériel', metaux: 'métaux', detachees: 'détachées', electronique: 'électronique', pieces: 'pièces', electricite: 'électricité', equipements: 'équipements', energie: 'énergie', medicaux: 'médicaux', pharmaceutiques: 'pharmaceutiques', agroalimentaire: 'agroalimentaire', telecommunications: 'télécommunications', securite: 'sécurité', peche: 'pêche', elevage: 'élevage', metallurgie: 'métallurgie', chimiques: 'chimiques' };
function libelle(t) {
  const mots = propre(t).toLowerCase().split(' ').map((m) => ACCENTS[m] ?? m);
  const s = mots.join(' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Raison sociale : on garde la casse d'origine, sauf si tout est en majuscules ou minuscules.
function raisonSociale(t) {
  const s = propre(t);
  const lettres = s.replace(/[^A-Za-zÀ-ÿ]/g, '');
  if (lettres && lettres !== lettres.toUpperCase() && lettres !== lettres.toLowerCase()) return s;
  return s.toLowerCase().replace(/(^|[\s\-'(])([a-zà-ÿ])/g, (_, a, b) => a + b.toUpperCase()).replace(/\b(Sa|Sarl|Sarlu|Sas|Sasu|Ets|Gie)\b/g, (m) => m.toUpperCase());
}

// Téléphone congolais : +242 0X XXX XX XX (9 chiffres commençant par 0).
export function telephone(brut) {
  const s = propre(brut);
  if (!s) return { valeur: null, valide: true };
  let c = s.replace(/[^\d+]/g, '').replace(/^00/, '+').replace(/^\+/, '');
  if (c.startsWith('242')) c = c.slice(3);
  if (/^\d{8}$/.test(c) && /^[456]/.test(c)) c = '0' + c; // zéro initial oublié
  if (/^0[456]\d{7}$/.test(c)) {
    return { valeur: `+242 ${c.slice(0, 2)} ${c.slice(2, 5)} ${c.slice(5, 7)} ${c.slice(7)}`, valide: true };
  }
  return { valeur: s, valide: false };
}

export function email(brut) {
  const s = propre(brut).toLowerCase();
  if (!s) return { valeur: null, valide: true };
  return { valeur: s, valide: /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(s) };
}

// Coupe un texte à la fin d'un mot, avec une ellipse si besoin
const resumer = (t, max) => (t.length <= max ? t : t.slice(0, t.lastIndexOf(' ', max)).replace(/[\s,;:.]+$/, '') + '…');

// « il y a 4 semaines » → date estimée à partir de la date d'extraction
export function dateRelative(texte, ref = MAINTENANT) {
  const m = propre(texte).match(/il y a (\d+|un|une)\s+(seconde|minute|heure|jour|semaine|mois|an)s?/i);
  if (!m) return null;
  const n = /^\d+$/.test(m[1]) ? Number(m[1]) : 1;
  const d = new Date(ref);
  const u = m[2].toLowerCase();
  if (u === 'jour') d.setDate(d.getDate() - n);
  else if (u === 'semaine') d.setDate(d.getDate() - 7 * n);
  else if (u === 'mois') d.setMonth(d.getMonth() - n);
  else if (u === 'an') d.setFullYear(d.getFullYear() - n);
  return d.toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// 1. Répertoire des chargeurs
// ---------------------------------------------------------------------------
async function chargeurs(rapport) {
  const $ = cheerio.load(await page('/chargeurs'));
  const filieres = [];
  $('.filiere-item').each((_, el) => {
    const cle = $(el).attr('data-filiere');
    const nom = propre($(el).children('div').first().text());
    if (!cle || cle === 'all' || !nom) return;
    filieres.push({ nom: libelle(nom), slug: slugifier(nom), cle_source: cle, nombre_source: Number(propre($(el).find('span').text())) || null });
  });
  filieres.forEach((f, i) => (f.ordre = i + 1));
  const parCle = new Map(filieres.map((f) => [f.cle_source, f.slug]));

  const liste = [];
  const vus = new Map();
  $('.chargeur-card').each((_, el) => {
    const carte = $(el);
    const subs = carte.find('.sub').toArray().map((s) => $(s).text());
    const champ = (emoji) => sansEmoji(subs.find((t) => t.includes(emoji)) ?? '');
    const nom = raisonSociale(carte.find('.title').text());
    const tel = telephone(champ('📞'));
    const mel = email(champ('📧'));
    const villeBrute = champ('📍');
    const cle = carte.attr('data-filiere') ?? '';
    const problemes = [];
    if (!nom) problemes.push('raison sociale vide');
    if (!tel.valide) problemes.push(`téléphone à vérifier (${tel.valeur})`);
    if (!mel.valide) problemes.push(`e-mail à vérifier (${mel.valeur})`);
    if (!cle) problemes.push('filière manquante');
    const item = {
      raison_sociale: nom,
      slug: slugifier(nom),
      filiere: parCle.get(cle) ?? null,
      ville: villeBrute ? libelle(villeBrute).replace(/-(\p{L})/gu, (_, l) => '-' + l.toUpperCase()) : null,
      email: mel.valeur,
      telephone: tel.valeur,
      a_verifier: problemes.length > 0,
      problemes,
      source: `${BASE}/chargeurs`,
    };
    // Doublons : même raison sociale et même ville
    const cleDoublon = `${item.slug}|${slugifier(item.ville ?? '')}`;
    if (vus.has(cleDoublon)) {
      const premier = vus.get(cleDoublon);
      premier.email ??= item.email;
      premier.telephone ??= item.telephone;
      rapport.doublons_chargeurs.push(nom);
      return;
    }
    vus.set(cleDoublon, item);
    liste.push(item);
  });

  // Slugs uniques
  const compte = new Map();
  for (const c of liste) {
    const n = (compte.get(c.slug) ?? 0) + 1;
    compte.set(c.slug, n);
    if (n > 1) c.slug = `${c.slug}-${n}`;
  }
  rapport.chargeurs = { total: liste.length, annonce_source: Number(propre($('.filiere-item[data-filiere="all"] span').text())) || null, a_verifier: liste.filter((c) => c.a_verifier).length, doublons: rapport.doublons_chargeurs.length };
  return { filieres, chargeurs: liste };
}

// ---------------------------------------------------------------------------
// 2. Publications : bulletins statistiques et autres publications
// ---------------------------------------------------------------------------
function typeDocument(titre) {
  const t = titre.toLowerCase();
  if (/bulletin/.test(t)) return 'bulletins-statistiques';
  if (/note|barom[eè]tre|conjoncture/.test(t)) return 'notes-de-conjoncture';
  if (/[ée]tude|diagnostic|diagnostique|sch[ée]ma|analyse|impact/.test(t)) return 'etudes';
  return 'autres-publications';
}

async function publications(rapport) {
  const sortie = [];
  // Bulletins : liseuse FlipHTML5, pas de PDF sur la page
  const $b = cheerio.load(await page('/statistiquedossier'));
  $b('.book-card[data-flip]').each((_, el) => {
    const c = $b(el);
    const titre = propre(c.attr('data-title-text') ?? c.find('.book-title').text());
    const annee = Number(titre.match(/(20\d{2})/)?.[1]) || null;
    sortie.push({
      titre,
      slug: slugifier(titre),
      type: 'bulletins-statistiques',
      annee,
      date_publication: null,
      mode: 'multimodal',
      acces: 'public',
      resume: null,
      fichier_url: null,
      liseuse_url: c.attr('data-flip'),
      couverture_url: c.find('img').attr('src') ?? null,
      a_qualifier: true,
      problemes: ['PDF à fournir par le CCC (seule la liseuse en ligne est disponible)', 'date et résumé à compléter'],
      source: `${BASE}/statistiquedossier`,
    });
  });

  // Autres publications : liens PDF directs
  const $a = cheerio.load(await page('/autresdocument'));
  $a('.book-item').each((_, el) => {
    const c = $a(el);
    const lien = c.find('a[href$=".pdf"]').attr('href');
    if (!lien) return;
    const titre = propre(c.find('.book-title').text() || c.attr('data-title'));
    sortie.push({
      titre,
      slug: slugifier(titre),
      type: typeDocument(titre),
      annee: Number(titre.match(/(20\d{2})/)?.[1]) || null,
      date_publication: null,
      mode: 'multimodal',
      acces: 'public',
      resume: null,
      fichier_url: encodeURI(decodeURI(lien)),
      liseuse_url: null,
      couverture_url: c.find('img').attr('src') ?? null,
      a_qualifier: true,
      problemes: ['date, résumé, type et mode de transport à vérifier'],
      source: `${BASE}/autresdocument`,
    });
  });
  rapport.publications = { bulletins: sortie.filter((p) => p.type === 'bulletins-statistiques' && p.liseuse_url).length, autres: sortie.filter((p) => !p.liseuse_url).length };
  return sortie;
}

// ---------------------------------------------------------------------------
// 3. Actualités
// ---------------------------------------------------------------------------
async function actualites(rapport) {
  const $ = cheerio.load(await page('/actualites'));
  const liste = [];
  $('.news-card[id^="post"]').each((_, el) => {
    const c = $(el);
    const id = Number(c.attr('id').replace('post', ''));
    const titre = propre(c.find('.news-card-body h5').first().text());
    const complet = c.find('.full-text').first();
    const corps = (complet.length ? complet : c.find('.short-text').first()).text();
    const paragraphes = corps.split(/\n+/).map(propre).filter(Boolean);
    const relative = propre(c.find('.news-card-header small').first().text());
    let images = [];
    try {
      images = JSON.parse(c.find('[data-images]').first().attr('data-images') ?? '[]').map((p) => `${BASE}/storage/${p}`);
    } catch {
      images = c.find('.fb-gallery img').toArray().map((i) => $(i).attr('src')).filter(Boolean);
    }
    liste.push({
      id_source: id,
      titre,
      slug: slugifier(titre),
      date_publication: dateRelative(relative),
      date_estimee: true,
      date_source: relative,
      chapo: resumer(paragraphes.join(' '), 280),
      contenu_html: paragraphes.map((p) => `<p>${p.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`).join('\n'),
      image_url: images[0] ?? null,
      galerie_urls: images.slice(1),
      source: `${BASE}/actualites#post${id}`,
    });
  });
  // Titres identiques : on garde les deux articles, avec un slug distinct, et on le signale
  const compte = new Map();
  for (const a of liste) {
    const n = (compte.get(a.slug) ?? 0) + 1;
    compte.set(a.slug, n);
    if (n > 1) {
      a.slug = `${a.slug}-${n}`;
      rapport.titres_identiques_actualites.push(a.titre);
    }
  }
  rapport.actualites = { total: liste.length, dates_estimees: liste.length };
  return liste;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
if (import.meta.url === `file://${process.argv[1]}`) {
  const rapport = { date_extraction: MAINTENANT.toISOString(), doublons_chargeurs: [], titres_identiques_actualites: [] };
  const { filieres, chargeurs: liste } = await chargeurs(rapport);
  const pubs = await publications(rapport);
  const actus = await actualites(rapport);

  await mkdir(SORTIE, { recursive: true });
  const ecrire = (nom, data) => writeFile(join(SORTIE, `${nom}.json`), JSON.stringify(data, null, 2) + '\n');
  await ecrire('filieres', filieres);
  await ecrire('chargeurs', liste);
  await ecrire('publications', pubs);
  await ecrire('actualites', actus);
  rapport.chargeurs_a_verifier = liste.filter((c) => c.a_verifier).map((c) => ({ raison_sociale: c.raison_sociale, problemes: c.problemes }));
  await ecrire('rapport', rapport);

  // Export public pour le prototype du site : sans e-mail ni téléphone (réservés aux membres).
  const DATA_SITE = join(ICI, '..', '..', 'site', 'src', 'data');
  // Sur le serveur (image « outils »), le dossier du site n'existe pas : export ignoré.
  if (existsSync(DATA_SITE)) {
  const publics = liste.map(({ raison_sociale, slug, filiere, ville }) => ({ raison_sociale, slug, filiere, ville }));
  await writeFile(join(DATA_SITE, 'chargeurs.json'), JSON.stringify(publics) + '\n');
  await writeFile(join(DATA_SITE, 'publications.json'), JSON.stringify(pubs.map((x) => ({ slug: x.slug, titre: x.titre, type: x.type, date: x.date_publication, annee: x.annee, mode: x.mode, acces: x.acces, resume: x.resume, pdf: x.fichier_url, liseuse: x.liseuse_url, couverture: x.couverture_url })), null, 2) + '\n');
  await writeFile(join(DATA_SITE, 'actualites.json'), JSON.stringify(actus.map((x) => ({ slug: x.slug, titre: x.titre, date: x.date_publication, date_estimee: x.date_estimee, chapo: x.chapo, contenu: x.contenu_html, image: x.image_url, galerie: x.galerie_urls })), null, 2) + '\n');
  await writeFile(join(DATA_SITE, 'filieres.json'), JSON.stringify(filieres.map(({ nom, slug, ordre }) => ({ nom, slug, ordre })), null, 2) + '\n');
  }

  console.log(`Filières : ${filieres.length}`);
  console.log(`Chargeurs : ${rapport.chargeurs.total} (source : ${rapport.chargeurs.annonce_source}), ${rapport.chargeurs.a_verifier} à vérifier, ${rapport.chargeurs.doublons} doublon(s) fusionné(s)`);
  console.log(`Publications : ${rapport.publications.bulletins} bulletins, ${rapport.publications.autres} autres`);
  console.log(`Actualités : ${rapport.actualites.total} (dates estimées)`);
  console.log(`Résultat dans ${SORTIE}`);
}
