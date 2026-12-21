/* =========================================================
   MJ AGENCY — Vérification du site généré

   Trois contrôles qui doivent passer avant toute mise en ligne :
     1. aucun lien interne cassé ;
     2. un <title> et une meta description uniques par page ;
     3. un seul <h1> par page.

   Usage : node verifier.js
   ========================================================= */
'use strict';
const fs = require('fs');
const path = require('path');

const racine = __dirname;
/* apercu/ est une copie dérivée du site : la scanner ferait voir un
   doublon pour chaque page. */
const IGNORE = new Set(['node_modules', '.git', 'au-bon-pain', 'nocturne', 'asme', 'hero', 'aurai', 'aurai-src', 'maison-ambre', 'mainframe', 'mainframe-src', 'wildline', 'sapheira', 'maison-nacre', 'ember-et-bun', 'halden-peaks', 'contenu', 'apercu', 'mes-semaines', 'mes-semaines-src', 'dossier-001', 'dossier-002', 'dossier-003', 'dossier-004']);

function pages(dir = racine, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || IGNORE.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) pages(p, acc);
    else if (e.name.endsWith('.html') && e.name !== 'onepage.html') acc.push(p);
  }
  return acc;
}

const fichiers = pages();
const soucis = [];
const titres = new Map(), descs = new Map();

for (const f of fichiers) {
  const rel = path.relative(racine, f);
  const h = fs.readFileSync(f, 'utf8');

  /* --- un seul H1 --- */
  const h1 = (h.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) soucis.push(`${rel} : ${h1} <h1>`);

  /* --- title et description uniques --- */
  const t = (h.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
  const d = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  if (!t) soucis.push(`${rel} : pas de <title>`);
  else {
    if (t.length > 70) soucis.push(`${rel} : titre de ${t.length} caractères`);
    if (titres.has(t)) soucis.push(`${rel} : titre identique à ${titres.get(t)}`);
    else titres.set(t, rel);
  }
  if (!d) soucis.push(`${rel} : pas de meta description`);
  else if (descs.has(d)) soucis.push(`${rel} : description identique à ${descs.get(d)}`);
  else descs.set(d, rel);

  /* --- canonical --- */
  if (!/rel="canonical"/.test(h) && !/noindex/.test(h)) soucis.push(`${rel} : pas de canonical`);

  /* --- liens internes --- */
  const liens = [...h.matchAll(/(?:href|src)="([^"#?]+)(?:[#?][^"]*)?"/g)].map(m => m[1]);
  for (const l of liens) {
    if (/^(https?:|mailto:|tel:|data:|\/\/)/.test(l) || l === '') continue;
    const cible = l.startsWith('/')
      ? path.join(racine, l)
      : path.resolve(path.dirname(f), l);
    /* cleanUrls : /tarifs doit trouver tarifs.html, /guides doit trouver
       guides/index.html. */
    const candidats = [cible, cible + '.html', path.join(cible, 'index.html')];
    if (!candidats.some(c => fs.existsSync(c))) soucis.push(`${rel} : lien cassé → ${l}`);
  }
}

console.log(`${fichiers.length} pages examinées · ${titres.size} titres distincts`);
if (!soucis.length) console.log('\n>>> aucun problème');
else {
  console.log(`\n>>> ${soucis.length} problème(s) :`);
  const vus = new Map();
  for (const s of soucis) {
    const cle = s.replace(/^[^:]+ : /, '');
    vus.set(cle, (vus.get(cle) || 0) + 1);
  }
  soucis.slice(0, 40).forEach(s => console.log('  ', s));
  if (soucis.length > 40) console.log(`   … et ${soucis.length - 40} autres`);
  process.exitCode = 1;
}
