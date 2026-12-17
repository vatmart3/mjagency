/* Les photos, telles que la construction les a écrites dans la page
   (à partir de photos.json). */
export const BASE = typeof __BASE__ === 'string' ? __BASE__ : '/';
/* Adresse d'un fichier du site. L'aperçu autonome (scripts/apercu.mjs)
   fournit ses images dans globalThis.__IMG__ ; le site publié, jamais. */
export const chemin = (c) => (globalThis.__IMG__ && globalThis.__IMG__[c]) || BASE + c;

export function lireDonnees() {
  const el = document.getElementById('photos-donnees');
  return el ? JSON.parse(el.textContent) : [];
}
