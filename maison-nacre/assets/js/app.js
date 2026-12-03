/* ==========================================================================
   MAISON NACRE — interactions et animations
   GSAP + ScrollTrigger + SplitText, Lenis pour le défilement, Three.js pour
   l'ongle (scene.js, chargé à la demande).
   ========================================================================== */
import { TEINTES, teinte as trouverTeinte, finition } from './teintes.js';

/* --------------------------------------------------------------------------
   RÉGLAGES — tout ce que l'atelier peut avoir à changer, au même endroit.
   Les valeurs marquées PROVISOIRE sont à remplacer avant la mise en ligne.
   -------------------------------------------------------------------------- */
const NACRE = {
  creneauxRestants: 3,          // à mettre à jour chaque semaine (ou brancher sur l'agenda)
  noteGoogle: '4,9',            // PROVISOIRE — reprendre la vraie note de la fiche Google
  clientes: '600',              // PROVISOIRE — nombre de clientes accompagnées
  codeBienvenue: 'NACRE10',     // -10 % sur la première pose
  whatsapp: '33600000000',      // format international, sans + ni espaces
};

const doc = document.documentElement;
const reduit = doc.classList.contains('mouvement-reduit');
const tactile = matchMedia('(hover: none), (pointer: coarse)').matches;
const etroit = () => innerWidth < 900;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const memoire = {
  lire(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  ecrire(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* navigation privée */ } },
};

const { gsap, ScrollTrigger, SplitText } = window;
gsap.registerPlugin(ScrollTrigger, SplitText);
gsap.defaults({ ease: 'expo.out', duration: 1.1 });

/* ---------- Réglages injectés dans la page ---------- */
$$('[data-nacre="creneaux"]').forEach((e) => { e.textContent = NACRE.creneauxRestants; });
$$('[data-nacre="note"]').forEach((e) => { e.textContent = NACRE.noteGoogle; });
$$('[data-nacre="clientes"]').forEach((e) => { e.textContent = NACRE.clientes; });
$$('[data-nacre="code"]').forEach((e) => { e.textContent = NACRE.codeBienvenue; });
$$('[data-whatsapp]').forEach((a) => { a.href = a.href.replace(/wa\.me\/\d+/, `wa.me/${NACRE.whatsapp}`); });
$$('[data-annee]').forEach((e) => { e.textContent = new Date().getFullYear(); });
if (NACRE.creneauxRestants <= 0) $$('.rarete, .collant small').forEach((e) => { e.hidden = true; });

/* ==========================================================================
   Défilement doux
   ========================================================================== */
let lenis = null;
if (!reduit && window.Lenis) {
  lenis = new window.Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const allerA = (cible, opts = {}) => (lenis ? lenis.scrollTo(cible, { offset: 0, ...opts }) : (typeof cible === 'number' ? scrollTo(0, cible) : $(cible)?.scrollIntoView()));

$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  if (id.length > 1 && $(id)) { e.preventDefault(); allerA(id); }
}));

/* ==========================================================================
   La scène 3D (si le navigateur la porte et si le mouvement est permis)
   ========================================================================== */
let scene = null;
let studio = null;
if (!reduit) {
  try {
    const mod = await import('./scene.js');
    studio = mod.studio;
    const leger = etroit() || (navigator.hardwareConcurrency || 8) <= 4;
    scene = mod.creerScene($('.gl'), { leger });
  } catch (e) {
    console.warn('[Maison Nacre] 3D indisponible, repli dessiné.', e);
    scene = null;
  }
}
if (scene && new URLSearchParams(location.search).has('debug')) window.nacre = { scene, finArrivee: () => finArrivee() };
if (!scene) {
  doc.classList.add('sans-webgl');
  $('.gl').remove();
  // sans 3D, la liste des couleurs du nuancier suffit
}

/* ==========================================================================
   Titres : lettres qui montent depuis un masque
   ========================================================================== */
function decouper(el, opts = {}) {
  return SplitText.create(el, { type: 'lines,words,chars', mask: 'lines', linesClass: 'ligne', ...opts });
}

if (!reduit) {
  $$('[data-split]').forEach((el) => {
    decouper(el, {
      autoSplit: true,
      onSplit: (self) => gsap.from(self.chars, {
        yPercent: 115, rotate: 4, duration: 1.3, stagger: .018, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 86%', once: true },
      }),
    });
  });
}

/* ==========================================================================
   Formes : l'amande qui s'ouvre (images et intro)
   ========================================================================== */
function demiLargeur(v) {
  const c = .15, corps = .36;
  let f;
  if (v < c) f = Math.sqrt(1 - ((c - v) / c) ** 2);
  else if (v < corps) f = 1;
  else f = Math.cos(((v - corps) / (1 - corps)) * Math.PI / 2) ** .85;
  return f;
}

