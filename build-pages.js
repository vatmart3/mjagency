/* =========================================================
   MJ AGENCY — Suite du générateur

   Requis par build-locales.js, qui porte les données et les fragments
   communs. Ce fichier écrit les pages et le plan du site, puis recolle
   l'en-tête, le menu et le pied dans les pages écrites à la main.
   ========================================================= */
'use strict';

const fs = require('fs');
const path = require('path');
const G = require('./build-locales.js');
/* Les avis ont leur propre fichier : le compte affiché y est calculé à
   partir de la liste, pour qu'il ne puisse plus diverger du nombre
   d'avis réellement montrés — il l'avait déjà fait une fois. */
const { LIEN_AVIS_GOOGLE, AVIS, MOYENNE, MOYENNE_FR, NOTE_AFFICHABLE, LIBELLE_COMPTE, etoiles } = require('./contenu/avis.js');
const { REALISATIONS, STATUTS } = require('./contenu/realisations.js');
const { MJFORM, ESPACE_MJFORM } = require('./contenu/chrome');
const { ICONES } = require('./contenu/icones');
const { ASSISTANT } = require('./contenu/assistant');

/* Les quatre étapes partagent les pictos de l'accueil. Ce n'est pas
   décoratif : le trait qui relie les étapes est calé sur le centre des
   pictos. Sans eux il passait à 17 px du haut de la colonne, c'est-à-dire
   en plein milieu des titres, qui se lisaient barrés. */
const PICTOS_ETAPES = ['echange', 'conception', 'code', 'envol'];

/* =========================================================
   LA PHOTO DE CHAQUE PAGE SERVICE

   Ce sont des photographies sous licence libre (Pexels), choisies une
   par une et regardées avant d'être retenues — trois candidates ont été
   écartées : un intérieur trop sombre et granuleux, un plan de carte de
   métro qui ne dit rien d'une fiche d'établissement, et une devanture
   aux volets fermés, qui est exactement le message à ne pas envoyer sur
   une page qui vend des vitrines.

   CE NE SONT PAS DES PHOTOS DE CLIENTS, et aucune légende ne le laisse
   entendre. Elles illustrent le métier dont la page parle, rien de
   plus. Le jour où un client accepte d'être photographié, sa photo
   prend la place de celle-ci — et là, on pourra le nommer.

   La phrase à côté n'est pas une légende décorative : elle dit quelque
   chose que la page ne dit pas ailleurs. Une image sans propos, c'est
   du remplissage, et ça se voit.
   ========================================================= */
const PHOTOS_SERVICES = {
  'creation-site-vitrine': {
    alt: "Devanture d'une épicerie de quartier, étals de fruits et légumes sur le trottoir",
    mot: 'Votre devanture ne se voit que depuis le trottoir',
    txt: "Un site vitrine, c'est la même devanture — visible depuis un canapé, à 23 h, au moment où quelqu'un décide qui il appellera demain matin."
  },
  'creation-boutique-en-ligne': {
    alt: "Préparation d'une commande : un colis refermé sur une table, un ordinateur portable à côté",
    mot: 'Vendre en ligne, ça commence par un carton',
    txt: "Le reste, la boutique s'en charge. Le paiement, le suivi de commande, la facture et le stock. Vous, vous préparez et vous expédiez."
  },
  'refonte-site-internet': {
    alt: 'Deux personnes travaillant ensemble sur un ordinateur portable, nuanciers et carnets posés sur la table',
    mot: 'Une refonte ne commence pas par un dessin',
    txt: "Elle commence par regarder ce que votre site fait déjà bien, ce qui vous amène des clients, et ce qu'il faut garder. On ne jette que le reste."
  },
  'referencement-local': {
    alt: "Rue commerçante d'un centre ancien, devanture bleue d'un petit restaurant",
    mot: 'Être trouvé, pas découvert en passant',
    txt: "Le référencement local, c'est apparaître quand quelqu'un cherche votre métier « près de moi » — pas seulement quand il passe devant chez vous."
  },
  'fiche-google-business': {
    alt: 'Une commerçante prend une commande au téléphone derrière son comptoir',
    mot: 'Une fiche remplie, c’est un appel',
    txt: "Horaires justes, photos à jour, questions répondues. Le téléphone sonne souvent avant même que le client ait ouvert votre site."
  },
  'identite-de-marque': {
    alt: 'Planche de présentation et échantillons de couleurs posés sur un bureau',
    mot: 'Une identité, ce n’est pas un logo',
    txt: "C'est ce qui fait qu'on vous reconnaît sur une enseigne, sur une étiquette et sur un écran, sans avoir à lire le nom."
  }
};

/* =========================================================
   LES SIX PHOTOS DE SERVICE (fond au survol de /services, hero des
   six pages). Voir images/services/SOURCES.md. Deux tailles en WebP
   (qualité 75) : la grande (fichier « -1920 », 1920 px de large au plus,
   moins si la photo d'origine est plus petite ; l = ses vraies
   dimensions) et 800 px pour le mobile (m).
   ========================================================= */
const PHOTOS_SVC = {
  'creation-site-vitrine':      { img: 'site-vitrine',          alt: 'Vitrine d’une boutique de bijoux et de décoration, décorée pour Noël', l: [1500, 2000], m: [800, 1066] },
  'creation-boutique-en-ligne': { img: 'boutique-en-ligne',     alt: 'Petit chariot de courses, souris et téléphone affichant « Shop now »', l: [1333, 2000], m: [800, 1200] },
  'refonte-site-internet':      { img: 'refonte-site',          alt: 'Ordinateur portable ouvert sur un site internet, dans un intérieur chaleureux', l: [1126, 2000], m: [800, 1420] },
  'identite-de-marque':         { img: 'identite-de-marque',    alt: 'Gobelets à café aux couleurs d’une marque, empilés sur un comptoir', l: [1127, 2000], m: [800, 1420] },
  'fiche-google-business':      { img: 'fiche-google-business', alt: 'Itinéraire vers un commerce local sur smartphone',    l: [1920, 2874], m: [800, 1198] },
  'referencement-local':        { img: 'referencement-local',   alt: 'Recherche Google locale sur smartphone',              l: [1920, 1080], m: [800, 450] }
};
const photoSvc = (slug, taille) => `/images/services/${PHOTOS_SVC[slug].img}-${taille}.webp`;

/* La transition /services → page service (View Transitions entre deux
   documents). Elle n'existe que sur ces sept pages, et pour une seule
   navigation : un clic sur un service dont la photo est affichée. Le
   script, dans la tête (il doit écouter pagereveal avant le premier
   affichage), annule toute autre transition entre ces pages — retour
   arrière compris : le reste du site ne change pas.
   Sans View Transitions (Firefox), main.js joue un rideau, et la page
   d'arrivée fait seulement apparaître son contenu (classe vt-rideau). */
const TETE_VT = `<style>@view-transition{navigation:auto}</style>
<script>(function(){var h=document.documentElement,p=location.pathname.replace(/\\.html$/,'').replace(/\\/$/,'')||'/',vt='',ri='';try{vt=sessionStorage.getItem('mj-vt')||'';ri=sessionStorage.getItem('mj-rideau')||'';sessionStorage.removeItem('mj-vt');sessionStorage.removeItem('mj-rideau')}catch(e){}
addEventListener('pageswap',function(e){if(!e.viewTransition)return;var ok=false;try{var d=sessionStorage.getItem('mj-vt');ok=!!d&&!!e.activation&&new URL(e.activation.entry.url).pathname.replace(/\\.html$/,'')===d}catch(x){}if(!ok)e.viewTransition.skipTransition()});
addEventListener('pagereveal',function(e){if(!e.viewTransition)return;if(vt!==p||matchMedia('(prefers-reduced-motion: reduce)').matches){e.viewTransition.skipTransition();return}h.classList.add('vt-svc');e.viewTransition.finished.finally(function(){setTimeout(function(){h.classList.remove('vt-svc')},1200)})});
if(ri&&ri===p){h.classList.add('vt-svc','vt-rideau');setTimeout(function(){h.classList.remove('vt-svc','vt-rideau')},1600)}})();</script>`;

function bandePhoto(service) {
  const slug = service.slug;
  const p = PHOTOS_SERVICES[slug];
  if (!p) return '';
  return `  <section class="mouv sur-sable">
    <div class="container pad-y">
      <div class="pbande reveal">
        <figure class="pbande__img">
          <img src="/assets/img/services/${slug}.webp"
               srcset="/assets/img/services/${slug}.webp 1x, /assets/img/services/${slug}@2x.webp 2x"
               width="760" height="428" loading="lazy" decoding="async"
               alt="${p.alt}">
        </figure>
        <div class="pbande__txt">
          <h2 class="h2">${p.mot}.</h2>
          <p class="lead">${p.txt}</p>
          <a href="/contact.html?offre=${encodeURIComponent(service.nom)}" class="link-t">Parler de votre projet <span class="arw" aria-hidden="true">&#8599;</span></a>
        </div>
      </div>
    </div>
  </section>`;
}

const {
  ANNONCE, BARRE_M, VILLES, SECTEURS, SERVICES, GUIDES, OFFRES, OPTIONS, SUR_MESURE, REASSURANCE, FAMILLES,
  ETAPES_BASE, carteOffre, parSlug, serviceParSlug, offreParCle, optionParCle,
  NAV, MENU, PIED, SITE, TEL_AFF, TEL_URI, MAIL,
  tete, PIEDS_DE_PAGE, faqLd, crumbLd, blocFaq, bandeAppel, blocOffres, blocPreuve, filAriane,
  pageVille, pageSecteur, nom, brut, prixTexte, prixConnu, euros, legal
} = G;

const racine = __dirname;
/* vercel.json active cleanUrls : /tarifs.html renvoie une redirection
   vers /tarifs. Écrire les liens déjà sans extension évite un aller-retour
   à chaque clic, et aligne les liens sur les adresses canoniques. */
function liensPropres(html) {
  return html
    /* Les pages chargent la feuille minifiée ; style.css reste la source
       commentée, que l'on édite. Voir build-css.js. */
    .replace(/\/?assets\/css\/style\.css/g, '/assets/css/style.min.css')
    .replace(/href="\/guides\/index\.html"/g, 'href="/guides"')
    .replace(/href="\/index\.html"/g, 'href="/"')
    .replace(/href="(\/[^"]+)\.html(#[^"]*)?"/g, 'href="$1$2"');
}

const ecrire = (f, c) => {
  const p = path.join(racine, f);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, liensPropres(c));
};

/* =========================================================
   LA CARTE DE L'HÉRAULT

   Dessinée à partir des coordonnées réelles des communes : les points
   tombent donc où ils doivent. Le contour est une silhouette simplifiée
   du département, pas un relevé cadastral — c'est un repère visuel, et
   la liste sous la carte reste la source lisible par tous.

   Aucun logo de collectivité : nous n'avons aucun partenariat avec
   elles, et en afficher un laisserait croire le contraire.
   ========================================================= */
const CARTE = (() => {
  const L = 820, H = 470, M = 30;
  const LON0 = 2.58, LON1 = 4.24, LAT0 = 43.14, LAT1 = 44.02;
  const X = lon => M + (lon - LON0) / (LON1 - LON0) * (L - 2 * M);
  const Y = lat => M + (LAT1 - lat) / (LAT1 - LAT0) * (H - 2 * M);

  /* Le littoral, d'ouest en est : il sert deux fois, pour fermer les
     terres et pour ouvrir la mer. Les deux tracés partagent donc
     exactement les mêmes points, sinon l'un recouvre l'autre. */
  const COTE = [
    [3.05, 43.26], [3.14, 43.21], [3.25, 43.23], [3.35, 43.26], [3.47, 43.27],
    [3.55, 43.32], [3.70, 43.39], [3.80, 43.47], [3.95, 43.51], [4.10, 43.52],
    [4.15, 43.55]
  ];
  /* La frontière terrestre, du sud-est au sud-ouest en remontant par le
     nord. Silhouette simplifiée : un repère, pas un relevé cadastral. */
  const TERRE = [
    [4.16, 43.65], [4.09, 43.75], [3.95, 43.82], [3.78, 43.92], [3.60, 43.95],
    [3.38, 43.98], [3.22, 43.93], [3.09, 43.83], [2.96, 43.75], [2.75, 43.68],
    [2.66, 43.55], [2.70, 43.50], [2.78, 43.45], [2.88, 43.40], [3.00, 43.33]
  ];

  const pt = ([lo, la]) => `${X(lo).toFixed(1)} ${Y(la).toFixed(1)}`;
  const dTerre = 'M' + pt(COTE[0]) +
    COTE.slice(1).map(c => ' L' + pt(c)).join('') +
    TERRE.map(c => ' L' + pt(c)).join('') + ' Z';

  /* La mer longe la côte puis redescend sous le cadre : elle ne mord
     jamais sur les terres puisqu'elle part des mêmes points. */
  /* Elle file jusqu'aux bords du cadre : une mer qui s'arrête net à
     trente pixels du bord se lit comme un rectangle bleu posé là. */
  const dMer = 'M' + pt(COTE[0]) +
    COTE.slice(1).map(c => ' L' + pt(c)).join('') +
    ` L${L} ${Y(43.52).toFixed(1)} L${L} ${H} L${X(2.90).toFixed(1)} ${H} Z`;

  const points = VILLES.map(v => {
    const x = X(v.geo[1]), y = Y(v.geo[0]);
    const r = v.niveau === 1 ? 7 : 4.6;
    const aGauche = x > L - 160;
    return `    <a class="carte-h__g" href="/${v.slug}.html" tabindex="0" aria-label="Création de site internet à ${nom(v)}">
      <circle class="carte-h__cible" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15"></circle>
      <circle class="carte-h__pt${v.niveau === 1 ? ' carte-h__pt--n1' : ''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"></circle>
      <text class="carte-h__nom" x="${(x + (aGauche ? -12 : 12)).toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${aGauche ? 'end' : 'start'}">${nom(v)}</text>
    </a>`;
  }).join('\n');

  return `<div class="carte-h">
  <svg viewBox="0 0 ${L} ${H}" role="img" aria-labelledby="carte-t carte-d">
    <title id="carte-t">Carte de l’Hérault</title>
    <desc id="carte-d">Les ${VILLES.length} communes où MJ Agency crée des sites internet. La liste complète est juste en dessous.</desc>
    <path class="carte-h__mer" d="${dMer}"></path>
    <path class="carte-h__fond" d="${dTerre}"></path>
    <text class="carte-h__etiq" x="${X(3.90).toFixed(1)}" y="${Y(43.27).toFixed(1)}">MÉDITERRANÉE</text>
${points}
  </svg>
</div>`;
})();

/* Badge maison, dessiné dans notre charte.

   Les trois traits étaient codés en dur en #0071E3 et #0D0D0F — le bleu
   et le noir de la charte précédente, oubliés là quand la palette est
   passée au vert, au sable et au violet. Ce picto était donc le seul
   élément bleu du site. Ils passent aux variables : le trait porteur
   suit la couleur du texte, les deux accents prennent le violet, et le
   badge suivra la prochaine palette sans qu'on ait à y penser. */
const BADGE_SETE = `<span class="badge-sete">
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none">
    <path d="M3 17.5h18" stroke="var(--violet)" stroke-width="1.7" stroke-linecap="round"/>
    <path d="M5 17.5V11l7-5.5 7 5.5v6.5" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M9.5 17.5v-4h5v4" stroke="var(--violet)" stroke-width="1.7" stroke-linejoin="round"/>
  </svg>
  <span><b>Studio sétois</b> · Hérault</span>
</span>`;

/* =========================================================
   ZONE D'INTERVENTION
   ========================================================= */
function pageZone() {
  const url = `${SITE}/zone-intervention`;
  const n1 = VILLES.filter(v => v.niveau === 1);

  return tete({
    url,
    titre: "Zone d'intervention — agence web dans tout l'Hérault | MJ Agency",
    desc: `Création de site internet dans ${VILLES.length} communes de l'Hérault : bassin de Thau, Montpellier, Biterrois, Agde-Pézenas, Lunellois, Cœur d'Hérault. Déplacement gratuit.`,
    ld: [crumbLd([['Accueil', `${SITE}/`], ["Zone d'intervention", url]])]
  }) + `
<main class="wrap">

  <section class="container" style="padding-top:clamp(130px,18vh,200px);padding-bottom:clamp(28px,4vw,48px)">
    <div class="stack">
      <span class="eyebrow reveal">Où nous travaillons</span>
      <h1 class="display reveal">Tout l’Hérault,<br>depuis Sète.</h1>
      <p class="lead reveal">Le déplacement est gratuit partout dans le département. Au-delà, nous travaillons à distance, partout en France — c’est le même métier, avec de la visio en plus.</p>
      <div class="reveal" style="margin-top:var(--s2)">${BADGE_SETE}</div>
    </div>
  </section>

  <section class="container" style="padding-bottom:var(--sec)">
    <div class="reveal">
${CARTE}
    </div>
    <p class="zone__note reveal" style="text-align:center;margin-top:var(--s3)">
      Touchez ou survolez un point pour voir la commune, puis ouvrez sa page. La liste complète est juste en dessous.
    </p>
  </section>

  <section class="container pad-y sep">
    <div class="sec-head reveal">
      <span class="eyebrow">Six secteurs</span>
      <h2 class="h2">L’Hérault,<br>secteur par secteur.</h2>
    </div>
    <div class="secteurs reveal">
${SECTEURS.map(s => {
    const villes = VILLES.filter(v => v.secteur === s.cle);
    return `      <a href="/${s.slug}.html" class="secteur">
        <span class="secteur__n">${s.nom}</span>
        <span class="secteur__d">${s.intro}</span>
        <span class="secteur__v">${villes.map(v => nom(v)).join(' · ')}</span>
      </a>`;
  }).join('\n')}
    </div>
  </section>

  <section class="container pad-y sep carte-h__liste">
    <div class="sec-head reveal">
      <span class="eyebrow">${VILLES.length} communes</span>
      <h2 class="h2">Toutes les villes<br>où nous intervenons</h2>
      <p class="lead">En gras, les ${n1.length} communes dont la page est la plus détaillée.</p>
    </div>
    <ul class="villes-liste reveal">
${VILLES.slice().sort((a, b) => nom(a).localeCompare(nom(b), 'fr'))
    .map(v => `      <li${v.niveau === 1 ? ' class="n1"' : ''}><a href="/${v.slug}.html">${nom(v)}</a></li>`).join('\n')}
    </ul>
  </section>

  <section class="container pad-y sep">
    <div class="split">
      <div class="reveal">
        <span class="eyebrow">Et ailleurs&nbsp;?</span>
        <h2 class="h2 mt-m">Partout<br>en France</h2>
      </div>
      <div class="reveal">
        <p class="lead">Hors de l’Hérault, nous travaillons à distance. Le premier échange se fait en visio, les allers-retours par mail et par téléphone, et vous suivez le site avancer sur une adresse privée.</p>
        <p class="lead mt-m dim">C’est exactement la même méthode, le même prix et le même résultat. La seule chose qui change, c’est que nous ne venons pas voir votre local — et nous vous dirons franchement si cela nous manque pour bien faire.</p>
      </div>
    </div>
  </section>

${blocOffres()}

${bandeAppel()}

</main>
${PIEDS_DE_PAGE}`;
}

