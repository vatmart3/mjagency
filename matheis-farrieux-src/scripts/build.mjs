/* =========================================================
   Mathéïs Farrieux — construction du site

   src/ + photos.json + photos.infos.json  →  ../matheis-farrieux/

   · écrit les deux pages : la landing (Hero en triptyque, formulaire
     de réservation, données structurées) et le portfolio (les photos
     de photos.json, dans l'ordre) ;
   · regroupe et minifie le JavaScript et la feuille de style ;
   · écrit les pages légales.

   Ajouter une photo : déposer l'original dans photos/, ajouter une
   entrée dans photos.json, puis  npm run all
   ========================================================= */
import { build } from 'esbuild';
import { readFile, writeFile, mkdir, copyFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..');
const SORTIE = path.resolve(RACINE, '../matheis-farrieux');

/* Le site est servi sous ce chemin (www.mjagency.eu/matheis-farrieux).
   Sur un domaine propre, mettre BASE = '/' et changer URL. */
const BASE = '/matheis-farrieux/';
const URL_SITE = 'https://www.mjagency.eu/matheis-farrieux';
const V = Date.now().toString(36);

const echap = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (f) => f.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const photos = JSON.parse(await readFile(path.join(RACINE, 'photos.json'), 'utf8')).sort((a, b) => a.ordre - b.ordre);
const infos = JSON.parse(await readFile(path.join(RACINE, 'photos.infos.json'), 'utf8'));

const donnees = photos.map((p) => {
  const s = slug(p.fichier);
  const inf = infos[s];
  if (!inf) throw new Error(`Versions web manquantes pour ${p.fichier} : lancer npm run photos`);
  return {
    id: s, titre: p.titre, alt: p.alt, lieu: (p.lieu || '').trim(),
    l: inf.largeur, h: inf.hauteur,
  };
});

const tailles = '(max-width: 760px) calc(100vw - 32px), (max-width: 1100px) 46vw, 31vw';

const image = (p, { classe, tailles: t, chargement = 'lazy', priorite = '' }) => `<picture>
          <source type="image/avif" srcset="${BASE}photos/${p.id}-640.avif 640w, ${BASE}photos/${p.id}-1080.avif 1080w" sizes="${t}">
          <img${classe ? ` class="${classe}"` : ''} src="${BASE}photos/${p.id}-1080.webp" srcset="${BASE}photos/${p.id}-640.webp 640w, ${BASE}photos/${p.id}-1080.webp 1080w" sizes="${t}" width="${p.l}" height="${p.h}" alt="${echap(p.alt)}" loading="${chargement}" decoding="async"${priorite}>
        </picture>`;

// Le portfolio : les photos en colonnes, sans recadrage.
const listePhotos = donnees.map((p) => `    <li class="galerie__photo" data-apparait>
      <figure>
        ${image(p, { classe: '', tailles })}
        <figcaption><span class="galerie__titre">${echap(p.titre)}</span>${p.lieu ? ` <span class="galerie__lieu">${echap(p.lieu)}</span>` : ''}</figcaption>
      </figure>
    </li>`).join('\n');

// La Hero : trois photos de nuit, en triptyque (une seule sur mobile).
const HERO_IDS = ['img-2364', 'img-2383', 'img-1308'];
const hero = HERO_IDS.map((id) => donnees.find((p) => p.id === id)).filter(Boolean)
  .map((p, i) => `      <div class="hero__photo">
        ${image(p, { classe: '', tailles: i === 0 ? '(max-width: 760px) 100vw, 34vw' : '34vw', chargement: 'eager', priorite: i === 0 ? ' fetchpriority="high"' : '' })}
      </div>`).join('\n');

const jsonld = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'Mathéïs Farrieux, photographe événementiel',
  description: 'Photographe événementiel basé dans le Bassin de Thau : soirées, concerts, DJ sets, spectacles, marchés et fêtes locales. Photos de commerces et d\'artisans.',
  url: URL_SITE,
  image: `${URL_SITE}/photos/partage.jpg`,
  address: { '@type': 'PostalAddress', addressLocality: 'Sète', addressRegion: 'Occitanie', addressCountry: 'FR' },
  areaServed: ['Sète', 'Frontignan', 'Balaruc', 'Montpellier'].map((name) => ({ '@type': 'City', name })),
  parentOrganization: { '@type': 'Organization', name: 'MJAGENCY', url: 'https://www.mjagency.eu' },
  makesOffer: ['Soirées, concerts et DJ sets', 'Fêtes, spectacles et marchés', 'Commerces et artisans']
    .map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: `Photographie : ${name.toLowerCase()}` } })),
};