const N_AMANDE = 30;
function pointsAmande(k, cx, cy, lx, ly) {
  const pts = [];
  for (let i = 0; i <= N_AMANDE; i++) { const v = i / N_AMANDE; pts.push([cx + k * demiLargeur(v) * lx, cy + k * (.5 - v) * ly]); }
  for (let i = N_AMANDE; i >= 0; i--) { const v = i / N_AMANDE; pts.push([cx - k * demiLargeur(v) * lx, cy + k * (.5 - v) * ly]); }
  return pts;
}
const clipAmande = (k) => `polygon(${pointsAmande(k, 50, 50, 56, 100).map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',')})`;

function revelerAmande(el, opts = {}) {
  const etat = { k: 0 };
  el.style.clipPath = clipAmande(0);
  return gsap.to(etat, {
    k: 2.6, duration: 1.6, ease: 'expo.inOut', ...opts,
    onUpdate: () => { el.style.clipPath = clipAmande(etat.k); },
    onComplete: () => { el.style.clipPath = 'none'; opts.onComplete?.(); },
  });
}

/* ==========================================================================
   L'éventail suit le défilement : il se déplie sous le titre du hero, se
   referme dans la marge pendant le manifeste, puis se rouvre en se posant
   dans « Nos couleurs disponibles ».
   Règle : tant qu'il voyage, il reste fixe à l'écran (positions mesurées à
   l'avance) ; il ne suit une section que lorsqu'il y est posé. Il ne sort
   donc jamais de l'écran pour réapparaître.
   ========================================================================== */
const eventailHero = $('.hero__eventail');
const eventailSlot = $('.nuancier__eventail');

/* Pose d'un éventail dans un rectangle de l'écran : pivot (l'anneau) en haut à
   gauche, baguettes de l'horizontale à la verticale. Encombrement, en rayons :
   1,04 de large, 1,16 de haut, pivot à 0,05 du bord gauche et 0,16 du haut. */
function poseRect(left, top, width, height) {
  const R = Math.min(width / 1.1, height / 1.3); // marge pour l'inclinaison 3D
  return {
    x: ((left + (width - 1.04 * R) / 2 + .05 * R) / innerWidth) * 2 - 1,
    y: 1 - ((top + (height - 1.16 * R) / 2 + .16 * R) / innerHeight) * 2,
    s: R / innerHeight, rz: 0, ouverture: 1,
  };
}
// l'emplacement tel qu'il sera à l'écran pour un défilement donné (pose figée)
function poseA(el, defilement) {
  const r = el.getBoundingClientRect();
  return poseRect(r.left, r.top + scrollY - defilement, r.width, r.height);
}
// l'emplacement tel qu'il est maintenant (pose qui suit la section)
const poseDans = (el) => () => { const r = el.getBoundingClientRect(); return poseRect(r.left, r.top, r.width, r.height); };

// pendant le manifeste : refermé, dans la marge, entièrement à l'écran
const TRAVERSEE = {
  large: { x: .5, y: .55, s: .36, rz: -1.2, ouverture: .06 },
  etroit: { x: .3, y: .7, s: .17, rz: -.9, ouverture: .06 },
};
const CLES = ['x', 'y', 's', 'rz', 'ouverture'];

let reperes = [];            // [{ y, pose }] — positions de défilement clés
let finEventail = Infinity;  // au-delà, la 3D s'arrête
let suiviActif = false;      // le défilement pilote l'éventail
let choixNuancier = memoire.lire('nacre:teinte');

function mesurer() {
  const haut = (el) => el.getBoundingClientRect().top + scrollY;
  const vh = innerHeight;
  const hero = haut($('.hero')), mani = haut($('.manifeste'));
  const maniFin = Math.max(mani, mani + $('.manifeste').offsetHeight - vh);
  // il se pose quand son emplacement est centré à l'écran
  const slotHaut = haut(eventailSlot), slotH = eventailSlot.offsetHeight;
  const arrivee = Math.max(maniFin + 1, slotHaut - Math.max(0, (vh - slotH) / 2));
  const traversee = TRAVERSEE[etroit() ? 'etroit' : 'large'];
  reperes = [
    { y: hero, pose: poseA(eventailHero, hero) },
    { y: hero + (mani - hero) * .7, pose: traversee },
    { y: maniFin, pose: traversee },
    { y: arrivee, pose: poseA(eventailSlot, arrivee) },
  ];
  // une fois posé, il repart avec la section
  reperes.push({ y: arrivee + 1, pose: poseDans(eventailSlot) });
  finEventail = slotHaut + slotH;
}