/* =========================================================
   PAGES SERVICES
   ========================================================= */
/* =========================================================
   LA SIGNATURE DE CHAQUE PAGE SERVICE

   Les six pages partageaient le même en-tête : un titre centré, un
   chapô, deux boutons. Six fois de suite, on ne distingue plus sur
   laquelle on se trouve.

   Chacune reçoit donc son ouverture : une mise en page, une
   illustration DESSINÉE et une animation qui disent de quoi la page
   parle avant qu'on ait lu la première ligne. Toutes les illustrations
   sont en CSS — nettes partout, légères, et elles ne montrent le site
   de personne.

   Toutes les animations sont déclenchées par .in, posé par le même
   observateur que le reste du site, et toutes s'effacent sous
   prefers-reduced-motion.
   ========================================================= */
const SIGNATURES = {
  'creation-site-vitrine': {
    classe: 'sg-vitrine',
    /* Un navigateur qui se construit : la barre, puis le titre, puis
       les blocs, puis le bouton. Ce qu'on vend, en dix-huit cases. */
    viz: `<div class="sg-nav">
            <div class="sg-nav__b"><i></i><i></i><i></i><span>votre-commerce.fr</span></div>
            <div class="sg-nav__p">
              <span class="sg-nav__h"></span>
              <span class="sg-nav__t sg-nav__t--1"></span>
              <span class="sg-nav__t sg-nav__t--2"></span>
              <span class="sg-nav__g"><i></i><i></i><i></i></span>
              <span class="sg-nav__cta"></span>
            </div>
          </div>`
  },
  'creation-boutique-en-ligne': {
    classe: 'sg-boutique',
    /* Trois produits, et un panier qui se remplit. */
    viz: `<div class="sg-shop">
            <span class="sg-shop__p sg-shop__p--1"><i></i><b></b></span>
            <span class="sg-shop__p sg-shop__p--2"><i></i><b></b></span>
            <span class="sg-shop__p sg-shop__p--3"><i></i><b></b></span>
            <span class="sg-shop__cart">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h16l-1.2 11.2a1.6 1.6 0 0 1-1.6 1.4H6.8a1.6 1.6 0 0 1-1.6-1.4Z"/><path d="M8.6 10.6V7a3.4 3.4 0 0 1 6.8 0v3.6"/></svg>
              <em>3</em>
            </span>
          </div>`
  },
  'refonte-site-internet': {
    classe: 'sg-refonte',
    /* Avant / après : le volet glisse et découvre le site refait. */
    viz: `<div class="sg-av">
            <div class="sg-av__a"><span></span><span></span><span></span><span></span></div>
            <div class="sg-av__b"><span></span><span></span><span></span><span></span></div>
            <div class="sg-av__r"></div>
          </div>`
  },
  'referencement-local': {
    classe: 'sg-local',
    /* Le bloc local de Google, et votre fiche qui remonte en première
       position. */
    viz: `<div class="sg-pack">
            <div class="sg-pack__q"><i></i><span>couvreur à Sète</span></div>
            <ul class="sg-pack__l">
              <li class="sg-pack__v"><b>Votre commerce</b><em>&#9733;&#9733;&#9733;&#9733;&#9733;</em></li>
              <li><b></b><em>&#9733;&#9733;&#9733;&#9733;&#9734;</em></li>
              <li><b></b><em>&#9733;&#9733;&#9733;&#9734;&#9734;</em></li>
            </ul>
          </div>`
  },
  'fiche-google-business': {
    classe: 'sg-fiche',
    /* Une fiche qui se remplit : le nom, les horaires, les avis. */
    viz: `<div class="sg-fi">
            <span class="sg-fi__t"></span>
            <span class="sg-fi__e"><i></i><i></i><i></i><i></i><i></i></span>
            <span class="sg-fi__l"></span>
            <span class="sg-fi__l sg-fi__l--c"></span>
            <span class="sg-fi__o">Ouvert</span>
          </div>`
  },
  'identite-de-marque': {
    classe: 'sg-marque',
    /* Une planche de charte qui s'ouvre en éventail. */
    viz: `<div class="sg-pl">
            <span class="sg-pl__c sg-pl__c--1"></span>
            <span class="sg-pl__c sg-pl__c--2"></span>
            <span class="sg-pl__c sg-pl__c--3"><em class="sg-pl__a">Aa</em></span>
          </div>`
  }
};

function pageService(s) {
  const url = `${SITE}/${s.slug}`;
  const offre = s.offre ? offreParCle[s.offre] : null;
  const option = s.optionCle ? optionParCle[s.optionCle] : null;
  const prix = offre || option;
  const villes = (s.villes || []).map(x => parSlug[x]).filter(Boolean);
  const sg = SIGNATURES[s.slug] || { classe: '', viz: '' };

  const ld = {
    '@context': 'https://schema.org', '@type': 'Service',
    serviceType: s.nom,
    name: s.nom,
    description: brut(s.intro),
    provider: { '@type': 'ProfessionalService', name: 'MJ Agency', '@id': `${SITE}/#agence` },
    areaServed: { '@type': 'AdministrativeArea', name: 'Hérault' },
    url
  };
  if (prix && prixConnu(prix)) {
    ld.offers = {
      '@type': 'Offer', price: prix.prix, priceCurrency: 'EUR',
      priceSpecification: { '@type': 'PriceSpecification', price: prix.prix, priceCurrency: 'EUR', valueAddedTaxIncluded: false }
    };
  }

  /* La photo du service remplace l'illustration du haut, et porte le
     même view-transition-name que la photo survolée sur /services. */
  const ph = PHOTOS_SVC[s.slug];
  const photo = ph ? `        <figure class="sg-hero__photo" id="sg-photo">
          <picture>
            <source type="image/webp" media="(max-width: 800px)" srcset="${photoSvc(s.slug, 800)}" width="${ph.m[0]}" height="${ph.m[1]}">
            <img src="${photoSvc(s.slug, 1920)}" srcset="${photoSvc(s.slug, 800)} 800w, ${photoSvc(s.slug, 1920)} ${ph.l[0]}w" sizes="(max-width: 900px) 92vw, 46vw"
                 width="${ph.l[0]}" height="${ph.l[1]}" alt="${ph.alt.replace(/"/g, '&quot;')}" decoding="async" fetchpriority="high">
          </picture>
        </figure>` : '';
  const prechargement = ph ? [
    TETE_VT,
    `<link rel="preload" as="image" type="image/webp" fetchpriority="high" media="(max-width: 800px)" href="${photoSvc(s.slug, 800)}">`,
    `<link rel="preload" as="image" type="image/webp" fetchpriority="high" media="(min-width: 801px)" imagesrcset="${photoSvc(s.slug, 800)} 800w, ${photoSvc(s.slug, 1920)} ${ph.l[0]}w" imagesizes="46vw">`,
    `<link rel="expect" href="#sg-photo" blocking="render">`
  ].join('\n') : '';

  return tete({
    url, titre: s.titre, desc: s.desc, prechargement,
    ld: [ld, faqLd(s.faq), crumbLd([
      ['Accueil', `${SITE}/`], ['Services', `${SITE}/zone-intervention`], [s.nom, url]
    ])]
  }) + `
<main class="wrap">

  <section class="sur-nuit bloc-rond--bas ${ph ? 'sg-hero sg-hero--photo' : 'fond-motif sg-hero'} ${sg.classe}">
    <div class="container">
${filAriane([['Accueil', '/'], ['Services', '/zone-intervention'], [s.nom, null]])}
      <div class="sg-hero__in">
        <div class="sg-hero__txt">
          <span class="eyebrow reveal">Service · Hérault</span>
          <h1 class="display reveal">${s.h1}</h1>
          <p class="lead reveal">${s.intro}</p>
          ${prix ? `<p class="prix-ligne reveal">${prixTexte(prix)}</p>` : ''}
          <div class="hero__actions reveal">
            <a href="/contact.html?offre=${encodeURIComponent(s.nom)}" class="btn btn--glow" data-devis data-sujet="${s.nom}">Demander mon devis gratuit</a>
            <a href="/tarifs.html" class="btn">Voir tous les tarifs</a>
          </div>
        </div>
${ph ? photo : `        <div class="sg-hero__viz reveal" aria-hidden="true">
${sg.viz}
        </div>`}
      </div>
    </div>
  </section>

  <section class="container pad-y sep">
    <div class="split">
      <div class="reveal">
        <span class="eyebrow">Pour qui</span>
        <h2 class="h2 mt-m">C’est pour vous<br>si…</h2>
      </div>
      <div class="reveal">
        <ul class="offre__liste">
${s.pourQui.map(p => `          <li>${p}</li>`).join('\n')}
        </ul>
      </div>
    </div>
  </section>

  <section class="container pad-y sep">
    <div class="article reveal">
${s.corps.map(([t, p]) => `      <div class="article__bloc">
        <h2>${t}</h2>
        <p>${p}</p>
      </div>`).join('\n')}
    </div>
  </section>

${offre ? `  <section class="container pad-y sep">
    <div class="sec-head reveal">
      <span class="eyebrow">${s.inclusTitre}</span>
      <h2 class="h2">Ce que comprend<br>la prestation</h2>
    </div>
    <div class="compare reveal">
      <div class="compare__bloc">
        <div class="compare__tete">${offre.nom} · ${prixTexte(offre)} · ${offre.delai}</div>
${offre.inclus.map(i => `        <div class="compare__l"><span>${i}</span><b>compris</b></div>`).join('\n')}
      </div>
    </div>
  </section>` : (option ? `  <section class="container pad-y sep">
    <div class="sec-head reveal">
      <span class="eyebrow">${s.inclusTitre}</span>
      <h2 class="h2">Ce que vous recevez</h2>
      <p class="lead">${option.desc}</p>
    </div>
  </section>` : '')}

${bandePhoto(s)}

${blocPreuve()}

${blocFaq(s.faq, 'Questions fréquentes', `Ce qu’on nous demande<br>le plus souvent.`)}

${villes.length ? `  <section class="container pad-y--serre sep">
    <div class="sec-head reveal">
      <span class="eyebrow">Où</span>
      <h2 class="h2">Cette prestation,<br>près de chez vous</h2>
    </div>
    <ul class="towns reveal" style="justify-content:center">
${villes.map(v => `      <li><a href="/${v.slug}.html">${nom(v)}</a></li>`).join('\n')}
      <li><a href="/zone-intervention.html">Toute la zone</a></li>
    </ul>
  </section>` : ''}

${bandeAppel()}

</main>
${PIEDS_DE_PAGE}`;
}

/* =========================================================
   TARIFS
   ========================================================= */

function pageTarifs() {
  const url = `${SITE}/tarifs`;

  const offreLd = OFFRES.filter(prixConnu).map(o => ({
    '@context': 'https://schema.org', '@type': 'Offer',
    name: `${o.nom} — création de site internet`,
    description: brut(o.resume),
    price: o.prix, priceCurrency: 'EUR',
    priceSpecification: {
      '@type': 'PriceSpecification', price: o.prix, priceCurrency: 'EUR',
      valueAddedTaxIncluded: false,
      ...(o.unite ? { billingIncrement: 1, unitText: 'MONTH' } : {})
    },
    availability: 'https://schema.org/InStock',
    url: `${url}#${o.cle}`,
    seller: { '@type': 'ProfessionalService', name: 'MJAGENCY', '@id': `${SITE}/#agence` },
    areaServed: VILLES.filter(v => v.niveau === 1).map(v => ({ '@type': 'City', name: nom(v) }))
  }));

  return tete({
    url,
    titre: "Tarifs — création de site internet dans l'Hérault | MJ Agency",
    desc: "Nos prix, annoncés d'avance : one-page dès 690 €, vitrine 1 490 €, boutique 2 990 €, abonnement 99 €/mois. Paiement en 2 ou 3 fois, le site vous appartient.",
    ld: [...offreLd, crumbLd([['Accueil', `${SITE}/`], ['Tarifs', url]])]
  }) + `
<main class="wrap">

${blocFamilles({ page: true })}

</main>
${PIEDS_DE_PAGE}`;
}

/* =========================================================
   SERVICES — TOUT CE QU'ON FAIT, SUR UNE PAGE

   C'est la page vers laquelle mène « Services » dans le menu. Elle ne
   dit rien qui ne soit déjà dit ailleurs : chaque ligne reprend le nom
   d'une page service ou d'une option de contenu/offres.js, son prix
   quand il existe (« sur devis » sinon, jamais un prix deviné), et
   mène à la page qui en parle en détail.

   Une liste en lignes plutôt qu'une grille de cartes : on la lit de
   haut en bas comme une carte de restaurant, le prix aligné à droite.
   ========================================================= */
