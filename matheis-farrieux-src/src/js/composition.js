/* =========================================================
   La composition de la Hero : où flottent les photos floues.
   Partagée par la page (scène 3D) et la construction (repli
   statique sans WebGL).

   x, y : centre de la photo, de -1 à 1 (fraction de la demi-largeur
   et de la demi-hauteur de l'écran, y vers le haut).
   h    : hauteur de la photo, en fraction de la hauteur de l'écran.
   z    : profondeur (sert à la parallaxe et à l'ordre d'affichage).

   Les premiers emplacements sont derrière le titre : on y range les
   photos les plus sombres, pour que le texte blanc reste lisible.
   ========================================================= */

const PAYSAGE = [
  { x: -0.62, y: -0.28, h: 0.95, z: 9 },
  { x: -0.16, y: -0.58, h: 0.8, z: 11 },
  { x: -0.9, y: 0.3, h: 0.78, z: 13 },
  { x: -0.38, y: 0.26, h: 0.7, z: 15 },
  { x: 0.06, y: -0.08, h: 0.62, z: 17 },
  { x: -0.92, y: -0.78, h: 0.7, z: 12 },
  { x: -0.5, y: -0.95, h: 0.6, z: 14 },
  { x: 0.3, y: -0.7, h: 0.62, z: 16 },
  { x: 0.56, y: 0.22, h: 0.86, z: 10 },
  { x: 0.84, y: -0.4, h: 0.76, z: 12 },
  { x: 0.32, y: 0.5, h: 0.55, z: 18 },
  { x: 0.96, y: 0.38, h: 0.62, z: 15 },
  { x: 0.6, y: -0.9, h: 0.55, z: 19 },
  { x: 0.74, y: -0.02, h: 0.5, z: 21 },
];

const PORTRAIT = [
  { x: -0.3, y: -0.42, h: 0.56, z: 9 },
  { x: 0.48, y: -0.62, h: 0.48, z: 11 },
  { x: -0.72, y: -0.08, h: 0.44, z: 13 },
  { x: 0.28, y: -0.12, h: 0.42, z: 15 },
  { x: -0.58, y: -0.82, h: 0.44, z: 12 },
  { x: 0.82, y: -0.22, h: 0.4, z: 14 },
  { x: 0.02, y: -0.95, h: 0.4, z: 16 },
  { x: -0.86, y: 0.36, h: 0.4, z: 17 },
  { x: 0.6, y: 0.3, h: 0.48, z: 10 },
  { x: -0.2, y: 0.44, h: 0.44, z: 12 },
  { x: 0.16, y: 0.7, h: 0.38, z: 18 },
  { x: -0.74, y: 0.7, h: 0.36, z: 15 },
  { x: 0.86, y: 0.66, h: 0.36, z: 19 },
  { x: 0.46, y: 0.06, h: 0.34, z: 21 },
];

/* Emplacement de chaque photo (dans l'ordre du portfolio), selon sa
   luminance : la plus sombre prend le premier emplacement. */
export function emplacementsHero(photos, portrait) {
  const base = portrait ? PORTRAIT.map((e) => ({ ...e, h: e.h * 1.35 })) : PAYSAGE;
  const parLum = photos.map((p, i) => ({ i, l: p.lum })).sort((a, b) => a.l - b.l);
  const res = new Array(photos.length);
  parLum.forEach(({ i }, rang) => {
    const e = base[rang % base.length];
    const tour = Math.floor(rang / base.length);
    res[i] = { ...e, z: e.z + tour * 6, h: e.h * Math.pow(0.8, tour) };
  });
  return res;
}

/* Distances : 3 → « 3 », 0.5 → « 0,5 » */
export const ecrireDistance = (d) => (d === Infinity ? '∞' : String(d).replace('.', ','));