const adoucir = gsap.parseEase('sine.inOut');
const lirePose = (p) => (typeof p === 'function' ? p() : p);
function suivre() {
  if (!scene || !suiviActif || !reperes.length) return;
  const y = scrollY;
  /* Sur téléphone, le texte occupe toute la largeur : un éventail qui voyage
     passerait forcément sur les lettres. Il reste donc dans ses emplacements,
     défile avec la page, et se déplie en arrivant sur les couleurs. */
  if (etroit()) {
    const enHaut = eventailHero.getBoundingClientRect().bottom > 0;
    const el = enHaut ? eventailHero : eventailSlot;
    const pose = poseDans(el)();
    if (!enHaut) pose.ouverture = gsap.utils.clamp(0, 1, (innerHeight - el.getBoundingClientRect().top) / (innerHeight * .55));
    Object.assign(scene.eventail, pose, { visible: true });
    scene.activer(y < finEventail + 60);
    return;
  }
  const der = reperes[reperes.length - 1];
  let pose = lirePose(reperes[0].pose);
  if (y >= der.y) pose = lirePose(der.pose);
  else if (y > reperes[0].y) {
    for (let i = 0; i < reperes.length - 1; i++) {
      if (y >= reperes[i].y && y < reperes[i + 1].y) {
        const a = lirePose(reperes[i].pose), b = lirePose(reperes[i + 1].pose);
        const e = adoucir((y - reperes[i].y) / Math.max(1, reperes[i + 1].y - reperes[i].y));
        pose = {};
        for (const k of CLES) pose[k] = a[k] + (b[k] - a[k]) * e;
        break;
      }
    }
  }
  Object.assign(scene.eventail, pose, { visible: true });
  scene.activer(y < finEventail + 60);
}

function afficherTeinteHero(cle) {
  const t = trouverTeinte(cle);
  if (t) $('.hero__teinte').textContent = t.nom;
}

/* ==========================================================================
   Nuancier — « Nos couleurs disponibles » : l'éventail 3D, la liste,
   l'effet de dotation
   ========================================================================== */
const couleurs = $('.couleurs');

$('.nuancier__compte').textContent = `${TEINTES.length} teintes`;
$('.hero__compte').textContent = TEINTES.length;
couleurs.innerHTML = TEINTES.map((t) => `
  <button type="button" class="couleur" role="radio" aria-checked="false" data-teinte="${t.cle}" aria-label="${t.nom}, ${t.fini}, référence ${t.ref}">
    <span class="couleur__pastille${t.paillettes ? ' couleur__pastille--paillettes' : ''}" style="--c:${t.flacon}"></span>
    <span class="couleur__nom">${t.nom}</span>
    <span class="couleur__ref mono">${t.ref}</span>
  </button>`).join('');

function afficherChoix(cle, { annoncer = true } = {}) {
  const t = trouverTeinte(cle);
  if (!t) return;
  $$('.couleur').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.teinte === cle)));
  if (scene) scene.eventail.choix = TEINTES.indexOf(t);
  const res = $('.nuancier__resultat');
  const maj = () => {
    $('.nuancier__code').textContent = `Réf. ${t.ref}`;
    $('.nuancier__fini').textContent = t.fini;
    $('.nuancier__nom').innerHTML = `<span class="nuancier__pastille${t.paillettes ? ' couleur__pastille--paillettes' : ''}" style="--c:${t.flacon}"></span>${t.nom}`;
  };
  if (annoncer && !reduit) gsap.timeline().to(res, { opacity: 0, y: -10, duration: .25, ease: 'power2.in', onComplete: maj }).to(res, { opacity: 1, y: 0, duration: .6 });
  else maj();
}

function memoriserTeinte(cle) {
  const t = trouverTeinte(cle);
  choixNuancier = cle;
  memoire.ecrire('nacre:teinte', cle);
  // la teinte suit la cliente jusqu'au formulaire de réservation
  $$('a[href^="reservation.html"]').forEach((a) => {
    const u = new URL(a.getAttribute('href'), location.href);
    u.searchParams.set('teinte', cle);
    a.setAttribute('href', `reservation.html${u.search}`);
  });
  const bloc = $('.reserver__teinte');
  bloc.hidden = false;
  $('b', bloc).textContent = t.nom;
}

function choisir(cle) {
  afficherChoix(cle);
  memoriserTeinte(cle);
  afficherTeinteHero(cle);
}

