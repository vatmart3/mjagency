/* Les photos gardées par le visiteur (3 au plus). Elles suivent la
   visite (stockage de session, rien n'est envoyé avant la demande) et
   sont jointes automatiquement au formulaire de contact. */
import { chemin } from './donnees.js';

export const MAX = 3;
const CLE = 'mf-gardees';

export function creerGardees(photos) {
  const ids = new Set(photos.map((p) => p.id));
  let liste = [];
  try { liste = JSON.parse(sessionStorage.getItem(CLE) || '[]').filter((id) => ids.has(id)).slice(0, MAX); } catch (e) { liste = []; }
  const abonnes = new Set();
  const lire = (c) => { try { return sessionStorage.getItem(c); } catch (e) { return null; } };
  const publier = (evt) => {
    try { sessionStorage.setItem(CLE, JSON.stringify(liste)); } catch (e) { /* navigation privée */ }
    abonnes.forEach((fn) => fn(liste.slice(), evt));
  };
  return {
    liste: () => liste.slice(),
    contient: (id) => liste.includes(id),
    plein: () => liste.length >= MAX,
    basculer(id) {
      if (liste.includes(id)) { liste = liste.filter((x) => x !== id); publier({ type: 'retiree', id }); return 'retiree'; }
      if (liste.length >= MAX) { publier({ type: 'plein', id }); return 'plein'; }
      liste.push(id);
      publier({ type: 'gardee', id, premiere: liste.length === 1 && !lire(CLE + '-dit') });
      try { sessionStorage.setItem(CLE + '-dit', '1'); } catch (e) { /* rien */ }
      return 'gardee';
    },
    retirer(id) { if (liste.includes(id)) { liste = liste.filter((x) => x !== id); publier({ type: 'retiree', id }); } },
    abonner(fn) { abonnes.add(fn); fn(liste.slice(), { type: 'init' }); },
  };
}

export const vignette = (p) => chemin(`photos/${p.id}-640.webp`);
