/* =========================================================
   Mathéïs Farrieux — la page
   ========================================================= */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { lireDonnees } from './donnees.js';
import { creerGardees, vignette } from './gardees.js';
import { creerFormulaire } from './formulaire.js';

gsap.registerPlugin(ScrollTrigger);

const html = document.documentElement;
const calme = html.classList.contains('calme');
const photos = lireDonnees();
const gardees = creerGardees(photos);
const echap = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/* ---------- Bandeau : fond dès qu'on quitte la Hero ---------- */
const bandeau = document.querySelector('.bandeau');
const hero = document.querySelector('.hero');
const contact = document.getElementById('contact');
const collant = document.querySelector('.collant');
const diapos = document.querySelector('.diapos');
function surDefilement() {
  const y = window.scrollY;
  bandeau.classList.toggle('plein', y > 40);
  // Bouton collant (mobile) : caché sur la Hero, qui a déjà le sien, et au contact.
  // Pendant les photos aussi : il couvrirait le bouton « Garder ».
  const r = contact.getBoundingClientRect();
  const ph = diapos.getBoundingClientRect();
  const dansPhotos = ph.top < window.innerHeight * 0.5 && ph.bottom > window.innerHeight * 0.5;
  collant.classList.toggle('cache', y < hero.offsetHeight * 0.6 || dansPhotos || r.top < window.innerHeight * 0.9);
}
window.addEventListener('scroll', surDefilement, { passive: true });
surDefilement();

/* ---------- Choix d'une prestation : prérempli dans le formulaire ---------- */
const select = document.getElementById('f-type');
function choisir(type) {
  if ([...select.options].some((o) => o.value === type || o.text === type)) select.value = type;
  try { sessionStorage.setItem('mf-choix', type); } catch (e) { /* rien */ }
}
try { const c = sessionStorage.getItem('mf-choix'); if (c) choisir(c); } catch (e) { /* rien */ }
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-choix]');
  if (a) choisir(a.dataset.choix);
});

/* ---------- Photos gardées ---------- */
const message = document.querySelector('.message');
let minuteur = 0;
function dire(texte) {
  message.textContent = texte;
  message.classList.add('visible');
  clearTimeout(minuteur);
  minuteur = setTimeout(() => message.classList.remove('visible'), 3200);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-garder]');
  if (!b) return;
  const r = gardees.basculer(b.dataset.garder);
  if (r === 'plein') dire('Trois photos au plus. Retirez-en une pour en garder une autre.');
});

const choisies = document.querySelector('.choisies');
const choisiesListe = choisies.querySelector('.choisies__liste');
const champPhotos = document.querySelector('input[name="photos"]');
gardees.abonner((liste, evt) => {
  document.querySelectorAll('[data-garder]').forEach((b) => {
    const oui = liste.includes(b.dataset.garder);
    b.setAttribute('aria-pressed', String(oui));
    b.querySelector('.garder__texte').textContent = oui ? 'Gardée' : 'Garder';
  });
  if (evt.type === 'gardee') dire(evt.premiere ? 'Gardée. Mathéïs saura ce qui vous plaît.' : `Gardée (${liste.length} sur 3).`);
  if (evt.type === 'retiree') dire('Retirée.');
  const ps = liste.map((id) => photos.find((p) => p.id === id)).filter(Boolean);
  choisies.hidden = ps.length === 0;
  choisiesListe.innerHTML = ps.map((p) => `<li><img src="${vignette(p)}" alt="${echap(p.alt)}" width="120" height="160" loading="lazy"><p>${echap(p.titre)}</p><button type="button" data-retirer="${p.id}">Retirer<span class="invisible"> : ${echap(p.titre)}</span></button></li>`).join('');
  champPhotos.value = ps.map((p) => [p.titre, p.lieu, p.id].filter(Boolean).join(', ')).join(' ; ');
});
choisiesListe.addEventListener('click', (e) => {
  const b = e.target.closest('[data-retirer]');
  if (b) gardees.retirer(b.dataset.retirer);
});

creerFormulaire(document.querySelector('.formulaire'));

/* ---------- Mouvement ---------- */
if (!calme) {
  // Entrée de la Hero : les photos se posent, le nom monte de sa ligne.
  const entree = gsap.timeline({ defaults: { ease: 'expo.out' } });
  entree
    .fromTo('.hero__photo img', { scale: 1.18 }, { scale: 1, duration: 2.2, stagger: 0.12 }, 0)
    .fromTo('.hero__photo', { opacity: 0 }, { opacity: 1, duration: 1.2, stagger: 0.12 }, 0)
    .fromTo('.hero [data-entree]', { opacity: 0, yPercent: 105 }, { opacity: 1, yPercent: 0, duration: 1.2, stagger: 0.09 }, 0.25);

  // La Hero s'éloigne au défilement.
  gsap.to('.hero__photos', {
    yPercent: 18, scale: 1.06, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });
  gsap.to('.hero__texte', {
    yPercent: -30, opacity: 0, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true },
  });

  // Textes qui apparaissent.
  gsap.utils.toArray('[data-apparait]').forEach((el) => {
    gsap.fromTo(el, { opacity: 0, y: 40 }, {
      opacity: 1, y: 0, duration: 1.1, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });

  // Photos : chacune recouvre la précédente, qui recule et s'assombrit.
  const diapos = gsap.utils.toArray('.diapo');
  diapos.forEach((d, i) => {
    const cadre = d.querySelector('.diapo__cadre');
    const suivante = diapos[i + 1];
    if (suivante) {
      gsap.to(cadre, {
        scale: 0.9, opacity: 0.25, borderRadius: 24, ease: 'none',
        scrollTrigger: { trigger: suivante, start: 'top bottom', end: 'top top', scrub: true },
      });
    }
    gsap.fromTo(d.querySelector('.diapo__photo'), { scale: 1.08 }, {
      scale: 1, ease: 'none',
      scrollTrigger: { trigger: d, start: 'top bottom', end: 'top top', scrub: true },
    });
    gsap.fromTo(d.querySelectorAll('.diapo__legende > *'), { opacity: 0, y: 24 }, {
      opacity: 1, y: 0, stagger: 0.06, duration: 0.9, ease: 'expo.out',
      scrollTrigger: { trigger: d, start: 'top 35%', toggleActions: 'play none none reverse' },
    });
  });

  // Titre du déroulé : les mots s'allument au fil du défilement.
  const titre = document.querySelector('[data-mots]');
  if (titre) {
    titre.setAttribute('aria-label', titre.textContent);
    const envelopper = (n) => {
      [...n.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          const f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((m) => {
            if (!m) return;
            if (/^\s+$/.test(m)) { f.append(m); return; }
            const s = document.createElement('span');
            s.className = 'mot'; s.setAttribute('aria-hidden', 'true'); s.textContent = m;
            f.append(s);
          });
          c.replaceWith(f);
        } else if (c.nodeType === 1) envelopper(c);
      });
    };
    envelopper(titre);
    gsap.fromTo(titre.querySelectorAll('.mot'), { opacity: 0.12 }, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: titre, start: 'top 80%', end: 'bottom 45%', scrub: 0.5 },
    });
  }
} else {
  document.querySelectorAll('[data-entree], [data-apparait]').forEach((el) => { el.style.opacity = 1; });
}

window.addEventListener('load', () => ScrollTrigger.refresh());
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
