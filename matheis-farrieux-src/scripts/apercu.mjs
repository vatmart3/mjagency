/* =========================================================
   Aperçu autonome : tout le site dans un seul fichier HTML
   (photos, polices, script et feuille de style inclus), pour le
   regarder sans serveur. Ce fichier n'est pas publié.

   À lancer après  node scripts/build.mjs :
     node scripts/apercu.mjs [sortie.html] [--complet]
   (par défaut, photos allégées pour tenir dans un panneau d'aperçu)
   ========================================================= */
import { build } from 'esbuild';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';
import { gzipSync } from 'node:zlib';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..');
const SITE = path.resolve(RACINE, '../matheis-farrieux');
const SORTIE = path.resolve(process.argv.slice(2).find((a) => !a.startsWith('--')) || path.join(RACINE, 'apercu.html'));
const BASE = '/matheis-farrieux/';
const EN_LIGNE = 'https://www.mjagency.eu/matheis-farrieux/';

const donneesUrl = async (f, type) => `data:${type};base64,${(await readFile(f)).toString('base64')}`;

/* Aperçu léger : le panneau de prévisualisation refuse les fichiers
   trop lourds. Les photos y sont réduites (taille et qualité) ; les
   couleurs et le cadrage ne changent pas. */
const LEGER = !process.argv.includes('--complet');
async function image(f) {
  if (!LEGER) return donneesUrl(f, 'image/webp');
  const nette = /-1080\.webp$/.test(f);
  const img = sharp(f);
  const { height } = await img.metadata();
  const h = nette ? Math.min(height, 560) : Math.round(height * 0.6);
  const buf = await img.resize({ height: h }).webp({ quality: nette ? 62 : 45, effort: 6 }).toBuffer();
  return `data:image/webp;base64,${buf.toString('base64')}`;
}

// Images : la version nette (1080) et les 4 niveaux de flou. La vignette
// 640 renvoie à la 1080, pour ne pas inclure deux fois chaque photo.
const images = {};
for (const f of (await readdir(path.join(SITE, 'photos'))).sort()) {
  if (/-(1080|f4)\.webp$/.test(f)) images[`photos/${f}`] = await image(path.join(SITE, 'photos', f));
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
// Une seule copie de la police (le format « woff2 » suffit aux navigateurs actuels).
css = css.replace('url(fonts/archivo.woff2) format("woff2-variations"),', '');
for (const police of ['instrument-serif-italique.woff2', 'instrument-serif.woff2', 'archivo.woff2']) {
  css = css.split(`url(fonts/${police})`).join(`url(${await donneesUrl(path.join(SITE, 'assets/fonts', police), 'font/woff2')})`);
}

// Polices en ligne dans le fichier : on peut attendre leur décodage.
css = css.replace(/font-display:\s*(optional|swap)/g, 'font-display:block');

let page = await readFile(path.join(SITE, 'index.html'), 'utf8');
const remplacer = (motif, par) => {
  const avant = page; page = page.replace(motif, par);
  if (page === avant) throw new Error(`Motif introuvable : ${motif}`);
};
remplacer(/<link rel="preload"[^>]*>\s*/g, '');
remplacer(/<link rel="stylesheet" href="[^"]*site\.css[^"]*">/, () => `<style>${css}</style>`);
remplacer(/<link rel="icon"[^>]*>\s*/, '');
remplacer(/<script type="module" src="[^"]*main\.js[^"]*"><\/script>/, () =>
  `<script>window.__IMG__=${JSON.stringify(images)};${alias.map(([a, b]) => `__IMG__[${JSON.stringify(a)}]=__IMG__[${JSON.stringify(b)}];`).join('')}</script>`
  + (LEGER
    // Script compressé, décompressé par le navigateur puis chargé comme module.
    ? `<script type="module">try{const b=Uint8Array.from(atob(${JSON.stringify(gzipSync(js, { level: 9 }).toString('base64'))}),c=>c.charCodeAt(0));`
      + `const t=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).text();`
      + `await import(URL.createObjectURL(new Blob([t],{type:'text/javascript'})));}`
      // Si le panneau interdit ce chargement : version sans JavaScript, lisible.
      + `catch(e){document.documentElement.className='';console.warn(e)}</script>`
    : `<script type="module">${js}</script>`));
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
