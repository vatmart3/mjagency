/* ==========================================================================
   Les teintes de Maison Nacre.
   Une seule liste pour le nuancier, l'ongle 3D, les rendus du lookbook et
   le formulaire de réservation : changer un nom ici le change partout.

   matiere : métal (0–1), rugosité (0–1), irisation (0–1)
   peindre : dessine le vernis sur une toile 2D (u en largeur, v de la
             cuticule vers la pointe) ; c'est la texture posée sur l'ongle.
   ========================================================================== */

const NUDE = '#E7C6B4';
const LAIT = '#F7F1EC';
const BORDEAUX = '#6E1F2B';
const OR = '#C9A35B';

/* v de 0 (cuticule) à 1 (pointe) → y de la toile (la pointe est en haut) */
const Y = (v, h) => (1 - v) * h;

function uni(couleur) {
  return (c, w, h) => { c.fillStyle = couleur; c.fillRect(0, 0, w, h); };
}

function degradeLong(c, w, h, stops) {
  const g = c.createLinearGradient(0, h, 0, 0);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}

/* Le « sourire » de la french : la ligne remonte au centre, descend sur les côtés */
function pointe(c, w, h, couleur, base = .70, creux = .1, flou = 3) {
  c.save();
  c.filter = `blur(${flou}px)`;
  c.fillStyle = couleur;
  c.beginPath();
  c.moveTo(-10, -10);
  c.lineTo(w + 10, -10);
  for (let i = 40; i >= 0; i--) {
    const u = i / 40, x = u * w;
    const v = base + creux * (1 - Math.pow(2 * u - 1, 2));
    c.lineTo(x, Y(v, h));
  }
  c.closePath();
  c.fill();
  c.restore();
}

