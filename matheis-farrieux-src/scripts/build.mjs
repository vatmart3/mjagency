/* =========================================================
   Mathéïs Farrieux — construction du site

   src/ + photos.json + photos.infos.json  →  ../matheis-farrieux/

   · injecte dans la page la liste des photos (HTML lisible sans
     JavaScript, pour les moteurs de recherche et le repli), leurs
     données pour la scène 3D, et les données structurées ;
   · regroupe et minifie le JavaScript (Three.js dans un morceau à
     part, chargé après l'affichage du titre) et la feuille de style ;
   · écrit les pages légales.

   Ajouter une photo : déposer l'original dans photos/, ajouter une
   entrée dans photos.json, puis  npm run all
   ========================================================= */
import { build } from 'esbuild';
import { readFile, writeFile, mkdir, copyFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { emplacementsHero, ecrireDistance } from '../src/js/composition.js';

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
    id: s, titre: p.titre, alt: p.alt, distance: Number(p.distance), lieu: (p.lieu || '').trim(),
    l: inf.largeur, h: inf.hauteur, lum: inf.luminance,
  };
});

const meta = (p) => [p.lieu, `${ecrireDistance(p.distance)} m`].filter(Boolean).join(' · ');
const tailles = '(max-width: 760px) calc(100vw - 40px), 760px';

const listePhotos = donnees.map((p) => `      <li class="pf-photo" id="photo-${p.id}" data-id="${p.id}">
        <figure>
          <picture>
            <source type="image/avif" srcset="${BASE}photos/${p.id}-640.avif 640w, ${BASE}photos/${p.id}-1080.avif 1080w" sizes="${tailles}">
            <img src="${BASE}photos/${p.id}-1080.webp" srcset="${BASE}photos/${p.id}-640.webp 640w, ${BASE}photos/${p.id}-1080.webp 1080w" sizes="${tailles}" width="${p.l}" height="${p.h}" alt="${echap(p.alt)}" loading="lazy" decoding="async">
          </picture>
          <figcaption><span class="pf-photo__titre">${echap(p.titre)}</span> <span class="pf-photo__meta">${echap(meta(p))}</span></figcaption>
        </figure>
        <button class="pf-photo__garder" type="button" aria-pressed="false" data-garder="${p.id}">Garder<span class="invisible"> : ${echap(p.titre)}</span></button>
      </li>`).join('\n');

// Repli statique de la Hero (sans WebGL) : les mêmes masses floues.
const empl = emplacementsHero(donnees, false);
const fond = donnees.map((p, i) => {
  const e = empl[i];
  return `<img src="${BASE}photos/${p.id}-f3.webp" alt="" loading="lazy" decoding="async" width="${Math.round(p.l / p.h * 220 + 44)}" height="264" style="left:${(50 + e.x * 50).toFixed(1)}%;top:${(50 - e.y * 50).toFixed(1)}%;height:${(e.h * 120).toFixed(1)}vh;width:auto;transform:translate(-50%,-50%);z-index:${30 - e.z}">`;
}).join('');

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
  .replace(/href="(mentions-legales|confidentialite)"/g, `href="${BASE}$1"`);

await mkdir(path.join(SORTIE, 'assets/js'), { recursive: true });
await rm(path.join(SORTIE, 'assets/js'), { recursive: true, force: true });

const gabarit = await readFile(path.join(RACINE, 'src/index.html'), 'utf8');
const page = enBase(remplir(gabarit, {
  URL: URL_SITE,
  V,
  N: String(donnees.length),
  ALT_PARTAGE: echap(donnees[0].alt),
  HERO_FOND: fond,
  PHOTOS: listePhotos,
  DONNEES: JSON.stringify(donnees).replace(/</g, '\\u003c'),
  JSONLD: JSON.stringify(jsonld).replace(/</g, '\\u003c'),
}));
await writeFile(path.join(SORTIE, 'index.html'), page);

// Pages légales
const cadre = await readFile(path.join(RACINE, 'src/legal/cadre.html'), 'utf8');
for (const nom of ['mentions-legales', 'confidentialite']) {
  const contenu = await readFile(path.join(RACINE, `src/legal/${nom}.html`), 'utf8');
  const [titre, ...corps] = contenu.split('\n');
  await writeFile(path.join(SORTIE, `${nom}.html`), enBase(remplir(cadre, {
    TITRE: titre.trim(), CORPS: corps.join('\n'), V, URL: `${URL_SITE}/${nom}`,
  })));
}

// Plan du site : seule la page d'accueil est indexable (les pages légales sont en noindex).
await writeFile(path.join(SORTIE, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${URL_SITE}</loc>
    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>
  </url>
</urlset>
`);

await build({
  entryPoints: [path.join(RACINE, 'src/js/main.js')],
  bundle: true, splitting: true, format: 'esm', minify: true, target: ['es2020'],
  outdir: path.join(SORTIE, 'assets/js'), chunkNames: '[name]-[hash]', legalComments: 'none',
  define: { __BASE__: JSON.stringify(BASE) },
});
await build({
  entryPoints: [path.join(RACINE, 'src/site.css')], bundle: true, minify: true,
  outfile: path.join(SORTIE, 'assets/site.css'), external: ['*.woff2'],
});
await copyFile(path.join(RACINE, 'src/favicon.svg'), path.join(SORTIE, 'assets/favicon.svg'));

console.log(`✓ ${donnees.length} photos, page écrite dans matheis-farrieux/ (v ${V})`);
