#!/usr/bin/env node
// Crée (ou complète) le schéma Directus de l'Observatoire : collections, champs,
// relations, dossiers de fichiers, rôles et droits, et le Flow de reconstruction du site.
// Le script est idempotent : il peut être relancé sans risque, il n'ajoute que ce qui manque.
//
// Usage :
//   DIRECTUS_URL=http://localhost:8055 ADMIN_EMAIL=... ADMIN_PASSWORD=... node cms/scripts/schema.mjs

import { connexion, api } from './directus.mjs';

await connexion();

// ---------------------------------------------------------------------------
// Aides
// ---------------------------------------------------------------------------
const existantes = new Set((await api('GET', '/collections')).map((c) => c.collection));

const statut = () => ({
  field: 'status',
  type: 'string',
  schema: { default_value: 'draft', is_nullable: false },
  meta: {
    interface: 'select-dropdown',
    display: 'labels',
    width: 'half',
    note: 'Seuls les contenus « Publié » apparaissent sur le site.',
    options: {
      choices: [
        { text: 'Publié', value: 'published' },
        { text: 'Brouillon', value: 'draft' },
        { text: 'Archivé', value: 'archived' },
      ],
    },
    display_options: {
      choices: [
        { text: 'Publié', value: 'published', foreground: '#FFFFFF', background: '#058F42' },
        { text: 'Brouillon', value: 'draft', foreground: '#1F2533', background: '#DDE1EA' },
        { text: 'Archivé', value: 'archived', foreground: '#FFFFFF', background: '#5B6478' },
      ],
    },
  },
});
const texte = (field, note, extra = {}) => ({ field, type: 'string', meta: { interface: 'input', width: 'full', note, ...extra.meta }, schema: { ...extra.schema } });
const demi = (f) => ({ ...f, meta: { ...f.meta, width: 'half' } });
const requis = (f) => ({ ...f, meta: { ...f.meta, required: true } });
const slug = () => ({
  field: 'slug',
  type: 'string',
  schema: { is_unique: true },
  meta: { interface: 'input', width: 'half', note: 'Adresse de la page (minuscules, tirets).', options: { slug: true, trim: true } },
});
const long = (field, note) => ({ field, type: 'text', meta: { interface: 'input-multiline', note } });
const riche = (field, note) => ({ field, type: 'text', meta: { interface: 'input-rich-text-html', note, options: { toolbar: ['bold', 'italic', 'h2', 'h3', 'numlist', 'bullist', 'link', 'blockquote', 'image', 'table', 'removeformat'] } } });
const entier = (field, note) => ({ field, type: 'integer', meta: { interface: 'input', width: 'half', note } });
const date = (field, note) => ({ field, type: 'date', meta: { interface: 'datetime', width: 'half', note } });
const fichier = (field, note, iface = 'file') => ({ field, type: 'uuid', meta: { interface: iface, width: 'half', note, special: ['file'] } });
const choix = (field, note, choices, defaut) => ({
  field,
  type: 'string',
  schema: defaut ? { default_value: defaut } : {},
  meta: { interface: 'select-dropdown', width: 'half', note, display: 'labels', options: { choices: choices.map(([v, t]) => ({ value: v, text: t })) } },
});
const m2o = (field, note) => ({ field, type: 'integer', meta: { interface: 'select-dropdown-m2o', width: 'half', note, special: ['m2o'] } });
const geo = (field, note) => ({ field, type: 'geometry.Point', meta: { interface: 'map', note, options: { defaultView: { center: { lng: 13.4, lat: -4.4 }, zoom: 6 } } } });
const horodatage = () => [
  { field: 'date_created', type: 'timestamp', meta: { special: ['date-created'], interface: 'datetime', readonly: true, hidden: true } },
  { field: 'date_updated', type: 'timestamp', meta: { special: ['date-updated'], interface: 'datetime', readonly: true, hidden: true } },
];

const MODES = [['maritime', 'Maritime'], ['routier', 'Routier'], ['ferroviaire', 'Ferroviaire'], ['aerien', 'Aérien'], ['fluvial', 'Fluvial'], ['multimodal', 'Multimodal']];
const ACCES = [['public', 'Public'], ['membres', 'Réservé aux membres']];