couleurs.addEventListener('click', (e) => {
  const b = e.target.closest('.couleur');
  if (b) choisir(b.dataset.teinte);
});
couleurs.addEventListener('keydown', (e) => {
  if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
  const tous = $$('.couleur'), i = tous.indexOf(document.activeElement);
  const n = tous[(i + (['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : -1) + tous.length) % tous.length];
  n.focus(); n.click(); e.preventDefault();
});

/* L'éventail : un clic (ou un toucher) sur une capsule choisit la teinte.
   Aucune animation au survol, seulement la main qui indique que c'est cliquable. */
if (scene) {
  [eventailHero, eventailSlot].forEach((zone) => {
    zone.addEventListener('pointermove', (e) => {
      zone.style.cursor = scene.toucher(e.clientX, e.clientY) >= 0 ? 'pointer' : 'default';
    });
    zone.addEventListener('click', (e) => {
      const i = scene.toucher(e.clientX, e.clientY);
      if (i >= 0) choisir(TEINTES[i].cle);
    });
  });
}

if (choixNuancier && trouverTeinte(choixNuancier)) { afficherChoix(choixNuancier, { annoncer: false }); memoriserTeinte(choixNuancier); afficherTeinteHero(choixNuancier); }
else { choixNuancier = null; afficherChoix('bordeaux', { annoncer: false }); }

/* ==========================================================================
   Manifeste : la phrase se révèle mot à mot
   ========================================================================== */
if (!reduit) {
  const texte = $('[data-mots]');
  const split = SplitText.create(texte, { type: 'words', wordsClass: 'mot' });
  gsap.set(split.words, { opacity: .1, yPercent: 18 });
  gsap.to(split.words, {
    opacity: 1, yPercent: 0, stagger: .12, ease: 'none',
    scrollTrigger: { trigger: '.manifeste', start: 'top 55%', end: 'bottom 110%', scrub: .6 },
  });
  gsap.from('.manifeste__faits li', {
    y: 30, opacity: 0, stagger: .1, duration: 1,
    scrollTrigger: { trigger: '.manifeste__faits', start: 'top 92%', once: true },
  });
}

/* ==========================================================================
   Carte des prestations : l'aperçu suit le curseur
   ========================================================================== */
const apercu = $('.apercu');
const visuels = new Map(); // clé de rendu → URL d'image
if (!tactile && !reduit) {
  const img = $('.apercu__img');
  const xTo = gsap.quickTo(apercu, 'x', { duration: .7, ease: 'power3' });
  const yTo = gsap.quickTo(apercu, 'y', { duration: .7, ease: 'power3' });
  const rTo = gsap.quickTo(apercu, 'rotation', { duration: .9, ease: 'power3' });
  let dernierX = 0;
  gsap.set(apercu, { xPercent: -50, yPercent: -60, scale: .6 });
  $('.carte').addEventListener('pointermove', (e) => {
    xTo(e.clientX + 60); yTo(e.clientY);
    rTo(gsap.utils.clamp(-12, 12, (e.clientX - dernierX) * .6));
    dernierX = e.clientX;
  });
  $$('.carte__ligne').forEach((li) => {
    li.addEventListener('pointerenter', () => {
      const src = visuels.get(li.dataset.rendu);
      if (src) img.src = src; else img.removeAttribute('src');
      $('.apercu__cadre').style.background = gradientRepli(li.dataset.rendu);
      $('.apercu__duree').textContent = `Durée ${li.dataset.duree}`;
      $('.apercu__prix').textContent = li.dataset.prix;
      gsap.to(apercu, { autoAlpha: 1, scale: 1, duration: .6 });
    });
  });
  $('.carte').addEventListener('pointerleave', () => gsap.to(apercu, { autoAlpha: 0, scale: .6, duration: .5 }));
}

$$('.carte__ligne').forEach((li) => {
  if (reduit) return;
  gsap.from(li, { y: 40, opacity: 0, duration: 1.1, scrollTrigger: { trigger: li, start: 'top 94%', once: true } });
});

function gradientRepli(cle) {
  const t = trouverTeinte(cle);
  const c = t ? t.flacon : '#E7C6B4';
  return `radial-gradient(80% 60% at 40% 30%, #fff8, transparent), linear-gradient(160deg, ${c}, #EADCD3)`;
}

/* ==========================================================================
   Les prestations en images : deux rangs de vignettes qui défilent,
   construits à partir de la carte (une seule source pour noms et prix)
   ========================================================================== */
{
  const lignes = $$('.carte__ligne');
  const vignette = (li) => {
    const a = $('a', li);
    const nom = $('.carte__nom', li);
    const photo = li.dataset.photo
      ? `<img src="${li.dataset.photo}" alt="${nom.textContent.trim()}, réalisation Maison Nacre" loading="lazy">`
      : `<img data-rendu="${li.dataset.rendu}" alt="${nom.textContent.trim()}, visuel provisoire">`;
    return `<a class="vignette" href="${a.getAttribute('href')}">
      <span class="vignette__img">${photo}</span>
      <span class="vignette__fiche mono"><span>N°${$('.carte__num', li).textContent} — ${li.dataset.duree}</span><span>${li.dataset.prix}</span></span>
      <span class="vignette__nom">${nom.innerHTML}</span>
    </a>`;
  };
  const moitie = Math.ceil(lignes.length / 2);
  const [rang1, rang2] = $$('.galerie .defile__piste');
  rang1.innerHTML = lignes.slice(0, moitie).map(vignette).join('');
  rang2.innerHTML = lignes.slice(moitie).map(vignette).join('');
}

/* ==========================================================================
   Bandes qui défilent (prestations en images, avis) : en boucle,
   accélérées par le défilement, en pause au survol
   ========================================================================== */
const defiles = [];
$$('.defile').forEach((d) => {
  const p = $('.defile__piste', d);
  // une copie pour boucler sans couture, invisible des lecteurs d'écran et du clavier
  [...p.children].forEach((el) => {
    const c = el.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    if (c.matches('a')) c.tabIndex = -1;
    p.append(c);
  });
  if (reduit) return;
  const sens = Number(d.dataset.sens);
  const tw = gsap.fromTo(p, { xPercent: sens > 0 ? 0 : -50 }, {
    xPercent: sens > 0 ? -50 : 0, ease: 'none', repeat: -1,
    duration: () => Math.max(30, p.scrollWidth / 2 / 55), // ~55 px par seconde
  });
  const etat = { tw, pause: false };
  if (d.classList.contains('galerie__rang')) {
    d.addEventListener('pointerenter', () => { etat.pause = true; });
    d.addEventListener('pointerleave', () => { etat.pause = false; });
  }
  defiles.push(etat);
});
if (defiles.length) {
  let vitesse = 1;
  lenis?.on('scroll', ({ velocity }) => { vitesse = 1 + Math.min(6, Math.abs(velocity) * .25); });
  gsap.ticker.add(() => {
    vitesse += (1 - vitesse) * .05;
    defiles.forEach((d) => {
      const cible = d.pause ? 0 : vitesse;
      d.tw.timeScale(d.tw.timeScale() + (cible - d.tw.timeScale()) * .1);
    });
  });
}
if (!reduit) {
  gsap.from('.galerie__rang', { opacity: 0, y: 60, stagger: .15, duration: 1.4, scrollTrigger: { trigger: '.galerie', start: 'top 75%', once: true } });
}

/* ==========================================================================
   La prothésiste : reveal en volets
   ========================================================================== */
if (!reduit) {
  gsap.timeline({ scrollTrigger: { trigger: '.portrait', start: 'top 72%', once: true } })
    .to('.volets i', { scaleY: 0, duration: 1.3, stagger: .08, ease: 'expo.inOut' })
    .from(['.portrait__img', '.portrait__attente'], { scale: 1.25, duration: 2, ease: 'expo.out' }, '<.2');
  gsap.from('.parcours div', { opacity: 0, x: 30, stagger: .08, duration: 1, scrollTrigger: { trigger: '.parcours', start: 'top 88%', once: true } });
  gsap.to('.portrait__cadre', { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '.prothesiste', start: 'top bottom', end: 'bottom top', scrub: true } });
}

/* ==========================================================================
   FAQ : ouverture en douceur
   ========================================================================== */
$$('.question').forEach((d) => {
  const resume = $('summary', d), rep = $('.question__rep', d);
  resume.addEventListener('click', (e) => {
    if (reduit) return;
    e.preventDefault();
    if (d.open) {
      gsap.to(rep, { height: 0, duration: .5, ease: 'power3.inOut', onComplete: () => { d.open = false; gsap.set(rep, { clearProps: 'height' }); } });
    } else {
      d.open = true;
      gsap.from(rep, { height: 0, duration: .7, ease: 'power3.out', clearProps: 'height' });
      gsap.from($('p', rep), { y: 14, opacity: 0, duration: .7, delay: .1 });
    }
  });
});

/* ==========================================================================
   Réservation : le vernis coule depuis le haut
   ========================================================================== */
{
  const g = $('.coulures__gouttes');
  const n = 16, l = 1440;
  let html = '';
  for (let i = 0; i < n; i++) {
    const x = (i + .5) * (l / n) + (Math.sin(i * 12.9) * 30);
    const w = 18 + ((i * 37) % 5) * 9;
    const long = 150 + ((i * 53) % 7) * 26;
    html += `<path class="coulure" data-long="${long}" d="M${x - w / 2} 0 V${long} C${x - w / 2} ${long + w * .95} ${x + w / 2} ${long + w * .95} ${x + w / 2} ${long} V0 Z"/>`;
  }
  g.innerHTML = html;
  const nappe = $('.coulures__nappe');
  if (reduit) gsap.set(nappe, { attr: { height: 330 } });
  else {
    gsap.timeline({ scrollTrigger: { trigger: '.reserver', start: 'top 85%', end: 'top 5%', scrub: .8 } })
      .fromTo('.coulure', { scaleY: .05, transformOrigin: '50% 0%' }, { scaleY: (i) => 1 + (i % 3) * .25, stagger: { each: .04, from: 'random' }, ease: 'power1.in', duration: 1 }, 0)
      .fromTo(nappe, { attr: { height: 20 } }, { attr: { height: 330 }, ease: 'power2.in', duration: 1 }, .35);
  }
}

$('[data-copier]')?.addEventListener('click', async (e) => {
  const b = e.currentTarget, etat = $('.code__etat', b);
  try { await navigator.clipboard.writeText(NACRE.codeBienvenue); etat.textContent = 'Copié ✓'; }
  catch (err) { etat.textContent = 'Notez-le : ' + NACRE.codeBienvenue; }
  memoire.ecrire('nacre:code', NACRE.codeBienvenue);
  if (!reduit) gsap.fromTo(b, { scale: .96 }, { scale: 1, duration: .8, ease: 'elastic.out(1,.5)' });
  setTimeout(() => { etat.textContent = 'Copier le code'; }, 2600);
});

/* ==========================================================================
   Navigation : se cache en descendant, s'inverse sur le bordeaux
   ========================================================================== */
const nav = $('[data-nav]');
let dernierY = 0;
const surSombre = () => $$('[data-theme="sombre"]').find((s) => { const r = s.getBoundingClientRect(); return r.top <= 40 && r.bottom >= 40; });
function majNav() {
  const y = scrollY;
  const sombre = surSombre();
  nav.classList.toggle('est-sombre', !!sombre);
  nav.classList.toggle('est-encre', !!sombre && sombre.classList.contains('pied'));
  nav.classList.toggle('est-pleine', y > 60 && !sombre);
  if (!menuOuvert) nav.classList.toggle('est-cachee', y > 200 && y > dernierY + 2);
  if (y < dernierY - 2 || y < 200) nav.classList.remove('est-cachee');
  dernierY = y;

  const collant = $('[data-collant]');
  const r = $('.reserver').getBoundingClientRect();
  collant.classList.toggle('est-visible', y > innerHeight * .8 && r.top > innerHeight * .6);
}
addEventListener('scroll', majNav, { passive: true });

let menuOuvert = false;
const burger = $('.nav__burger'), menu = $('#menu-mobile');
burger.addEventListener('click', () => {
  menuOuvert = !menuOuvert;
  burger.setAttribute('aria-expanded', String(menuOuvert));
  $('.sr', burger).textContent = menuOuvert ? 'Fermer le menu' : 'Ouvrir le menu';
  if (menuOuvert) {
    menu.hidden = false;
    lenis?.stop();
    if (!reduit) {
      gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .9, ease: 'expo.inOut' });
      gsap.from($$('a', menu), { yPercent: 60, opacity: 0, stagger: .05, duration: .9, delay: .3 });
    }
  } else {
    lenis?.start();
    if (reduit) menu.hidden = true;
    else gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: .7, ease: 'expo.inOut', onComplete: () => { menu.hidden = true; } });
  }
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOuvert) burger.click(); });

