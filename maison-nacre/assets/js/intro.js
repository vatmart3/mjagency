/* ==========================================================================
   L'intro de la goutte — partagée par l'accueil et la réservation
   Une goutte transparente tombe, se teinte de bordeaux, s'écrase ; la tache
   couvre l'écran, puis la page apparaît dans une amande qui s'ouvre.
   ========================================================================== */

/* ---------- L'amande (contour d'ongle), en points ---------- */
function demiLargeur(v) {
  const c = .15, corps = .36;
  if (v < c) return Math.sqrt(1 - ((c - v) / c) ** 2);
  if (v < corps) return 1;
  return Math.cos(((v - corps) / (1 - corps)) * Math.PI / 2) ** .85;
}
const N_AMANDE = 30;
export function pointsAmande(k, cx, cy, lx, ly) {
  const pts = [];
  for (let i = 0; i <= N_AMANDE; i++) { const v = i / N_AMANDE; pts.push([cx + k * demiLargeur(v) * lx, cy + k * (.5 - v) * ly]); }
  for (let i = N_AMANDE; i >= 0; i--) { const v = i / N_AMANDE; pts.push([cx - k * demiLargeur(v) * lx, cy + k * (.5 - v) * ly]); }
  return pts;
}

const GABARIT = `
  <div class="intro__fond"></div>
  <p class="intro__ligne mono"><span>Maison Nacre</span><span>Atelier de prothésie ongulaire</span><span>Sète — 34200</span></p>
  <p class="intro__compteur mono"><span class="intro__nombre">00</span>&nbsp;%</p>
  <svg class="intro__eclat" preserveAspectRatio="none">
    <defs><mask id="masqueAmande" maskUnits="userSpaceOnUse">
      <rect width="100%" height="100%" fill="#fff"/><path class="intro__amande" fill="#000"/>
    </mask></defs>
    <g mask="url(#masqueAmande)"><g class="intro__tache"></g></g>
  </svg>`;

/* L'intro déjà posée dans la page (première visite de l'accueil), sinon une neuve */
function racineIntro(legende) {
  let r = document.querySelector('.intro');
  if (!r) {
    r = document.createElement('div');
    r.className = 'intro est-active';
    r.setAttribute('aria-hidden', 'true');
    r.innerHTML = GABARIT;
    document.body.append(r);
  }
  if (legende) r.querySelector('.intro__ligne span:nth-child(2)').textContent = legende;
  return r;
}

/**
 * Joue la goutte. `onRevele(tl, t)` reçoit la timeline et l'instant où la page
 * commence à apparaître, pour y accrocher les entrées propres à chaque page.
 * Résout quand tout est fini (l'intro est alors retirée du DOM).
 */
export async function jouerGoutte({ gsap, scene = null, legende = '', onRevele = () => {} }) {
  const racine = racineIntro(legende);
  const $ = (s) => racine.querySelector(s);
  const canvas = document.querySelector('.gl');
  const W = innerWidth, H = innerHeight;
  const svg = $('.intro__eclat');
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
  gsap.set([$('.intro__fond'), $('.intro__ligne'), $('.intro__compteur')], { autoAlpha: 1 });

  const amande = $('.intro__amande');
  const etat = { k: 0 };
  const dessinerAmande = () => {
    const p = pointsAmande(etat.k, W / 2, H / 2, H * .3, H);
    amande.setAttribute('d', `M${p.map((q) => q.join(',')).join('L')}Z`);
  };
  dessinerAmande();

  await Promise.race([document.fonts?.ready, new Promise((ok) => setTimeout(ok, 1800))]);

  if (scene && canvas) {
    scene.activer(true);
    canvas.style.zIndex = 95;
  }

  return new Promise((fini) => {
    const tl = gsap.timeline({ onComplete: () => { racine.remove(); fini(); } });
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
      .to([$('.intro__ligne'), $('.intro__compteur')], { autoAlpha: 0, duration: .4 }, impact)
      .set($('.intro__fond'), { autoAlpha: 0 }, impact + .75)
      .add(() => { if (canvas) canvas.style.zIndex = '4'; }, impact + .75)
      .to(etat, { k: 2.8, duration: 1.5, ease: 'expo.inOut', onUpdate: dessinerAmande }, impact + .8);
    onRevele(tl, impact + 1.05);
  });
}
