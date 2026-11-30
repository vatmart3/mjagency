/* =========================================================
   MJ AGENCY — Générateur des pages locales, services et guides

   Une seule source pour tout ce qui se répète : l'en-tête, le menu
   mobile, le pied de page, la tête HTML, l'amorce du thème de Noël et
   le plan du site. Les textes vivent dans contenu/.

   Ce fichier produit :
     — 32 pages villes          creation-site-internet-<ville>.html
     — 6  pages secteurs        agence-web-<secteur>.html
     — 1  page zone             zone-intervention.html
     — 6  pages services        <service>.html
     — 1  sommaire des guides   guides/index.html
     — 3  guides                guides/<slug>.html
     — 1  page tarifs           tarifs.html
     — 1  page outils           outils-commercants.html
     — 1  page 404              404.html
     — 2  pages légales         mentions-legales.html, confidentialite.html
     — le plan du site          sitemap.xml

   Et il recolle l'en-tête, le menu et le pied dans les pages écrites à
   la main : index, work, studio, contact, offre-noel. Aucune page ne
   peut donc avoir un menu en retard sur les autres.

   Usage : node build-locales.js
   ========================================================= */
'use strict';

const fs = require('fs');
const path = require('path');

const { OFFRES, OPTIONS, SUR_MESURE, REASSURANCE } = require('./contenu/offres');
const { SECTEURS } = require('./contenu/secteurs');
const { VILLES_THAU } = require('./contenu/villes-thau');
const { VILLES_MONTPELLIER } = require('./contenu/villes-montpellier');
const { VILLES_OUEST_EST } = require('./contenu/villes-ouest-est');
const { SERVICES, ETAPES_BASE } = require('./contenu/services');
const { GUIDES } = require('./contenu/guides');
const chrome = require('./contenu/chrome');
const legal = require('./contenu/legal');

const SITE = legal.SITE;
const TEL_AFF = legal.TEL_AFF;
const TEL_URI = legal.TEL_URI;
const MAIL = legal.MAIL;

const VILLES = [...VILLES_THAU, ...VILLES_MONTPELLIER, ...VILLES_OUEST_EST];

const parSlug = Object.fromEntries(VILLES.map(v => [v.slug, v]));
const secteurParCle = Object.fromEntries(SECTEURS.map(s => [s.cle, s]));
const serviceParSlug = Object.fromEntries(SERVICES.map(s => [s.slug, s]));
const offreParCle = Object.fromEntries(OFFRES.map(o => [o.cle, o]));
const optionParCle = Object.fromEntries(OPTIONS.map(o => [o.cle, o]));

const NAV = chrome.nav();
const MENU = chrome.menuMobile();
const PIED = chrome.pied(VILLES);

const nom = v => v.villeCourt || v.ville;
const brut = t => String(t).replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');

/* Un prix absent s'affiche « sur devis » — c'est vrai, et c'est tout ce
   qu'on peut dire honnêtement tant que le tarif n'est pas arrêté. On
   n'invente pas un chiffre, et on n'affiche pas non plus un avertissement
   jaune au visiteur sur une page dont l'argument est justement la clarté
   des prix. Le rappel reste dans le source, en commentaire HTML, et dans
   contenu/offres.js. */
function prixTexte(o) {
  if (o.prixTexte) return o.prixTexte;
  if (o.prix == null) {
    return `sur devis<!-- TODO : prix à renseigner dans contenu/offres.js -->`;
  }
  return `à partir de ${euros(o.prix)} €${o.unite || ''}`;
}
const prixConnu = o => o.prix != null;

/* 1490 s'écrit « 1 490 » en français. L'espace est insécable, sinon le
   millier peut passer à la ligne tout seul. */
const euros = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');

