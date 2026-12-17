/* =========================================================
   Mathéïs Farrieux — préparation des photos

   Lit photos.json et, pour chaque entrée, l'original rangé dans
   photos/ (jamais publié, ignoré par git). Écrit dans
   ../matheis-farrieux/photos/ :

     <slug>-1080.avif / .webp   la version nette (≈ 1080 px de large)
     <slug>-640.avif  / .webp   la même, pour les petits écrans
     partage.jpg                l'image de partage (première photo)

   Aucune métadonnée n'est recopiée (ni EXIF, ni position GPS).
   Chaque version garde les couleurs, le contraste et le cadrage de
   l'original : simple réduction de taille.

   Usage : npm run photos   (puis npm run build)
   ========================================================= */
import sharp from 'sharp';
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, '..');
const SOURCES = path.join(RACINE, 'photos');
const SORTIE = path.resolve(RACINE, '../matheis-farrieux/photos');

export const slug = (fichier) =>
  fichier.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const existe = (f) => access(f).then(() => true, () => false);

async function main() {
  const photos = JSON.parse(await readFile(path.join(RACINE, 'photos.json'), 'utf8'));
  await mkdir(SORTIE, { recursive: true });
  const infos = {};

  for (const p of photos) {
    const source = path.join(SOURCES, p.fichier);
    const s = slug(p.fichier);
    if (!(await existe(source))) {
      if (await existe(path.join(SORTIE, `${s}-1080.webp`))) {
        console.log(`· ${p.fichier} : original absent, versions web déjà là`);
        continue;
      }
      throw new Error(`Original introuvable : photos/${p.fichier}`);
    }

    // Versions nettes : réduction seule, sRGB, sans métadonnées.
    for (const largeur of [1080, 640]) {
      const base = sharp(source).rotate().resize({ width: largeur, withoutEnlargement: true, kernel: 'lanczos3' }).toColorspace('srgb');
      await base.clone().webp({ quality: 84, effort: 6, smartSubsample: true }).toFile(path.join(SORTIE, `${s}-${largeur}.webp`));
      await base.clone().avif({ quality: 60, effort: 6 }).toFile(path.join(SORTIE, `${s}-${largeur}.avif`));
    }

    const meta = await sharp(path.join(SORTIE, `${s}-1080.webp`)).metadata();
    infos[s] = { largeur: meta.width, hauteur: meta.height };
    console.log(`✓ ${p.fichier} → ${s} (${meta.width}×${meta.height})`);
  }

  // Image de partage (Open Graph) : la première photo, en JPEG.
  const premiere = photos.slice().sort((a, b) => a.ordre - b.ordre)[0];
  const srcOg = path.join(SOURCES, premiere.fichier);
  if (await existe(srcOg)) {
    await sharp(srcOg).rotate().resize({ width: 1080 }).toColorspace('srgb').jpeg({ quality: 82, mozjpeg: true })
      .toFile(path.join(SORTIE, 'partage.jpg'));
  }

  const fichierInfos = path.join(RACINE, 'photos.infos.json');
  const anciennes = (await existe(fichierInfos)) ? JSON.parse(await readFile(fichierInfos, 'utf8')) : {};
  await writeFile(fichierInfos, JSON.stringify({ ...anciennes, ...infos }, null, 2) + '\n');
}

main().catch((e) => { console.error(e); process.exit(1); });