function hasard(graine) {
  let s = graine >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/* Laque : une teinte unie, à peine plus soutenue côté cuticule (épaisseur du gel) */
function laque(couleur, fonce) {
  return (c, w, h) => degradeLong(c, w, h, [[0, fonce || couleur], [.45, couleur], [1, couleur]]);
}

/* Paillettes : un fond et des milliers d'éclats, clairs et sombres */
function paillettes(fond, eclats, graine) {
  return (c, w, h) => {
    c.fillStyle = fond; c.fillRect(0, 0, w, h);
    const r = hasard(graine);
    for (let i = 0; i < 2600; i++) {
      const t = r();
      c.fillStyle = t < .18 ? '#FFFFFF' : t < .6 ? eclats : 'rgba(0,0,0,.35)';
      c.globalAlpha = .45 + r() * .55;
      const s = .6 + r() * 1.5;
      c.fillRect(r() * w, r() * h, s, s);
    }
    c.globalAlpha = 1;
  };
}

/* L'ordre est celui de l'éventail : de la baguette du fond (en haut)
   à celle du premier plan (en bas), comme un nuancier d'atelier. */
const LISTE = [
  { cle: 'chrome', nom: 'Chrome Lune', fini: 'Effet miroir', flacon: '#C9C9C9',
    matiere: { metal: 1, rugo: .05, iris: .15 }, peindre: uni('#E4E4E6') },
  { cle: 'encre', nom: 'Encre de Sète', fini: 'Noir laqué', flacon: '#1B1717',
    matiere: { metal: 0, rugo: .08, iris: .3 }, peindre: uni('#1A1616') },
  { cle: 'bleu', nom: 'Bleu Calanque', fini: 'Bleu de mer', flacon: '#6F8EC4',
    matiere: { metal: 0, rugo: .1, iris: .2 }, peindre: laque('#6A8AC2', '#5776AE') },
  { cle: 'ivoire', nom: 'Ivoire', fini: 'Crème opaque', flacon: '#F0E6CF',
    matiere: { metal: 0, rugo: .12, iris: .3 }, peindre: laque('#EFE4CB', '#E3D5B8') },
  { cle: 'opale', nom: 'Nacre Opale', fini: 'Perle irisée', flacon: '#EFE7E2',
    matiere: { metal: .55, rugo: .14, iris: 1 }, peindre: uni('#F1E9E4') },
  { cle: 'french', nom: 'French Sète', fini: 'French classique', flacon: '#F4EFEA',
    matiere: { metal: 0, rugo: .12, iris: .3 },
    peindre: (c, w, h) => { degradeLong(c, w, h, [[0, '#E8C3B4'], [1, '#F0D6CB']]); pointe(c, w, h, LAIT); } },
  { cle: 'nude', nom: 'Lait de Nacre', fini: 'Crème laiteuse', flacon: '#E9CDBF',
    matiere: { metal: 0, rugo: .16, iris: .45 },
    peindre: (c, w, h) => degradeLong(c, w, h, [[0, '#E3BCA9'], [.5, NUDE], [1, '#EDD3C6']]) },
  { cle: 'sable', nom: 'Sable Doré', fini: 'Beige satiné', flacon: '#C9A783',
    matiere: { metal: .35, rugo: .28, iris: .35 }, peindre: uni('#C7A27C') },
  { cle: 'or', nom: 'Or Pailleté', fini: 'Paillettes or', flacon: '#C9A35B', paillettes: true,
    matiere: { metal: .7, rugo: .3, iris: .2 }, peindre: paillettes('#A9874C', '#E9CF8E', 11) },
  { cle: 'caramel', nom: 'Caramel', fini: 'Brun doux', flacon: '#B07A55',
    matiere: { metal: 0, rugo: .12, iris: .15 }, peindre: laque('#AE7652', '#956140') },
  { cle: 'abricot', nom: 'Abricot', fini: 'Orangé pastel', flacon: '#EE9C72',
    matiere: { metal: 0, rugo: .12, iris: .15 }, peindre: laque('#EC976C', '#DB8257') },
  { cle: 'corail', nom: 'Corail Thau', fini: 'Corail solaire', flacon: '#C9584B',
    matiere: { metal: 0, rugo: .12, iris: .15 }, peindre: laque('#C4503F', '#AE4133') },
  { cle: 'rose-paillettes', nom: 'Rose Champagne', fini: 'Paillettes rosées', flacon: '#C28A93', paillettes: true,
    matiere: { metal: .6, rugo: .3, iris: .4 }, peindre: paillettes('#A9727B', '#EBC3C8', 23) },
  { cle: 'rose', nom: 'Rose Thé', fini: 'Rose poudré', flacon: '#D9A5A0',
    matiere: { metal: 0, rugo: .14, iris: .25 }, peindre: laque('#D49C96', '#C48A85') },
  { cle: 'poudre', nom: 'Rose Poudre', fini: 'Rose dragée', flacon: '#E8BCC6',
    matiere: { metal: 0, rugo: .14, iris: .3 }, peindre: laque('#E6B8C2', '#D8A5B0') },
  { cle: 'lilas', nom: 'Lilas Étoilé', fini: 'Paillettes mauves', flacon: '#8C6BA6', paillettes: true,
    matiere: { metal: .55, rugo: .3, iris: .5 }, peindre: paillettes('#6F5388', '#C7AEE0', 37) },
  { cle: 'vieux-rose', nom: 'Vieux Rose', fini: 'Rose ancien', flacon: '#B5737F',
    matiere: { metal: 0, rugo: .12, iris: .2 }, peindre: laque('#B06D7A', '#9A5B67') },
  { cle: 'taupe', nom: 'Taupe', fini: 'Gris-brun', flacon: '#6B5651',
    matiere: { metal: 0, rugo: .12, iris: .2 }, peindre: laque('#6A5550', '#594541') },
  { cle: 'mauve', nom: 'Mauve Étang', fini: 'Mauve profond', flacon: '#8E5A78',
    matiere: { metal: 0, rugo: .1, iris: .25 }, peindre: laque('#8A5574', '#744562') },
  { cle: 'cerise', nom: 'Cerise', fini: 'Rouge franc', flacon: '#A0142B',
    matiere: { metal: 0, rugo: .1, iris: .15 }, peindre: laque('#A0142B', '#850D22') },
  { cle: 'prune', nom: 'Prune', fini: 'Violet nuit', flacon: '#4E1F3A',
    matiere: { metal: 0, rugo: .1, iris: .25 }, peindre: laque('#4E1F3A', '#3D152D') },
  { cle: 'bordeaux', nom: 'Bordeaux Nuit', fini: 'Rouge profond', flacon: BORDEAUX,
    matiere: { metal: 0, rugo: .1, iris: .2 },
    peindre: (c, w, h) => degradeLong(c, w, h, [[0, '#561520'], [.6, BORDEAUX], [1, '#7A2533']]) },
];

export const TEINTES = LISTE.map((t, i) => ({ ...t, ref: String(i + 1).padStart(2, '0') }));

/* Finitions réservées aux rendus du lookbook et de la carte */
export const RENDUS = {
  babyboomer: { matiere: { metal: 0, rugo: .12, iris: .45 },
    peindre: (c, w, h) => degradeLong(c, w, h, [[0, '#E6BBAA'], [.42, '#EBCBBF'], [.78, '#F6EEE9'], [1, '#FBF8F5']]) },

  'french-bordeaux': { matiere: { metal: 0, rugo: .12, iris: .25 },
    peindre: (c, w, h) => { degradeLong(c, w, h, [[0, '#E5BFAF'], [1, '#EED2C6']]); pointe(c, w, h, BORDEAUX, .84, .07, 1.5); } },

  mariee: { matiere: { metal: .3, rugo: .14, iris: .9 },
    peindre: (c, w, h) => {
      degradeLong(c, w, h, [[0, '#EBCFC4'], [.55, '#F3E6E0'], [1, '#FBF8F5']]);
      const r = hasard(7);
      for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(255,255,255,${.5 + r() * .5})`; c.beginPath(); c.arc(r() * w, Y(.6 + r() * .38, h), 1 + r() * 2.2, 0, 7); c.fill(); }
    } },

  'art-or': { matiere: { metal: .15, rugo: .14, iris: .25 },
    peindre: (c, w, h) => {
      degradeLong(c, w, h, [[0, '#E2BBA8'], [1, '#ECD0C3']]);
      c.strokeStyle = OR; c.lineCap = 'round';
      [[.18, 2.2], [.34, 1.4], [.5, 2.6], [.68, 1.2]].forEach(([d, l], i) => {
        c.lineWidth = l * 1.6;
        c.beginPath();
        c.moveTo(-10, Y(d + .2, h));
        c.bezierCurveTo(w * .3, Y(d + .45, h), w * .7, Y(d + .05 + i * .03, h), w + 10, Y(d + .38, h));
        c.stroke();
      });
      c.fillStyle = OR; c.beginPath(); c.arc(w / 2, Y(.13, h), 7, 0, 7); c.fill();
    } },

  'art-points': { matiere: { metal: 0, rugo: .08, iris: .35 },
    peindre: (c, w, h) => {
      c.fillStyle = '#191515'; c.fillRect(0, 0, w, h);
      const r = hasard(21);
      for (let i = 0; i < 46; i++) {
        const rayon = r() < .15 ? 5 + r() * 4 : 1 + r() * 2.6;
        c.fillStyle = r() < .2 ? '#F5F0EA' : OR;
        c.beginPath(); c.arc(r() * w, r() * h, rayon, 0, 7); c.fill();
      }
    } },

  'art-marbre': { matiere: { metal: 0, rugo: .1, iris: .3 },
    peindre: (c, w, h) => {
      c.fillStyle = '#F4F0EC'; c.fillRect(0, 0, w, h);
      const r = hasard(3);
      c.lineCap = 'round';
      for (let i = 0; i < 9; i++) {
        c.save();
        c.filter = `blur(${i % 3 === 0 ? 3 : .6}px)`;
        c.strokeStyle = i % 4 === 0 ? OR : `rgba(110,104,104,${.25 + r() * .35})`;
        c.lineWidth = i % 3 === 0 ? 10 : 1 + r() * 2;
        c.beginPath();
        let x = r() * w, y = h + 20;
        c.moveTo(x, y);
        while (y > -20) { const nx = x + (r() - .5) * 90, ny = y - 40 - r() * 60; c.quadraticCurveTo((x + nx) / 2 + (r() - .5) * 60, (y + ny) / 2, nx, ny); x = nx; y = ny; }
        c.stroke();
        c.restore();
      }
    } },
};

export function finition(cle) {
  return TEINTES.find(t => t.cle === cle) || RENDUS[cle] || TEINTES[0];
}

export function teinte(cle) {
  return TEINTES.find(t => t.cle === cle);
}