async function collection(nom, { icone, note, champs, singleton = false, tri, affichage, groupe, pk = 'integer' }) {
  if (!existantes.has(nom)) {
    const cle = pk === 'string'
      ? { field: 'code', type: 'string', schema: { is_primary_key: true, length: 16 }, meta: { interface: 'input' } }
      : { field: 'id', type: 'integer', schema: { is_primary_key: true, has_auto_increment: true }, meta: { hidden: true, readonly: true } };
    await api('POST', '/collections', {
      collection: nom,
      schema: {},
      meta: { icon: icone, note, singleton, sort_field: tri ?? null, display_template: affichage ?? null, group: groupe ?? null, archive_field: champs.some((c) => c.field === 'status') ? 'status' : null, archive_value: 'archived', unarchive_value: 'draft' },
      fields: [cle],
    });
    existantes.add(nom);
    console.log(`+ collection ${nom}`);
  }
  const presents = new Set((await api('GET', `/fields/${nom}`)).map((f) => f.field));
  for (const c of champs) {
    if (presents.has(c.field)) continue;
    await api('POST', `/fields/${nom}`, c);
    console.log(`  + ${nom}.${c.field}`);
  }
}

const relationsExistantes = new Set((await api('GET', '/relations')).map((r) => `${r.collection}.${r.field}`));
async function relation(coll, field, related, { one_field, on_delete = 'SET NULL' } = {}) {
  if (relationsExistantes.has(`${coll}.${field}`)) return;
  await api('POST', '/relations', { collection: coll, field, related_collection: related, meta: { one_field: one_field ?? null }, schema: { on_delete } });
  relationsExistantes.add(`${coll}.${field}`);
  console.log(`  ~ relation ${coll}.${field} -> ${related}`);
}

// Traductions : la langue de saisie est le français (champs de la collection) ;
// l'anglais est saisi dans une collection <nom>_traductions liée.
async function traductions(nom, champs) {
  const t = `${nom}_traductions`;
  await collection(t, {
    icone: 'translate',
    note: `Traductions de ${nom}`,
    champs: [{ field: `${nom}_id`, type: 'integer', meta: { hidden: true } }, { field: 'langue', type: 'string', meta: { interface: 'select-dropdown-m2o', hidden: true } }, ...champs],
    groupe: null,
  });
  await api('PATCH', `/collections/${t}`, { meta: { hidden: true } });
  await relation(t, 'langue', 'langues');
  await relation(t, `${nom}_id`, nom, { one_field: 'traductions', on_delete: 'CASCADE' });
  // Champ alias « traductions » dans la collection principale
  const presents = new Set((await api('GET', `/fields/${nom}`)).map((f) => f.field));
  if (!presents.has('traductions')) {
    await api('POST', `/fields/${nom}`, {
      field: 'traductions',
      type: 'alias',
      meta: { special: ['translations'], interface: 'translations', note: 'Version anglaise', options: { languageField: 'nom', defaultLanguage: 'en-US' } },
    });
  }
  // La relation de traduction s'appuie sur une jonction : déclarer les deux côtés.
  await api('PATCH', `/relations/${t}/langue`, { meta: { junction_field: `${nom}_id` } });
  await api('PATCH', `/relations/${t}/${nom}_id`, { meta: { junction_field: 'langue' } });
}

// ---------------------------------------------------------------------------
// Collections
// ---------------------------------------------------------------------------
await collection('langues', {
  icone: 'language',
  pk: 'string',
  affichage: '{{nom}}',
  champs: [texte('nom', 'Nom de la langue')],
});

await collection('filieres', {
  icone: 'category',
  note: 'Filières du répertoire des chargeurs',
  tri: 'ordre',
  affichage: '{{nom}}',
  champs: [requis(demi(texte('nom'))), slug(), { field: 'ordre', type: 'integer', meta: { hidden: true } }],
});