/* =========================================================
   LES MARQUES DES OFFRES

   Un petit dessin par offre, tracé à la main en SVG. Ce ne sont pas des
   icônes de bibliothèque : une icône générique par carte est exactement
   le réflexe qu'on cherche à éviter, et elle ne dit rien.

   Chacune dessine la STRUCTURE de ce qu'on achète, pas une métaphore :
     Essentiel  — une page, une seule, avec son bandeau.
     Vitrine    — plusieurs pages empilées, celle de devant en avant.
     Boutique   — une grille de produits, dont un en avant.
     Abonnement — des mensualités, et la dernière qui vous revient.

   Deux épaisseurs, deux couleurs, rien d'autre : l'encre pour la
   structure, le bleu pour ce qui compte dans chaque offre.
   ========================================================= */
const MARQUES = {
  essentiel: `<svg class="offre__m" viewBox="0 0 32 32" aria-hidden="true" fill="none">
      <rect x="7.5" y="3.5" width="17" height="25" rx="2.5" stroke="currentColor" stroke-width="1.5"/>
      <rect x="10.5" y="7" width="11" height="4.5" rx="1" fill="var(--blue)"/>
      <path d="M10.5 16h11M10.5 20.5h7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" opacity=".45"/>
    </svg>`,
  vitrine: `<svg class="offre__m" viewBox="0 0 32 32" aria-hidden="true" fill="none">
      <rect x="12.5" y="2.5" width="16" height="22" rx="2.5" stroke="currentColor" stroke-width="1.3" opacity=".3"/>
      <rect x="9.5" y="5" width="16" height="22" rx="2.5" stroke="currentColor" stroke-width="1.3" opacity=".55"/>
      <rect x="3.5" y="7.5" width="17" height="21" rx="2.5" stroke="currentColor" stroke-width="1.5" fill="var(--white)"/>
      <rect x="6.5" y="10.5" width="11" height="4" rx="1" fill="var(--blue)"/>
      <path d="M6.5 18h11M6.5 21.5h7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" opacity=".45"/>
    </svg>`,
  boutique: `<svg class="offre__m" viewBox="0 0 32 32" aria-hidden="true" fill="none">
      <rect x="3.5" y="6.5" width="11" height="9" rx="1.5" stroke="currentColor" stroke-width="1.5"/>
      <rect x="17.5" y="6.5" width="11" height="9" rx="1.5" fill="var(--blue)"/>
      <rect x="3.5" y="18.5" width="11" height="9" rx="1.5" stroke="currentColor" stroke-width="1.5"/>
      <rect x="17.5" y="18.5" width="11" height="9" rx="1.5" stroke="currentColor" stroke-width="1.5"/>
    </svg>`,
  abonnement: `<svg class="offre__m" viewBox="0 0 32 32" aria-hidden="true" fill="none">
      <path d="M4 25.5v-7M9.2 25.5v-10M14.4 25.5v-7M19.6 25.5v-10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".4"/>
      <path d="M26 25.5V6.5" stroke="var(--blue)" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="26" cy="3.6" r="2.1" fill="var(--blue)"/>
    </svg>`
};

/* =========================================================
   UNE CARTE D'OFFRE

   Trois endroits affichaient la même carte : l'accueil, tarifs.html et le
   bloc repris sur les villes et les services. Trois copies du même HTML,
   donc trois occasions de les laisser dériver. Une seule fonction, et les
   trois appels ne diffèrent plus que par ce qu'ils montrent.

   Le bloc du prix est composé, pas juste grossi : « à partir de » passe
   AU-DESSUS du chiffre, pour que l'œil lise l'étiquette avant le nombre et
   non l'inverse, et l'euro est surélevé comme dans une vraie composition
   typographique. Les chiffres sont en chasse fixe (tabular-nums) : sans ça,
   690, 1 490 et 2 990 ne s'alignent pas d'une carte à l'autre.
   ========================================================= */
function blocTarif(o) {
  if (!prixConnu(o)) {
    return `        <p class="offre__prix offre__prix--devis">${prixTexte(o)}</p>`;
  }
  const cadence = o.unite ? 'par mois, sans frais de démarrage' : 'ou en 2 ou 3 fois, sans frais';
  return `        <span class="offre__amorce">à partir de</span>
        <p class="offre__prix"><span class="offre__chiffre">${euros(o.prix)}</span><span class="offre__devise">€</span></p>
        <span class="offre__cadence">${cadence}</span>`;
}

