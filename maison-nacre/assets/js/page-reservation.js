/* reservation.html : la goutte, puis le parcours de réservation */
import { jouerGoutte } from './intro.js';
import { monterReservation } from './reservation.js';

const { gsap } = window;
const reduit = document.documentElement.classList.contains('mouvement-reduit');
const racine = document.querySelector('[data-resa]');

// mêmes réglages que l'accueil (app.js → NACRE)
const config = { whatsapp: '33600000000', code: 'NACRE10', note: '4,9' };

let scene = null;
if (!reduit) {
  try {
    const { creerScene } = await import('./scene.js');
    scene = creerScene(document.querySelector('.gl'), { leger: innerWidth < 900 });
  } catch (e) {
    document.querySelector('.gl')?.remove();
  }
}

racine.style.visibility = 'hidden';
const montage = monterReservation(racine, { gsap, reduit, config });
window.nacrePret = true;

if (reduit || !gsap) {
  racine.style.visibility = '';
} else {
  await jouerGoutte({
    gsap, scene, legende: 'Prise de rendez-vous',
    onRevele: (tl, t) => {
      tl.add(() => { racine.style.visibility = ''; }, t - .3)
        .from('.resa__tete > *, .resa__progression', { y: 40, autoAlpha: 0, stagger: .08, duration: 1.2, ease: 'expo.out' }, t + .1);
    },
  });
  scene?.activer(false);
  document.querySelector('.gl')?.remove();
}
await montage;
