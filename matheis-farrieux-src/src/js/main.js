/* =========================================================
   Mathéïs Farrieux — la page
   ========================================================= */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { lireDonnees, graduations, legende } from './donnees.js';
import { creerGardees, vignette } from './gardees.js';
import { creerIndicateur } from './indicateur.js';
import { creerPortfolio } from './portfolio.js';
import { creerFormulaire } from './formulaire.js';

gsap.registerPlugin(ScrollTrigger);

const html = document.documentElement;
const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (calme) html.classList.add('calme');

const photos = lireDonnees();
const grads = graduations(photos);
const gardees = creerGardees(photos);
const indicateur = creerIndicateur(photos, grads);

/* ---------- Défilement vers une ancre ---------- */
const proxy = { y: 0 };
let tweenAncre = null;
function defiler(cible, { instantane = false } = {}) {
  if (!cible) return;
  const y = cible.getBoundingClientRect().top + window.scrollY;
  const focus = () => {
    const f = cible.matches('h1,h2,h3,[tabindex]') ? cible : cible.querySelector('h2, h1') || cible;
    if (!f.hasAttribute('tabindex')) f.setAttribute('tabindex', '-1');
    f.focus({ preventScroll: true });
  };
  if (tweenAncre) tweenAncre.kill();
  const dist = Math.abs(y - window.scrollY);
  if (calme || instantane || dist > window.innerHeight * 4) {
    // Long trajet : on ne rejoue pas tout le portfolio, on fait le point.
    window.scrollTo(0, y);
    gsap.fromTo('main', { filter: 'blur(10px)' }, { filter: 'blur(0px)', duration: calme ? 0 : 0.6, ease: 'expo.out', clearProps: 'filter' });
    focus();
    return;
  }
  proxy.y = window.scrollY;
  tweenAncre = gsap.to(proxy, {
    y, duration: Math.min(1.1, 0.5 + dist / 4000), ease: 'power3.inOut',
    onUpdate: () => window.scrollTo(0, proxy.y),
    onComplete: () => { tweenAncre = null; focus(); },
  });
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.classList.contains('evitement')) return;
  const id = a.getAttribute('href').slice(1);
  const cible = id ? document.getElementById(id) : null;
  if (!cible) return;
  e.preventDefault();
  if (a.dataset.choix) choisir(a.dataset.choix);
  defiler(cible, { instantane: id === 'contact' && window.scrollY < document.getElementById('prestations').offsetTop });
  history.replaceState(null, '', id === 'haut' ? location.pathname : `#${id}`);
});

/* ---------- Portfolio ---------- */
const portfolio = creerPortfolio({ photos, grads, gardees, indicateur, defiler });

/* ---------- Prestations : la ligne survolée devient nette ---------- */
const lignes = document.querySelector('.lignes');
const nette = (l) => {
  lignes.classList.toggle('survol', !!l);
  lignes.querySelectorAll('.ligne').forEach((x) => x.classList.toggle('nette', x === l));
};
lignes.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') nette(e.target.closest('.ligne')); });
lignes.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') nette(null); });
lignes.addEventListener('focusin', (e) => nette(e.target.closest('.ligne')));
lignes.addEventListener('focusout', () => setTimeout(() => { if (!lignes.contains(document.activeElement)) nette(null); }));
lignes.addEventListener('click', (e) => {
  if (e.target.closest('a, button')) return;
  const l = e.target.closest('.ligne');
  nette(l && !l.classList.contains('nette') ? l : null);
});

/* ---------- Contact : choix et photos gardées ---------- */
const select = document.getElementById('f-type');
function choisir(type) {
  if ([...select.options].some((o) => o.value === type || o.text === type)) select.value = type;
  try { sessionStorage.setItem('mf-choix', type); } catch (e) { /* rien */ }
}
try { const c = sessionStorage.getItem('mf-choix'); if (c) choisir(c); } catch (e) { /* rien */ }

const choisies = document.querySelector('.choisies');
const choisiesListe = choisies.querySelector('.choisies__liste');
const champPhotos = document.querySelector('input[name="photos"]');
gardees.abonner((liste) => {
  const ps = liste.map((id) => photos.find((p) => p.id === id)).filter(Boolean);
  choisies.hidden = ps.length === 0;
  choisiesListe.innerHTML = ps.map((p) => `<li><img src="${vignette(p)}" alt="${p.alt.replace(/"/g, '&quot;')}" width="120" height="160" loading="lazy"><p>${p.titre}</p><button type="button" data-retirer="${p.id}">Retirer<span class="invisible"> : ${p.titre}</span></button></li>`).join('');
  champPhotos.value = ps.map((p) => `${p.titre} (${p.id}, ${legende(p)})`).join(' ; ');
});
choisiesListe.addEventListener('click', (e) => {
  const b = e.target.closest('[data-retirer]');
  if (b) gardees.retirer(b.dataset.retirer);
});

creerFormulaire(document.querySelector('.formulaire'));

/* ---------- Apparitions : du flou au net ---------- */
if (!calme) {
  // La Hero se brouille quand la mise au point s'approche
  gsap.to('.hero__texte', {
    filter: 'blur(12px)', opacity: 0.35, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 30%', scrub: true },
  });

  gsap.utils.toArray('[data-net]').forEach((el) => {
    gsap.fromTo(el, { filter: 'blur(14px)', opacity: 0 }, {
      filter: 'blur(0px)', opacity: 1, duration: 0.85, ease: 'expo.out', clearProps: 'filter',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  // Titre du déroulé : la mise au point avance mot à mot avec le défilement
  const titre = document.querySelector('[data-net-mots]');
  if (titre) {
    titre.setAttribute('aria-label', titre.textContent);
    titre.innerHTML = titre.innerHTML.split(/(\s+)/).map((m) => (/^\s+$/.test(m) ? m : `<span class="mot" aria-hidden="true">${m}</span>`)).join('');
    gsap.fromTo(titre.querySelectorAll('.mot'), { filter: 'blur(16px)', opacity: 0.15 }, {
      filter: 'blur(0px)', opacity: 1, stagger: 0.12, ease: 'none',
      scrollTrigger: { trigger: titre, start: 'top 85%', end: 'bottom 45%', scrub: 0.6 },
    });
  }
  gsap.utils.toArray('[data-net-scrub]').forEach((el) => {
    gsap.fromTo(el, { filter: 'blur(10px)', opacity: 0.2 }, {
      filter: 'blur(0px)', opacity: 1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 58%', scrub: 0.5 },
    });
  });

  // À propos : le portrait glisse un peu moins vite que le texte
  gsap.fromTo('[data-parallaxe]', { y: 70 }, {
    y: -70, ease: 'none',
    scrollTrigger: { trigger: '.apropos', start: 'top bottom', end: 'bottom top', scrub: true },
  });

  // Zéro mètre : le contact arrive net, et plus rien n'est flou ensuite.
  gsap.fromTo('.contact__titre', { filter: 'blur(14px)', opacity: 0.3 }, {
    filter: 'blur(0px)', opacity: 1, ease: 'none',
    scrollTrigger: { trigger: '.contact', start: 'top 95%', end: 'top 35%', scrub: 0.4 },
  });
}

window.addEventListener('load', () => { portfolio.mesurer(); ScrollTrigger.refresh(); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { portfolio.mesurer(); ScrollTrigger.refresh(); });
