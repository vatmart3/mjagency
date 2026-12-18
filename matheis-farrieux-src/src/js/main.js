/* =========================================================
   Mathéïs Farrieux — les deux pages (landing et portfolio)
   ========================================================= */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { creerFormulaire } from './formulaire.js';

gsap.registerPlugin(ScrollTrigger);

const calme = document.documentElement.classList.contains('calme');

/* ---------- Bandeau et bouton collant (mobile) ---------- */
const bandeau = document.querySelector('.bandeau');
const hero = document.querySelector('.hero');
const cible = document.querySelector('#reserver, .fin');
const collant = document.querySelector('.collant');
function surDefilement() {
  const y = window.scrollY;
  bandeau.classList.toggle('plein', y > 40);
  // Le bouton collant se cache sur la Hero (elle a le sien) et quand
  // la réservation est déjà à l'écran.
  const surHero = hero && y < hero.offsetHeight * 0.6;
  const proche = cible && cible.getBoundingClientRect().top < window.innerHeight * 0.9;
  collant.classList.toggle('cache', Boolean(surHero || proche));
}
window.addEventListener('scroll', surDefilement, { passive: true });
surDefilement();

creerFormulaire(document.querySelector('.formulaire'));

/* ---------- Mouvement ---------- */
if (!calme) {
  if (hero) {
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .fromTo('.hero__photo img', { scale: 1.18 }, { scale: 1, duration: 2.2, stagger: 0.12 }, 0)
      .fromTo('.hero__photo', { opacity: 0 }, { opacity: 1, duration: 1.2, stagger: 0.12 }, 0)
      .fromTo('.hero [data-entree]', { opacity: 0, yPercent: 105 }, { opacity: 1, yPercent: 0, duration: 1.2, stagger: 0.09 }, 0.25);
    gsap.to('.hero__photos', {
      yPercent: 15, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });
  }
  gsap.utils.toArray('[data-apparait]').forEach((el) => {
    gsap.fromTo(el, { opacity: 0, y: 40 }, {
      opacity: 1, y: 0, duration: 1.1, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
    });
  });
}

// Arrivée depuis le portfolio (…#reserver) : le recalcul des animations
// peut ramener la page en haut ; on retourne au formulaire.
window.addEventListener('load', () => {
  ScrollTrigger.refresh();
  const ancre = location.hash && document.getElementById(location.hash.slice(1));
  if (ancre) ancre.scrollIntoView({ behavior: 'instant', block: 'start' });
});
