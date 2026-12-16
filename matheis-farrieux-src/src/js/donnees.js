/* Les photos, telles que la construction les a écrites dans la page
   (à partir de photos.json). */
import { ecrireDistance } from './composition.js';

export const BASE = typeof __BASE__ === 'string' ? __BASE__ : '/';
/* Adresse d'un fichier du site. L'aperçu autonome (scripts/apercu.mjs)
   fournit ses images dans globalThis.__IMG__ ; le site publié, jamais. */
export const chemin = (c) => (globalThis.__IMG__ && globalThis.__IMG__[c]) || BASE + c;

export function lireDonnees() {
  const el = document.getElementById('photos-donnees');
  return el ? JSON.parse(el.textContent) : [];
}

/* Les graduations de la bague et de l'indicateur : ∞ avant la première
   photo, une valeur par série de photos à la même distance, 0 après la
   dernière (le formulaire de contact). */
export function graduations(photos) {
  const g = [{ f: -1, texte: '∞', valeur: Infinity }];
  let debut = 0;
  for (let i = 1; i <= photos.length; i++) {
    if (i === photos.length || photos[i].distance !== photos[debut].distance) {
      g.push({ f: (debut + i - 1) / 2, texte: ecrireDistance(photos[debut].distance), valeur: photos[debut].distance });
      debut = i;
    }
  }
  g.push({ f: photos.length, texte: '0', valeur: 0 });
  return g;
}

export const legende = (p) => [p.lieu, `${ecrireDistance(p.distance)} m`].filter(Boolean).join(' · ');