function pageServices() {
  const url = `${SITE}/services`;
  const svc = slug => SERVICES.find(x => x.slug === slug);
  const prixDe = s => {
    const p = s.offre ? offreParCle[s.offre] : s.optionCle ? optionParCle[s.optionCle] : null;
    return p && prixConnu(p) ? prixTexte(p) : '';
  };
  const LIGNES = {
    'creation-site-vitrine':     'Dire qui vous êtes, ce que vous faites, et pourquoi vous choisir.',
    'creation-boutique-en-ligne':'Vendre en ligne sans commission sur chaque commande.',
    'refonte-site-internet':     'Reprendre votre site sans perdre vos adresses ni votre référencement.',
    'referencement-local':       'Sortir quand on cherche votre métier près de chez vous.',
    'fiche-google-business':     'L’encadré que Google montre avant votre site.',
    'identite-de-marque':        'Un logo, des couleurs, et de quoi tenir dans le temps.'
  };
  const ICO = {
    'creation-site-vitrine': 'vitrine', 'creation-boutique-en-ligne': 'boutique',
    'refonte-site-internet': 'refonte', 'referencement-local': 'local',
    'fiche-google-business': 'fiche', 'identite-de-marque': 'marque'
  };
  /* Référencement local est rattaché à la formule Vitrine (sa page la
     présente) ; dans ce catalogue, on affiche son propre prix, celui de
     l'option mensuelle de la grille (contenu/offres.js). */
  const PRIX_PROPRE = { 'referencement-local': 'seo-local' };
  const prixService = (slug, s) => {
    const o = PRIX_PROPRE[slug] && optionParCle[PRIX_PROPRE[slug]];
    return o && prixConnu(o) ? prixTexte(o) : prixDe(s);
  };
  const deService = slug => { const s = svc(slug); return { slug, href: `/${slug}.html`, ico: ICO[slug], nom: s.nom.replace(/^Création de /, '').replace(/^./, c => c.toUpperCase()), ligne: LIGNES[slug], prix: prixService(slug, s) }; };
  const opt = cle => optionParCle[cle];
  const abo = offreParCle.abonnement;

  const GROUPES = [
    ['Votre site internet', 'On le dessine pour votre activité, il vous appartient.', [
      deService('creation-site-vitrine'),
      deService('creation-boutique-en-ligne'),
      deService('refonte-site-internet'),
      abo ? { href: '/tarifs.html#abonnement', ico: 'tarif', nom: 'Site en abonnement', ligne: 'Sans frais de départ, et le site est à vous au bout de 24 mois.', prix: prixTexte(abo) } : null
    ]],
    ['Être trouvé sur Google', 'Ce que voient les gens qui cherchent votre métier à côté de chez eux.', [
      deService('referencement-local'),
      deService('fiche-google-business')
    ]],
    ['Votre image', 'Qu’on vous reconnaisse, sur la vitrine comme sur l’écran.', [
      deService('identite-de-marque')
    ]],
    ['Faire revenir vos clients', 'Des outils simples, posés au comptoir.', [
      { href: '/outils-commercants.html#avis', ico: 'nfc', nom: opt('nfc-avis').nom.replace(/'/g, '’'), ligne: 'Le client approche son téléphone, l’avis s’ouvre.', prix: prixConnu(opt('nfc-avis')) ? prixTexte(opt('nfc-avis')) : 'Sur devis' },
      { href: '/outils-commercants.html#fidelite', ico: 'fidelite', nom: opt('fidelite').nom.replace(/'/g, '’'), ligne: 'Des tampons sur le téléphone, sans carton qui se perd.', prix: prixConnu(opt('fidelite')) ? prixTexte(opt('fidelite')) : 'Sur devis' }
    ]],
    ['Aller plus loin', 'Quand le besoin sort du cadre, ou que vous voulez apprendre.', [
      { href: '/contact.html', ico: 'code', nom: SUR_MESURE.nom, ligne: 'Réservation, espace client, connexion à votre caisse, site multilingue.', prix: 'Sur devis' },
      { href: '/mj-form.html', ico: 'formation', nom: 'Formations IA — MJ FORM', ligne: 'Des ateliers à Sète pour se servir de l’IA dans son commerce.', prix: '' }
    ]]
  ];

  /* Les six services du premier écran. Au repos : le fond neutre.
     Au survol (souris seulement), la photo du service en fond, en
     fondu enchaîné entre deux calques (main.js). Photos : PHOTOS_SVC. */
  const COURT = {
    'creation-site-vitrine': 'Site internet', 'creation-boutique-en-ligne': 'Vente en ligne',
    'refonte-site-internet': 'Site internet', 'referencement-local': 'Google',
    'fiche-google-business': 'Google', 'identite-de-marque': 'Image de marque'
  };
  const PLEIN = ['creation-site-vitrine', 'creation-boutique-en-ligne', 'refonte-site-internet',
    'referencement-local', 'fiche-google-business', 'identite-de-marque']
    .map(slug => { const d = deService(slug); return { slug, nom: d.nom, prix: d.prix, court: COURT[slug] }; });

  /* Le catalogue : une carte par service, rangées par famille. En haut
     de la carte, la photo du service quand il en a une (les six de
     PHOTOS_SVC), sinon son pictogramme en grand sur fond bleu pâle :
     toutes les cartes ont la même structure et la même hauteur de
     visuel. Toute la carte est le lien. */
  const carte = l => {
    const ph = l.slug && PHOTOS_SVC[l.slug];
    const visuel = ph
      ? `<img src="${photoSvc(l.slug, 800)}" width="${ph.m[0]}" height="${ph.m[1]}" alt="" loading="lazy" decoding="async">
            <span class="svc__ico svc__ico--pose" aria-hidden="true">${ICONES[l.ico] || ''}</span>`
      : `<span class="svc__ico svc__ico--grand" aria-hidden="true">${ICONES[l.ico] || ''}</span>`;
    const prix = l.prix ? l.prix.replace(/^à partir de /, '<small>dès</small> ') : '<small>Découvrir</small>';
    return `        <li><a href="${l.href}" class="svc">
          <span class="svc__v${ph ? '' : ' svc__v--ico'}">
            ${visuel}
          </span>
          <span class="svc__x">
            <span class="svc__t">${l.nom}</span>
            <span class="svc__d">${l.ligne}</span>
          </span>
          <span class="svc__b">
            <span class="svc__p">${prix}</span>
            <span class="svc__f" aria-hidden="true">&#8594;</span>
          </span>
        </a></li>`;
  };

  const ld = {
    '@context': 'https://schema.org', '@type': 'ItemList', name: 'Les services de MJ Agency',
    itemListElement: GROUPES.flatMap(g => g[2]).filter(Boolean).map((l, i) => ({ '@type': 'ListItem', position: i + 1, name: brut(l.nom), url: `${SITE}${l.href.replace(/\.html/, '')}` }))
  };

  return tete({
    url,
    titre: 'Nos services — sites, Google, identité, outils | MJ Agency',
    classeBody: 'nav-photo',
    prechargement: TETE_VT,
    desc: "Tous les services de MJ Agency à Sète : site vitrine, boutique en ligne, refonte, référencement local, fiche Google, identité de marque, cartes NFC et fidélité. Prix affichés.",
    ld: [ld, crumbLd([['Accueil', `${SITE}/`], ['Services', url]])]
  }) + `
<main class="wrap">

  <section class="sv" aria-labelledby="sv-t" data-sv>
    <div class="sv__fonds" aria-hidden="true">
      <img class="sv__c" alt="" width="1920" height="1280" decoding="async">
      <img class="sv__c" alt="" width="1920" height="1280" decoding="async">
      <div class="sv__voile"></div>
    </div>
    <div class="sv__in">
      <h1 class="sv__h" id="sv-t">Nos services</h1>
      <ul class="sv__l">
${PLEIN.map((x, k) => `        <li><a href="/${x.slug}.html" class="sv__a" data-i="${k}" data-photo="${photoSvc(x.slug, 1920)}" data-photo-m="${photoSvc(x.slug, 800)}" data-alt="${PHOTOS_SVC[x.slug].alt.replace(/"/g, '&quot;')}"><span class="sv__t">${x.nom}</span><span class="sv__m">${x.court}</span></a></li>`).join('\n')}
      </ul>
      <a href="#detail" class="sv__bas">Le détail et les prix <span class="arw" aria-hidden="true">&#8595;</span></a>
    </div>
  </section>

  <div class="container sv-detail" id="detail">
${filAriane([['Accueil', '/'], ['Services', null]])}
    <h2 class="h2">Le détail, et les prix.</h2>
    <p class="lead">Un site, être trouvé sur Google, une image qui vous ressemble, des outils pour faire revenir vos clients. Choisissez ce dont vous avez besoin, on vous dit le reste.</p>
  </div>

${GROUPES.map(([titre, sous, lignes], gi) => `  <section class="container svc-gr" aria-labelledby="svg-${gi}">
    <div class="svc-gr__h reveal">
      <h2 class="h3" id="svg-${gi}">${titre}</h2>
      <p>${sous}</p>
    </div>
    <ul class="svc-l reveal">
${lignes.filter(Boolean).map(carte).join('\n')}
    </ul>
  </section>`).join('\n\n')}

${bandeAppel('Vous ne savez pas<br>par où commencer&nbsp;?')}

</main>
${PIEDS_DE_PAGE}`;
}

/* =========================================================
   NOTRE MÉTHODE

   Rien d'inventé : les quatre étapes sont celles que décrit chaque
   page service (ETAPES_BASE), les délais sont ceux des fiches d'offre,
   et les engagements sont ceux qui accompagnent la grille de prix.
   Le jour où un de ces textes change, cette page suit.
   ========================================================= */
function pageMethode() {
  const url = `${SITE}/methode`;
  const avecDelai = OFFRES.filter(o => o.delai && !/identique/.test(o.delai));
  const howTo = {
    '@context': 'https://schema.org', '@type': 'HowTo',
    name: 'La méthode MJ Agency pour créer votre site',
    step: ETAPES_BASE.map(([t, d], i) => ({ '@type': 'HowToStep', position: i + 1, name: t, text: brut(d) }))
  };
  return tete({
    url,
    titre: 'Notre méthode — quatre étapes, un prix ferme | MJ Agency',
    desc: "Écoute, conception, création, mise en ligne : comment MJ Agency construit votre site, en combien de temps, et ce qui est écrit avant de commencer.",
    ld: [howTo, crumbLd([['Accueil', `${SITE}/`], ['Notre méthode', url]])]
  }) + `
<main class="wrap">

  <section class="container" style="padding-top:clamp(130px,18vh,200px);padding-bottom:clamp(28px,4vw,48px)">
${filAriane([['Accueil', '/'], ['Notre méthode', null]])}
    <div class="stack">
      <span class="eyebrow reveal">Notre méthode</span>
      <h1 class="display reveal">Quatre étapes,<br>zéro surprise.</h1>
      <p class="lead reveal">Le déroulé est le même pour un site d’une page ou une boutique. Ce qui change, c’est ce qu’on met dans chaque étape — et le temps qu’elle prend.</p>
    </div>
  </section>

  <section class="container" style="padding-bottom:var(--sec)" aria-labelledby="etapes-t">
    <h2 class="vh" id="etapes-t">Les quatre étapes</h2>
    <div class="steps reveal">
${ETAPES_BASE.map(([t, d], i) => `      <div class="step"><span class="step__ico" aria-hidden="true">${ICONES[PICTOS_ETAPES[i]]}</span><div class="step__no">0${i + 1}</div><h3 class="step__name">${t}</h3><p class="step__desc">${d}</p></div>`).join('\n')}
    </div>
  </section>

  <section class="container pad-y sep">
    <div class="sec-head reveal">
      <span class="eyebrow">Combien de temps</span>
      <h2 class="h2">Du premier rendez-vous<br>à la mise en ligne.</h2>
      <p class="lead">Les délais annoncés sur chaque formule, une fois le contenu réuni.</p>
    </div>
    <div class="compare reveal">
      <div class="compare__bloc">
${avecDelai.map(o => `        <div class="compare__l"><span><a href="/tarifs#${o.cle}">${o.nom}</a> · ${prixTexte(o)}</span><b>${o.delai}</b></div>`).join('\n')}
      </div>
    </div>
  </section>

  <section class="container pad-y sep">
    <div class="sec-head reveal">
      <span class="eyebrow">Écrit avant de commencer</span>
      <h2 class="h2">Ce qui ne bouge pas<br>en cours de route.</h2>
    </div>
    <div class="compare reveal">
      <div class="compare__bloc">
${REASSURANCE.map(([t, d]) => `        <div class="compare__l compare__l--txt"><span><b>${t}</b><br>${d}</span></div>`).join('\n')}
      </div>
    </div>
  </section>

${bandeAppel('On commence<br>par l’écoute ?')}

</main>
${PIEDS_DE_PAGE}`;
}

/* =========================================================
   OUTILS COMMERÇANTS
   ========================================================= */
function pageOutils() {
  const url = `${SITE}/outils-commercants`;
  const nfc = optionParCle['nfc-avis'];
  const fid = optionParCle['fidelite'];

  const faq = [
    ["Faut-il une application&nbsp;?",
     "Non, ni pour vous ni pour vos clients. La carte d'avis ouvre une page web, et la carte de fidélité fonctionne par QR code ou par NFC, dans le navigateur du téléphone."],
    ["Est-ce légal de demander des avis&nbsp;?",
     "Demander un avis à un vrai client, oui, tout à fait. Ce qui est interdit, c'est d'en acheter, d'en rédiger soi-même ou de ne solliciter que les clients contents en écartant les autres. Nous ne faisons ni l'un ni l'autre."],
    ["Que deviennent les données de fidélité&nbsp;?",
     "Elles restent les vôtres. Vous pouvez les exporter et les effacer quand vous voulez. Nous appliquons le minimum nécessaire. Pas de collecte qui ne serve pas directement au programme."]
  ];

  return tete({
    url,
    titre: "Carte NFC d'avis Google et de fidélité | MJ Agency",
    desc: "Deux outils simples pour les commerçants de l'Hérault : une carte NFC qui ouvre votre page d'avis Google, et une carte de fidélité digitale sans application.",
    ld: [faqLd(faq), crumbLd([['Accueil', `${SITE}/`], ['Outils commerçants', url]])]
  }) + `
<main class="wrap">

  <section class="container" style="padding-top:clamp(130px,18vh,200px);padding-bottom:clamp(28px,4vw,48px)">
    <div class="stack">
      <span class="eyebrow reveal">Outils commerçants</span>
      <h1 class="display reveal">Deux objets posés<br>près de la caisse.</h1>
      <p class="lead reveal">Ils ne remplacent pas un site. Ils font le travail que le site ne peut pas faire. Capter le client au moment où il est content, et lui donner une raison de revenir.</p>
    </div>
  </section>

  <section class="container pad-y sep" id="avis">
    <div class="outil">
      <div class="reveal">
        <span class="eyebrow">01 · Carte NFC d’avis Google</span>
        <h2 class="h2 mt-m">Le problème&nbsp;:<br>personne ne pense<br>à laisser un avis.</h2>
        <p class="lead mt-m">Vos clients sont contents et ne le disent nulle part. Leur demander de chercher votre fiche sur Google, c’est trois manipulations. La plupart abandonnent avant la fin.</p>
        <p class="prix-ligne mt-m">${prixTexte(nfc)}</p>
        <a href="/contact.html?offre=${encodeURIComponent("Carte NFC d'avis")}" class="btn btn--glow mt-m" data-devis data-sujet="Carte NFC d'avis">En commander une</a>
      </div>
      <div class="reveal">
        <h3 class="cap__name">Comment ça marche</h3>
        <ol class="outil__etapes">
          <li><b>1</b><span>Vous posez la carte près de la caisse, ou au comptoir.</span></li>
          <li><b>2</b><span>Le client approche son téléphone. Votre page d’avis s’ouvre toute seule.</span></li>
          <li><b>3</b><span>Il écrit, il valide. Aucune application à installer, aucune recherche à faire.</span></li>
        </ol>
        <p class="zone__note mt-m">${nfc.desc}</p>
      </div>
    </div>
  </section>

  <section class="container pad-y sep" id="fidelite">
    <div class="outil">
      <div class="reveal">
        <span class="eyebrow">02 · Carte de fidélité digitale</span>
        <h2 class="h2 mt-m">Le problème&nbsp;:<br>la carte en carton<br>reste au fond du sac.</h2>
        <p class="lead mt-m">Elle se perd, elle se mouille, le client l’oublie. Et vous n’avez aucun moyen de savoir qui revient, ni à quelle fréquence.</p>
        <p class="prix-ligne mt-m">${prixTexte(fid)}</p>
        <a href="/contact.html?offre=${encodeURIComponent('Carte de fidélité digitale')}" class="btn btn--glow mt-m" data-devis data-sujet="Carte de fidélité digitale">En parler</a>
      </div>
      <div class="reveal">
        <h3 class="cap__name">Comment ça marche</h3>
        <ol class="outil__etapes">
          <li><b>1</b><span>Le client scanne un QR code ou approche son téléphone, une fois.</span></li>
          <li><b>2</b><span>Sa carte vit dans son navigateur. Rien à installer.</span></li>
          <li><b>3</b><span>À chaque passage, vous validez un point. Il voit où il en est.</span></li>
        </ol>
        <p class="zone__note mt-m">${fid.desc}</p>
      </div>
    </div>
  </section>

  <section class="container pad-y sep">
    <div class="split">
      <div class="reveal">
        <span class="eyebrow">Déjà en service</span>
        <h2 class="h2 mt-m">Chez un<br>boucher sétois</h2>
      </div>
      <div class="reveal">
        <p class="lead">Le programme de fidélité en ligne de la Boucherie Vatuone fonctionne exactement sur ce principe. Pas d’application, une carte qui vit dans le téléphone, et des points validés au comptoir.</p>
        <a href="/work.html" class="link-t mt-m">Voir nos réalisations <span class="arw" aria-hidden="true">↗</span></a>
      </div>
    </div>
  </section>

${blocFaq(faq, 'Questions fréquentes', 'Ce qu’on nous demande<br>sur ces deux outils.')}

${bandeAppel()}

</main>
${PIEDS_DE_PAGE}`;
}

/* =========================================================
   ÉTUDE DE CAS — COUVREUR PROXIMITÉ 34
   ========================================================= */
function pageCouvreur() {
  const url = `${SITE}/realisation-couvreur-proximite-34`;

  const ld = {
    '@context': 'https://schema.org', '@type': 'CreativeWork',
    name: 'Couvreur Proximité 34 — site internet',
    headline: "Couvreur Proximité 34 : plus de trente pages pour être trouvé dans tout l'Hérault",
    about: { '@type': 'LocalBusiness', name: 'Couvreur Proximité 34', url: 'https://couvreurproximite34.fr',
             address: { '@type': 'PostalAddress', addressLocality: 'Frontignan', addressRegion: 'Hérault', addressCountry: 'FR' } },
    creator: { '@type': 'ProfessionalService', name: 'MJ Agency', '@id': `${SITE}/#agence` },
    datePublished: '2026-11',
    url,
    image: `${SITE}/assets/img/couvreur-bureau.webp`,
    inLanguage: 'fr-FR'
  };

  return tete({
    url,
    titre: "Couvreur Proximité 34 — étude de cas | MJ Agency",
    desc: "Le site de Couvreur Proximité 34, couvreur zingueur à Frontignan : plus de 30 pages, 11 services, 14 communes, domaine et fiche Google compris.",
    ld: [ld, crumbLd([['Accueil', `${SITE}/`], ['Réalisations', `${SITE}/work`], ['Couvreur Proximité 34', url]])]
  }) + `
<main class="wrap">

  <section class="container" style="padding-top:clamp(130px,18vh,200px);padding-bottom:clamp(28px,4vw,48px)">
    <div class="stack">
      <span class="eyebrow reveal">Étude de cas · Client</span>
      <h1 class="display reveal">Couvreur<br>Proximité 34</h1>
      <p class="lead reveal">Couvreur zingueur à Frontignan. Un site de plus de trente pages, construit pour être trouvé dans tout l’Hérault, jusqu’aux petits villages.</p>
      <ul class="trust reveal" aria-label="Chiffres du projet">
        <li><b>30+</b> pages</li>
        <li><b>11</b> services</li>
        <li><b>14</b> pages villes</li>
        <li><b>5,0</b> sur 5 · 15 avis</li>
      </ul>
    </div>
  </section>

  <section class="container" style="padding-bottom:var(--sec)">
    <!-- Image d'ouverture : c'est l'élément le plus grand de l'écran, donc
         celui que Lighthouse chronomètre. La différer retardait le LCP de
         près d'une seconde. -->
    <div class="figure reveal" style="aspect-ratio:16/10">
      <picture>
        <source srcset="/assets/img/couvreur-bureau.avif" type="image/avif">
        <img src="/assets/img/couvreur-bureau.webp" width="1400" height="875"
             loading="eager" fetchpriority="high" decoding="async"
             alt="Page d’accueil du site Couvreur Proximité 34 : titre « Couvreur à Frontignan, votre toiture entre de bonnes mains »">
      </picture>
    </div>
  </section>

  <section class="container pad-y sep">
    <div class="article reveal">
      <div class="article__bloc">
        <h2>Le besoin</h2>
        <p>Un couvreur zingueur installé à Frontignan, qui intervient bien au-delà de sa commune. Tout le bassin de Thau, la métropole, et une bonne partie du département jusqu’aux villages où personne ne va chercher un artisan en ligne.</p>
        <p>Deux demandes, formulées dès le premier rendez-vous. Être trouvé partout où il se déplace réellement, village par village. Et ne pas avoir un site qui « fasse fait par une intelligence artificielle » — ses mots. Dans un métier où la confiance se joue avant l’appel, un site qui ressemble à tous les autres travaille contre vous.</p>
      </div>
      <div class="article__bloc">
        <h2>Ce que nous avons livré</h2>
        <p>Un site de plus de trente pages. Onze pages de services, une par prestation réellement proposée ; quatorze pages villes, une par commune où il se déplace vraiment ; et sept pages secteurs pour les regroupements qui ont du sens.</p>
        <p>Chaque page a un contenu qui lui est propre. C’est le travail le plus long et c’est le seul qui compte. Une page ville dont on ne change que le nom de la commune est détectée par Google comme une page satellite, et déclassée. Nous avons écrit chacune à partir de ce que le couvreur sait de son terrain.</p>
        <p>Au-delà du site, nous avons géré le nom de domaine, la fiche Google Business et l’adresse e-mail professionnelle. C’est souvent ce qui bloque un artisan. Il veut bien un site, mais il ne veut pas devenir administrateur système.</p>
      </div>
      <div class="article__bloc">
        <h2>L’architecture de référencement</h2>
        <p>Le principe est simple à énoncer et long à exécuter. Une page par intention de recherche. Quelqu’un qui tape « réparation de toiture Gigean » et quelqu’un qui tape « zingueur Balaruc » ne cherchent pas la même chose, et une page unique ne peut pas répondre correctement aux deux.</p>
        <p>Chaque page de service renvoie vers les communes où il intervient ; chaque page ville renvoie vers son secteur et vers les communes voisines. Ce maillage fait que Google comprend le périmètre réel de l’entreprise, au lieu de le deviner.</p>
        <p>S’y ajoutent les données structurées — service, zone desservie, questions fréquentes, fil d’Ariane — et les fondations qui ne se voient pas. Un site statique qui s’affiche en moins de deux secondes sur un téléphone, parce qu’un artisan se cherche en déplacement, souvent avec une connexion moyenne.</p>
      </div>
      <div class="article__bloc">
        <h2>Le résultat</h2>
        <p>Le site est en ligne depuis novembre 2026. L’entreprise affiche 5,0 sur 5 pour 15 avis clients sur sa fiche Google.</p>
        <p>Nous ne donnerons pas de chiffres de trafic ou de conversion. Ils seraient trop récents pour être honnêtes. Ce que nous pouvons montrer, c’est le travail — et vous pouvez le vérifier vous-même, le site est en ligne.</p>
      </div>
    </div>
  </section>

  <section class="container pad-y sep">
    <div class="split">
      <div class="reveal">
        <span class="eyebrow">Sur mobile</span>
        <h2 class="h2 mt-m">Pensé pour<br>le téléphone</h2>
        <p class="lead mt-m">C’est là que se cherche un artisan. En déplacement, souvent dans l’urgence, parfois sur un toit. Le numéro est visible en permanence, et la page s’affiche avant qu’on ait le temps de repartir.</p>
        <a href="https://couvreurproximite34.fr" target="_blank" rel="noopener" class="btn btn--glow mt-m">Voir le site en ligne <span class="arw" aria-hidden="true">↗</span></a>
      </div>
      <!-- La capture fait 520×1125. On la recadre par le haut plutôt que
           de la déformer dans un cadre qui n'a pas ses proportions. -->
      <div class="figure reveal" style="aspect-ratio:3/4;max-width:340px;margin-inline:auto">
        <picture>
          <source srcset="/assets/img/couvreur-mobile.avif" type="image/avif">
          <img src="/assets/img/couvreur-mobile.webp" width="520" height="1125" loading="lazy" decoding="async"
               style="width:100%;height:100%;object-fit:cover;object-position:top"
               alt="Le site Couvreur Proximité 34 affiché sur un téléphone">
        </picture>
      </div>
    </div>
  </section>

${bandeAppel('Le même travail,<br>pour votre métier&nbsp;?')}

</main>
${PIEDS_DE_PAGE}`;
}

/* =========================================================
   GUIDES
   ========================================================= */
/* Le blog : les articles du plus récent au plus ancien. */
const MOIS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const dateFr = d => { const [a, m, j] = d.split('-').map(Number); return `${j} ${MOIS[m - 1]} ${a}`; };
const ARTICLES = [...GUIDES].sort((a, b) => b.date.localeCompare(a.date));

function pageGuide(g) {
  const url = `${SITE}/guides/${g.slug}`;
  const svc = serviceParSlug[g.service];

  const ld = {
    '@context': 'https://schema.org', '@type': 'Article',
    headline: g.titre,
    description: g.desc,
    datePublished: g.date, dateModified: g.date,
    author: { '@type': 'Organization', name: 'MJ Agency', url: `${SITE}/` },
    publisher: { '@type': 'Organization', name: 'MJ Agency', url: `${SITE}/` },
    mainEntityOfPage: url, inLanguage: 'fr-FR',
    image: `${SITE}/assets/img/og.png`
  };

  return tete({
    url, titre: g.titreSeo, desc: g.desc,
    ld: [ld, crumbLd([['Accueil', `${SITE}/`], ['Blog', `${SITE}/guides`], [g.titre, url]])]
  }) + `
<main class="wrap">

  <section class="container" style="padding-top:clamp(130px,18vh,200px);padding-bottom:clamp(28px,4vw,44px)">
${filAriane([['Accueil', '/'], ['Blog', '/guides'], [g.titre.length > 42 ? g.titre.slice(0, 40) + '…' : g.titre, null]])}
    <div class="legal-tete">
      <span class="eyebrow reveal"><time datetime="${g.date}">${dateFr(g.date)}</time> · ${g.lecture} de lecture</span>
      <h1 class="h2 reveal">${g.titre}</h1>
      <p class="article__chapo reveal" style="margin-top:var(--s2)">${g.resume}</p>
    </div>
  </section>

  <section class="container pad-y sep">
    <div class="article reveal">
${g.corps.map(([t, ps]) => `      <div class="article__bloc">
        <h2>${t}</h2>
${ps.map(p => `        <p>${p}</p>`).join('\n')}
      </div>`).join('\n')}
    </div>
  </section>

  <section class="container pad-y sep">
    <div class="sec-head reveal">
      <span class="eyebrow">Pour aller plus loin</span>
      <h2 class="h2">La suite logique</h2>
    </div>
    <div class="secteurs reveal">
      <a href="/tarifs.html" class="secteur">
        <span class="secteur__n">Nos tarifs</span>
        <span class="secteur__d">Les prix annoncés d’avance, offre par offre, avec ce qui est compris.</span>
        <span class="guide__go">Voir les tarifs ↗</span>
      </a>
      ${svc ? `<a href="/${svc.slug}.html" class="secteur">
        <span class="secteur__n">${svc.nom}</span>
        <span class="secteur__d">${svc.intro}</span>
        <span class="guide__go">En savoir plus ↗</span>
      </a>` : ''}
      <a href="/guides/index.html" class="secteur">
        <span class="secteur__n">Les autres articles</span>
        <span class="secteur__d">Tout ce qu’on explique avant qu’on nous le demande.</span>
        <span class="guide__go">Voir le blog ↗</span>
      </a>
    </div>
  </section>

${bandeAppel()}

</main>
${PIEDS_DE_PAGE}`;
}

function pageGuidesIndex() {
  const url = `${SITE}/guides`;
  return tete({
    url,
    titre: "Blog : sites internet, SEO local et avis Google | MJ Agency",
    desc: "Le blog de MJ Agency pour les commerçants et artisans de l'Hérault : prix d'un site, référencement local, avis Google, refonte, boutique en ligne, identité de marque.",
    ld: [crumbLd([['Accueil', `${SITE}/`], ['Blog', url]])]
  }) + `
<main class="wrap">

  <section class="container" style="padding-top:clamp(130px,18vh,200px);padding-bottom:clamp(28px,4vw,48px)">
    <div class="stack">
      <span class="eyebrow reveal">Blog</span>
      <h1 class="display reveal">Ce qu’on explique<br>avant qu’on nous<br>le demande.</h1>
      <p class="lead reveal">Des réponses complètes aux questions qu’on nous pose en rendez-vous. Vous pouvez les lire sans nous appeler, c’est fait pour.</p>
    </div>
  </section>

  <section class="container" style="padding-bottom:var(--sec)">
    <div class="guides reveal">
${ARTICLES.map(g => `      <a href="/guides/${g.slug}.html" class="guide">
        <span class="guide__meta"><time datetime="${g.date}">${dateFr(g.date)}</time> · ${g.lecture} de lecture</span>
        <span class="guide__t">${g.titre}</span>
        <span class="guide__r">${g.resume}</span>
        <span class="guide__go">Lire l’article ↗</span>
      </a>`).join('\n')}
    </div>
  </section>

${bandeAppel()}

</main>
${PIEDS_DE_PAGE}`;
}

/* =========================================================
   404
   ========================================================= */
/* =========================================================
   LA PAGE MJ FORM

   MJ FORM est un site à part, sur un autre domaine. Les liens y
   partaient directement : le visiteur quittait mjagency.eu sans savoir
   où il allait ni pourquoi, et se retrouvait sur une marque qu'il ne
   connaissait pas. Cette page fait l'introduction, puis l'envoie.

   Tout ce qui est écrit ici vient du site MJ FORM lui-même — titres,
   intitulés d'ateliers, format. Rien n'est inventé : ce serait vendre à
   la place de l'autre.

   rel="noopener" et pas "nofollow" : c'est votre propre site, le lien
   doit transmettre son autorité.
   ========================================================= */
function pageMjForm() {
  const atelier = (titre, texte) =>
    `        <li class="mjf__a">
          <h3 class="mjf__a-t">${titre}</h3>
          <p class="mjf__a-d">${texte}</p>
        </li>`;

  return tete({
    url: `${SITE}/mj-form`,
    titre: 'MJ FORM — ateliers et formations IA à Sète | MJ Agency',
    desc: "MJ FORM, c'est notre branche formation : des ateliers IA à Sète et en ligne, en petit groupe, applicables dès le lendemain.",
    ld: [crumbLd([['Accueil', '/'], ['MJ FORM', '/mj-form']])]
  }) + `
<main class="wrap">

  <section class="sur-nuit bloc-rond--bas fond-motif mjf-hero">
    <div class="container mjf-hero__in">
      <div>
        <span class="eyebrow reveal">Notre branche formation</span>
        <h1 class="display reveal">MJ FORM&nbsp;: l’IA,<br>expliquée à des commerçants.</h1>
        <p class="lead reveal">Des ateliers à Sète et en ligne, en petit groupe, sans jargon. On y apprend à se servir de l’IA dans son activité — pas à en parler.</p>
        <div class="hero__actions reveal">
          <a href="${MJFORM}" target="_blank" rel="noopener" class="btn btn--glow">Voir les ateliers et les dates <span class="arw" aria-hidden="true">&#8599;</span></a>
          <a href="${ESPACE_MJFORM}" target="_blank" rel="noopener" class="btn">Espace stagiaire</a>
        </div>
        <p class="mjf-hero__n reveal">MJ FORM a son propre site. Le lien ouvre un nouvel onglet.</p>
      </div>
      <div class="mjf-hero__viz reveal" aria-hidden="true">
        <div class="mjf-carte">
          <span class="mjf-carte__m"><i></i> MJ&nbsp;FORM</span>
          <span class="mjf-carte__t">Atelier découverte</span>
          <span class="mjf-carte__d">Sète &middot; en petit groupe</span>
          <span class="mjf-carte__b"></span>
        </div>
      </div>
    </div>
  </section>

  <section class="container pad-y sep">
    <div class="sec-head reveal">
      <span class="eyebrow">Ce que c’est</span>
      <h2 class="h2">Quatre ateliers,<br>du premier pas à vos propres agents.</h2>
      <p class="lead">Le programme est tenu par MJ FORM et évolue&nbsp;; voici ce qu’il couvre aujourd’hui.</p>
    </div>
    <ul class="mjf__l reveal">
${atelier('Atelier découverte', 'Le premier pas. À quoi sert vraiment l’IA dans un commerce, et à quoi elle ne sert pas.')}
${atelier('Maîtriser Claude et les assistants IA', 'Se servir des assistants comme d’un outil de travail, pas comme d’un gadget.')}
${atelier('Créer ses propres agents IA', 'Faire exécuter des tâches répétitives par un agent qu’on a réglé soi-même.')}
${atelier('Concevoir ses propres solutions', 'Aller plus loin. Bâtir un outil qui répond à son métier.')}
    </ul>
  </section>

  <section class="container pad-y sep">
    <div class="mjf__pour reveal">
      <div>
        <span class="eyebrow">Comment ça se passe</span>
        <h2 class="h2">En petit groupe,<br>près de chez vous.</h2>
      </div>
      <ul class="ticks">
        <li>En présentiel à Sète, ou en ligne à votre rythme</li>
        <li>En petit groupe, pour pouvoir poser ses questions</li>
        <li>Sans jargon, et applicable dès le lendemain</li>
        <li>Un espace stagiaire qui garde tout votre parcours au même endroit</li>
      </ul>
    </div>
  </section>

  <section class="sur-nuit bloc-rond appel fond-motif" aria-labelledby="mjf-cta">
    <div class="container appel__in reveal">
      <div class="appel__txt">
        <span class="eyebrow">Le site de MJ FORM</span>
        <h2 class="h2" id="mjf-cta">Les dates,<br>les tarifs, l’inscription.</h2>
        <p class="lead">Tout se passe sur le site de MJ FORM. C’est là que le calendrier est tenu à jour.</p>
        <div class="hero__actions appel__btns">
          <a href="${MJFORM}" target="_blank" rel="noopener" class="btn btn--glow">Aller sur MJ FORM <span class="arw" aria-hidden="true">&#8599;</span></a>
          <a href="/contact.html" class="btn">Nous poser la question</a>
        </div>
      </div>
      <ul class="appel__l">
        <li>
          <span class="appel__i">${ICONES.formation}</span>
          <span><b>C’est la même maison</b>MJ FORM et MJ Agency, ce sont les mêmes personnes, à Sète.</span>
        </li>
        <li>
          <span class="appel__i">${ICONES.maison}</span>
          <span><b>À Sète, en vrai</b>Les ateliers se tiennent sur place, pas seulement derrière un écran.</span>
        </li>
      </ul>
    </div>
  </section>

</main>
${PIEDS_DE_PAGE}`;
}

/* =========================================================
   L'ESPACE PROJET — DEMANDE D'ACCÈS

   « Connexion » menait jusqu'ici à l'espace stagiaire de MJ FORM, qui
   est la branche formation : un client qui a commandé un site y arrivait
   sur un portail qui ne le concerne pas.

   Ce que cette page EST : le formulaire par lequel un client demande ses
   accès, avec son SIRET, et par lequel nous vérifions qu'il est bien le
   responsable de l'entreprise avant d'ouvrir quoi que ce soit.

   Ce qu'elle N'EST PAS : un écran de connexion. Il n'y a pas de comptes,
   pas de mots de passe et pas de base de données sur ce site — c'est un
   site statique. Afficher un champ « mot de passe » qui n'authentifie
   rien tromperait le visiteur. Les accès sont donc envoyés par email
   après vérification, et la page le dit en toutes lettres.

   Le jour où l'espace aura de vrais comptes, c'est ce formulaire qui
   deviendra l'inscription, et le bouton « Connexion » du menu pointera
   sur l'écran de connexion. Rien d'autre ne bouge.
   ========================================================= */
function pageEspaceClient() {
  const url = `${SITE}/espace-client`;

  const pt = (ico, t, d) =>
    `        <li>
          <span class="appel__i">${ICONES[ico]}</span>
          <span><b>${t}</b>${d}</span>
        </li>`;

  return tete({
    url,
    titre: 'Espace projet client — suivre l’avancée de son site | MJ Agency',
    desc: "Demandez vos accès à l'espace projet MJ Agency : suivez l'avancée de votre site, retrouvez vos maquettes, vos validations et vos documents au même endroit.",
    ld: [crumbLd([['Accueil', '/'], ['Espace client', '/espace-client']])]
  }).replace('<meta name="robots" content="index, follow, max-image-preview:large">',
             '<meta name="robots" content="noindex, follow">') + `
<main class="wrap">

  <section class="sur-nuit bloc-rond--bas fond-motif ec-hero">
    <div class="container ec-hero__in">
      <div>
        <span class="eyebrow reveal">Espace projet</span>
        <h1 class="display reveal">Votre projet,<br>suivi au même endroit.</h1>
        <p class="lead reveal">Les maquettes, ce qui est validé, ce qui reste à faire, et les documents du chantier. Vous n’avez plus à chercher dans vos emails.</p>
        <p class="ec-hero__n reveal">Réservé aux clients MJ Agency. L’accès s’ouvre avec le SIRET de votre entreprise.</p>
      </div>

      <ul class="ec-liste reveal">
${pt('travaux', 'Où en est le site', 'L’étape en cours, ce qui est terminé, et la date visée pour la suivante.')}
${pt('conception', 'Vos maquettes à valider', 'Vous dites oui ou vous demandez une correction, sans rien réinstaller.')}
${pt('cle', 'Vos accès et vos fichiers', 'Le nom de domaine, les identifiants, les factures. Ils sont à vous, ils restent disponibles.')}
      </ul>
    </div>
  </section>

  <section class="container pad-y sep" id="demande">
    <div class="ec-demande">
      <div class="ec-demande__txt reveal">
        <span class="eyebrow">Demander mes accès</span>
        <h2 class="h2">Le SIRET,<br>et c’est tout.</h2>
        <p class="lead">Nous vérifions qu’il correspond bien à un projet en cours chez nous, puis nous vous envoyons vos accès par email. Comptez une journée ouvrée.</p>
        <ul class="ticks">
          <li>Aucun mot de passe à choisir maintenant</li>
          <li>Le SIRET sert uniquement à vous reconnaître comme client</li>
          <li>Pas encore client&nbsp;? <a href="/contact.html">Parlons de votre projet</a></li>
        </ul>
      </div>

      <form class="form ec-form reveal" data-acces novalidate>
        <div class="field"><input type="text" id="ec-nom" name="name" placeholder=" " autocomplete="name" required><label for="ec-nom">Votre nom</label></div>
        <div class="field"><input type="text" id="ec-soc" name="company" placeholder=" " autocomplete="organization" required><label for="ec-soc">Nom de l’entreprise</label></div>
        <div class="field">
          <input type="text" id="ec-siret" name="siret" placeholder=" " inputmode="numeric"
                 autocomplete="off" maxlength="20" required
                 aria-describedby="ec-siret-aide">
          <label for="ec-siret">Numéro SIRET</label>
        </div>
        <p class="field__aide" id="ec-siret-aide">14 chiffres. Il figure sur vos factures et sur votre avis de situation Insee.</p>
        <div class="field"><input type="email" id="ec-mail" name="email" placeholder=" " autocomplete="email" required><label for="ec-mail">Email</label></div>
        <div class="field"><input type="tel" id="ec-tel" name="telephone" placeholder=" " autocomplete="tel"><label for="ec-tel">Téléphone (optionnel)</label></div>
        <div class="field"><textarea id="ec-msg" name="message" placeholder=" "></textarea><label for="ec-msg">Un mot, si besoin (optionnel)</label></div>

        <!-- Piège à robots : invisible et hors du parcours clavier -->
        <input type="text" name="site" tabindex="-1" autocomplete="off" aria-hidden="true"
               style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">

        <div class="form-msg" role="status"></div>

        <button type="submit" class="btn btn--glow" data-magnetic="0.25">Demander mes accès <span class="arw" aria-hidden="true">&#8594;</span></button>
        <p class="dim" style="font-size:13px">Votre SIRET et vos coordonnées servent uniquement à ouvrir votre accès. Voir la <a href="/confidentialite.html" style="color:var(--blue);text-decoration:underline">politique de confidentialité</a>.</p>
      </form>
    </div>
  </section>

  <section class="container pad-y--serre sep">
    <div class="ec-autre reveal">
      <div>
        <h2 class="h3">Vous cherchiez l’espace stagiaire&nbsp;?</h2>
        <p>Les formations, c’est MJ FORM — notre branche formation, avec son propre espace et son propre site.</p>
      </div>
      <a href="/mj-form.html" class="btn">Aller vers MJ FORM</a>
    </div>
  </section>

</main>
${PIEDS_DE_PAGE}`;
}


/* =========================================================
   LA BOUTIQUE, LA CARTE CADEAU ET LE PANIER

   CE QUI EST VENDABLE, ET CE QUI NE L'EST PAS
   -------------------------------------------
   Six prestations complémentaires existent dans contenu/offres.js.
   TROIS ont un prix ferme (identité de marque, page supplémentaire,
   référencement local mensuel). Les trois autres ont `prix: null` —
   personne n'a encore arrêté leur tarif.

   Seules celles qui ont un prix peuvent entrer dans un panier : un
   panier dont on ne connaît pas le total n'est pas un panier. Les
   autres portent « Demander un prix » et mènent au formulaire de
   contact, pré-rempli. Le jour où leur prix est fixé dans offres.js,
   elles basculent toutes seules du second groupe vers le premier.

   Les trois formules de site ne sont pas dans la boutique non plus :
   elles sont « à partir de », et un « à partir de » ne se met pas au
   panier. Elles passent par le devis, comme avant.

   CE QUE LE BOUTON FINAL FAIT VRAIMENT
   ------------------------------------
   Il n'encaisse rien. Le paiement en ligne n'est pas branché, et la
   page le dit à l'endroit où on s'attend à payer, pas en petits
   caractères. Le panier part à l'agence comme une commande à chiffrer,
   et le visiteur reçoit un devis. C'est la vérité du moment ; le jour
   où un prestataire de paiement est en place, c'est ce bouton qui
   change, pas le reste de la page.
   ========================================================= */

/* Prix fermes d'un côté, prix à établir de l'autre. La frontière est
   la donnée elle-même, pas une liste écrite à la main ici. */
const BOUTIQUE_FERMES = OPTIONS.filter(o => typeof o.prix === 'number');
const BOUTIQUE_DEVIS  = OPTIONS.filter(o => typeof o.prix !== 'number');

const PICTOS_OPTIONS = {
  entretien: 'bouclier', 'nfc-avis': 'nfc', fidelite: 'fidelite',
  identite: 'marque', 'page-sup': 'vitrine', 'seo-local': 'local'
};

function pageBoutique() {
  const url = `${SITE}/boutique`;

  const carteF = o => {
    const prix = o.prix.toLocaleString('fr-FR').replace(/ | /g, '&nbsp;');
    return `        <li class="bq">
          <span class="bq__i" aria-hidden="true">${ICONES[PICTOS_OPTIONS[o.cle] || 'tarif']}</span>
          <h3 class="bq__t">${o.nom}</h3>
          <p class="bq__d">${o.desc}</p>
          <p class="bq__p"><b>${prix}&nbsp;€</b>${o.unite ? `<span>${o.unite}</span>` : ''}</p>
          <button type="button" class="btn btn--glow bq__b"
                  data-ajout="${o.cle}" data-nom="${o.nom}" data-prix="${o.prix}"
                  data-unite="${o.unite || ''}">Ajouter au panier</button>
        </li>`;
  };

  const carteD = o => `        <li class="bq bq--devis">
          <span class="bq__i" aria-hidden="true">${ICONES[PICTOS_OPTIONS[o.cle] || 'tarif']}</span>
          <h3 class="bq__t">${o.nom}</h3>
          <p class="bq__d">${o.desc}</p>
          <p class="bq__p bq__p--devis">Prix à établir ensemble</p>
          <a href="/contact?offre=${encodeURIComponent(o.nom)}" class="btn bq__b" data-devis data-sujet="${o.nom}">Demander un prix</a>
        </li>`;

  return tete({
    url,
    titre: 'Boutique — prestations à prix fixe | MJ Agency',
    desc: "Les prestations MJ Agency à prix affiché : identité de marque, page supplémentaire, référencement local mensuel, carte cadeau. Prix fermes, sans abonnement caché.",
    ld: [crumbLd([['Accueil', '/'], ['Boutique', '/boutique']])]
  }) + `
<main class="wrap">

  <section class="container bq-hero">
    <span class="eyebrow reveal">Boutique</span>
    <h1 class="display reveal">Ce qui a déjà<br>son prix.</h1>
    <p class="lead reveal">Les prestations ci-dessous se commandent telles quelles. Les sites,
    eux, sont annoncés « à partir de » — ils passent par un devis, parce que leur prix dépend
    de ce qu'il y a dedans. <a href="/tarifs.html" class="link-t">Voir les formules de site
    <span class="arw" aria-hidden="true">&#8594;</span></a></p>
  </section>

  <section class="container bq-sec" aria-labelledby="bq-f">
    <h2 class="h2 reveal" id="bq-f">À commander directement</h2>
    <ul class="bql reveal">
${BOUTIQUE_FERMES.map(carteF).join('\n')}
        <li class="bq bq--cadeau">
          <span class="bq__i" aria-hidden="true">${ICONES.cadeau}</span>
          <h3 class="bq__t">Carte cadeau</h3>
          <p class="bq__d">Le montant que vous voulez, valable sur n'importe quelle prestation.
          Elle est envoyée par email au nom de la personne de votre choix.</p>
          <p class="bq__p bq__p--libre">Montant libre</p>
          <a href="/carte-cadeau" class="btn btn--glow bq__b">Composer la carte</a>
        </li>
    </ul>
  </section>

  <section class="container bq-sec" aria-labelledby="bq-d">
    <h2 class="h2 reveal" id="bq-d">À chiffrer ensemble</h2>
    <p class="lead reveal">Ces trois-là dépendent trop de votre situation pour avoir un prix
    unique — le nombre de cartes, la taille du catalogue, le rythme du suivi. On le fixe
    après vous avoir écouté, et il ne bouge plus ensuite.</p>
    <ul class="bql reveal">
${BOUTIQUE_DEVIS.map(carteD).join('\n')}
    </ul>
  </section>

${bandeAppel()}
</main>
${PIEDS_DE_PAGE}`;
}

function pageCarteCadeau() {
  const url = `${SITE}/carte-cadeau`;
  const montants = [50, 100, 250, 500];

  return tete({
    url,
    titre: 'Carte cadeau MJ Agency — montant libre',
    desc: "Offrir une carte cadeau MJ Agency : montant libre, valable sur toutes nos prestations, envoyée par email au nom de votre choix.",
    ld: [crumbLd([['Accueil', '/'], ['Boutique', '/boutique'], ['Carte cadeau', '/carte-cadeau']])]
  }) + `
<main class="wrap">

  <section class="container cc">
    <div class="cc__x">
      <span class="eyebrow reveal">Carte cadeau</span>
      <h1 class="display reveal">Offrir un site,<br>ou juste un coup de main.</h1>
      <p class="lead reveal">Le montant est libre et se déduit de n'importe quelle prestation.
      Un site, une carte NFC, une séance de formation. Elle ne se périme pas en un an —
      la durée de validité est écrite sur la carte, et elle est d'un an minimum.</p>
    </div>

    <!-- La carte se compose à gauche et se met à jour à droite. Aucun
         chiffre n'est écrit dans ce formulaire : le montant est celui
         que le visiteur choisit, et le récapitulatif le recopie. -->
    <form class="cc__f reveal" data-cadeau novalidate>
      <fieldset class="cc__g">
        <legend class="cc__l">Le montant</legend>
        <div class="cc__m">
${montants.map(m => `          <button type="button" class="cc__mb" data-montant="${m}">${m}&nbsp;€</button>`).join('\n')}
        </div>
        <div class="field cc__libre">
          <input type="number" id="cc-montant" name="montant" min="20" max="5000" step="10"
                 inputmode="numeric" placeholder=" " required>
          <label for="cc-montant">Ou un autre montant, en euros</label>
        </div>
        <p class="cc__n">De 20 à 5 000 €. Au-delà, écrivez-nous. Une carte de ce montant
        se prépare avec vous.</p>
      </fieldset>

      <fieldset class="cc__g">
        <legend class="cc__l">Pour qui</legend>
        <div class="field"><input type="text" id="cc-dest" name="destinataire" placeholder=" " required><label for="cc-dest">Prénom et nom du destinataire</label></div>
        <div class="field"><input type="text" id="cc-de" name="de" placeholder=" "><label for="cc-de">De la part de (optionnel)</label></div>
        <div class="field"><textarea id="cc-mot" name="mot" placeholder="" maxlength="240"></textarea><label for="cc-mot">Un mot à glisser (optionnel)</label></div>
      </fieldset>

      <button type="submit" class="btn btn--glow cc__ok">Ajouter au panier</button>
      <p class="form-msg" role="status"></p>
    </form>

    <!-- L'aperçu. aria-live pour que le montant choisi soit annoncé :
         sans ça, quelqu'un qui n'a pas l'écran ne saurait jamais ce que
         son clic a changé. -->
    <div class="cc__ap reveal" aria-live="polite">
      <div class="cc__carte">
        <span class="cc__marque"><span class="dot" aria-hidden="true"></span>MJ <em>Agency</em></span>
        <span class="cc__val" data-cc-montant>—</span>
        <span class="cc__pour" data-cc-pour>Pour quelqu'un</span>
        <span class="cc__mot" data-cc-mot></span>
        <span class="cc__pied">Valable un an · Déductible de toute prestation</span>
      </div>
    </div>
  </section>

${bandeAppel()}
</main>
${PIEDS_DE_PAGE}`;
}

function pagePanier() {
  const url = `${SITE}/panier`;
  return tete({
    url,
    titre: 'Votre panier | MJ Agency',
    desc: "Le récapitulatif de ce que vous avez choisi chez MJ Agency.",
    ld: [crumbLd([['Accueil', '/'], ['Panier', '/panier']])]
  }).replace('<meta name="robots" content="index, follow, max-image-preview:large">',
             '<meta name="robots" content="noindex, follow">') + `
<main class="wrap">

  <section class="container pn">
    <span class="eyebrow reveal">Panier</span>
    <h1 class="display reveal">Ce que vous<br>avez choisi.</h1>

    <div class="pn__g">
      <div class="pn__l">
        <ul class="pn__items" data-panier-liste></ul>
        <p class="pn__vide" data-panier-vide hidden>
          Votre panier est vide pour l'instant.
          <a href="/boutique" class="link-t">Voir la boutique <span class="arw" aria-hidden="true">&#8594;</span></a>
        </p>
      </div>

      <aside class="pn__r" data-panier-recap hidden>
        <h2 class="pn__rt">Récapitulatif</h2>
        <p class="pn__tot"><span>Total</span><b data-panier-total>—</b></p>
        <p class="pn__tn" data-panier-mensuel hidden></p>

        <!-- LE POINT HONNÊTE DE CETTE PAGE.
             La charte prévoit ici un bouton qui part vers un
             prestataire de paiement. Il n'y en a pas : aucun compte
             n'est ouvert, aucune clé n'est posée. Le dire ici, en
             clair, à l'endroit exact où on s'attend à payer — pas en
             petits caractères sous le bouton. -->
        <p class="pn__dit">Le paiement en ligne n'est pas encore en place sur ce site.
        Votre panier nous arrive comme une commande à chiffrer. Nous vous renvoyons
        un devis ferme, et vous réglez par virement, chèque ou carte, en une à trois fois.</p>

        <form class="pn__f" data-panier-form novalidate>
          <div class="field"><input type="text" id="pn-nom" name="nom" placeholder=" " required><label for="pn-nom">Nom complet</label></div>
          <div class="field"><input type="email" id="pn-email" name="email" placeholder=" " autocomplete="email" required><label for="pn-email">Email</label></div>
          <div class="field"><input type="tel" id="pn-tel" name="telephone" placeholder=" " autocomplete="tel"><label for="pn-tel">Téléphone (optionnel)</label></div>
          <div class="field"><input type="text" id="pn-soc" name="societe" placeholder=" "><label for="pn-soc">Société (optionnel)</label></div>
          <div class="field"><textarea id="pn-msg" name="message" placeholder=" "></textarea><label for="pn-msg">Une précision ? (optionnel)</label></div>
          <input type="text" name="site" tabindex="-1" autocomplete="off" aria-hidden="true"
                 style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">
          <div class="form-msg" role="status"></div>
          <button type="submit" class="btn btn--glow pn__ok">Envoyer ma commande à chiffrer</button>
          <p class="pn__note">Aucun paiement n'est demandé à cette étape. Réponse sous 24&nbsp;h
          ouvrées. <a href="/confidentialite.html">Politique de confidentialité</a></p>
        </form>
      </aside>
    </div>
  </section>

</main>
${PIEDS_DE_PAGE}`;
}

/* Les quatre pages métier (« Solutions ») ont été retirées à la demande,
   avec leur menu. Leurs adresses sont redirigées vers la section « À
   chaque métier ses besoins » de l'accueil (vercel.json), qui dit la
   même chose en plus court. */
function page404() {
  return tete({
    url: `${SITE}/404`,
    titre: 'Page introuvable | MJ Agency',
    desc: "Cette page n'existe pas ou plus. Voici par où continuer."
  }).replace('<meta name="robots" content="index, follow, max-image-preview:large">',
             '<meta name="robots" content="noindex, follow">') + `
<main class="wrap">

  <section class="container" style="padding-top:clamp(130px,18vh,200px);padding-bottom:var(--sec)">
    <div class="stack">
      <span class="eyebrow reveal">Erreur 404</span>
      <h1 class="display reveal">Cette page<br>n’existe pas.</h1>
      <p class="lead reveal">Un lien a vieilli, ou une adresse a été mal recopiée. Ce n’est pas grave. Voici par où continuer.</p>
      <div class="hero__actions reveal">
        <a href="/index.html" class="btn btn--glow">Retour à l’accueil <span class="arw" aria-hidden="true">↗</span></a>
        <a href="/tarifs.html" class="link-t">Voir les tarifs</a>
        <a href="/contact.html" class="link-t">Nous écrire</a>
      </div>
    </div>
  </section>

  <section class="container pad-y sep">
    <div class="sec-head reveal">
      <span class="eyebrow">Les pages les plus consultées</span>
      <h2 class="h2">Vous cherchiez<br>peut-être ça.</h2>
    </div>
    <div class="secteurs reveal">
${SERVICES.slice(0, 3).map(s => `      <a href="/${s.slug}.html" class="secteur">
        <span class="secteur__n">${s.nom}</span>
        <span class="secteur__d">${s.intro}</span>
        <span class="guide__go">Voir ↗</span>
      </a>`).join('\n')}
    </div>
    <ul class="towns reveal" style="justify-content:center;margin-top:var(--s4)">
${VILLES.filter(v => v.niveau === 1).map(v => `      <li><a href="/${v.slug}.html">${nom(v)}</a></li>`).join('\n')}
      <li><a href="/zone-intervention.html">Toute la zone</a></li>
    </ul>
  </section>

</main>
${PIEDS_DE_PAGE}`;
}

/* =========================================================
   RECOLLAGE DANS LES PAGES ÉCRITES À LA MAIN
   ========================================================= */
function tranche(html, debut, fin) {
  const i = html.indexOf(debut);
  if (i === -1) return null;
  const f = html.indexOf(fin, i + debut.length);
  if (f === -1) return null;
  /* On remonte au « < » qui ouvre la balise. Sans cela, un marqueur qui
     vise un attribut plutôt qu'un début de balise — id="annonce" —
     laisserait le début du <div> derrière lui. Pour les marqueurs qui
     commencent déjà par « < », lastIndexOf tombe sur eux-mêmes et rien
     ne change. */
  const d = html.lastIndexOf('<', i);
  return [d === -1 ? i : d, f + fin.length];
}

const A_LA_MAIN = ['index.html', 'work.html', 'contact.html'];

/* Deux sections de l'accueil sont générées plutôt qu'écrites à la main :
   les prix, pour qu'ils ne puissent pas diverger de contenu/offres.js, et
   la zone d'intervention, pour qu'elle suive la liste des communes. */
/* =========================================================
   LES FORMULES — UNE SEULE CARTE POUR TOUT LE SITE

   L'accueil et /tarifs montraient deux cartes de prix différentes :
   une carte claire à longue liste d'un côté, une carte étroite à sceau
   de l'autre. Un site qui présente le même prix de deux façons donne
   l'impression de deux grilles. Il n'y a plus qu'une fonction, et les
   deux pages l'appellent.

   LA CARTE
   --------
   Sombre, une lueur bleue qui monte du bas, un bouton blanc. La
   formule mise en avant porte l'étiquette « La meilleure offre », une
   lueur plus forte et un liseré clair : trois signaux, dont deux ne
   dépendent pas de la couleur.

   Quatre lignes par carte, pas dix. Ce sont les `court` de
   contenu/offres.js, tirés de la liste complète sans rien y ajouter.
   La liste entière reste à un clic, sur /tarifs#<formule>.

   CE QUI N'EST PAS AFFICHÉ, ET POURQUOI
   -------------------------------------
   Pas de prix barré. L'offre réelle est « JUSQU'À −30 % » : appliquer
   30 % aux trois formules ferait du « jusqu'à » un mensonge, et
   afficher un prix remisé que personne n'a arrêté reviendrait à
   l'inventer. Le gros prix reste le vrai prix de contenu/offres.js, et
   une ligne dit que la remise se déduit du devis.
   TODO: dès que les trois prix remisés sont arrêtés, ils prennent la
   place du gros prix et le prix actuel passe barré au-dessus.

   Le second onglet ne contient qu'une carte, et c'est exact :
   l'abonnement n'est pas une quatrième formule, c'est une façon de
   payer les trois autres.
   ========================================================= */
function carteFormule(o, { phare = false, etiquette = false, titre = 'h3' } = {}) {
  const prix = o.prix.toLocaleString('fr-FR').replace(/ | /g, '&nbsp;');
  const unite = o.unite ? `<span class="c7__u">${o.unite}</span>` : '';
  const mensuel = o.cle === 'abonnement';
  /* « Mise en ligne en identique à la formule choisie » : c'est ce que
     la carte de l'abonnement affichait, parce que la phrase était
     écrite pour une durée et que l'abonnement n'en a pas en propre. */
  const delai = mensuel
    ? 'Même délai que la formule choisie.'
    : `Mise en ligne en ${o.delai}.`;
  return `        <article class="c7${phare ? ' c7--phare' : ''}">
          ${etiquette ? '<p class="c7__b">La meilleure offre</p>\n          ' : ''}<${titre} class="c7__nom">${o.nom}</${titre}>
          <p class="c7__pour">${o.pour}</p>
          <p class="c7__prix"><span class="c7__des">à partir de</span><b>${prix}</b><span class="c7__dev">&nbsp;€</span>${unite}</p>
          <p class="c7__rem" data-remise>Jusqu’à &#8722;30&nbsp;% en fin d’année, déduits de votre devis.</p>
          <ul class="c7__l">
${o.court.map(i => `            <li>${i}</li>`).join('\n')}
          </ul>
          <p class="c7__d">${delai}</p>
          <a href="/tarifs#${o.cle}" class="c7__plus">Tout ce qui est compris <span class="arw" aria-hidden="true">&#8594;</span></a>
          <a href="/contact?offre=${encodeURIComponent(o.nom)}" class="c7__cta" data-devis="${o.nom}">${mensuel ? 'Choisir l’abonnement' : `Choisir ${o.nom}`}</a>
        </article>`;
}

/* `page: true` sur /tarifs : la section ouvre la page, elle porte donc
   le <h1> et laisse la place de l'en-tête au-dessus d'elle. Sur
   l'accueil elle suit le premier écran, sombre lui aussi, et s'y colle. */
function blocFormules({ page = false } = {}) {
  const paiement = OFFRES.filter(o => o.cle !== 'abonnement');
  const abo = OFFRES.find(o => o.cle === 'abonnement');

  const onglet = (cle, libelle, actif) =>
    `      <button type="button" class="ong5__b${actif ? ' est-actif' : ''}" role="tab"
              id="ong5-${cle}" aria-controls="pan5-${cle}" aria-selected="${actif}"${actif ? '' : ' tabindex="-1"'}>${libelle}</button>`;

  /* Sur /tarifs les cartes suivent directement le <h1> : leur nom est
     un <h2>. Un <h3> sauterait un niveau, et un lecteur d'écran qui
     parcourt les titres y verrait une section manquante. */
  const titre = page ? 'h2' : 'h3';

  const tete = page
    ? `        <span class="eyebrow">Tarifs</span>
        <h1 class="h2 prix5__h1" id="prix5-t">Le prix est annoncé<br>avant de commencer.</h1>
        <p class="lead">Et il ne bouge plus. Pas de frais de dossier, pas de supplément découvert en route. Le site vous appartient.</p>`
    : `        <span class="eyebrow">Nos formules</span>
        <h2 class="h2" id="prix5-t">Un prix écrit,<br>avant de commencer.</h2>`;

  /* PAS de classe .mouv ici : la section est pleine largeur, sans
     marge ni coin arrondi, pour ne faire qu'une coulée avec le bloc
     sombre qui la précède (le premier écran sur l'accueil, l'en-tête
     sur /tarifs). La respiration vient de son padding intérieur. */
  return `  <section class="sur-nuit prix5${page ? ' prix5--page' : ''}" id="${page ? 'offres' : 'prix'}" aria-labelledby="prix5-t">
    <div class="container pad-y">
      <div class="sec-head sec-head--centre reveal">
${tete}
      </div>

      <div class="ong5 reveal" role="tablist" aria-label="Mode de paiement">
${onglet('u', 'Paiement unique', true)}
${onglet('a', 'Abonnement mensuel', false)}
      </div>

      <div class="prix5__p" id="pan5-u" role="tabpanel" aria-labelledby="ong5-u">
        <div class="c7l">
${paiement.map((o, i) => carteFormule(o, { phare: i === 1, etiquette: i === 1, titre })).join('\n')}
        </div>
      </div>

      <div class="prix5__p" id="pan5-a" role="tabpanel" aria-labelledby="ong5-a" hidden>
        <div class="c7l c7l--seule">
${carteFormule(abo, { phare: true, titre })}
        </div>
        <p class="prix5__n">L’abonnement n’est pas une quatrième formule. C’est une façon
        de payer les trois autres. Le montant exact dépend de celle que vous choisissez. Il
        est chiffré dans le devis, et il ne bouge plus ensuite.</p>
      </div>
${page ? '' : `
      <p class="prix5__l">
        <a href="/tarifs" class="link-t">Voir tous nos tarifs <span class="arw" aria-hidden="true">&#8594;</span></a>
      </p>`}
    </div>
  </section>`;
}

const blocPrixAccueil = () => blocFormules();

/* =========================================================
   TOUS LES TARIFS, PAR FAMILLE

   C'est toute la page /tarifs : une rangée de pastilles, et sous elle
   les lignes de la famille choisie. Un vrai sélecteur d'onglets
   (role="tablist", flèches, un seul onglet dans l'ordre de tabulation),
   pris en charge par le script des onglets de main.js. Le bloc
   « tarifs » de main.js y ajoute le reste : la pastille bleue qui
   glisse d'une famille à l'autre, les lignes qui arrivent du côté
   où l'on va, et « Voir le détail » qui ouvre sur place ce que
   comprend une formule.

   Les anciennes ancres restent valables : #essentiel, #vitrine,
   #boutique et #abonnement sont les lignes des formules (le script
   ouvre la bonne famille et déplie la ligne), #compris la carte des
   sites, #options la rangée de pastilles, #offres la section.

   Sans JavaScript, les détails sont ouverts et les boutons qui les
   plient restent cachés (attribut hidden).

   AUCUN PRIX N'EST ÉCRIT ICI. Chaque ligne va chercher sa fiche dans
   OFFRES ou OPTIONS par sa clé. Une fiche sans prix donne « sur
   devis » et un bouton pour le demander ; le jour où le prix est
   renseigné dans contenu/offres.js, la ligne l'affiche d'elle-même.

   Les panneaux fermés portent `hidden`. Sans JavaScript, la règle
   <noscript> de la tête les rouvre tous : la grille entière se lit de
   haut en bas, ce qui vaut mieux qu'une seule famille sur six.
   ========================================================= */
function blocFamilles({ page = false } = {}) {
  const fiche = l => {
    if (l.surMesure) return { nom: SUR_MESURE.nom, desc: SUR_MESURE.desc, prix: null };
    if (l.offre) {
      const o = offreParCle[l.offre];
      return { cle: o.cle, nom: o.nom, desc: o.resume, prix: o.prix, unite: o.unite, offre: o };
    }
    const o = optionParCle[l.option];
    return { cle: `opt-${o.cle}`, nom: o.nom, desc: o.desc, prix: o.prix, unite: o.unite };
  };

  const ligne = (l, k) => {
    const f = fiche(l);
    const connu = typeof f.prix === 'number';
    const prix = connu
      ? `<span class="tf__des">à partir de</span> <b>${euros(f.prix)}&nbsp;€</b>${f.unite ? `<span class="tf__u">${f.unite}</span>` : ''}`
      : `<b class="tf__sd">Sur devis</b>`;
    const devis = (libelle, classe) => `<a href="/contact?offre=${encodeURIComponent(f.nom)}" class="${classe}" data-devis data-sujet="${f.nom}">${libelle}<span class="vh"> — ${f.nom}</span></a>`;

    /* Une formule a une liste de ce qu'elle comprend : le bouton l'ouvre
       sur place. Les autres lignes mènent à leur page, ou au devis. */
    const o = f.offre;
    const idDet = o ? `tf-d-${o.cle}` : '';
    let action;
    if (o) action = `<button type="button" class="tf__a" aria-expanded="false" aria-controls="${idDet}" hidden><span class="tf__al">Voir le détail</span><span class="tf__ch" aria-hidden="true"></span><span class="vh"> — ${f.nom}</span></button>`;
    else if (!connu) action = devis('Demander le prix', 'tf__a');
    else if (l.page) action = `<a href="${l.page}" class="tf__a">Voir le détail<span class="vh"> — ${f.nom}</span></a>`;
    else action = devis('Demander un devis', 'tf__a');

    const detail = o ? `
            <div class="tf__det" id="${idDet}">
              <div class="tf__det-in">
                <p class="tf__dt">Ce qui est compris</p>
                <ul class="tf__inc">
${o.inclus.map(i => `                  <li>${i}</li>`).join('\n')}
                </ul>
                <dl class="tf__meta">
                  <div><dt>Délai annoncé</dt><dd>${o.delai}</dd></div>
                  <div><dt>Le site vous appartient</dt><dd>${o.aVous ? 'au bout de 24 mois' : 'dès la livraison'}</dd></div>
                </dl>
                <div class="tf__act">
                  ${devis('Demander un devis', 'btn btn--glow')}
                  ${l.page ? `<a href="${l.page}" class="tf__lien">La page de la prestation <span class="arw" aria-hidden="true">&#8594;</span></a>` : ''}
                </div>
              </div>
            </div>` : '';

    return `          <li class="tf__r" style="--k:${k}"${f.cle ? ` id="${f.cle}"` : ''}>
            <div class="tf__x">
              <h3 class="tf__n">${f.nom}</h3>
              <p class="tf__d">${f.desc}</p>
            </div>
            <p class="tf__prix">${prix}</p>
            ${action}${detail}
          </li>`;
  };

  const titre = page ? 'h1' : 'h2';
  return `  <section class="container tf${page ? ' tf--page' : ' pad-y'}" id="offres" aria-labelledby="tf-t" data-tf>
    <div class="sec-head sec-head--centre reveal">
      <span class="eyebrow">${page ? 'Tarifs' : 'Tous nos tarifs'}</span>
      <${titre} class="${page ? 'display' : 'h2'}" id="tf-t">Chaque prestation,<br>et ce qu’elle coûte.</${titre}>
      <p class="lead">Choisissez une famille. Quand un prix dépend trop de votre situation pour être affiché, c’est écrit, et on vous le chiffre.</p>
    </div>

    <div class="tf__o reveal" role="tablist" aria-label="Familles de prestations" id="options">
      <span class="tf__ind" aria-hidden="true"></span>
${FAMILLES.map((f, i) => `      <button type="button" class="tf__b${i === 0 ? ' est-actif' : ''}" role="tab"
              id="tf-o-${f.cle}" aria-controls="tf-p-${f.cle}" aria-selected="${i === 0}"${i === 0 ? '' : ' tabindex="-1"'}>${f.nom}</button>`).join('\n')}
    </div>

${FAMILLES.map((f, i) => `    <div class="tf__p" id="tf-p-${f.cle}" role="tabpanel" aria-labelledby="tf-o-${f.cle}" tabindex="0"${i === 0 ? '' : ' hidden'}>
      <div class="tf__c"${f.cle === 'sites' ? ' id="compris"' : ''}>
        <div class="tf__h">
          <h2 class="tf__f">${f.nom}</h2>
          <p class="tf__i">${f.intro}</p>
        </div>
        <ul class="tf__l">
${f.lignes.map(ligne).join('\n')}
        </ul>
      </div>
    </div>`).join('\n')}

    <p class="tf__m reveal">TVA non applicable, art.&nbsp;293&nbsp;B du CGI. Paiement en 2 ou 3 fois, sans prélèvement automatique. Devis gratuit, réponse sous 24&nbsp;h.</p>
  </section>`;
}




/* =========================================================
   S10 · LA SECTION DE L'ASSISTANT

   Cinq barres de hauteurs inégales, alignées en bas. Celle qui est
   active s'élargit et montre sa réponse. La charte le fait avec GSAP
   Flip ; ici c'est une transition de flex-grow, qui donne le même
   glissement pour zéro dépendance — et qui reste un vrai bouton.

   Les cinq questions sont celles de contenu/assistant.js, c'est-à-dire
   exactement celles du panneau de l'en-tête. Une seule source : les
   deux ne peuvent pas se contredire.

   CE QUE CETTE SECTION NE DIT PAS
   ------------------------------
   La charte prévoyait ici un produit d'« agents IA » avec une carte
   « activité de l'agent » et des tâches qui se cochent toutes seules
   (S11). Il n'existe ni page, ni offre, ni prix d'agents IA dans ce
   projet : la section aurait été une démonstration d'un produit qui
   n'est pas à vendre. Elle n'est pas faite, et c'est délibéré.
   ========================================================= */
function blocAssistantAccueil() {
  /* La barre n'est PAS un seul bouton. Elle en contient un, étiré sur
     toute la carte par un ::before, et à côté un VRAI lien.

     Première version : tout était dans le <button>, et le « Les
     communes où l'on se déplace → » de la carte ouverte ressemblait à
     un lien sans en être un — un <a> ne peut pas vivre dans un
     <button>. Un texte souligné avec une flèche qui ne mène nulle
     part, c'est exactement le genre de détail qui fait douter du
     reste de la page. */
  const barre = (a, i) => {
    const action = a.lien[1] === '#audit'
      ? `<button type="button" class="ab__f" data-audit>${a.lien[0]} <span class="arw" aria-hidden="true">&#8594;</span></button>`
      : `<a class="ab__f" href="${a.lien[1]}">${a.lien[0]} <span class="arw" aria-hidden="true">&#8594;</span></a>`;
    return `        <div class="ab${i === 0 ? ' est-ouverte' : ''}" style="--h:${a.h}%" data-ab="${a.cle}">
          <button type="button" class="ab__b" aria-expanded="${i === 0}" aria-controls="abx-${a.cle}">
            <span class="ab__e">${a.barre}</span>
            <span class="ab__q">${a.q}</span>
          </button>
          <div class="ab__x" id="abx-${a.cle}">
            <p class="ab__r">${a.r}</p>
            ${action}
          </div>
        </div>`;
  };

  return `  <section class="sur-nuit mouv assec" aria-labelledby="assec-t">
    <div class="container pad-y">
      <div class="assec__h reveal">
        <div>
          <span class="eyebrow assec__e"><span class="assec__med" aria-hidden="true">${ICONES.eclair}</span>L’assistant</span>
          <h2 class="h2" id="assec-t">Les cinq questions<br>qu’on nous pose en premier.</h2>
        </div>
        <div class="assec__d">
          <p>Les réponses sont écrites, pas calculées. Elles sont là, en bas de chaque
          page du site, et elles renvoient vers la page qui porte le détail.</p>
          <button type="button" class="btn assec__b" data-assistant
                  aria-expanded="false" aria-controls="assistant">Ouvrir l’assistant</button>
        </div>
      </div>

      <div class="abl reveal">
${ASSISTANT.map(barre).join('\n')}
      </div>
    </div>
  </section>`;
}

/* =========================================================
   S12 · LE CARROUSEL DES RESSOURCES

   Les guides qui existent, et eux seuls. La
   charte en met cinq ou six, la dernière coupée par le bord de
   l'écran pour montrer qu'il y en a d'autres. Avec trois cartes, cette
   coupe mentirait sur la taille de la bibliothèque.

   Le défilement est natif (scroll-snap) : pas de bibliothèque, pas de
   hauteur calculée en JavaScript, et ça marche au doigt même si le
   script ne se charge pas.
   ========================================================= */
/* =========================================================
   /work · LES AVIS, SUR LE DÉGRADÉ

   Les avis viennent de contenu/avis.js, mot pour mot, et le compte
   annoncé au-dessus est calculé à partir de la liste : ajouter un avis
   dans ce fichier suffit.

   LE DÉGRADÉ NE PORTE AUCUN TEXTE
   -------------------------------
   Un fond qui passe du bleu nuit au blanc traverse forcément une zone
   où ni le blanc ni le bleu nuit ne se lisent : blanc sur #57A6F2
   donne 2,6:1. La section est donc en trois étages. Le titre et la
   note sont sur le bleu nuit uni. Le dégradé commence sous eux et ne
   porte que les cartes, qui sont blanches et opaques. La mention
   légale est en dessous, sur le blanc.

   Pas de balisage aggregateRating. Google considère comme
   « auto-promotionnels » les avis qu'une entreprise publie sur son
   propre site à son propre sujet : pour un LocalBusiness ils ne
   donnent droit à aucune étoile dans les résultats, et les baliser
   quand même expose à une action manuelle. Les étoiles qui comptent
   pour Google sont celles de la fiche Google Business.
   ========================================================= */
function blocAvisWork() {
  const carte = a => `        <li class="avg__i">
          <span class="avg__e" aria-label="${a.note} sur 5">${etoiles(a.note)}</span>
          <p class="avg__t">&laquo;&nbsp;${a.texte}&nbsp;&raquo;</p>
          <p class="avg__q">${a.qui} <span>&middot; ${a.source}</span></p>
        </li>`;

  /* La note ne s'affiche qu'à partir de trois avis : en dessous, une
     moyenne ne veut rien dire. Le fichier des avis tranche, pas ici. */
  const note = NOTE_AFFICHABLE ? `
        <p class="avg__n">
          <span class="avg__ne" aria-hidden="true">${etoiles(MOYENNE)}</span>
          <span><b>${MOYENNE_FR}</b> sur 5 &middot; ${LIBELLE_COMPTE}</span>
        </p>` : '';

  return `  <section class="avg" id="avis" aria-labelledby="avis-t">
    <div class="sur-nuit avg__haut">
      <div class="container reveal">
        <span class="eyebrow">Avis clients</span>
        <h2 class="h2" id="avis-t">Ce qu&rsquo;ils en disent.</h2>${note}
      </div>
    </div>
    <div class="avg__fond">
      <ul class="container avg__l">
${AVIS.map(carte).join('\n')}
      </ul>
    </div>
    <div class="container">
      <p class="avg__m">Avis publi&eacute;s sur notre fiche Google et reproduits ici mot pour mot,
      sans correction. Nous n&rsquo;en modifions ni le contenu ni l&rsquo;ordre.</p>${LIEN_AVIS_GOOGLE ? `
      <p class="avg__m"><a class="btn btn--glow" href="${LIEN_AVIS_GOOGLE}" target="_blank" rel="noopener">Ajouter un avis<span class="vh"> sur notre fiche Google</span> <span class="arw" aria-hidden="true">&#8599;</span></a></p>` : ''}
    </div>
  </section>`;
}

/* =========================================================
   /work · LE BANDEAU DES RÉALISATIONS

   Le haut de la page : un titre, puis les projets en cartes qui
   s'empilent. Chaque vignette vient de contenu/realisations.js.

   Le visuel dessiné en HTML (la carte de fidélité) reste tel quel,
   parce qu'une vignette dessinée reste nette à toutes les définitions. Ils sont décoratifs — aria-hidden — et c'est la légende
   de la vignette qui porte le nom du projet.

   Une vignette sans lien est un <div>, pas un <a href="#"> : un lien
   qui ne mène nulle part est annoncé comme un lien et déçoit.
   ========================================================= */
const VIGNETTES = {
  fidelite: `<div class="ph ph-fidelite"></div>
              <div class="fid" aria-hidden="true">
                <div class="fid__tete">
                  <span class="fid__nom">Carte de fidélité</span>
                  <span class="fid__compte">7 / 10</span>
                </div>
                <div class="fid__tampons">
                  <i class="plein"></i><i class="plein"></i><i class="plein"></i><i class="plein"></i>
                  <i class="plein"></i><i class="plein"></i><i class="plein"></i><i></i><i></i><i></i>
                </div>
                <div class="fid__pied"><span></span></div>
              </div>`
};

/* =========================================================
   LES RÉALISATIONS EN CARTES QUI S'EMPILENT

   Un projet par carte, en grand : la capture dans un cadre de
   navigateur, le nom, ce qu'on a fait, pour qui, et le lien. Les cartes
   sont collantes (position: sticky) et décalées de quelques pixels :
   en défilant, chacune vient se poser sur la précédente, qui recule
   un peu et s'assombrit (main.js, transform et opacity seulement).

   Chaque projet apparaît une seule fois : on ne répète rien pour
   remplir, et on n'ajoute aucun projet pour faire nombre.
   Mouvement réduit demandé : les cartes restent à plat, sans recul.
   ========================================================= */
function blocPortfolio() {
  const n = REALISATIONS.length;
  const visuel = r => r.vignette
    ? VIGNETTES[r.vignette]
    : `<img src="${r.image}.webp" srcset="${r.image}-640.webp 640w, ${r.image}.webp 1040w"
                     sizes="(max-width:860px) 82vw, 620px" width="1040" height="650"${r === REALISATIONS[0] ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" alt="${r.alt}">`;

  const carte = (r, i) => {
    const externe = r.lien && /^https?:/.test(r.lien);
    const action = r.lien
      ? `<a class="pfs__a" href="${r.lien}"${externe ? ' target="_blank" rel="noopener"' : ''}>${r.action || 'Voir le projet'}<span class="vh"> — ${r.nom}</span> <span class="arw" aria-hidden="true">${externe ? '&#8599;' : '&#8594;'}</span></a>`
      : '';
    return `      <li class="pfs__i" style="--k:${i}">
        <article class="pfs__c" aria-labelledby="pfs-${r.cle}">
          <div class="pfs__x">
            <p class="pfs__n" aria-hidden="true">${String(i + 1).padStart(2, '0')}<span> / ${String(n).padStart(2, '0')}</span></p>
            <p class="pfs__g">${r.genre}</p>
            <h2 class="pfs__t" id="pfs-${r.cle}">${r.nom}</h2>
            <p class="pfs__d">${r.detail}</p>
            <p class="pfs__s pfs__s--${r.statut}">${STATUTS[r.statut]}</p>
            ${action}
          </div>
          <div class="pfs__v">
            <div class="pfs__barre" aria-hidden="true"><i></i><i></i><i></i>${r.site ? `<span>${r.site}</span>` : ''}</div>
            <div class="pf__v">
              ${visuel(r)}
            </div>
          </div>
        </article>
      </li>`;
  };

  return `  <section class="pfs" aria-labelledby="pfs-t">
    <div class="container pfs__h">
      <span class="eyebrow reveal">Réalisations</span>
      <h1 class="display reveal" id="pfs-t">Nos réalisations.</h1>
      <p class="lead reveal">Les projets livrés à des clients, et les nôtres. Chacun est signalé comme tel.</p>
    </div>

    <ol class="container pfs__l" data-pfs>
${REALISATIONS.map(carte).join('\n')}
    </ol>
  </section>`;
}

/* =========================================================
   « À LIRE AVANT DE CHOISIR » : DES PANNEAUX QUI S'OUVRENT

   Un panneau par guide, côte à côte. Celui qu'on survole ou qu'on
   atteint au clavier s'élargit et montre son résumé ; les autres
   gardent leur numéro et leur titre, lisibles à plat (pas de texte
   tourné à 90°). Sur téléphone, ils sont empilés et tous ouverts.
   ========================================================= */
function blocRessourcesAccueil() {
  const panneau = (g, i) => `        <li class="gx__i${i === 0 ? ' est-ouvert' : ''}">
          <a href="/guides/${g.slug}" class="gx__a">
            <span class="gx__n" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
            <span class="gx__x">
              <span class="gx__m">${dateFr(g.date)} · ${g.lecture}</span>
              <span class="gx__t">${g.titre}</span>
              <span class="gx__d">${g.resume}</span>
              <span class="gx__f">Lire l’article <span class="arw" aria-hidden="true">&#8594;</span></span>
            </span>
          </a>
        </li>`;

  return `  <section class="container ress" aria-labelledby="ress-t">
    <div class="sec-head sec-head--rang reveal">
      <div>
        <span class="eyebrow">À lire avant de choisir</span>
        <h2 class="h2" id="ress-t">Ce qu’on aurait aimé<br>nous dire au début.</h2>
      </div>
      <a href="/guides" class="btn">Tout le blog <span class="arw" aria-hidden="true">&#8594;</span></a>
    </div>
    <ul class="gx reveal" data-gx>
${ARTICLES.slice(0, 4).map(panneau).join('\n')}
    </ul>
  </section>`;
}

/* =========================================================
   « COMMENT ÇA SE PASSE » : LES QUATRE ÉTAPES À PARCOURIR

   Des onglets (role="tablist") : la liste des étapes à gauche, le
   détail de l'étape choisie à droite. Les étapes avancent seules
   toutes les sept secondes, avec une barre qui montre le temps qui
   reste, tant que la section est à l'écran et qu'on n'y touche pas.
   Dès qu'on clique, qu'on survole ou qu'on navigue au clavier, c'est
   le visiteur qui mène. Mouvement réduit : pas d'avance automatique.

   Le texte est celui des pages services (ETAPES_BASE) ; la ligne
   « À la fin » le résume, sans rien ajouter.
   ========================================================= */
function blocMethodeAccueil() {
  const FIN = [
    'Un prix ferme et écrit.',
    'La structure du site, décidée ensemble.',
    'Votre site, à voir sur une adresse privée.',
    'Votre site en ligne, et vous savez le modifier.'
  ];
  const onglet = ([t], i) => `        <button type="button" class="mt__b${i === 0 ? ' est-actif' : ''}" role="tab" id="mt-b${i}" aria-controls="mt-p${i}" aria-selected="${i === 0}"${i === 0 ? '' : ' tabindex="-1"'}>
          <span class="mt__no">0${i + 1}</span>
          <span class="mt__nom">${t}</span>
          <span class="mt__barre" aria-hidden="true"><span></span></span>
        </button>`;
  const panneau = ([t, d], i) => `        <div class="mt__p" role="tabpanel" id="mt-p${i}" aria-labelledby="mt-b${i}"${i === 0 ? '' : ' hidden'}>
          <span class="mt__ico" aria-hidden="true">${ICONES[PICTOS_ETAPES[i]]}</span>
          <span class="mt__etape">Étape ${i + 1} sur ${ETAPES_BASE.length}</span>
          <h3 class="mt__t">${t}</h3>
          <p class="mt__d">${d}</p>
          <p class="mt__fin"><b>À la fin</b> ${FIN[i]}</p>
        </div>`;

  return `  <section class="mouv" aria-labelledby="mt-titre">
    <div class="container pad-y sep">
      <div class="sec-head reveal">
        <span class="eyebrow">Comment ça se passe</span>
        <h2 class="h2" id="mt-titre">Quatre étapes,<br>zéro surprise.</h2>
        <p class="lead">Un devis clair, un calendrier annoncé, une équipe disponible. <a href="/methode">La méthode en détail</a></p>
      </div>
      <div class="mt reveal" data-mt>
        <div class="mt__l" role="tablist" aria-label="Les quatre étapes">
${ETAPES_BASE.map(onglet).join('\n')}
        </div>
        <div class="mt__droite">
${ETAPES_BASE.map(panneau).join('\n')}
        </div>
      </div>
    </div>
  </section>`;
}

/* =========================================================
   S7 · « CE QUI S'AJOUTE À VOTRE SITE »

   Quatre cartes en une rangée, aux largeurs inégales (1 / 1,9 / 1 / 1).
   La large est colorée et porte MJ FORM ; les deux autres portent une
   photographie ; la dernière, qui n'a pas d'image, assume un fond
   sombre et deux pictogrammes plutôt qu'une photo de banque posée là
   pour remplir un trou.

   Les quatre pointent vers des pages qui existent. La charte proposait
   « RÉSEAUX SOCIAUX » et « AGENTS IA » : il n'y a pas de page pour
   l'un ni pour l'autre dans ce site, et une carte qui promet une page
   absente est pire qu'une carte en moins.
   ========================================================= */
function blocAutresAccueil() {
  const parSlug = s => SERVICES.find(x => x.slug === s);

  const photo = (slug, etiquette) => {
    const s = parSlug(slug);
    const p = PHOTOS_SERVICES[slug] || {};
    return `      <a class="ao" href="/${slug}">
        <span class="ao__img">
          <img src="/assets/img/services/${slug}.webp"
               srcset="/assets/img/services/${slug}.webp 640w, /assets/img/services/${slug}@2x.webp 1280w"
               sizes="(max-width:760px) 92vw, 25vw"
               width="640" height="800" loading="lazy" decoding="async" alt="${p.alt || ''}">
        </span>
        <span class="ao__e">${etiquette}</span>
        <span class="ao__f" aria-hidden="true">&#8599;</span>
        <span class="ao__x">
          <span class="ao__t">${s.nom}</span>
          <span class="ao__d">${s.intro}</span>
        </span>
      </a>`;
  };

  return `  <section class="container autres" aria-labelledby="autres-t">
    <div class="sec-head reveal">
      <span class="eyebrow">Et après le site</span>
      <h2 class="h2" id="autres-t">Ce qui s’ajoute,<br>quand vous le décidez.</h2>
      <p class="lead">Rien n’est obligatoire et rien n’est vendu d’avance. Chaque chose
      ci-dessous existe parce qu’un client nous l’a demandée.</p>
    </div>

    <div class="autres__l reveal">
${photo('refonte-site-internet', 'Refonte')}

      <a class="ao ao--large ao--violet" href="/mj-form">
        <span class="ao__e ao__e--clair">Formations</span>
        <span class="ao__f" aria-hidden="true">&#8599;</span>
        <span class="ao__deco" aria-hidden="true"></span>
        <span class="ao__x">
          <span class="ao__t">MJ&nbsp;FORM — apprendre l’IA, à Sète, en vrai</span>
          <span class="ao__d">Des ateliers en petit groupe ou en tête-à-tête, sur vos propres
          dossiers. On repart avec quelque chose qui tourne, pas avec des notes.</span>
        </span>
      </a>

${photo('referencement-local', 'Référencement')}

      <a class="ao ao--sombre" href="/outils-commercants">
        <span class="ao__e ao__e--clair">En boutique</span>
        <span class="ao__f" aria-hidden="true">&#8599;</span>
        <span class="ao__picto" aria-hidden="true">${ICONES.nfc}${ICONES.fidelite}</span>
        <span class="ao__x">
          <span class="ao__t">Avis Google et fidélité</span>
          <span class="ao__d">Une carte posée près de la caisse, et une carte de fidélité
          qui tient dans le téléphone.</span>
        </span>
      </a>
    </div>
  </section>`;
}

/* =========================================================
   S6 · LA BANNIÈRE QUESTIONNAIRE ET SON QUIZ

   Quatre questions, puis une formule recommandée. Le levier est
   l'engagement progressif : répondre à quatre questions coûte moins
   qu'écrire un message, et qui a répondu demande ensuite un devis
   beaucoup plus souvent.

   TOUT LE QUESTIONNAIRE EST DANS LE HTML, caché, pas construit en
   JavaScript. Deux raisons : les prix viennent de contenu/offres.js au
   moment de la construction, donc ils ne peuvent pas diverger ; et un
   lecteur d'écran trouve des boutons et des titres réels plutôt qu'un
   conteneur vide que le script remplira peut-être.

   La recommandation est une règle écrite, pas une devinette : elle
   dépend de la réponse à « que devez-vous faire en ligne », et
   l'abonnement n'est qu'un mode de paiement ajouté par-dessus. Aucune
   formule n'est recommandée par hasard, et aucune n'est inventée.
   ========================================================= */
function blocQuestionnaire() {
  const etapes = [
    ['Votre activité', 'activite', [
      ['commerce', 'Commerce de proximité'],
      ['artisan', 'Artisan du bâtiment'],
      ['restaurant', 'Restaurant ou café'],
      ['independant', 'Indépendant ou profession libérale'],
      ['autre', 'Autre chose']
    ]],
    ['Avez-vous déjà un site ?', 'site', [
      ['non', 'Non, rien en ligne'],
      ['vieux', 'Oui, mais il date'],
      ['refonte', 'Oui, et il est à refaire entièrement']
    ]],
    ['Que doit faire votre site, d’abord ?', 'but', [
      ['trouve', 'Qu’on me trouve quand on me cherche'],
      ['presenter', 'Présenter plusieurs prestations ou communes'],
      ['vendre', 'Vendre en ligne'],
      ['fideliser', 'Faire revenir mes clients']
    ]],
    ['Comment préférez-vous payer ?', 'paiement', [
      ['unique', 'En une fois'],
      ['mensuel', 'Mensuellement, sans frais au démarrage']
    ]]
  ];

  const etape = ([titre, cle, choix], i) => `        <fieldset class="quiz__e"${i ? ' hidden' : ''} data-etape="${i}">
          <legend class="quiz__q">${titre}</legend>
          <div class="quiz__c">
${choix.map(([v, l]) => `            <button type="button" class="quiz__ch" data-cle="${cle}" data-val="${v}">${l}</button>`).join('\n')}
          </div>
        </fieldset>`;

  const resultat = o => {
    const prix = o.prix.toLocaleString('fr-FR').replace(/ | /g, '&nbsp;');
    return `        <div class="quiz__r" data-offre="${o.cle}" hidden>
          <p class="quiz__rt">Ce qui vous correspond</p>
          <h3 class="quiz__rn">${o.nom}</h3>
          <p class="quiz__rp"><span>à partir de</span> <b>${prix}&nbsp;€</b></p>
          <p class="quiz__rd">${o.resume}</p>
          <p class="quiz__rm" data-mensuel hidden>En abonnement, aucun frais au démarrage,
          à partir de ${abo()}&nbsp;€/mois selon la formule, et le site est à vous au bout de 24&nbsp;mois.</p>
          <a href="/contact?offre=${encodeURIComponent(o.nom)}" class="btn btn--glow quiz__rb" data-devis="${o.nom}">Demander mon devis gratuit</a>
        </div>`;
  };
  const abo = () => (OFFRES.find(o => o.cle === 'abonnement') || { prix: 0 }).prix;
  const avecPrix = OFFRES.filter(o => o.cle !== 'abonnement');

  return `  <section class="container quest" aria-labelledby="quest-t">
    <div class="quest__b reveal">
      <div class="quest__x">
        <h2 class="quest__t" id="quest-t">Vous hésitez entre plusieurs formules&nbsp;?</h2>
        <p class="quest__d">Quatre questions, trente secondes, et une réponse argumentée.
        Sans adresse e-mail à donner.</p>
      </div>
      <button type="button" class="btn quest__cta" data-quiz>Répondre au questionnaire</button>
    </div>
  </section>

  <!-- Le questionnaire lui-même : caché, sorti par le script au clic.
       Il vit dans la page et non dans le script pour que ses prix
       viennent de contenu/offres.js comme partout ailleurs. -->
  <div class="pop quiz" id="quiz" hidden>
    <div class="pop__boite quiz__boite" role="dialog" aria-modal="true" aria-labelledby="quiz-t">
      <button type="button" class="pop__fermer" aria-label="Fermer le questionnaire">&#10005;</button>
      <h2 class="pop__t" id="quiz-t">Quelle formule pour vous&nbsp;?</h2>

      <div class="quiz__barre" role="progressbar" aria-valuemin="1" aria-valuemax="${etapes.length}" aria-valuenow="1" aria-label="Avancement">
        <span class="quiz__jauge" style="width:${(100 / etapes.length).toFixed(0)}%"></span>
      </div>
      <p class="quiz__n"><span data-no>1</span> sur ${etapes.length}</p>

      <form class="quiz__f" novalidate>
${etapes.map(etape).join('\n')}
      </form>

      <div class="quiz__res" hidden>
${avecPrix.map(resultat).join('\n')}
        <p class="quiz__note">Une recommandation, pas un devis. Le prix définitif est
        écrit après le premier échange, et il ne bouge plus ensuite.</p>
        <button type="button" class="link-t quiz__rec">Recommencer</button>
      </div>

      <button type="button" class="link-t quiz__prec" hidden>&#8592; Question précédente</button>
    </div>
  </div>`;
}


/* La fiche d'entreprise de l'accueil. Générée pour que areaServed suive
   la liste réelle des communes — à la main, elle resterait à dix villes.

   aggregateRating est volontairement absent, malgré les 3 avis affichés.
   Google ne reconnaît pas les avis qu'une entreprise collecte et publie
   sur son propre site (« self-serving reviews ») : les baliser n'apporte
   aucune étoile dans les résultats et expose à une action manuelle sur
   les données structurées. Le jour où les avis seront tirés d'une source
   tierce, la ligne se rajoute en trois secondes. */
function blocLdAccueil() {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${SITE}/#agence`,
    name: 'MJ Agency',
    description: "Agence web et studio créatif à Sète : création de sites internet sur mesure, identité de marque, design d'interface et motion design. Prix annoncé d'avance, le site appartient au client.",
    url: `${SITE}/`,
    image: `${SITE}/assets/img/og.png`,
    logo: `${SITE}/favicon-192x192.png`,
    email: MAIL,
    telephone: TEL_URI,
    priceRange: '€€',
    currenciesAccepted: 'EUR',
    paymentAccepted: 'Virement, carte bancaire',
    address: {
      /* Pas de rue : l'agence affiche seulement « Sète 34200 ». */
      '@type': 'PostalAddress',
      addressLocality: 'Sète', postalCode: '34200',
      addressRegion: 'Occitanie', addressCountry: 'FR'
    },
    geo: { '@type': 'GeoCoordinates', latitude: 43.4053, longitude: 3.6969 },
    openingHoursSpecification: [{
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '09:00', closes: '18:00'
    }],
    knowsLanguage: ['fr-FR'],
    areaServed: [
      ...VILLES.map(v => ({ '@type': 'City', name: nom(v) })),
      { '@type': 'AdministrativeArea', name: 'Hérault' },
      { '@type': 'AdministrativeArea', name: 'Occitanie' }
    ],
    makesOffer: OFFRES.filter(prixConnu).map(o => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: `${o.nom} — création de site internet` },
      price: o.prix, priceCurrency: 'EUR',
      url: `${SITE}/tarifs#${o.cle}`
    })),
    /* MJ FORM est notre branche formation, tenue par les mêmes personnes. */
    subOrganization: {
      '@type': 'Organization', name: 'MJ FORM',
      description: "Ateliers et formations à l'intelligence artificielle pour commerçants et entrepreneurs, en présentiel à Sète et en ligne.",
      url: MJFORM
    },
    sameAs: [MJFORM]
    /* TODO : ajouter ici les adresses de nos réseaux (Instagram, LinkedIn,
       fiche Google) quand elles seront fournies. */
  };
  return `<script type="application/ld+json">${JSON.stringify(ld)}</script>`;
}