/* La coche des listes : un tracé, pas un caractère. « ✓ » et « ★ » ne
   sont pas dans le sous-ensemble latin des deux polices du site. */
const COCHE = `<svg class="coche" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8.4 6.2 11.6 13 4.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* =========================================================
   UNE CARTE D'OFFRE

   L'ordre est celui d'une décision d'achat, pas celui d'un catalogue :
   à qui c'est destiné, combien ça coûte, ce que ça vous RAPPORTE, ce
   qu'il y a dedans, quand c'est en ligne, et comment on démarre.

   La carte du milieu est mise en avant — plus haute, en fond forêt,
   avec son badge. Le badge annonce l'offre la plus souscrite : c'est
   une affirmation sur le comportement des clients, donc une affirmation
   vérifiable, et elle a été confirmée avant d'être écrite.
   ========================================================= */
function carteOffre(o, opt = {}) {
  const classes = ['offre'];
  if (o.unite) classes.push('offre--mensuel');
  if (opt.mise === o.cle || opt.phare === o.cle) classes.push('offre--phare');

  const id = opt.id ? ` id="${o.cle}"` : '';
  const phare = opt.phare === o.cle;

  const badge = phare
    ? `\n        <span class="offre__badge badge badge--violet">Le plus choisi</span>`
    : '';

  const resultat = o.resultat
    ? `\n        <p class="offre__resultat">${o.resultat}</p>`
    : '';

  const inclus = opt.inclus
    ? `\n        <ul class="offre__liste">\n${o.inclus.slice(0, opt.inclus).map(i => `          <li>${COCHE}<span>${i}</span></li>`).join('\n')}\n        </ul>`
    : '';

  const delai = opt.inclus
    ? `\n        <p class="offre__delai">${o.delaiCourt || `Délai : ${o.delai}`}</p>`
    : '';

  const action = opt.inclus
    ? `<a href="/contact.html?offre=${encodeURIComponent(o.nom)}" class="btn ${phare ? 'btn--glow' : ''}">Obtenir mon devis${phare ? ' <span class="arw arw--droite" aria-hidden="true"></span>' : ''}</a>
        <p class="offre__rassure">Sans engagement · Réponse sous 24&nbsp;h</p>`
    : `<a href="/tarifs.html#${o.cle}" class="link-t">Ce qui est compris <span class="arw" aria-hidden="true"></span></a>`;

  return `      <div class="${classes.join(' ')}"${id}>${badge}
        <div class="offre__tete">
          <span class="offre__sceau" aria-hidden="true">${MARQUES[o.cle] || ''}</span>
          <span class="offre__nom">${o.nom}</span>
        </div>
        <p class="offre__pour">${o.pour}</p>
        <div class="offre__tarif">
${blocTarif(o)}
        </div>${resultat}${inclus}${delai}
        ${action}
      </div>`;
}

/* =========================================================
   LA TÊTE HTML, COMMUNE À TOUTES LES PAGES GÉNÉRÉES
   ========================================================= */
const AMORCE_NOEL = `
<!-- AMORCE DU THÈME DE NOËL ===============================================
     Décide, avant le premier pixel, si la saison est ouverte. Hors période
     ce bloc ne fait rien et aucun fichier du thème n'est téléchargé : le
     site est alors strictement identique à sa version normale.

     ?theme=normal  force le site normal.   ?theme=noel  force le thème.
     Les dates vivent dans assets/js/noel-config.js ; elles sont redites ici
     parce que ce test doit tomber AVANT le chargement de la config.
     ====================================================================== -->