await collection('chargeurs', {
  icone: 'local_shipping',
  note: 'Répertoire des chargeurs. E-mail et téléphone sont réservés aux membres.',
  affichage: '{{raison_sociale}} ({{ville}})',
  champs: [
    statut(),
    requis(demi(texte('raison_sociale', 'Nom de l’entreprise'))),
    slug(),
    m2o('filiere', 'Filière'),
    demi(texte('ville')),
    texte('adresse'),
    demi(texte('email', 'Réservé aux membres', { meta: { interface: 'input', options: { iconLeft: 'mail' } } })),
    demi(texte('telephone', 'Format international, ex. +242 06 123 45 67. Réservé aux membres.', { meta: { options: { iconLeft: 'call' } } })),
    demi(texte('site_web')),
    geo('position', 'Position sur la carte (facultatif)'),
    demi(texte('source', 'Origine de la donnée', { meta: { readonly: true } })),
    { field: 'a_verifier', type: 'boolean', schema: { default_value: false }, meta: { interface: 'boolean', width: 'half', note: 'Coché par l’import si une donnée semble incorrecte' } },
    ...horodatage(),
  ],
});
await relation('chargeurs', 'filiere', 'filieres', { one_field: null });

await collection('types_publication', {
  icone: 'label',
  tri: 'ordre',
  affichage: '{{nom}}',
  champs: [requis(demi(texte('nom'))), slug(), { field: 'ordre', type: 'integer', meta: { hidden: true } }],
});

await collection('publications', {
  icone: 'menu_book',
  note: 'Bulletins statistiques, notes de conjoncture, études et autres publications',
  affichage: '{{titre}}',
  champs: [
    statut(),
    requis(texte('titre')),
    slug(),
    m2o('type', 'Type de publication'),
    date('date_publication', 'Date de publication'),
    entier('annee', 'Année couverte'),
    choix('mode', 'Mode de transport', MODES, 'multimodal'),
    choix('acces', 'Qui peut télécharger le fichier ?', ACCES, 'public'),
    long('resume', 'Résumé affiché sur le site (3 à 5 phrases)'),
    fichier('fichier', 'Document PDF. Placez les fichiers réservés dans le dossier « Membres ».'),
    fichier('couverture', 'Image de couverture', 'file-image'),
    demi(texte('source_url', 'Adresse d’origine (migration)', { meta: { readonly: true } })),
    ...horodatage(),
  ],
});
await relation('publications', 'type', 'types_publication');
await relation('publications', 'fichier', 'directus_files');
await relation('publications', 'couverture', 'directus_files');
await traductions('publications', [texte('titre'), long('resume')]);

await collection('actualites', {
  icone: 'newspaper',
  affichage: '{{titre}}',
  champs: [
    statut(),
    requis(texte('titre')),
    slug(),
    date('date_publication', 'Date de l’article'),
    fichier('image', 'Photo principale', 'file-image'),
    long('chapo', 'Résumé en une ou deux phrases'),
    riche('contenu', 'Texte de l’article'),
    demi(texte('source_url', 'Adresse d’origine (migration)', { meta: { readonly: true } })),
    ...horodatage(),
  ],
});
await relation('actualites', 'image', 'directus_files');
await traductions('actualites', [texte('titre'), long('chapo'), riche('contenu')]);

await collection('pages', {
  icone: 'article',
  note: 'Pages institutionnelles (Présentation, Missions, Organisation…)',
  affichage: '{{titre}}',
  champs: [statut(), requis(texte('titre')), slug(), riche('contenu'), ...horodatage()],
});
await traductions('pages', [texte('titre'), riche('contenu')]);

await collection('textes_juridiques', {
  icone: 'gavel',
  affichage: '{{titre}}',
  champs: [
    statut(),
    requis(texte('titre')),
    choix('nature', 'Nature du texte', [['loi', 'Loi'], ['decret', 'Décret'], ['arrete', 'Arrêté'], ['convention', 'Convention'], ['autre', 'Autre']]),
    demi(texte('reference', 'Ex. Décret n° 2024-123')),
    date('date_texte'),
    fichier('fichier', 'Texte en PDF'),
    choix('acces', 'Accès', ACCES, 'public'),
  ],
});
await relation('textes_juridiques', 'fichier', 'directus_files');

await collection('liens_utiles', {
  icone: 'link',
  tri: 'ordre',
  affichage: '{{nom}}',
  champs: [statut(), requis(demi(texte('nom'))), demi(texte('url')), demi(texte('categorie')), { field: 'ordre', type: 'integer', meta: { hidden: true } }],
});

