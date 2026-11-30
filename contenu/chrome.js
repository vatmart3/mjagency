/* =========================================================
   MJ AGENCY — En-tête, menu mobile et pied de page

   Une seule source pour toutes les pages, écrites à la main comme
   générées. build-locales.js s'en sert pour ce qu'il génère, et
   recolle les mêmes blocs dans index, work, studio, contact et
   offre-noel : impossible qu'une page ait un menu en retard.

   Les liens sont racine-relatifs (« /tarifs.html » et non
   « tarifs.html ») parce que les guides vivent dans un sous-dossier.
   Un lien relatif y pointerait vers /guides/tarifs.html.
   ========================================================= */
'use strict';

const { SERVICES } = require('./services');
const { SECTEURS } = require('./secteurs');
const { GUIDES } = require('./guides');

const MJFORM = 'https://mjform-zeta.vercel.app';
const MAIL = 'mjagency.officiel@gmail.com';
const TEL_AFF = '06 11 71 83 68';
const TEL_URI = '+33611718368';

/* ---------- En-tête ----------
   Le sous-menu « Services » est un vrai bouton avec aria-expanded, pas
   un survol seul : au clavier et au doigt, le survol n'existe pas. Le
   CSS l'ouvre aussi au survol sur les appareils qui en ont un. */
function nav(actif = '') {
  const lien = (href, texte, cle) =>
    `<a href="${href}"${actif === cle ? ' class="active" aria-current="page"' : ''}>${texte}</a>`;

  const sousServices = SERVICES
    .map(s => `      <li><a href="/${s.slug}.html">${s.lienNav}</a></li>`)
    .join('\n');

  return `<header class="nav">
  <a href="/index.html" class="nav__logo"><span class="dot"></span> MJ <em>Agency</em></a>
  <nav class="nav__links" aria-label="Navigation principale">
    ${lien('/work.html', 'Réalisations', 'work')}
    <div class="nav__sous">
      <button type="button" class="nav__sous-b" aria-expanded="false" aria-controls="menu-services">
        Services <span class="nav__chev" aria-hidden="true"></span>
      </button>
      <ul class="nav__sous-l" id="menu-services">
${sousServices}
        <li class="nav__sous-sep"><a href="/zone-intervention.html">Zone d’intervention</a></li>
      </ul>
    </div>
    ${lien('/tarifs.html', 'Tarifs', 'tarifs')}
    ${lien('/studio.html', 'Le studio', 'studio')}
    ${lien('/contact.html', 'Contact', 'contact')}
  </nav>
  <a href="/contact.html" class="nav__cta" data-magnetic="0.3">Audit gratuit <span class="arw arw--droite" aria-hidden="true"></span></a>
  <button class="nav__burger" aria-label="Ouvrir le menu" aria-expanded="false"><span></span><span></span><span></span></button>
</header>`;
}

/* ---------- Menu mobile ----------
   Pas de déroulant ici : sur un écran étroit, une liste à plat demande
   un geste de moins qu'un sous-menu à ouvrir. */
function menuMobile() {
  const services = SERVICES
    .map(s => `    <a href="/${s.slug}.html" class="mobile-menu__s">${s.lienNav}</a>`)
    .join('\n');

  return `<nav class="mobile-menu" aria-label="Menu mobile">
  <a href="/work.html"><small>01</small>Réalisations</a>
  <a href="/tarifs.html"><small>02</small>Tarifs</a>
  <div class="mobile-menu__groupe">
    <span class="mobile-menu__t"><small>03</small>Services</span>
${services}
  </div>
  <a href="/zone-intervention.html"><small>04</small>Zone d’intervention</a>
  <a href="/studio.html"><small>05</small>Le studio</a>
  <a href="/contact.html"><small>06</small>Contact</a>
  <a href="/contact.html" class="btn btn--glow mobile-menu__cta">Parlons de votre projet <span class="arw" aria-hidden="true"></span></a>
</nav>`;
}

/* ---------- Pied de page ----------
   Quatre colonnes de liens plus les coordonnées. Les villes listées sont
   les neuf de niveau 1 : une colonne de trente-deux liens ne serait lue
   par personne et diluerait le maillage. */
function pied(villes) {
  const n1 = villes.filter(v => v.niveau === 1);

  const col = (titre, liens) =>
    `    <div class="footer__col">
      <h2>${titre}</h2>
${liens.map(([h, t]) => h.startsWith('http')
      ? `      <a href="${h}" target="_blank" rel="noopener">${t}</a>`
      : `      <a href="${h}">${t}</a>`).join('\n')}
    </div>`;

  return `<footer class="footer container">
  <div class="footer__big reveal"><a href="/contact.html" data-cursor="Écrire">Parlons-en <span class="arw" aria-hidden="true"></span></a></div>

  <div class="footer__cols">
    <div class="footer__col">
      <h2>MJ Agency</h2>
      <p>Agence web et studio créatif à Sète. Sites internet sur mesure, identité de marque et design pour les commerçants et artisans de l’Hérault.</p>
      <address class="nap">
        <span class="nap__line">34200 Sète, Hérault</span>
        <a href="tel:${TEL_URI}">${TEL_AFF}</a>
        <a href="mailto:${MAIL}">${MAIL}</a>
        <span class="nap__line">Lun — Ven · 9 h à 18 h</span>
      </address>
    </div>
${col('Services', SERVICES.map(s => [`/${s.slug}.html`, s.lienNav]))}
${col('Secteurs', SECTEURS.map(s => [`/${s.slug}.html`, s.lienPied]))}
${col('Villes', n1.map(v => [`/${v.slug}.html`, v.villeCourt || v.ville]))}
${col('Ressources', [
    ['/guides/index.html', 'Guides'],
    ['/tarifs.html', 'Tarifs'],
    ['/outils-commercants.html', 'Outils commerçants'],
    ['/zone-intervention.html', 'Zone d’intervention'],
    [MJFORM, 'Formations IA — MJ FORM']
  ])}
  </div>

  <div class="footer__bottom">
    <span>© 2026 MJ Agency — Sète, Hérault</span>
    <span class="footer__legal">
      <a href="/mentions-legales.html">Mentions légales</a>
      <a href="/confidentialite.html">Confidentialité</a>
    </span>
  </div>
</footer>`;
}

module.exports = { nav, menuMobile, pied, MJFORM, MAIL, TEL_AFF, TEL_URI };