const remplir = (gabarit, valeurs) => gabarit.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => {
  if (!(k in valeurs)) throw new Error(`Valeur manquante : ${k}`);
  return valeurs[k];
});

const enBase = (html) => html
  .replace(/(href|src)="(assets|photos)\//g, `$1="${BASE}$2/`)
  .replace(/href="(mentions-legales|confidentialite|portfolio)"/g, `href="${BASE}$1"`)
  .replace(/href="accueil(#[^"]*)?"/g, (m, ancre) => `href="${BASE.slice(0, -1)}${ancre || ''}"`);

await mkdir(path.join(SORTIE, 'assets/js'), { recursive: true });
await rm(path.join(SORTIE, 'assets/js'), { recursive: true, force: true });

const communes = { URL: URL_SITE, V, ALT_PARTAGE: echap(donnees[0].alt) };
const ecrirePage = async (source, sortie, valeurs) => {
  const gabarit = await readFile(path.join(RACINE, 'src', source), 'utf8');
  await writeFile(path.join(SORTIE, sortie), enBase(remplir(gabarit, { ...communes, ...valeurs })));
};
// Deux pages : la landing (réservation) et le portfolio.
await ecrirePage('index.html', 'index.html', { HERO: hero, JSONLD: JSON.stringify(jsonld).replace(/</g, '\\u003c') });
await ecrirePage('portfolio.html', 'portfolio.html', { PHOTOS: listePhotos });

// Pages légales
const cadre = await readFile(path.join(RACINE, 'src/legal/cadre.html'), 'utf8');
for (const nom of ['mentions-legales', 'confidentialite']) {
  const contenu = await readFile(path.join(RACINE, `src/legal/${nom}.html`), 'utf8');
  const [titre, ...corps] = contenu.split('\n');
  await writeFile(path.join(SORTIE, `${nom}.html`), enBase(remplir(cadre, {
    TITRE: titre.trim(), CORPS: corps.join('\n'), V, URL: `${URL_SITE}/${nom}`,
  })));
}

// Plan du site : les deux pages (les pages légales sont en noindex).
const jour = new Date().toISOString().slice(0, 10);
await writeFile(path.join(SORTIE, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[URL_SITE, `${URL_SITE}/portfolio`].map((u) => `  <url>
    <loc>${u}</loc>
    <lastmod>${jour}</lastmod>
  </url>`).join('\n')}
</urlset>
`);

await build({
  entryPoints: [path.join(RACINE, 'src/js/main.js')],
  bundle: true, format: 'esm', minify: true, target: ['es2020'],
  outdir: path.join(SORTIE, 'assets/js'), legalComments: 'none',
  define: { __BASE__: JSON.stringify(BASE) },
});
await build({
  entryPoints: [path.join(RACINE, 'src/site.css')], bundle: true, minify: true,
  outfile: path.join(SORTIE, 'assets/site.css'), external: ['*.woff2'],
});
await copyFile(path.join(RACINE, 'src/favicon.svg'), path.join(SORTIE, 'assets/favicon.svg'));
// Polices : Instrument Serif (titres), en plus d'Archivo (texte).
const SERIF = path.join(RACINE, 'node_modules/@fontsource/instrument-serif/files');
await copyFile(path.join(SERIF, 'instrument-serif-latin-400-normal.woff2'), path.join(SORTIE, 'assets/fonts/instrument-serif.woff2'));
await copyFile(path.join(SERIF, 'instrument-serif-latin-400-italic.woff2'), path.join(SORTIE, 'assets/fonts/instrument-serif-italique.woff2'));

console.log(`✓ ${donnees.length} photos, page écrite dans matheis-farrieux/ (v ${V})`);