<script>
(function(){
  try{
    var q = new URLSearchParams(location.search).get('theme');
    if (q === 'normal') return;
    var on = (q === 'noel');
    if (!on) {
      var p = new Intl.DateTimeFormat('fr-FR', { timeZone:'Europe/Paris',
                month:'2-digit', day:'2-digit' })
              .formatToParts(new Date())
              .reduce(function(a,x){ a[x.type]=x.value; return a; }, {});
      var m = +p.month, j = +p.day;
      on = (m === 12 && j >= 1) || (m === 1 && j <= 6);   /* 1er déc. → 6 janv. */
    }
    if (!on) return;
    var r = document.documentElement;
    r.className = (r.className ? r.className + ' ' : '') + 'theme-noel';
    var l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = '/assets/css/noel.css';
    document.head.appendChild(l);
    ['/assets/js/noel-config.js','/assets/js/noel.js'].forEach(function(s){
      var e = document.createElement('script');
      e.src = s; e.async = false; document.head.appendChild(e);
    });
    var f = document.querySelector('link[rel="icon"]');
    if (f) f.href = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' fill='%23FFFFFF'/%3E%3Cg fill='none' stroke='%230071E3' stroke-width='1.9' stroke-linecap='round'%3E%3Cpath d='M12 2.6v18.8M3.9 7.3l16.2 9.4M20.1 7.3 3.9 16.7'/%3E%3Cpath d='M12 6.6 9.9 4.5M12 6.6l2.1-2.1M12 17.4l-2.1 2.1M12 17.4l2.1 2.1'/%3E%3C/g%3E%3C/svg%3E";
    var t = document.querySelector('meta[name="theme-color"]');
    if (t) t.content = '#0071E3';
  } catch (e) { /* le site normal reste la valeur sûre */ }
})();
</script>
<noscript><style>
  .reveal,.rs>*{opacity:1!important;transform:none!important}
  .masque>span,.hero__title .line>span{transform:none!important}
</style></noscript>`;

const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23FFFFFF'/%3E%3Ctext x='50' y='68' font-family='Arial' font-weight='700' font-size='54' fill='%230D0D0F' text-anchor='middle'%3EMJ%3C/text%3E%3C/svg%3E";

function tete({ url, titre, desc, geo, placename, ld = [] }) {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<title>${titre}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow, max-image-preview:large">${geo ? `
<meta name="geo.region" content="FR-34">
<meta name="geo.placename" content="${placename}">
<meta name="geo.position" content="${geo[0]};${geo[1]}">` : ''}
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="MJ Agency">
<meta property="og:title" content="${titre}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/img/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FFFFFF">
<meta name="color-scheme" content="light">
<link rel="icon" href="${FAVICON}">
<link rel="preload" href="/assets/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/poppins-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/style.css">
${AMORCE_NOEL}
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
</head>
<body>

${NAV}

${MENU}
`;
}

const PIEDS_DE_PAGE = `
${PIED}

<script src="/assets/js/main.js" defer></script>
</body>
</html>
`;

/* ---------- Fragments réutilisés ---------- */
function faqLd(faq) {
  return {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: faq.map(([q, a]) => ({
      '@type': 'Question', name: brut(q),
      acceptedAnswer: { '@type': 'Answer', text: brut(a) }
    }))
  };
}
function crumbLd(items) {
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map(([n, u], i) => ({
      '@type': 'ListItem', position: i + 1, name: n, item: u
    }))
  };
}
/* Le fil visible et le JSON-LD partent de la même liste : impossible
   qu'ils racontent deux chemins différents. Le dernier maillon n'est
   pas un lien — on y est déjà. */
function filAriane(items) {
  return `    <ul class="fil reveal" aria-label="Fil d’Ariane">
${items.map(([n, u], i) => i === items.length - 1
    ? `      <li><span aria-current="page">${n}</span></li>`
    : `      <li><a href="${u}">${n}</a></li>`).join('\n')}
    </ul>`;
}

function blocFaq(faq, titre = 'Questions fréquentes', sousTitre = '') {
  return `  <section class="container pad-y sep" id="questions">
    <div class="sec-head reveal">
      <span class="eyebrow">${titre}</span>
      ${sousTitre ? `<h2 class="h2">${sousTitre}</h2>` : ''}
    </div>
    <div class="faq reveal">
${faq.map(([q, a]) => `      <details class="faq__item">
        <summary class="faq__q"><h3>${q}</h3></summary>
        <p class="faq__a">${a}</p>
      </details>`).join('\n')}
    </div>
  </section>`;
}
function bandeAppel(titre = 'Un projet&nbsp;?<br>Parlons-en.') {
  return `  <section class="container pad-y--serre sep">
    <div class="cta-band reveal">
      <span class="eyebrow">Devis gratuit · Réponse sous 24 h</span>
      <h2 class="h2">${titre}</h2>
      <div class="hero__actions">
        <a href="/contact.html" class="btn btn--glow">Demander un devis <span class="arw" aria-hidden="true"></span></a>
        <a href="tel:${TEL_URI}" class="link-t">${TEL_AFF}</a>
      </div>
    </div>
  </section>`;
}