await collection('equipe', {
  icone: 'groups',
  tri: 'ordre',
  affichage: '{{nom}}',
  champs: [statut(), requis(demi(texte('nom'))), demi(texte('fonction')), fichier('photo', 'Photo', 'file-image'), { field: 'ordre', type: 'integer', meta: { hidden: true } }],
});
await relation('equipe', 'photo', 'directus_files');

await collection('jeux_de_donnees', {
  icone: 'bar_chart',
  note: 'Séries statistiques. Alimentées par import (4D Vision aujourd’hui, plateforme ONT demain) ou fichier CSV.',
  affichage: '{{titre}}',
  champs: [
    statut(),
    requis(texte('titre')),
    slug(),
    long('description'),
    demi(texte('unite', 'Ex. millions de tonnes')),
    choix('frequence', 'Fréquence', [['annuelle', 'Annuelle'], ['trimestrielle', 'Trimestrielle'], ['mensuelle', 'Mensuelle']], 'annuelle'),
    choix('mode', 'Mode de transport', MODES, 'multimodal'),
    choix('acces', 'Accès au détail', ACCES, 'public'),
    choix('graphique', 'Graphique par défaut', [['barres', 'Barres'], ['courbe', 'Courbe'], ['tableau', 'Tableau seul']], 'barres'),
    demi(texte('source', 'Ex. 4D Vision')),
  ],
});
await collection('observations', {
  icone: 'table_rows',
  affichage: '{{periode}} {{indicateur}} {{valeur}}',
  champs: [
    m2o('jeu', 'Jeu de données'),
    requis(demi(texte('periode', 'Ex. 2024, 2024-T1, 2024-03'))),
    requis(demi(texte('indicateur', 'Ex. importations'))),
    demi(texte('dimension', 'Produit, port, pays… (facultatif)')),
    { field: 'valeur', type: 'decimal', schema: { numeric_precision: 18, numeric_scale: 4 }, meta: { interface: 'input', width: 'half', required: true } },
    demi(texte('source', 'Origine de la valeur', { meta: { readonly: true } })),
    { field: 'date_import', type: 'timestamp', meta: { interface: 'datetime', width: 'half', readonly: true } },
  ],
});
await relation('observations', 'jeu', 'jeux_de_donnees', { one_field: null, on_delete: 'CASCADE' });

await collection('parametres', {
  icone: 'settings',
  singleton: true,
  champs: [
    texte('nom_site'),
    long('description'),
    long('adresse'),
    demi(texte('telephone')),
    demi(texte('email')),
    demi(texte('facebook')),
    demi(texte('linkedin')),
  ],
});

// ---------------------------------------------------------------------------
// Données de référence
// ---------------------------------------------------------------------------
async function amorcer(coll, lignes, cle) {
  const deja = new Set((await api('GET', `/items/${coll}?limit=-1&fields=${cle}`)).map((x) => x[cle]));
  const nouvelles = lignes.filter((l) => !deja.has(l[cle]));
  if (nouvelles.length) await api('POST', `/items/${coll}`, nouvelles);
}
await amorcer('langues', [{ code: 'fr-FR', nom: 'Français' }, { code: 'en-US', nom: 'English' }], 'code');
await amorcer('types_publication', [
  { nom: 'Bulletin statistique', slug: 'bulletins-statistiques', ordre: 1 },
  { nom: 'Note de conjoncture', slug: 'notes-de-conjoncture', ordre: 2 },
  { nom: 'Étude', slug: 'etudes', ordre: 3 },
  { nom: 'Autre publication', slug: 'autres-publications', ordre: 4 },
], 'slug');

// Dossiers de fichiers : « Public » (téléchargeable par tous) et « Membres »
const dossiers = await api('GET', '/folders?limit=-1');
const dossier = async (nom) => dossiers.find((d) => d.name === nom)?.id ?? (await api('POST', '/folders', { name: nom })).id;
const dossierPublic = await dossier('Public');
const dossierMembres = await dossier('Membres');