function blocZoneAccueil() {
  const n1 = VILLES.filter(v => v.niveau === 1);
  /* Cette section ouvre le second mouvement sable de l'accueil (zone,
     questions, MJ FORM). Elle n'a donc pas de filet en haut : c'est le
     changement de couleur qui la sépare de ce qui précède. */
  return `  <section class="mouv sur-sable" id="zone">
    <div class="container pad-y">
    <div class="split reveal">
      <div>
        <span class="eyebrow">Zone d’intervention</span>
        <h2 class="h2 mt-s">Installés à Sète,<br>au bord de l’étang.</h2>
        <p class="lead mt-m">Nous nous déplaçons dans tout l’Hérault, sans frais. Voir votre local, vos produits et votre façon de travailler change tout au moment de concevoir le site.</p>
        <div style="margin-top:var(--s3)">${BADGE_SETE}</div>
        <p class="mt-m"><a href="/zone-intervention.html" class="link-t">Voir les ${VILLES.length} communes <span class="arw" aria-hidden="true">↗</span></a></p>
      </div>
      <div>
        <ul class="towns">
${n1.map(v => `          <li><a href="/${v.slug}.html">${nom(v)}</a></li>`).join('\n')}
${SECTEURS.map(s => `          <li><a href="/${s.slug}.html">${s.lienPied}</a></li>`).join('\n')}
        </ul>
        <p class="zone__note">Ailleurs en France&nbsp;? Nous travaillons aussi entièrement à distance. Même méthode, même prix.</p>
      </div>
    </div>
    </div>
  </section>`;
}