/* Le bloc « nos offres », repris sur les pages villes et services. */
function blocOffres(mise = null) {
  const cartes = OFFRES.map(o => carteOffre(o, { mise })).join('\n');

  return `  <section class="container pad-y sep" id="offres">
    <div class="sec-head reveal">
      <span class="eyebrow">Nos offres</span>
      <h2 class="h2">Un prix annoncé<br>avant de commencer.</h2>
      <p class="lead">Et qui ne bouge plus ensuite. Paiement en deux ou trois fois si vous préférez.</p>
    </div>
    <div class="prix reveal">
${cartes}
    </div>
    <p class="zone__note reveal" style="text-align:center;margin-top:var(--s4)">
      <a href="/tarifs.html" class="link-t">Voir tous les tarifs <span class="arw" aria-hidden="true"></span></a>
    </p>
  </section>`;
}

/* Le bloc preuve : il renvoie vers l'étude de cas. */
function blocPreuve() {
  return `  <section class="container pad-y sep">
    <div class="preuve">
      <div class="reveal">
        <span class="eyebrow">Une réalisation</span>
        <h2 class="h2 mt-m">Couvreur<br>Proximité 34</h2>
        <p class="lead mt-m">Couvreur zingueur à Frontignan. Plus de trente pages, onze services, quatorze communes. En ligne depuis novembre 2026, et 5,0 sur 5 pour 15 avis clients.</p>
        <a href="/realisation-couvreur-proximite-34.html" class="btn mt-m">Voir l’étude de cas <span class="arw" aria-hidden="true"></span></a>
      </div>
      <div class="figure reveal" style="aspect-ratio:16/10">
        <picture>
          <source srcset="/assets/img/couvreur-bureau.avif" type="image/avif">
          <img src="/assets/img/couvreur-bureau.webp" width="1400" height="875" loading="lazy" decoding="async"
               alt="Page d’accueil du site Couvreur Proximité 34, couvreur zingueur à Frontignan">
        </picture>
      </div>
    </div>
  </section>`;
}

/* =========================================================
   PAGES VILLES
   ========================================================= */
