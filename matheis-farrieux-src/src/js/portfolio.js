/* =========================================================
   Le portfolio : la bague de mise au point.

   Trois commandes synchronisées, une seule vérité (la position de
   défilement) : le défilement de la page (section épinglée), le
   glisser sur la bague (qui fait défiler la page) et les flèches du
   clavier. Inertie au relâchement, puis calage sur la photo la plus
   proche ; chaque photo a un cran où elle reste nette.
   ========================================================= */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BASE, legende } from './donnees.js';
import { MAX, vignette } from './gardees.js';

const lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const borne = (x, a, b) => Math.min(b, Math.max(a, x));

export function creerPortfolio({ photos, grads, gardees, indicateur, defiler }) {
  const N = photos.length;
  const html = document.documentElement;
  const section = document.querySelector('.portfolio');
  const scenePf = section.querySelector('.pf-scene');
  const canvas = document.querySelector('.scene');
  const bague = section.querySelector('.bague');
  const consigne = section.querySelector('.pf-consigne');
  const legendeEl = section.querySelector('.pf-legende');
  const legTitre = section.querySelector('.pf-legende__titre');
  const legMeta = section.querySelector('.pf-legende__meta');
  const bouton = section.querySelector('.declencheur__bouton');
  const boutonTexte = section.querySelector('.declencheur__texte');
  const listeGardees = section.querySelector('.gardees');
  const message = section.querySelector('.pf-scene .pf-message');
  const annonce = section.querySelector('[data-annonce]');
  const obturateur = section.querySelector('.obturateur');
  const contact = document.getElementById('contact');
  const collant = document.querySelector('.collant');
  const bandeau = document.querySelector('.bandeau');

  const mode3d = () => html.classList.contains('mode-3d');

  /* ---------- Géométrie de la page ---------- */
  let geo = { debut: 0, pas: 1, fin: 1, contact: 2 };
  function mesurer() {
    const H = window.innerHeight;
    const debut = section.offsetTop;
    const haut = section.offsetHeight;
    const pas = Math.max(1, (haut - H) / Math.max(1, N - 1));
    geo = { debut, pas, fin: debut + haut - H, contact: Math.max(debut + haut, contact.offsetTop - H * 0.3) };
  }

  /* Position de défilement → mise au point.
     -1 → 0 pendant que la Hero s'en va, 0 → N-1 dans le portfolio
     (avec un cran par photo), puis 0 → 1 « après » jusqu'au contact. */
  function lire(y) {
    if (y < geo.debut) return { p: -1 + y / Math.max(1, geo.debut), f: -1 + y / Math.max(1, geo.debut), post: 0 };
    if (y <= geo.fin) {
      const p = (y - geo.debut) / geo.pas;
      const i = Math.floor(p);
      const t = p - i;
      return { p, f: Math.min(N - 1, i + lisse(0.2, 0.8, t)), post: 0 };
    }
    return { p: N - 1, f: N - 1, post: borne((y - geo.fin) / Math.max(1, geo.contact - geo.fin), 0, 1) };
  }
  const yPhoto = (k) => geo.debut + borne(k, 0, N - 1) * geo.pas;

  /* ---------- Navigation ---------- */
  const proxy = { y: 0 };
  let tween = null;
  function aller(k, duree = 0.75) {
    k = borne(Math.round(k), 0, N - 1);
    if (tween) tween.kill();
    proxy.y = window.scrollY;
    tween = gsap.to(proxy, {
      y: yPhoto(k), duration: duree, ease: 'power3.out',
      onUpdate: () => window.scrollTo(0, proxy.y),
      onComplete: () => { tween = null; },
    });
  }

  /* ---------- Les photos gardées : vignettes et déclencheur ---------- */
  function rendreGardees(liste, evt) {
    let h = '';
    for (let s = 0; s < MAX; s++) {
      const id = liste[s];
      const p = photos.find((x) => x.id === id);
      if (p) {
        const i = photos.indexOf(p);
        h += `<li${evt && evt.type === 'gardee' && evt.id === id ? ' class="entre"' : ''}><button type="button" data-revoir="${i}"><img src="${vignette(p)}" alt="" width="48" height="64"><span class="invisible">Revoir : ${p.titre}</span></button></li>`;
      } else h += '<li class="vide" aria-hidden="true"></li>';
    }
    listeGardees.innerHTML = h;
    majBouton();
  }
  listeGardees.addEventListener('click', (e) => {
    const b = e.target.closest('[data-revoir]');
    if (b) aller(Number(b.dataset.revoir));
  });

  let courante = 0;
  function majBouton() {
    const p = photos[courante];
    const garde = p && gardees.contient(p.id);
    bouton.setAttribute('aria-pressed', garde ? 'true' : 'false');
    bouton.querySelector('.invisible').textContent = garde ? `Retirer « ${p.titre} » des photos gardées` : `Garder « ${p ? p.titre : ''} »`;
    boutonTexte.textContent = garde ? 'Gardée' : 'Garder';
  }

  let minuterie = 0;
  function dire(texte) {
    message.textContent = texte;
    message.classList.add('visible');
    scenePf.classList.add('dit');
    clearTimeout(minuterie);
    minuterie = setTimeout(() => { message.classList.remove('visible'); scenePf.classList.remove('dit'); }, 3200);
  }
  gardees.abonner((liste, evt) => {
    rendreGardees(liste, evt);
    if (!evt || evt.type === 'init') return;
    if (evt.type === 'gardee') dire(evt.premiere ? 'Gardée. Mathéïs saura ce qui vous plaît.' : 'Gardée.');
    else if (evt.type === 'retiree') dire('Retirée.');
    else if (evt.type === 'plein') dire(`${MAX} photos au plus. Retirez-en une pour garder celle-ci.`);
  });

  let scene = null;
  function declencher() {
    const p = photos[courante];
    if (!p) return;
    const res = gardees.basculer(p.id);
    if (res === 'gardee') fermerObturateur();
  }
  bouton.addEventListener('click', declencher);

  function fermerObturateur() {
    const r = scene && scene.rectPhoto(courante);
    if (!r || html.classList.contains('calme')) return;
    Object.assign(obturateur.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
    const rideaux = obturateur.querySelectorAll('span');
    gsap.timeline()
      .to(rideaux, { scaleY: 1, duration: 0.09, ease: 'power2.in' })
      .to(rideaux, { scaleY: 0, duration: 0.16, ease: 'power2.out', delay: 0.07 });
  }

  /* ---------- Repli : la liste (sans WebGL ou animations réduites) ---------- */
  const listeEl = section.querySelector('.pf-liste');
  const messageListe = document.createElement('p');
  messageListe.className = 'pf-message';
  messageListe.setAttribute('role', 'status');
  listeEl.after(messageListe);
  listeEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-garder]');
    if (!b) return;
    const res = gardees.basculer(b.dataset.garder);
    messageListe.textContent = res === 'plein' ? `${MAX} photos au plus. Retirez-en une pour garder celle-ci.`
      : res === 'retiree' ? 'Retirée.' : (gardees.liste().length === 1 ? 'Gardée. Mathéïs saura ce qui vous plaît.' : 'Gardée.');
  });
  gardees.abonner((liste) => {
    listeEl.querySelectorAll('[data-garder]').forEach((b) => {
      const on = liste.includes(b.dataset.garder);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.firstChild.textContent = on ? 'Gardée' : 'Garder';
    });
  });

  /* ---------- Mise en page de la scène ---------- */
  function disposition() {
    const W = window.innerWidth;
    const H = canvas.clientHeight || window.innerHeight;
    const portrait = W <= 760;
    const st = getComputedStyle(document.documentElement);
    const bord = parseFloat(st.getPropertyValue('--bord')) || 24;
    const hautBandeau = parseFloat(st.getPropertyValue('--haut-bandeau')) || 72;
    let libre, visible, pas;
    if (!portrait) {
      visible = Math.round(borne(W * 0.17, 190, 270));
      scenePf.style.setProperty('--bague-l', `${visible}px`);
      libre = { x: 0, y: hautBandeau + 44, w: W - visible - 24, h: H - (hautBandeau + 44) - 124 };
      pas = 64;
    } else {
      visible = H < 720 ? 104 : 120;
      scenePf.style.setProperty('--bague-h', `${visible}px`);
      const haut = hautBandeau + 58;
      libre = { x: 12, y: haut, w: W - 24, h: H - visible - 80 - haut };
      pas = 52;
    }
    return { W, H, portrait, libre, bague: { visible }, pas, bord };
  }

  /* ---------- La boucle : défilement → scène, légende, indicateur ---------- */
  let fAff = -1;
  let premierGeste = false;
  let derniereLegende = -2;
  let souris = { x: 0, y: 0 }, sourisCible = { x: 0, y: 0 };
  let dernierT = performance.now();
  let stopAnnonce = 0;

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    sourisCible = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
  }, { passive: true });

  function cacherConsigne() {
    if (premierGeste) return;
    premierGeste = true;
    consigne.classList.add('partie');
    scenePf.classList.add('geste');
  }

  function tic(t) {
    requestAnimationFrame(tic);
    const dt = Math.min(0.05, (t - dernierT) / 1000);
    dernierT = t;
    const y = window.scrollY;
    const { f, post } = lire(y);
    const H = window.innerHeight;

    // Le bandeau prend un fond dès qu'il passe sur du texte
    const finScene = section.getBoundingClientRect().bottom;
    bandeau.classList.toggle('plein', mode3d() ? finScene < bandeau.offsetHeight + 1 : y > 40);
    if (!mode3d()) {
      indicateur(f, post);
      majCollant(false);
      return;
    }
    fAff += (f - fAff) * (1 - Math.exp(-dt * 11));
    if (Math.abs(f - fAff) < 0.0005) fAff = f;
    indicateur(post > 0 ? f : fAff, post);

    const haut = scenePf.getBoundingClientRect().top;
    const actif = haut < H * 0.5 && haut > -H * 0.5;
    majCollant(actif);

    if (f > 0.35) cacherConsigne();

    souris.x += (sourisCible.x - souris.x) * (1 - Math.exp(-dt * 3));
    souris.y += (sourisCible.y - souris.y) * (1 - Math.exp(-dt * 3));

    if (scene) {
      const e = scene.etat;
      e.f = fAff;
      e.souris = souris;
      e.decalageBague = Math.max(0, haut);
      e.decalageScene = Math.max(0, -haut);
      e.actif = haut > -H * 1.05;
    }

    // Légende : la photo nette, et seulement elle
    const i = Math.round(fAff);
    const nette = fAff > -0.25 && Math.abs(fAff - i) < 0.14 ? i : -1;
    if (nette !== derniereLegende) {
      derniereLegende = nette;
      if (nette >= 0) {
        const p = photos[nette];
        legTitre.textContent = p.titre;
        legMeta.textContent = legende(p);
        legendeEl.classList.remove('change');
        void legendeEl.offsetWidth;
        legendeEl.classList.add('change');
        legendeEl.style.visibility = 'visible';
        courante = nette;
        majBouton();
        bague.setAttribute('aria-valuenow', String(nette + 1));
        bague.setAttribute('aria-valuetext', `Photo ${nette + 1} sur ${N} : ${p.titre}. ${p.alt} ${legende(p)}.`);
        clearTimeout(stopAnnonce);
        if (section.contains(document.activeElement)) {
          stopAnnonce = setTimeout(() => { annonce.textContent = `${p.titre}. ${p.alt}`; }, 500);
        }
      } else {
        legendeEl.style.visibility = 'hidden';
      }
    }
    const bloque = nette < 0;
    bouton.disabled = bloque;
  }

  function majCollant(actifPf) {
    if (!collant) return;
    const r = contact.getBoundingClientRect();
    const dansContact = r.top < window.innerHeight * 0.85 && r.bottom > 0;
    collant.classList.toggle('cache', actifPf || dansContact);
  }

  /* ---------- Glisser sur la bague, avec inertie ---------- */
  let glisse = null;
  bague.addEventListener('pointerdown', (e) => {
    if (!mode3d() || !scene) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    bague.setPointerCapture(e.pointerId);
    if (tween) { tween.kill(); tween = null; }
    const d = scene.dispo;
    glisse = { id: e.pointerId, x: e.clientX, y: e.clientY, y0: window.scrollY, hist: [{ t: performance.now(), v: d.portrait ? e.clientX : e.clientY }], portrait: d.portrait, arc: d.pas };
    cacherConsigne();
  });
  bague.addEventListener('pointermove', (e) => {
    if (!glisse || e.pointerId !== glisse.id) return;
    const v = glisse.portrait ? e.clientX : e.clientY;
    const delta = v - (glisse.portrait ? glisse.x : glisse.y);
    const y = glisse.y0 - (delta / glisse.arc) * geo.pas;
    window.scrollTo(0, borne(y, geo.debut, geo.fin));
    glisse.hist.push({ t: performance.now(), v });
    if (glisse.hist.length > 6) glisse.hist.shift();
  });
  const lacher = (e) => {
    if (!glisse || e.pointerId !== glisse.id) return;
    const h = glisse.hist;
    const a = h[0], b = h[h.length - 1];
    const vitesse = b.t - a.t > 0 && performance.now() - b.t < 90 ? (b.v - a.v) / (b.t - a.t) : 0; // px/ms
    const p = (window.scrollY - geo.debut) / geo.pas;
    const elan = (-vitesse * 260) / glisse.arc;
    glisse = null;
    aller(Math.round(borne(p + elan, 0, N - 1)), 0.6 + Math.min(0.4, Math.abs(elan) * 0.1));
  };
  bague.addEventListener('pointerup', lacher);
  bague.addEventListener('pointercancel', lacher);

  /* ---------- Clavier ---------- */
  function touche(e, global) {
    if (!mode3d() || e.altKey || e.ctrlKey || e.metaKey) return;
    const haut = scenePf.getBoundingClientRect().top;
    if (global && Math.abs(haut) > 2) return;
    const p = Math.round((window.scrollY - geo.debut) / geo.pas);
    let k = null;
    if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key)) k = p + 1;
    else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) k = p - 1;
    else if (!global && e.key === 'Home') k = 0;
    else if (!global && e.key === 'End') k = N - 1;
    if (k === null) return;
    if (global && (k < 0 || k > N - 1)) return; // on laisse la page défiler hors du portfolio
    e.preventDefault();
    cacherConsigne();
    aller(k);
  }
  bague.addEventListener('keydown', (e) => { e.stopPropagation(); touche(e, false); });
  document.addEventListener('keydown', (e) => {
    const t = e.target;
    if (t && (t.closest('input, select, textarea, [contenteditable]'))) return;
    touche(e, true);
  });

  /* ---------- Calage après un défilement libre ---------- */
  let calage = null;
  function installerCalage() {
    if (calage) calage.kill();
    calage = ScrollTrigger.create({
      trigger: section, start: 'top top', end: 'bottom bottom',
      snap: {
        snapTo: (v) => (glisse || tween ? v : Math.round(v * (N - 1)) / (N - 1)),
        duration: { min: 0.25, max: 0.7 }, delay: 0.12, ease: 'power2.inOut', inertia: false,
      },
    });
  }

  /* ---------- Démarrage ---------- */
  function basculerListe() {
    html.classList.remove('mode-3d');
    html.classList.add('mode-liste');
    if (calage) { calage.kill(); calage = null; }
    if (scene) { scene.detruire(); scene = null; }
    ScrollTrigger.refresh();
    mesurer();
  }

  async function demarrer3d() {
    let creerScene;
    try {
      ({ creerScene } = await import('./scene.js'));
      scene = await creerScene({ canvas, photos, base: BASE, graduations: grads });
    } catch (err) {
      console.warn('Scène 3D indisponible, liste de photos à la place.', err);
      basculerListe();
      return;
    }
    const surRedim = () => { mesurer(); scene.redimensionner(disposition()); };
    surRedim();
    let largeur = window.innerWidth;
    window.addEventListener('resize', () => {
      // Sur téléphone, la barre d'adresse qui se replie ne doit pas tout
      // recalculer : seule la largeur compte.
      if (window.innerWidth === largeur && window.innerWidth <= 760) { mesurer(); return; }
      largeur = window.innerWidth;
      surRedim();
    });
    installerCalage();
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); basculerListe(); });
  }

  mesurer();
  window.addEventListener('resize', mesurer);
  window.addEventListener('load', mesurer);
  if (mode3d()) {
    // La 3D arrive après l'affichage du titre.
    const go = () => demarrer3d();
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 400 }); else setTimeout(go, 60);
  }
  requestAnimationFrame(tic);

  // Passer le portfolio : un saut doux vers la suite
  section.querySelector('.pf-passer').addEventListener('click', (e) => {
    e.preventDefault();
    defiler(document.getElementById('prestations'), { instantane: true });
  });

  return { mesurer, lire };
}