/* ==========================================================================
   Curseur goutte : s'étire avec la vitesse, devient « Réserver »
   ========================================================================== */
if (!tactile && !reduit) {
  const c = $('.curseur'), goutte = $('.curseur__goutte'), mot = $('.curseur__mot');
  const pos = { x: innerWidth / 2, y: innerHeight / 2 }, cible = { ...pos };
  addEventListener('pointermove', (e) => { cible.x = e.clientX; cible.y = e.clientY; }, { passive: true });
  gsap.ticker.add(() => {
    const dx = cible.x - pos.x, dy = cible.y - pos.y;
    pos.x += dx * .22; pos.y += dy * .22;
    const v = Math.min(Math.hypot(dx, dy) / 60, .9);
    const angle = Math.atan2(dy, dx) * 180 / Math.PI;
    gsap.set(c, { x: pos.x, y: pos.y });
    gsap.set(goutte, { rotation: angle, scaleX: 1 + v, scaleY: 1 - v * .45 });
  });
  document.addEventListener('pointerover', (e) => {
    const cta = e.target.closest('[data-cursor]');
    const lien = e.target.closest('a, button, summary');
    c.classList.toggle('est-cta', !!cta);
    c.classList.toggle('est-lien', !cta && !!lien);
    if (cta) mot.textContent = cta.dataset.cursor;
    c.classList.toggle('sur-sombre', !!e.target.closest('[data-theme="sombre"]'));
  });
  document.addEventListener('pointerleave', () => gsap.to(c, { opacity: 0, duration: .3 }));
  document.addEventListener('pointerenter', () => gsap.to(c, { opacity: 1, duration: .3 }));
}