function pageVille(v) {
  const url = `${SITE}/${v.slug}`;
  const court = nom(v);
  const sect = secteurParCle[v.secteur];
  const voisines = (v.voisines || []).map(s => parSlug[s]).filter(Boolean);
  const services = (v.services || []).map(s => serviceParSlug[s]).filter(Boolean);

  const serviceLd = {
    '@context': 'https://schema.org', '@type': 'Service',
    serviceType: 'Création de site internet',
    provider: { '@type': 'ProfessionalService', name: 'MJ Agency', '@id': `${SITE}/#agence` },
    areaServed: { '@type': 'City', name: court, address: { '@type': 'PostalAddress', addressRegion: 'Hérault', addressCountry: 'FR' } },
    url,
    offers: OFFRES.filter(prixConnu).map(o => ({
      '@type': 'Offer', name: o.nom, price: o.prix, priceCurrency: 'EUR',
      priceSpecification: { '@type': 'PriceSpecification', price: o.prix, priceCurrency: 'EUR', valueAddedTaxIncluded: false },
      description: o.pour
    })),
    availableChannel: {
      '@type': 'ServiceChannel', serviceUrl: `${SITE}/contact`,
      servicePhone: { '@type': 'ContactPoint', telephone: TEL_URI, contactType: 'sales' }
    }
  };

  return tete({
    url, titre: v.titre, desc: v.desc, geo: v.geo, placename: court,
    ld: [serviceLd, faqLd(v.faq), crumbLd([
      ['Accueil', `${SITE}/`],
      ["Zone d'intervention", `${SITE}/zone-intervention`],
      [sect.nom, `${SITE}/${sect.slug}`],
      [`Site internet à ${court}`, url]
    ])]
  }) + `
<main class="wrap">

  <section class="container" style="padding-top:clamp(130px,18vh,200px);padding-bottom:clamp(36px,5vw,60px)">
${filAriane([
    ['Accueil', '/'],
    ["Zone d’intervention", '/zone-intervention'],
    [sect.nom, `/${sect.slug}`],
    [court, null]
  ])}
    <div class="stack">
      <span class="eyebrow reveal">Agence web · ${court}, Hérault</span>
      <h1 class="display reveal">${v.h1}</h1>
      <p class="lead reveal">${v.intro}</p>
      <p class="zone__note reveal">${v.distance}</p>
      <div class="hero__actions reveal">
        <a href="/contact.html?ville=${encodeURIComponent(court)}" class="btn btn--glow" data-magnetic="0.25">Demander un devis <span class="arw" aria-hidden="true"></span></a>
        <a href="/tarifs.html" class="link-t">Voir les tarifs <span class="arw" aria-hidden="true"></span></a>
      </div>
    </div>
  </section>

  <section class="container pad-y sep">
    <div class="split">
      <div class="reveal">
        <span class="eyebrow">Le contexte</span>
        <h2 class="h2 mt-m">Travailler<br>à ${court}</h2>
        <p class="zone__note mt-m"><a href="/${sect.slug}.html" class="link-t">Secteur&nbsp;: ${sect.nom} <span class="arw" aria-hidden="true"></span></a></p>
      </div>
      <div class="reveal">
        ${v.contexte.map((p, i) => `<p class="lead${i ? ' mt-m dim' : ''}">${p}</p>`).join('\n        ')}
      </div>
    </div>
  </section>

  <section class="container pad-y sep">
    <div class="sec-head reveal">
      <span class="eyebrow">Ce dont on a besoin ici</span>
      <h2 class="h2">À ${court},<br>concrètement.</h2>
    </div>
    <div class="steps reveal">
      ${v.besoins.map(([t, d]) => `<div class="step"><h3 class="step__name">${t}</h3><p class="step__desc">${d}</p></div>`).join('\n      ')}
    </div>
  </section>

${blocOffres()}

${blocPreuve()}

${services.length ? `  <section class="container pad-y--serre sep">
    <div class="sec-head reveal">
      <span class="eyebrow">Ce qui sert le plus ici</span>
      <h2 class="h2">Nos prestations<br>à ${court}</h2>
    </div>
    <div class="secteurs reveal">
${services.map(s => `      <a href="/${s.slug}.html" class="secteur">
        <span class="secteur__n">${s.nom}</span>
        <span class="secteur__d">${s.intro}</span>
        <span class="guide__go">En savoir plus <span class="arw" aria-hidden="true"></span></span>
      </a>`).join('\n')}
    </div>
  </section>` : ''}

${blocFaq(v.faq, `Questions fréquentes · ${court}`, `Ce qu’on nous demande<br>à ${court}.`)}

  <section class="container pad-y--serre sep" id="autour">
    <div class="sec-head reveal">
      <span class="eyebrow">Autour de ${court}</span>
      <h2 class="h2">On intervient aussi<br>juste à côté.</h2>
    </div>
    <ul class="towns reveal" style="justify-content:center">
      ${voisines.map(o => `<li><a href="/${o.slug}.html">${nom(o)}</a></li>`).join('\n      ')}
      <li><a href="/${sect.slug}.html">Tout le secteur ${sect.nom}</a></li>
      <li><a href="/zone-intervention.html">Toute la zone</a></li>
    </ul>
  </section>

${bandeAppel(`Un site à ${court}&nbsp;?<br>Parlons-en.`)}

</main>
${PIEDS_DE_PAGE}`;
}

/* =========================================================
   PAGES SECTEURS
   ========================================================= */