// ---------------------------------------------------------------------------
// Rôles, politiques et droits
// ---------------------------------------------------------------------------
const publie = { status: { _eq: 'published' } };
const CONTENUS = ['chargeurs', 'filieres', 'publications', 'publications_traductions', 'types_publication', 'actualites', 'actualites_traductions', 'pages', 'pages_traductions', 'textes_juridiques', 'liens_utiles', 'equipe', 'jeux_de_donnees', 'observations', 'parametres', 'langues'];
const AVEC_STATUT = new Set(['chargeurs', 'publications', 'actualites', 'pages', 'textes_juridiques', 'liens_utiles', 'equipe', 'jeux_de_donnees']);
const champsChargeurPublics = ['id', 'status', 'raison_sociale', 'slug', 'filiere', 'ville', 'site_web', 'position', 'date_updated'];

const politiques = await api('GET', '/policies?limit=-1&fields=id,name');
async function politique(nom, opts) {
  const p = politiques.find((x) => x.name === nom);
  if (p) return p.id;
  const cree = await api('POST', '/policies', { name: nom, icon: opts.icone ?? 'badge', admin_access: false, app_access: !!opts.app, description: opts.description });
  console.log(`+ politique ${nom}`);
  return cree.id;
}
const roles = await api('GET', '/roles?limit=-1&fields=id,name');
async function role(nom, idPolitique, icone) {
  let r = roles.find((x) => x.name === nom);
  if (!r) {
    r = await api('POST', '/roles', { name: nom, icon: icone });
    console.log(`+ rôle ${nom}`);
  }
  const liens = await api('GET', `/access?filter[role][_eq]=${r.id}&filter[policy][_eq]=${idPolitique}`);
  if (!liens.length) await api('POST', '/access', { role: r.id, policy: idPolitique });
  return r.id;
}
async function droits(idPolitique, liste) {
  const existants = await api('GET', `/permissions?limit=-1&filter[policy][_eq]=${idPolitique}&fields=id,collection,action`);
  for (const d of liste) {
    const deja = existants.find((e) => e.collection === d.collection && e.action === d.action);
    const corps = { policy: idPolitique, permissions: {}, fields: ['*'], validation: null, presets: null, ...d };
    if (deja) await api('PATCH', `/permissions/${deja.id}`, corps);
    else await api('POST', '/permissions', corps);
  }
}

// Public : contenus publiés, sans les contacts des chargeurs, fichiers du dossier Public seulement
const idPublic = politiques.find((p) => p.name === '$t:public_label').id;
const lecturePublique = CONTENUS.map((c) => ({
  collection: c,
  action: 'read',
  permissions: AVEC_STATUT.has(c) ? publie : {},
  fields: c === 'chargeurs' ? champsChargeurPublics : ['*'],
}));
// Le détail des séries réservées n'est pas public
lecturePublique.find((d) => d.collection === 'observations').permissions = { jeu: { acces: { _eq: 'public' }, status: { _eq: 'published' } } };
lecturePublique.push({ collection: 'directus_files', action: 'read', permissions: { folder: { _eq: dossierPublic } }, fields: ['*'] });
await droits(idPublic, lecturePublique);

// Membre : tout le contenu publié, contacts des chargeurs et fichiers réservés compris
const idMembre = await politique('Membre', { icone: 'card_membership', description: 'Membres de l’Observatoire : documents réservés, données détaillées, contacts des chargeurs.' });
await droits(idMembre, [
  ...CONTENUS.map((c) => ({ collection: c, action: 'read', permissions: AVEC_STATUT.has(c) ? publie : {}, fields: ['*'] })),
  { collection: 'directus_files', action: 'read', permissions: { folder: { _in: [dossierPublic, dossierMembres] } }, fields: ['*'] },
  { collection: 'directus_users', action: 'read', permissions: { id: { _eq: '$CURRENT_USER' } }, fields: ['id', 'first_name', 'last_name', 'email'] },
]);
await role('Membre', idMembre, 'card_membership');