function recoller() {
  let touchees = 0;
  for (const f of A_LA_MAIN) {
    const p = path.join(racine, f);
    if (!fs.existsSync(p)) continue;
    let h = fs.readFileSync(p, 'utf8');
    const avant = h;

    /* Le bandeau d'annonce n'existe pas encore dans ces quatre pages :
       on l'insère la première fois, juste après <body>, puis on le
       remplace comme les autres blocs. */
    /* La barre mobile s'insère juste avant </body> la première fois. */
    if (h.indexOf('id="barre-m"') === -1) {
      h = h.replace('</body>', BARRE_M + '\n</body>');
    }

    if (h.indexOf('id="annonce"') === -1) {
      /* <body> porte parfois une classe de page (p-home) : on insère
         après la balise ouvrante, quelle que soit sa forme. */
      h = h.replace(/<body([^>]*)>\n/, (m, attrs) =>
        `<body${attrs}>\n${ANNONCE}\n\n`);
    }

    const blocs = [
      /* L'id, pas la classe. La classe du bandeau est passée de
         .annonce à .promo et le marqueur a cessé de reconnaître quatre
         pages d'un coup. Un id est une ancre, une classe est un
         habillage : on s'accroche à ce qui ne bouge pas. */
      ['id="annonce"', '<!-- /annonce -->', ANNONCE],
      ['<header class="nav"', '</header>', NAV],
      ['<nav class="mobile-menu"', '</nav>', MENU],
      /* Début de balise seulement : la liste des classes du pied a
         changé une fois (ajout de fond-motif) et le marqueur complet a
         cassé le build d'un coup. Le préfixe, lui, ne bouge pas. */
      /* Et maintenant la balise seule : la classe est passée de .footer
         à .pdp avec le pied clair en colonnes. Troisième fois que ce
         marqueur change — il n'y a qu'un <footer> par page, c'est donc
         la balise elle-même qui est l'ancre. */
      ['<footer', '</footer>', PIED],
      /* L'id, pas la balise. La barre est passée de <div> à <nav> pour
         entrer dans un repère de page, et un marqueur écrit sur le nom
         de balise aurait cessé de la reconnaître d'un coup — le même
         piège que .annonce devenue .promo. */
      ['id="barre-m"', '<!-- /barre-m -->', BARRE_M]
    ];
    for (const [d, fi, neuf] of blocs) {
      const bornes = tranche(h, d, fi);
      if (!bornes) { console.warn(`  ! ${f} : bloc ${d} introuvable`); continue; }
      h = h.slice(0, bornes[0]) + neuf + h.slice(bornes[1]);
    }

    /* Deux sections de l'accueil sont remplies entre balises. */
    const balises = f === 'index.html'
      ? [['RESS', blocRessourcesAccueil()], ['LD', blocLdAccueil()]]   /* questionnaire retiré de l'accueil (déc. 2026) */
      : f === 'work.html' ? [['PORTF', blocPortfolio()], ['AVISW', blocAvisWork()]]
      : [];
    if (balises.length) {
      for (const [balise, contenu] of balises) {
        /* On cherche la balise sans présumer de son indentation : le bloc
           des données structurées est en marge zéro, les autres non. */
        const i = h.indexOf(`<!-- ${balise}`), jb = h.indexOf(`<!-- /${balise} -->`);
        const j = jb === -1 ? -1 : h.lastIndexOf('\n', jb) + 1;
        if (i === -1 || jb === -1) { console.warn(`  ! ${f} : balise ${balise} introuvable`); continue; }
        const creux = balise === 'CHAMPS' ? '        ' : balise === 'LD' ? '' : '  ';
        const i0 = h.lastIndexOf('\n', i) + 1;
        h = h.slice(0, i0) +
            `${creux}<!-- ${balise} — bloc généré par build-pages.js, ne pas éditer à la main -->\n` +
            contenu + `\n` + h.slice(j);
      }
    }

    /* Les pages écrites à la main appellent un picto par son nom —
       ICONE_MAISON — plutôt que d'en recopier le SVG. Une seule source
       (contenu/icones.js), et un nom inconnu est signalé plutôt que
       laissé tel quel dans la page. */
    h = h.replace(/ICONE_([A-Z_]+)/g, (m, nom) => {
      const cle = nom.toLowerCase().replace(/_/g, '-');
      const ico = ICONES[cle];
      if (!ico) { console.warn(`  ! ${f} : picto inconnu « ${cle} »`); return ''; }
      return ico;
    });

    h = liensPropres(h);
    if (h !== avant) { fs.writeFileSync(p, h); touchees++; }
  }
  return touchees;
}