function pageSecteur(s) {
  const url = `${SITE}/${s.slug}`;
  const villes = VILLES.filter(v => v.secteur === s.cle);
  const n1 = villes.filter(v => v.niveau === 1);

  const ld = {
    '@context': 'https://schema.org', '@type': 'Service',
    serviceType: 'Création de site internet',
    provider: { '@type': 'ProfessionalService', name: 'MJ Agency', '@id': `${SITE}/#agence` },
    areaServed: villes.map(v => ({ '@type': 'City', name: nom(v) })),
    url
  };

  return tete({
    url, titre: s.titre, desc: s.desc,
    ld: [ld, crumbLd([
      ['Accueil', `${SITE}/`],
      ["Zone d'intervention", `${SITE}/zone-intervention`],
      [s.nom, url]
    ])]
  }) + `
<main class="wrap">

  <section class="container" style="padding-top:clamp(130px,18vh,200px);padding-bottom:clamp(36px,5vw,60px)">
${filAriane([['Accueil', '/'], ["Zone d’intervention", '/zone-intervention'], [s.nom, null]])}
    <div class="stack">
      <span class="eyebrow reveal">Secteur · ${s.nom}</span>
      <h1 class="display reveal">${s.h1}</h1>
      <p class="lead reveal">${s.intro}</p>
      <div class="hero__actions reveal">
        <a href="/contact.html" class="btn btn--glow">Demander un devis <span class="arw" aria-hidden="true"></span></a>
        <a href="/zone-intervention.html" class="link-t">Toute la zone <span class="arw" aria-hidden="true"></span></a>
      </div>
    </div>
  </section>

  <section class="container pad-y sep">
    <div class="split">
      <div class="reveal">
        <span class="eyebrow">Le terrain</span>
        <h2 class="h2 mt-m">Ce qui fait<br>ce secteur</h2>
      </div>
      <div class="reveal">
        ${s.contexte.map((p, i) => `<p class="lead${i ? ' mt-m dim' : ''}">${p}</p>`).join('\n        ')}
      </div>
    </div>
  </section>

  <section class="container pad-y sep">
    <div class="sec-head reveal">
      <span class="eyebrow">${villes.length} commune${villes.length > 1 ? 's' : ''}</span>
      <h2 class="h2">Où nous intervenons<br>dans ce secteur</h2>
      ${n1.length ? `<p class="lead">Les pages en gras sont les plus détaillées.</p>` : ''}
    </div>
    <ul class="villes-liste reveal">
${villes.map(v => `      <li${v.niveau === 1 ? ' class="n1"' : ''}><a href="/${v.slug}.html">${nom(v)}</a></li>`).join('\n')}
    </ul>
    ${s.aussi && s.aussi.length ? `<p class="zone__note reveal" style="margin-top:var(--s4)">
      Nous intervenons aussi, sans page dédiée&nbsp;: ${s.aussi.join(', ')}.</p>` : ''}
  </section>

${blocOffres()}

${blocPreuve()}

${bandeAppel(`Un projet dans<br>le ${s.nom}&nbsp;?`)}

</main>
${PIEDS_DE_PAGE}`;
}

module.exports = {};

/* =========================================================
   La suite du générateur est dans build-pages.js, qui requiert
   ce fichier. Scinder évite un fichier de deux mille lignes.
   ========================================================= */
Object.assign(module.exports, {
  VILLES, SECTEURS, SERVICES, GUIDES, OFFRES, OPTIONS, SUR_MESURE, REASSURANCE,
  ETAPES_BASE, MARQUES, carteOffre, parSlug, secteurParCle, serviceParSlug, offreParCle, optionParCle,
  NAV, MENU, PIED, SITE, TEL_AFF, TEL_URI, MAIL, FAVICON, AMORCE_NOEL,
  tete, PIEDS_DE_PAGE, faqLd, crumbLd, blocFaq, bandeAppel, blocOffres, blocPreuve, filAriane,
  pageVille, pageSecteur, nom, brut, prixTexte, prixConnu, euros, legal, chrome
});

/* Lancé directement : on génère tout. */
if (require.main === module) {
  require('./build-css.js');      // les .min doivent exister avant la génération
  require('./build-pages.js');
}
