#!/usr/bin/env node
// Serveur de production du site :
// 1. génère le site (astro build + index de recherche) au démarrage ;
// 2. lance le serveur Astro (pages statiques + espace membre) sur PORT (4321) ;
// 3. écoute sur REBUILD_PORT (4322, réseau interne Docker uniquement) les demandes de
//    reconstruction envoyées par le CMS après une publication. La nouvelle version est
//    générée à côté, puis remplace l'ancienne d'un coup : le site reste en ligne pendant ce temps.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { rename, rm } from 'node:fs/promises';

const JETON = process.env.REBUILD_TOKEN ?? '';
const PORT_RECONSTRUCTION = Number(process.env.REBUILD_PORT ?? 4322);
let serveur = null;
let enCours = false;
let enAttente = false;

const lancer = (cmd, args, env = {}) =>
  new Promise((ok, ko) => {
    const p = spawn(cmd, args, { stdio: 'inherit', env: { ...process.env, ...env } });
    p.on('exit', (code) => (code === 0 ? ok() : ko(new Error(`${cmd} ${args.join(' ')} : code ${code}`))));
  });

async function construire() {
  const t = Date.now();
  await rm('dist-next', { recursive: true, force: true });
  await lancer('npx', ['astro', 'build', '--outDir', 'dist-next']);
  await lancer('npx', ['pagefind', '--site', 'dist-next/client']);
  await rm('dist-old', { recursive: true, force: true });
  if (existsSync('dist')) await rename('dist', 'dist-old');
  await rename('dist-next', 'dist');
  await rm('dist-old', { recursive: true, force: true });
  console.log(`[site] généré en ${Math.round((Date.now() - t) / 1000)} s`);
}

function demarrer() {
  if (serveur) serveur.kill('SIGTERM');
  serveur = spawn('node', ['dist/server/entry.mjs'], { stdio: 'inherit', env: { ...process.env, HOST: process.env.HOST ?? '0.0.0.0' } });
}

async function reconstruire() {
  if (enCours) return void (enAttente = true);
  enCours = true;
  try {
    await construire();
    demarrer();
  } catch (e) {
    console.error('[site] échec de la reconstruction, la version précédente reste en ligne :', e.message);
  } finally {
    enCours = false;
    if (enAttente) {
      enAttente = false;
      reconstruire();
    }
  }
}

createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/__rebuild' && JETON && req.headers.authorization === `Bearer ${JETON}`) {
    res.writeHead(202).end('reconstruction lancée');
    reconstruire();
  } else res.writeHead(404).end();
}).listen(PORT_RECONSTRUCTION, () => console.log(`[site] reconstruction à l'écoute sur :${PORT_RECONSTRUCTION}`));

process.on('SIGTERM', () => {
  serveur?.kill('SIGTERM');
  process.exit(0);
});

await reconstruire();