/* ==========================================================================
   Boutons magnétiques
   ========================================================================== */
if (!tactile && !reduit) {
  $$('[data-magnet]').forEach((b) => {
    const xTo = gsap.quickTo(b, 'x', { duration: .8, ease: 'elastic.out(1, .4)' });
    const yTo = gsap.quickTo(b, 'y', { duration: .8, ease: 'elastic.out(1, .4)' });
    const txt = $('.bouton__txt', b);
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      xTo(dx * .28); yTo(dy * .38);
      gsap.to(txt, { x: dx * .1, y: dy * .14, duration: .6, ease: 'power3' });
    });
    b.addEventListener('pointerleave', () => { xTo(0); yTo(0); gsap.to(txt, { x: 0, y: 0, duration: .8, ease: 'elastic.out(1, .4)' }); });
  });
}

/* ==========================================================================
   Transitions entre pages : un voile nacré, comme un coup de pinceau
   ========================================================================== */
const trait = $('.voile__trait');
function voileSortie() {
  if (reduit) { trait.style.strokeDashoffset = 1; return; }
  gsap.fromTo(trait, { strokeDashoffset: 0 }, { strokeDashoffset: -1, duration: 1.2, ease: 'power3.inOut', delay: .1 });
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || url.protocol.startsWith('tel') || (url.pathname === location.pathname && url.hash)) return;
  e.preventDefault();
  try { sessionStorage.setItem('nacre:intro', '1'); } catch (err) { /* */ }
  if (reduit) { location.href = url.href; return; }
  lenis?.stop();
  gsap.fromTo(trait, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .8, ease: 'power3.inOut', onComplete: () => { location.href = url.href; } });
});
addEventListener('pageshow', (e) => { if (e.persisted) { trait.style.strokeDashoffset = 1; lenis?.start(); } });