/* =========================================================
   ÉCRITURE
   ========================================================= */
console.log('  — pages légales');
const BARRE_M_LEGALE = G.chrome.barreMobile({ legale: true });
legal.PAGES_LEGALES.forEach(o => {
  ecrire(`${o.slug}.html`, legal.pageLegale(o, NAV, MENU, PIED, BARRE_M_LEGALE));
});

console.log(`  — ${VILLES.length} pages villes`);
VILLES.forEach(v => ecrire(`${v.slug}.html`, pageVille(v)));

console.log(`  — ${SECTEURS.length} pages secteurs`);
SECTEURS.forEach(s => ecrire(`${s.slug}.html`, pageSecteur(s)));

console.log('  — zone-intervention.html');
ecrire('zone-intervention.html', pageZone());

console.log(`  — ${SERVICES.length} pages services`);
SERVICES.forEach(s => ecrire(`${s.slug}.html`, pageService(s)));

console.log('  — tarifs, outils-commercants, 404, mj-form, espace-client');
ecrire('tarifs.html', pageTarifs());
ecrire('methode.html', pageMethode());
ecrire('services.html', pageServices());
ecrire('boutique.html', pageBoutique());
ecrire('carte-cadeau.html', pageCarteCadeau());
ecrire('panier.html', pagePanier());
ecrire('outils-commercants.html', pageOutils());
ecrire('404.html', page404());
ecrire('mj-form.html', pageMjForm());
/* Hors du plan du site : une page réservée aux clients n'a rien à faire
   dans les résultats de recherche, et elle porte déjà noindex. */
