/* =========================================================
   MJ AGENCY — Copie du site navigable hors Vercel

   Le site livré s'appuie sur deux choses que Vercel fournit et qu'un
   simple hébergement de fichiers ne fournit pas :

     — cleanUrls, qui fait répondre /tarifs pour tarifs.html ;
     — un domaine à la racine, qui rend « /assets/... » résolvable.

   Ailleurs — dans un artefact, dans un dossier ouvert à la main, sur
   n'importe quel hébergeur statique sans réécriture — ces liens ne
   mènent nulle part. Ce script produit donc une copie dans apercu/ où
   tous les liens internes sont relatifs et portent leur extension.

   Il ne touche jamais au site livré : c'est une copie, et seulement
   pour montrer le travail avant mise en ligne.

   Usage : node build-apercu.js
   ========================================================= */
'use strict';

const fs = require('fs');
const path = require('path');

const racine = __dirname;
const sortie = path.join(racine, 'apercu');

const IGNORE = new Set(['node_modules', '.git', 'apercu', 'au-bon-pain', 'nocturne', 'asme', 'hero', 'aurai', 'aurai-src', 'maison-ambre', 'mainframe', 'mainframe-src', 'wildline', 'sapheira', 'ember-et-bun', 'halden-peaks',
                        'contenu', 'api', '.vercel', 'dossier-001', 'dossier-002', 'dossier-003', 'dossier-004']);
const COPIER = new Set(['.html', '.css', '.js', '.png', '.webp', '.avif',
                        '.jpg', '.jpeg', '.svg', '.ico', '.xml', '.txt']);

/* Les pages de la racine et celles d'un sous-dossier n'ont pas la même
   distance jusqu'aux fichiers communs : depuis guides/x.html, « /assets »
   devient « ../assets ». */
function relatif(depuis) {
  const prof = depuis.split('/').length - 1;
  return prof === 0 ? '' : '../'.repeat(prof);
}

function reecrire(html, chemin) {
  const r = relatif(chemin);
  return html
    /* /guides → guides/index.html, et la racine → index.html */
    .replace(/(href|src)="\/guides\/?"/g, `$1="${r}guides/index.html"`)
    .replace(/(href|src)="\/"/g, `$1="${r}index.html"`)
    /* Les fichiers qui ont déjà une extension gardent la leur. */
    .replace(/(href|src)="\/([^"#?]+\.[a-z0-9]{2,4})((?:[#?][^"]*)?)"/gi,
      (_, a, f, q) => `${a}="${r}${f}${q}"`)
    /* Les adresses sans extension sont des pages : on la leur rend. */
    .replace(/(href|src)="\/([^"#?]+?)((?:[#?][^"]*)?)"/g,
      (_, a, f, q) => `${a}="${r}${f}.html${q}"`);
}

function parcourir(dir, base = '') {
  const faits = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || IGNORE.has(e.name)) continue;
    const abs = path.join(dir, e.name);
    const rel = base ? base + '/' + e.name : e.name;
    if (e.isDirectory()) { faits.push(...parcourir(abs, rel)); continue; }
    const ext = path.extname(e.name).toLowerCase();
    if (!COPIER.has(ext)) continue;
    if (e.name === 'onepage.html') continue;        // l'aperçu en fichier unique a le sien
    /* Les scripts de génération vivent à la racine du dépôt, à côté des
       pages. Ils n'ont rien à faire dans une copie de démonstration. */
    if (ext === '.js' && !rel.startsWith('assets/')) continue;

    const cible = path.join(sortie, rel);
    fs.mkdirSync(path.dirname(cible), { recursive: true });
    if (ext === '.html') {
      fs.writeFileSync(cible, reecrire(fs.readFileSync(abs, 'utf8'), rel));
    } else {
      fs.copyFileSync(abs, cible);
    }
    faits.push(rel);
  }
  return faits;
}

fs.rmSync(sortie, { recursive: true, force: true });
const faits = parcourir(racine);

/* Contrôle : plus aucun lien racine-relatif ne doit subsister, sinon la
   copie serait tout aussi cassée que l'original hors Vercel. */
const restes = [];
for (const f of faits.filter(x => x.endsWith('.html'))) {
  const h = fs.readFileSync(path.join(sortie, f), 'utf8');
  const m = h.match(/(?:href|src)="\/[^"]*"/g);
  if (m) restes.push(`${f} → ${[...new Set(m)].slice(0, 3).join(', ')}`);
}
if (restes.length) {
  console.error('Liens racine-relatifs restants :');
  restes.slice(0, 5).forEach(r => console.error('  ', r));
  process.exitCode = 1;
}

const html = faits.filter(f => f.endsWith('.html')).length;
console.log(`apercu/ — ${faits.length} fichiers dont ${html} pages, liens relatifs`);