/* ==========================================================================
   Visuels des prestations (bande d'images et aperçu de la carte) : calculés
   en 3D, ou dessinés en 2D
   ========================================================================== */
async function remplirVisuels() {
  const cibles = $$('img[data-rendu]:not([src])');
  const cles = [...new Set([...cibles.map((i) => i.dataset.rendu), ...$$('.carte__ligne').map((l) => l.dataset.rendu)])];
  let urls = new Map();
  if (studio && !reduit) {
    try { urls = await studio(cles, etroit() ? { largeur: 480, hauteur: 600 } : { largeur: 720, hauteur: 900 }); }
    catch (e) { console.warn('[Maison Nacre] studio 3D indisponible', e); }
  }
  if (!urls.size) urls = await rendus2D(cles);
  urls.forEach((u, k) => visuels.set(k, u));
  cibles.forEach((img) => {
    const u = urls.get(img.dataset.rendu);
    if (!u) return;
    img.src = u;
    if (!reduit) gsap.fromTo(img, { opacity: 0 }, { opacity: 1, duration: 1 });
  });
}

/* Repli sans WebGL : quatre amandes vernies, dessinées en 2D */
async function rendus2D(cles) {
  const res = new Map();
  for (const cle of cles) {
    const l = 600, h = 750;
    const toile = document.createElement('canvas'); toile.width = l; toile.height = h;
    const c = toile.getContext('2d');
    const g = c.createRadialGradient(l * .4, h * .3, 10, l / 2, h / 2, h * .8);
    g.addColorStop(0, '#F6EFEA'); g.addColorStop(1, '#D6C2B6');
    c.fillStyle = g; c.fillRect(0, 0, l, h);
    const motif = document.createElement('canvas'); motif.width = 128; motif.height = 256;
    finition(cle).peindre(motif.getContext('2d'), 128, 256);
    [[-.3, .58, .82, .3], [-.1, .46, 1, .08], [.1, .45, 1.03, -.06], [.3, .54, .9, -.24]].forEach(([dx, cy, s, rot]) => {
      c.save();
      c.translate(l / 2 + dx * l, cy * h); c.rotate(rot);
      const lh = 300 * s, lw = lh * .62;
      const pts = pointsAmande(1, 0, 0, lw / 2, lh);
      c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
      c.shadowColor = 'rgba(40,20,20,.25)'; c.shadowBlur = 30; c.shadowOffsetY = 16;
      c.fillStyle = '#000'; c.fill();
      c.shadowColor = 'transparent';
      c.clip();
      c.drawImage(motif, -lw / 2, -lh / 2, lw, lh);
      const reflet = c.createLinearGradient(-lw / 2, 0, lw / 2, 0);
      reflet.addColorStop(.2, 'rgba(255,255,255,0)'); reflet.addColorStop(.32, 'rgba(255,255,255,.55)'); reflet.addColorStop(.42, 'rgba(255,255,255,0)');
      c.fillStyle = reflet; c.fillRect(-lw / 2, -lh / 2, lw, lh);
      c.restore();
    });
    const blob = await new Promise((ok) => toile.toBlob(ok, 'image/webp', .88));
    if (blob) res.set(cle, URL.createObjectURL(blob));
  }
  return res;
}

/* ==========================================================================
   Arrivée : l'intro (première visite) ou le voile (navigation interne)
   ========================================================================== */
function heroEntree(tl, a = 0) {
  if (reduit) return;
  const lignes = $$('.hero__l');
  const splits = lignes.map((l) => decouper(l, { type: 'lines,chars', mask: 'lines' }));
  gsap.set(lignes, { visibility: 'visible' });
  splits.forEach((s, i) => tl.from(s.chars, { yPercent: 118, rotate: 6, duration: 1.6, stagger: .035, ease: 'expo.out' }, a + i * .12));
  tl.fromTo(['.hero__cote', '.preuve', '.hero__fiche'], { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: .1 }, a + .5)
    .fromTo(nav, { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 1.2 }, a + .6);
}