ecrire('espace-client.html', pageEspaceClient());

console.log('  — realisation-couvreur-proximite-34.html');
ecrire('realisation-couvreur-proximite-34.html', pageCouvreur());

console.log(`  — guides (${GUIDES.length} + sommaire)`);
ecrire('guides/index.html', pageGuidesIndex());
GUIDES.forEach(g => ecrire(`guides/${g.slug}.html`, pageGuide(g)));

/* ---------- Plan du site ---------- */
const urls = [
  ['/', 'weekly', '1.0'],
  ['/work', 'monthly', '0.9'],
  ['/tarifs', 'monthly', '0.9'],
  ['/zone-intervention', 'monthly', '0.8'],
  ['/contact', 'monthly', '0.8'],
  ['/realisation-couvreur-proximite-34', 'monthly', '0.8'],
  ['/outils-commercants', 'monthly', '0.7'],
  ['/boutique', 'monthly', '0.8'],
  ['/carte-cadeau', 'monthly', '0.6'],
  ['/mj-form', 'monthly', '0.6'],
  ['/guides', 'monthly', '0.7'],
  ...GUIDES.map(g => [`/guides/${g.slug}`, 'yearly', '0.6']),
  ...SERVICES.map(s => [`/${s.slug}`, 'monthly', '0.8']),
  ...SECTEURS.map(s => [`/${s.slug}`, 'monthly', '0.7']),
  ...VILLES.map(v => [`/${v.slug}`, 'monthly', v.niveau === 1 ? '0.8' : '0.6']),
  ['/services', 'monthly', '0.8'],
  ['/methode', 'monthly', '0.6'],
  ['/mentions-legales', 'yearly', '0.3'],
  ['/jeu-concours', 'yearly', '0.3'],
  ['/confidentialite', 'yearly', '0.3']
];

