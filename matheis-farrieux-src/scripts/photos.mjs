/* =========================================================
   Mathéïs Farrieux — préparation des photos

   Lit photos.json et, pour chaque entrée, l'original rangé dans
   photos/ (jamais publié, ignoré par git). Écrit dans
   ../matheis-farrieux/photos/ :

     <slug>-1080.avif / .webp   la version nette (≈ 1080 px de large)
     <slug>-640.avif  / .webp   la même, pour les petits écrans
     <slug>-f1.webp … -f4.webp  quatre niveaux de flou, de petite taille

   Le flou imite un objectif : noyau en disque (pas de gaussienne),
   calculé en lumière linéaire, hautes lumières renforcées avant le
   flou pour qu'elles deviennent des ronds lumineux. Une marge
   transparente entoure chaque niveau : les bords sont flous aussi.

   Aucune métadonnée n'est recopiée (ni EXIF, ni position GPS).
   La version nette garde les couleurs, le contraste et le cadrage
   de l'original : simple réduction de taille.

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

/* Les niveaux de flou. Rayon et marge en fraction de la hauteur de
   la photo ; hauteur de l'image produite pour la partie photo. Le
   shader les mélange selon l'écart à la mise au point. */
export const MARGE = 0.1;
export const NIVEAUX = [
  { rayon: 0.008, hauteur: 480 },
  { rayon: 0.02, hauteur: 320 },
  { rayon: 0.045, hauteur: 220 },
  { rayon: 0.09, hauteur: 150 },
];

export const slug = (fichier) =>
  fichier.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const existe = (f) => access(f).then(() => true, () => false);

/* sRGB <-> linéaire */
const VERS_LIN = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  VERS_LIN[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
const versSrgb = (c) => {
  c = c <= 0 ? 0 : c >= 1 ? 1 : c;
  return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
};

/* Les hautes lumières : au-dessus du seuil, la luminance est
   multipliée (jusqu'à x GAIN) : une guirlande ou un faisceau garde
   assez d'énergie, une fois étalé sur le disque, pour rester un rond
   lumineux. Après le flou, une épaule douce ramène sous 1. */
const SEUIL = 0.62;
const GAIN = 9;
const EPAULE = 0.78;
const epaule = (c) => (c <= EPAULE ? c : EPAULE + (1 - EPAULE) * (1 - Math.exp(-(c - EPAULE) / (1 - EPAULE))));

async function niveauFlou(source, niveau) {
  const { data, info } = await sharp(source)
    .rotate()
    .resize({ height: niveau.hauteur, kernel: 'lanczos3' })
    .removeAlpha()
    .toColorspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width, h = info.height;
  const marge = Math.ceil(MARGE * h);
  const R = niveau.rayon * h;
  const W = w + 2 * marge, H = h + 2 * marge;
  const N = W * H;

  // Image prémultipliée, en lumière linéaire, hautes lumières renforcées.
  const canaux = [new Float32Array(N), new Float32Array(N), new Float32Array(N), new Float32Array(N)];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const s = (y * w + x) * 3;
      let r = VERS_LIN[data[s]], g = VERS_LIN[data[s + 1]], b = VERS_LIN[data[s + 2]];
      const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      if (l > SEUIL) {
        const t = (l - SEUIL) / (1 - SEUIL);
        const k = 1 + GAIN * t * t;
        r *= k; g *= k; b *= k;
      }
      const d = (y + marge) * W + x + marge;
      canaux[0][d] = r; canaux[1][d] = g; canaux[2][d] = b; canaux[3][d] = 1;
    }
  }

  // Disque : pour chaque ligne du noyau, une demi-largeur ; sommes
  // cumulées par ligne, donc O(pixels x diamètre).
  const Ri = Math.ceil(R);
  const demi = [];
  let aire = 0;
  for (let dy = -Ri; dy <= Ri; dy++) {
    const q = R * R - dy * dy;
    const m = q >= 0 ? Math.floor(Math.sqrt(q) + 0.5) : -1;
    demi.push(m);
    if (m >= 0) aire += 2 * m + 1;
  }

  const cumul = canaux.map((c) => {
    const p = new Float64Array(H * (W + 1));
    for (let y = 0; y < H; y++) {
      let s = 0;
      const o = y * (W + 1);
      p[o] = 0;
      for (let x = 0; x < W; x++) { s += c[y * W + x]; p[o + x + 1] = s; }
    }
    return p;
  });

  const sortie = Buffer.alloc(N * 4);
  const acc = [0, 0, 0, 0];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      acc[0] = acc[1] = acc[2] = acc[3] = 0;
      for (let j = 0; j < demi.length; j++) {
        const m = demi[j];
        if (m < 0) continue;
        const yy = y + j - Ri;
        if (yy < 0 || yy >= H) continue;
        const x0 = Math.max(0, x - m), x1 = Math.min(W, x + m + 1);
        if (x1 <= x0) continue;
        const o = yy * (W + 1);
        for (let k = 0; k < 4; k++) acc[k] += cumul[k][o + x1] - cumul[k][o + x0];
      }
      const a = acc[3] / aire;
      const d = (y * W + x) * 4;
      if (a > 1e-4) {
        sortie[d] = Math.round(versSrgb(epaule(acc[0] / aire / a)) * 255);
        sortie[d + 1] = Math.round(versSrgb(epaule(acc[1] / aire / a)) * 255);
        sortie[d + 2] = Math.round(versSrgb(epaule(acc[2] / aire / a)) * 255);
      }
      sortie[d + 3] = Math.round(Math.min(1, a) * 255);
    }
  }

  return sharp(sortie, { raw: { width: W, height: H, channels: 4 } })
    .webp({ quality: 78, alphaQuality: 90, effort: 6, smartSubsample: true });
}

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

    for (let i = 0; i < NIVEAUX.length; i++) {
      await (await niveauFlou(source, NIVEAUX[i])).toFile(path.join(SORTIE, `${s}-f${i + 1}.webp`));
    }

    // Luminance moyenne : la Hero range les photos sombres derrière le titre.
    const st = await sharp(source).resize(32).toColorspace('srgb').stats();
    const lum = (0.2126 * st.channels[0].mean + 0.7152 * st.channels[1].mean + 0.0722 * st.channels[2].mean) / 255;
    const meta = await sharp(path.join(SORTIE, `${s}-1080.webp`)).metadata();
    infos[s] = { largeur: meta.width, hauteur: meta.height, luminance: Math.round(lum * 1000) / 1000 };
    console.log(`✓ ${p.fichier} → ${s} (${meta.width}×${meta.height}, lum ${infos[s].luminance})`);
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
