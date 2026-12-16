/* =========================================================
   Aperçu autonome : tout le site dans un seul fichier HTML
   (photos, polices, script et feuille de style inclus), pour le
   regarder sans serveur. Ce fichier n'est pas publié.

   À lancer après  node scripts/build.mjs :
     node scripts/apercu.mjs [sortie.html]
   ========================================================= */
import { build } from 'esbuild';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..');
const SITE = path.resolve(RACINE, '../matheis-farrieux');
const SORTIE = path.resolve(process.argv[2] || path.join(RACINE, 'apercu.html'));
const BASE = '/matheis-farrieux/';
const EN_LIGNE = 'https://www.mjagency.eu/matheis-farrieux/';

const donneesUrl = async (f, type) => `data:${type};base64,${(await readFile(f)).toString('base64')}`;

// Images : la version nette (1080) et les 4 niveaux de flou. La vignette
// 640 renvoie à la 1080, pour ne pas inclure deux fois chaque photo.
const images = {};
for (const f of (await readdir(path.join(SITE, 'photos'))).sort()) {
  if (/-(1080|f[1-4])\.webp$/.test(f)) images[`photos/${f}`] = await donneesUrl(path.join(SITE, 'photos', f), 'image/webp');
}
const alias = Object.keys(images).filter((k) => k.endsWith('-1080.webp'))
  .map((k) => [k.replace('-1080.', '-640.'), k]);

// Script : un seul paquet, Three.js compris.
const js = (await build({
  entryPoints: [path.join(RACINE, 'src/js/main.js')],
  bundle: true, format: 'esm', minify: true, target: ['es2020'], write: false,
  legalComments: 'none', define: { __BASE__: JSON.stringify(BASE) },
})).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');

// Feuille de style, polices incluses.
let css = await readFile(path.join(SITE, 'assets/site.css'), 'utf8');
for (const police of ['archivo-infini.woff2', 'archivo.woff2']) {
  css = css.split(`url(fonts/${police})`).join(`url(${await donneesUrl(path.join(SITE, 'assets/fonts', police), 'font/woff2')})`);
}

// Polices en ligne dans le fichier : on peut attendre leur décodage.
css = css.replace(/font-display:\s*optional/g, 'font-display:block');

let page = await readFile(path.join(SITE, 'index.html'), 'utf8');
const remplacer = (motif, par) => {
  const avant = page; page = page.replace(motif, par);
  if (page === avant) throw new Error(`Motif introuvable : ${motif}`);
};
remplacer(/<link rel="preload"[^>]*archivo\.woff2[^>]*>\s*/, '');
remplacer(/<link rel="stylesheet" href="[^"]*site\.css[^"]*">/, () => `<style>${css}</style>`);
remplacer(/<link rel="icon"[^>]*>\s*/, '');
remplacer(/<script type="module" src="[^"]*main\.js[^"]*"><\/script>/, () =>
  `<script>window.__IMG__=${JSON.stringify(images)};${alias.map(([a, b]) => `__IMG__[${JSON.stringify(a)}]=__IMG__[${JSON.stringify(b)}];`).join('')}</script>`
  + `<script type="module">${js}</script>`);
// Images de la page : pas de srcset ni d'AVIF, la source vient de __IMG__.
page = page.replace(/<source type="image\/avif"[^>]*>\s*/g, '')
  .replace(/\s(?:srcset|sizes)="[^"]*"/g, '')
  .replace(new RegExp(`src="${BASE}(photos/[^"]+)"`, 'g'), 'data-apercu="$1"');
remplacer('</body>', `<script>document.querySelectorAll('[data-apercu]').forEach(function(i){i.src=__IMG__[i.getAttribute('data-apercu')]||''});</script>\n</body>`);
// Pages légales : version en ligne.
page = page.replace(new RegExp(`href="${BASE}(mentions-legales|confidentialite)"`, 'g'), `href="${EN_LIGNE}$1" target="_blank" rel="noopener"`);

const reste = page.match(new RegExp(`["(]${BASE}(?!photos/partage)[^"')]+`, 'g'));
if (reste) console.warn('Liens non résolus :', [...new Set(reste)]);
await writeFile(SORTIE, page);
console.log(`✓ aperçu : ${SORTIE} (${(page.length / 1e6).toFixed(1)} Mo)`);
