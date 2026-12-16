/* L'indicateur de distance du bandeau : une échelle gravée qui défile
   sous un repère fixe. ∞ dans la Hero, la distance de la photo nette
   dans le portfolio, puis jusqu'à 0 m au formulaire. */
import { ecrireDistance } from './composition.js';

export function creerIndicateur(photos, grads) {
  const echelle = document.querySelector('.mesure__echelle');
  const valeur = document.querySelector('.mesure__valeur');
  if (!echelle) return () => {};
  const unite = () => (window.innerWidth <= 760 ? 11 : 18);
  let u = unite();
  const dessiner = () => {
    u = unite();
    let html = '';
    for (let i = 0; i < photos.length; i++) html += `<i style="left:${i * u}px"></i>`;
    for (const g of grads) html += `<span style="left:${g.f * u}px">${g.texte}</span><i class="long" style="left:${g.f * u}px"></i>`;
    echelle.innerHTML = html;
  };
  dessiner();
  window.addEventListener('resize', dessiner);

  let dernier = '';
  return function maj(f, post) {
    echelle.style.transform = `translateX(${(-f * u).toFixed(2)}px)`;
    let texte;
    if (f < -0.45) texte = '∞';
    else if (post > 0 && post < 1) {
      const d = photos[photos.length - 1].distance * (1 - post);
      texte = `${ecrireDistance(Math.round(d * 10) / 10)} m`;
    } else if (post >= 1) texte = '0 m';
    else {
      const i = Math.min(photos.length - 1, Math.max(0, Math.round(f)));
      texte = `${ecrireDistance(photos[i].distance)} m`;
    }
    if (texte !== dernier) { valeur.textContent = texte; dernier = texte; }
  };
}