/* L'éventail se déplie sous le titre : les baguettes partent l'une après l'autre */
function eventailEntree(tl, a = 0) {
  if (!scene) return;
  mesurer();
  suiviActif = true;
  scene.eventail.entree = 0;
  suivre();
  tl.fromTo(scene.eventail, { entree: 0 }, { entree: 1, duration: 2.6, ease: 'expo.out' }, a);
}

function finArrivee() {
  doc.classList.remove('arrivee-intro', 'arrivee-voile');
  try { sessionStorage.setItem('nacre:intro', '1'); } catch (e) { /* */ }
  suiviActif = true;
  ScrollTrigger.refresh();
  mesurer();
  suivre();
  lenis?.start();
  majNav();
  ('requestIdleCallback' in window ? requestIdleCallback : setTimeout)(remplirVisuels, { timeout: 2500 });
}

ScrollTrigger.addEventListener('refresh', () => { mesurer(); suivre(); });
addEventListener('scroll', suivre, { passive: true });
lenis?.on('scroll', suivre);

async function introGoutte() {
  lenis?.stop();
  scrollTo(0, 0);
  const svg = $('.intro__eclat');
  const W = innerWidth, H = innerHeight;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const diag = Math.hypot(W, H) / 2;

  // la tache : un contour irrégulier + des gouttelettes projetées
  const R = diag / .78, n = 16, pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, r = R * (1 + .16 * Math.sin(i * 7.3) + .08 * Math.cos(i * 3.1));
    pts.push([W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r]);
  }
  let d = `M${pts[0]}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
  }
  let gouttelettes = '';
  for (let i = 0; i < 14; i++) {
    const a = i * 2.39, r = R * (1.12 + (i % 4) * .12);
    gouttelettes += `<circle cx="${W / 2 + Math.cos(a) * r}" cy="${H / 2 + Math.sin(a) * r}" r="${R * (.025 + (i % 3) * .018)}"/>`;
  }
  const tache = $('.intro__tache');
  tache.innerHTML = `<path d="${d}Z" fill="#6E1F2B"/><g fill="#6E1F2B">${gouttelettes}</g>
    <path d="${d}Z" fill="none" stroke="#8a2a38" stroke-width="${R * .02}" opacity=".6"/>`;
  gsap.set(tache, { scale: 0, svgOrigin: `${W / 2} ${H / 2}` });

  const amande = $('.intro__amande');
  const etat = { k: 0 };
  const dessinerAmande = () => {
    const p = pointsAmande(etat.k, W / 2, H / 2, H * .3, H);
    amande.setAttribute('d', `M${p.map((q) => q.join(',')).join('L')}Z`);
  };
  dessinerAmande();

  await Promise.race([document.fonts?.ready, new Promise((ok) => setTimeout(ok, 1800))]);

  const tl = gsap.timeline({ onComplete: () => { $('.intro').remove(); finArrivee(); } });
  const compteur = { v: 0 };
  tl.to(compteur, { v: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: () => { $('.intro__nombre').textContent = String(Math.round(compteur.v)).padStart(2, '0'); } }, 0);

  const impact = scene ? 1.3 : .5;
  if (scene) {
    const g = scene.goutte;
    tl.set(g, { visible: true, y: 1.3, etire: 0, ecrase: 0, teinte: 0 }, .15)
      .to(g, { y: 0, duration: 1.15, ease: 'power3.in' }, .15)
      .to(g, { etire: 1, duration: 1.15, ease: 'power2.in' }, .15)
      .to(g, { teinte: 1, duration: 1.1, ease: 'power1.in' }, .2)
      .to(g, { etire: 0, ecrase: 1, duration: .12, ease: 'power2.out' }, impact)
      .set(g, { visible: false }, impact + .1);
  }
  tl.to(tache, { scale: 1, duration: 1.05, ease: 'expo.out' }, impact + .02)
    .to(['.intro__ligne', '.intro__compteur'], { autoAlpha: 0, duration: .4 }, impact)
    .set('.intro__fond', { autoAlpha: 0 }, impact + .75)
    .set('.gl', { zIndex: 4 }, impact + .75)
    .to(etat, { k: 2.8, duration: 1.5, ease: 'expo.inOut', onUpdate: dessinerAmande }, impact + .8);
  eventailEntree(tl, impact + 1.05);
  heroEntree(tl, impact + 1.25);
}

function arriveeVoile() {
  lenis?.stop();
  const tl = gsap.timeline({ onComplete: finArrivee });
  voileSortie();
  eventailEntree(tl, .3);
  heroEntree(tl, .35);
}

window.nacrePret = true; // le script a pris la main : le filet de sécurité de index.html se retire
if (reduit) {
  finArrivee();
} else if (doc.classList.contains('arrivee-intro')) {
  introGoutte();
} else {
  arriveeVoile();
}

/* Toute l'interface (sauf l'intro) se recalcule après le chargement des polices */
document.fonts?.ready.then(() => ScrollTrigger.refresh());
let attente;
addEventListener('resize', () => { clearTimeout(attente); attente = setTimeout(() => { mesurer(); suivre(); }, 150); });