// Éditeur : crée et modifie, mais ne publie pas (statut « Publié » interdit)
const idEditeur = await politique('Éditeur', { app: true, icone: 'edit_note', description: 'Rédige et met à jour les contenus. La publication est validée par la rédaction en chef.' });
const pasPublie = { _or: [{ status: { _neq: 'published' } }, { status: { _null: true } }] };
await droits(idEditeur, [
  ...CONTENUS.flatMap((c) => [
    { collection: c, action: 'read' },
    { collection: c, action: 'create', validation: AVEC_STATUT.has(c) ? pasPublie : null },
    { collection: c, action: 'update', permissions: AVEC_STATUT.has(c) ? { status: { _neq: 'published' } } : {}, validation: AVEC_STATUT.has(c) ? pasPublie : null },
  ]),
  { collection: 'directus_files', action: 'read' },
  { collection: 'directus_files', action: 'create' },
  { collection: 'directus_files', action: 'update' },
  { collection: 'directus_folders', action: 'read' },
]);
await role('Éditeur', idEditeur, 'edit_note');

// Rédaction en chef : tous les droits sur les contenus, y compris publier et supprimer
const idRedac = await politique('Rédaction en chef', { app: true, icone: 'verified', description: 'Valide et publie les contenus, gère les membres.' });
await droits(idRedac, [
  ...CONTENUS.flatMap((c) => ['create', 'read', 'update', 'delete'].map((action) => ({ collection: c, action }))),
  ...['create', 'read', 'update', 'delete'].map((action) => ({ collection: 'directus_files', action })),
  { collection: 'directus_folders', action: 'read' },
  { collection: 'directus_users', action: 'read', fields: ['id', 'first_name', 'last_name', 'email', 'role', 'status'] },
  { collection: 'directus_users', action: 'create', fields: ['first_name', 'last_name', 'email', 'password', 'role', 'status'], validation: { role: { name: { _eq: 'Membre' } } } },
  { collection: 'directus_users', action: 'update', permissions: { role: { name: { _eq: 'Membre' } } }, fields: ['first_name', 'last_name', 'email', 'password', 'status'] },
  { collection: 'directus_roles', action: 'read', fields: ['id', 'name'] },
]);
await role('Rédaction en chef', idRedac, 'verified');

// Site : jeton technique en lecture seule, utilisé par le site pour générer les pages
const idSite = await politique('Site (lecture)', { icone: 'public', description: 'Jeton technique du site public. Lecture des contenus publiés, sans les contacts des chargeurs.' });
await droits(idSite, lecturePublique);
const idRoleSite = await role('Site', idSite, 'public');

// ---------------------------------------------------------------------------
// Flow : reconstruire le site à chaque modification de contenu
// ---------------------------------------------------------------------------
const flows = await api('GET', '/flows?limit=-1&fields=id,name');
if (!flows.find((f) => f.name === 'Reconstruire le site')) {
  const flow = await api('POST', '/flows', {
    name: 'Reconstruire le site',
    icon: 'sync',
    color: '#058F42',
    description: 'Met à jour les pages publiques après chaque création, modification ou suppression.',
    status: 'active',
    trigger: 'event',
    accountability: 'all',
    options: { type: 'action', scope: ['items.create', 'items.update', 'items.delete'], collections: CONTENUS.filter((c) => c !== 'langues') },
  });
  const op = await api('POST', '/operations', {
    flow: flow.id,
    name: 'Appeler le site',
    key: 'reconstruire',
    type: 'request',
    position_x: 19,
    position_y: 1,
    options: { method: 'POST', url: 'http://site:4321/__rebuild', headers: [{ header: 'Authorization', value: 'Bearer {{$env.REBUILD_TOKEN}}' }] },
  });
  await api('PATCH', `/flows/${flow.id}`, { operation: op.id });
  console.log('+ flow Reconstruire le site');
}

// Nom du projet et couleurs dans l'interface d'administration
await api('PATCH', '/settings', { project_name: 'Observatoire National des Transports', project_color: '#4A5774', default_language: 'fr-FR', project_descriptor: 'Administration du site' });

console.log(`\nSchéma à jour. Dossiers : Public=${dossierPublic}, Membres=${dossierMembres}. Rôle du site : ${idRoleSite}`);
console.log('Pour le jeton du site : créez un utilisateur avec le rôle « Site » et générez-lui un jeton statique (SITE_DIRECTUS_TOKEN).');