function dateFichier(u) {
  const f = u === '/' ? 'index.html'
    : u.endsWith('/') ? u.slice(1) + 'index.html'
    : u.slice(1) + '.html';
  const p = path.join(racine, f);
  try { return fs.statSync(p).mtime.toISOString().slice(0, 10); }
  catch { return new Date().toISOString().slice(0, 10); }
}

ecrire('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, f, p]) => `  <url>
    <loc>${SITE}${u}</loc>
    <lastmod>${dateFichier(u)}</lastmod>
    <changefreq>${f}</changefreq>
    <priority>${p}</priority>
  </url>`).join('\n')}
</urlset>
`);

/* onepage.html n'est pas une page du site : c'est l'export en fichier
   unique produit par build.js, un fragment destiné à être injecté dans
   le <head> d'un hôte. Il se trouve qu'il est déployé, qu'il répond
   200 et qu'il contient une copie de l'accueil — donc un doublon
   parfait de la page la mieux référencée du site. Il est écarté ici,
   et l'espace client l'est aussi : il n'a rien à faire dans un index. */
ecrire('robots.txt', `User-agent: *
Allow: /
Disallow: /onepage
Disallow: /onepage.html
Disallow: /espace-client
Disallow: /panier
Disallow: /stats

Sitemap: ${SITE}/sitemap.xml
`);

const n = recoller();
console.log(`  — en-tête, menu et pied recollés dans ${n} pages écrites à la main`);
console.log(`\n${urls.length} URL au plan du site · ${VILLES.length} villes · ${SECTEURS.length} secteurs · ${SERVICES.length} services · ${GUIDES.length} guides`);

/* =========================================================
   Dernière étape du build : vercel.json.

   Il n'est pas généré ici, mais c'est le seul fichier du dépôt dont une
   erreur ne se voit ni en local ni dans les vérificateurs de pages —
   elle ne se manifeste qu'au déploiement, par un refus silencieux.
   ========================================================= */
require('child_process').execFileSync(
  process.execPath, [path.join(racine, 'verifier-vercel.js')], { stdio: 'inherit' });
