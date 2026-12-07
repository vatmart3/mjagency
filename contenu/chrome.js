/* =========================================================
   MJ AGENCY — En-tête, menu mobile et pied de page

   Une seule source pour toutes les pages, écrites à la main comme
   générées. build-locales.js s'en sert pour ce qu'il génère, et
   recolle les mêmes blocs dans index, work, studio et contact :
   impossible qu'une page ait un menu en retard.

   Les liens sont racine-relatifs (« /tarifs.html » et non
   « tarifs.html ») parce que les guides vivent dans un sous-dossier.
   Un lien relatif y pointerait vers /guides/tarifs.html.
   ========================================================= */
'use strict';

const { SERVICES } = require('./services');
const { SECTEURS } = require('./secteurs');
const { GUIDES } = require('./guides');
const { ICONES } = require('./icones');
const { ASSISTANT } = require('./assistant');

const MJFORM = 'https://mjformv2.vercel.app';
const MAIL = 'mjagency.officiel@gmail.com';
const TEL_AFF = '06 47 57 13 70';
const TEL_URI = '+33647571370';

/* ---------- Le bandeau d'annonce ----------
   Il porte une offre réelle et datée de rien : l'audit existe, il a sa
   fenêtre et son formulaire. Pas de compte à rebours, pas de compteur de
   places — une urgence inventée se repère, et elle coûte la confiance
   qu'on cherche justement à gagner.

   Fermable, et le choix est retenu : un bandeau qui revient à chaque
   page est une publicité, pas une information. */
/* =========================================================
   LA BARRE PROMO — L'OFFRE DE FIN D'ANNÉE

   Une seule source pour la date de fin : OFFRE.fin, ci-dessous. Le
   compte à rebours la lit, le texte la lit, et les badges des cartes
   d'offres la liront aussi. Changer la date à un seul endroit suffit.

   CE QU'IL FAUDRA FAIRE LE 1er JANVIER. Passé la date, le compte à
   rebours ne s'affiche pas à zéro : la barre entière disparaît, et
   main.js retire les badges « −30 % ». Un site qui annonce une offre
   expirée fait plus de mal que pas d'offre du tout — mais il faudra
   quand même repasser retirer les mentions écrites en dur dans les
   textes des cartes.

   L'offre a été confirmée comme réelle par le client ; sans cette
   confirmation ce bloc n'aurait pas été écrit. On n'invente pas une
   remise.
   ========================================================= */
const OFFRE = {
  actif:   true,
  /* Fin au 31 décembre à 23 h 59 min 59 s, heure de Paris. Le décalage
     +01:00 est celui de l'heure d'hiver : au 31 décembre la France y
     est toujours, donc la valeur est juste. */
  fin:     '2026-12-31T23:59:59+01:00',
  remise:  '30',
  intitule:'Offre de fin d’année',
};

function annonce() {
  if (!OFFRE.actif) return '<!-- /annonce -->';
  return `<aside class="promo" id="annonce" aria-label="Offre en cours" data-fin="${OFFRE.fin}" hidden>
  <div class="promo__in">
    <span class="promo__i" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0l-7.2-7.2A2 2 0 0 1 2.8 12V4.8A2 2 0 0 1 4.8 2.8H12a2 2 0 0 1 1.4.6l7.2 7.2a2 2 0 0 1 0 2.8Z"/><circle cx="7.6" cy="7.6" r="1.2" fill="currentColor"/></svg>
    </span>
    <span class="promo__t"><b>${OFFRE.intitule}</b><span class="promo__long">, jusqu’à −${OFFRE.remise} % sur votre site</span></span>
    <a href="/tarifs.html#offres" class="promo__l">Voir les offres</a>
    <span class="promo__cd" data-compte hidden aria-label="Temps restant">
      <b data-cd-j>—</b><i>j</i><b data-cd-h>—</b><i>h</i><b data-cd-m>—</b><i>min</i>
    </span>
  </div>
  <button type="button" class="promo__x" aria-label="Fermer l’annonce">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
  </button>
</aside>
<script>/* Ouvert ici, avant le premier affichage, et non par main.js une fois la page peinte : sinon tout le contenu descend d'un cran au chargement. */(function(){var b=document.getElementById('annonce');if(!b)return;try{if(localStorage.getItem('mj-annonce-fermee')==='1')return}catch(e){}var f=Date.parse(b.getAttribute('data-fin')||'');if(f&&f<Date.now())return;b.hidden=false;var c=b.querySelector('[data-compte]');if(c&&f){var n=Math.floor((f-Date.now())/60000),q=function(k,v){var e=c.querySelector('[data-cd-'+k+']');if(e)e.textContent=v};q('j',Math.floor(n/1440));q('h',Math.floor(n%1440/60));q('m',n%60);c.hidden=false}document.documentElement.style.setProperty('--bandeau-h',b.offsetHeight+'px')})();</script>
<!-- /annonce -->`;
}

/* ---------- La barre d'appel collante, sur mobile ----------
   Sur un téléphone, la barre du haut s'efface dès qu'on descend et le
   bouton d'appel disparaît avec elle. Celle-ci reste en bas, à portée
   de pouce, pendant toute la page.

   Deux actions seulement, et les deux sont des raccourcis vers une
   personne : appeler, ou demander l'audit. Pas de troisième bouton —
   une barre qui propose trois choses ne fait plus choisir. */
function barreMobile({ legale = false } = {}) {
  /* Sur une page légale, le second bouton n'ouvre pas l'audit : la
     fenêtre d'audit s'y refuse déjà d'elle-même — on ne colle pas une
     offre par-dessus le texte qui explique ce qu'on fait des données —
     et un bouton qui ne fait rien est pire que pas de bouton. Il
     devient un lien de contact, qui lui marche partout. */
  const second = legale
    ? `<a href="/contact.html" class="barre-m__b">Nous écrire</a>`
    : `<button type="button" class="barre-m__b" data-devis>Devis gratuit</button>`;

  /* <nav> et non <div> : axe signalait que son contenu n'appartenait à
     aucun repère de page. Une barre qui ne contient que deux raccourcis
     vers une personne EST une navigation. */
  return `<nav class="barre-m" id="barre-m" aria-label="Nous joindre" hidden>
  <a href="tel:${TEL_URI}" class="barre-m__a">
    <span class="barre-m__i">${ICONES.tel}</span>Appeler
  </a>
  ${second}
</nav>
${panneauAssistant()}
<!-- /barre-m -->`;
}

/* ---------- Le panneau de l'assistant ----------
   Il voyage avec la barre mobile parce que son marqueur de recollage
   est le seul qui soit présent sur les 65 pages et qui se referme sur
   un commentaire : tout ce qui est écrit avant <!-- /barre-m --> est
   remplacé proprement au build suivant. Posé après </footer>, il
   serait orphelin au premier rebuild et se dupliquerait.

   Le panneau est écrit dans la page, pas construit par le script.
   C'est ce qui permet à quelqu'un qui navigue au clavier ou au lecteur
   d'écran de trouver cinq vraies questions, et pas un conteneur vide.

   Il est marqué hidden : sans JavaScript, il ne s'affiche pas, et la
   pilule de l'en-tête reste sans effet — c'est préférable à un
   panneau ouvert en permanence au milieu de la page. */
function panneauAssistant() {
  const q = (a, i) => `    <li>
      <button type="button" class="asq" id="asq-${a.cle}" aria-expanded="false" aria-controls="asr-${a.cle}">
        <span>${a.q}</span><span class="asq__p" aria-hidden="true"></span>
      </button>
      <div class="asr" id="asr-${a.cle}" role="region" aria-labelledby="asq-${a.cle}" hidden>
        <p>${a.r}</p>
        <p class="asr__l">${a.lien[1] === '#audit'
          ? `<button type="button" class="link-t" data-audit>${a.lien[0]} <span class="arw" aria-hidden="true">&#8594;</span></button>`
          : `<a href="${a.lien[1]}" class="link-t">${a.lien[0]} <span class="arw" aria-hidden="true">&#8594;</span></a>`}</p>
      </div>
    </li>`;

  /* La pilule flottante que la charte demande en bas d'écran. Elle est
     hors du panneau et hors de la barre mobile : c'est un raccourci,
     pas un contenu. Le script la montre une fois le premier écran
     passé, et le CSS la retire sous 861 px — la barre d'appel du bas
     occupe déjà ce coin sur téléphone. */
  const flottante = `<button type="button" class="assist-f" data-assistant
        aria-expanded="false" aria-controls="assistant">
  <span class="assist-f__i" aria-hidden="true">${ICONES.eclair}</span>
  <span class="assist-f__t">Assistant</span>
</button>`;

  return flottante + `
<aside class="assist" id="assistant" hidden>
  <div class="assist__b" role="dialog" aria-modal="false" aria-labelledby="assist-t">
    <div class="assist__h">
      <span class="assist__m" aria-hidden="true">${ICONES.eclair}</span>
      <p class="assist__t" id="assist-t">Les questions qu’on nous pose</p>
      <button type="button" class="assist__x" aria-label="Fermer l’assistant">&#10005;</button>
    </div>
    <ul class="assist__l">
${ASSISTANT.map(q).join('\n')}
    </ul>
    <p class="assist__n">Ce ne sont pas des réponses d’une intelligence artificielle.
    Ce sont celles qu’on écrit nous-mêmes, reprises de la FAQ. Pour une question
    qui n’est pas dans la liste, <a href="/contact.html">écrivez-nous</a>
    ou appelez le <a href="tel:${TEL_URI}">${TEL_AFF}</a>.</p>
  </div>
</aside>`;
}

/* ---------- En-tête ----------
   Les sous-menus sont de vrais boutons avec aria-expanded, pas un survol
   seul : au clavier et au doigt, le survol n'existe pas. Le CSS les
   ouvre aussi au survol sur les appareils qui en ont un.

   Ce que ce menu NE contient pas, et pourquoi : pas de lien « Espace
   client » ni d'icône panier. Il n'y a ni espace connecté ni boutique
   sur ce site — un menu qui promet une porte fermée coûte plus cher
   qu'un menu plus court. À la place, le numéro de téléphone : pour un
   commerçant qui hésite, c'est le raccourci le plus court vers une
   conversation. */
function nav(actif = '') {
  const lien = (href, texte, cle) =>
    `<a href="${href}"${actif === cle ? ' class="active" aria-current="page"' : ''}>${texte}</a>`;

  /* Une carte de méga-menu : picto, intitulé, une ligne. La ligne n'est
     pas décorative — c'est elle qui permet de choisir sans ouvrir. */
  const carte = (href, ico, titre, ligne, neuf = false) =>
    `        <a href="${href}" class="mega__c">
          <span class="mega__i">${ICONES[ico]}</span>
          <span class="mega__x">
            <span class="mega__t">${titre}${neuf ? ' <span class="badge-neuf">Nouveau</span>' : ''}</span>
            <span class="mega__d">${ligne}</span>
          </span>
        </a>`;

  const LIGNES = {
    'creation-site-vitrine':    'Trois à six pages, en ligne en trois semaines.',
    'creation-boutique-en-ligne':'Vendre en ligne sans commission sur chaque colis.',
    'refonte-site-internet':    'Garder vos adresses et votre référencement.',
    'referencement-local':      'Apparaître quand on vous cherche à côté de chez vous.',
    'fiche-google-business':    'La fiche que Google montre avant votre site.',
    'identite-de-marque':       'Un logo, des couleurs, et de quoi tenir dans le temps.'
  };
  const ICO = {
    'creation-site-vitrine': 'vitrine', 'creation-boutique-en-ligne': 'boutique',
    'refonte-site-internet': 'refonte', 'referencement-local': 'local',
    'fiche-google-business': 'fiche', 'identite-de-marque': 'marque'
  };

  const cartesServices = SERVICES
    .map(s => carte(`/${s.slug}.html`, ICO[s.slug], s.lienNav, LIGNES[s.slug]))
    .join('\n');

  return `<header class="nav">
  <a href="/index.html" class="nav__logo"><span class="dot"></span> MJ <em>Agency</em></a>

  <nav class="nav__links" aria-label="Navigation principale">

    <div class="nav__sous nav__sous--mega">
      <button type="button" class="nav__sous-b" aria-expanded="false" aria-controls="mega-services">
        Services <span class="nav__chev" aria-hidden="true"></span>
      </button>
      <div class="mega" id="mega-services">
        <div class="mega__g">
${cartesServices}
        </div>
        <div class="mega__pied">
${carte('/outils-commercants.html#avis', 'nfc', 'Carte NFC d’avis Google', 'Le client approche son téléphone, l’avis s’ouvre.')}
${carte('/outils-commercants.html#fidelite', 'fidelite', 'Carte de fidélité digitale', 'Dix tampons, sans carton qui se perd.', true)}
        </div>
      </div>
    </div>

    <!-- Le menu « Solutions » et ses quatre pages métier ont été retirés
         à la demande. Ce qu'ils disaient tient maintenant dans la
         section « À chaque métier ses besoins » de l'accueil, vers
         laquelle les anciennes adresses sont redirigées. -->
    ${lien('/work.html', 'Réalisations', 'work')}
    ${lien('/tarifs.html', 'Tarifs', 'tarifs')}

    <div class="nav__sous nav__sous--mega">
      <button type="button" class="nav__sous-b" aria-expanded="false" aria-controls="mega-ressources">
        Ressources <span class="nav__chev" aria-hidden="true"></span>
      </button>
      <div class="mega mega--court" id="mega-ressources">
        <div class="mega__g mega__g--2">
${carte('/guides/index.html', 'guide', 'Guides', 'Ce qu’il faut savoir avant de signer, écrit sans jargon.')}
${carte('/mj-form.html', 'formation', 'Formations IA — MJ FORM', 'Des ateliers IA à Sète, pour s’en servir vraiment.')}
${carte('/zone-intervention.html', 'zone', 'Zone d’intervention', 'Les communes où l’on se déplace, et jusqu’où.')}
${carte('/index.html#carte-cadeau', 'cadeau', 'Carte cadeau', 'Offrir un audit, ou le site entier.')}
        </div>
      </div>
    </div>

    <!-- « Le studio » : page retirée. « Contact » : il est dans le pied
         de page, et chaque écran porte déjà le bouton de devis. -->
  </nav>

  <div class="nav__droite">
    <!-- « Connexion » mène à l'espace stagiaire de MJ FORM, qui existe
         vraiment et demande un identifiant. C'est le seul espace
         connecté de la maison : il n'y en a pas sur ce site, et un
         bouton de connexion qui ne connecte à rien coûte plus cher
         qu'un bouton en moins. -->
    <!-- Trois éléments ont quitté cette barre à la demande : la pilule
         « Assistant » (elle est en bas à droite de l'écran, à la place
         de « Une question ? »), la mention « FR » et le panier. La
         barre ne porte plus que ce qui sert à agir : la connexion, le
         devis, le téléphone. -->
    <!-- L'aria-label disait « Espace client » quand le texte visible
         dit « Connexion ». C'est la règle 2.5.3 de WCAG : le nom
         accessible doit CONTENIR le texte visible, sinon quelqu'un qui
         pilote son navigateur à la voix dit « cliquer Connexion » et
         rien ne se passe. Le label reprend donc le mot affiché, et le
         complète pour ceux qui n'ont que le picto de clé sous 1 280 px. -->
    <a href="/espace-client.html" class="nav__co" aria-label="Connexion à l’espace client">
      <span class="nav__co-i" aria-hidden="true">${ICONES.cle}</span>
      <span class="nav__co-t">Connexion</span>
    </a>
    <button type="button" class="nav__cta" data-devis data-magnetic="0.3">Devis gratuit</button>
    <!-- aria-label : sous 1180 px le numéro est masqué en CSS et il ne
         reste que le pictogramme, qui est aria-hidden. Le lien n'avait
         alors plus aucun nom. -->
    <a href="tel:${TEL_URI}" class="nav__tel" aria-label="Nous appeler au ${TEL_AFF}">
      <span class="nav__tel-i">${ICONES.tel}</span>
      <span class="nav__tel-n">${TEL_AFF}</span>
    </a>
  </div>

  <button class="nav__burger" aria-label="Ouvrir le menu" aria-expanded="false"><span></span><span></span><span></span></button>
</header>`;
}

/* ---------- Menu mobile ----------
   En accordéon : sur un écran étroit, les quatorze liens du menu complet
   font une liste qu'on fait défiler sans la lire. Repliés par section,
   ils tiennent en un écran et on choisit d'abord où l'on va.

   <details>/<summary> plutôt qu'un bouton et du JavaScript : le pliage
   fonctionne alors sans script, au clavier comme au doigt, et le
   navigateur gère lui-même aria-expanded. */
function menuMobile() {
  const services = SERVICES
    .map(s => `      <a href="/${s.slug}.html">${s.lienNav}</a>`)
    .join('\n');

  return `<nav class="mobile-menu" aria-label="Menu mobile">
  <a href="/work.html" class="mobile-menu__l"><small>01</small>Réalisations</a>
  <a href="/tarifs.html" class="mobile-menu__l"><small>02</small>Tarifs</a>

  <details class="mobile-menu__pli">
    <summary><small>03</small>Services <span class="mobile-menu__chev" aria-hidden="true"></span></summary>
    <div class="mobile-menu__sous">
${services}
      <a href="/outils-commercants.html#avis">Carte NFC d’avis Google</a>
      <a href="/outils-commercants.html#fidelite">Carte de fidélité digitale</a>
    </div>
  </details>

  <details class="mobile-menu__pli">
    <summary><small>04</small>Ressources <span class="mobile-menu__chev" aria-hidden="true"></span></summary>
    <div class="mobile-menu__sous">
      <a href="/guides/index.html">Guides</a>
      <a href="/mj-form.html">Formations IA — MJ FORM</a>
      <a href="/zone-intervention.html">Zone d’intervention</a>
      <a href="/index.html#carte-cadeau">Carte cadeau</a>
    </div>
  </details>

  <a href="/espace-client.html" class="mobile-menu__l"><small>05</small>Espace client</a>

  <a href="tel:${TEL_URI}" class="mobile-menu__tel">${TEL_AFF}</a>
  <a href="/boutique.html" class="mobile-menu__a">Boutique</a>
  <!-- L'assistant a quitté l'en-tête ; sur ordinateur il est en bas à
       droite de l'écran. Sur téléphone ce coin est pris par la barre
       d'appel : son entrée est donc ici, dans le menu. -->
  <button type="button" class="mobile-menu__a mobile-menu__ia" data-assistant
          aria-expanded="false" aria-controls="assistant">Assistant</button>
  <button type="button" class="btn btn--glow mobile-menu__cta" data-devis>Demander mon devis gratuit</button>
</nav>`;
}

/* ---------- Pied de page ----------

   Un pied clair, en colonnes, sur le modèle fourni : six listes de
   liens sous des titres en petites capitales, puis la marque et les
   réseaux, les moyens de paiement, les liens légaux, et une dernière
   ligne. Il était sombre et occupait un écran entier ; c'est
   maintenant un plan du site qu'on parcourt d'un regard.

   CE QUI N'Y EST PAS
   « Solutions » et « Le studio » : ces pages ont été retirées.
   Une colonne n'existe que si ses liens mènent quelque part.

   LES RÉSEAUX SOCIAUX
   La rangée est prête, avec ses pictogrammes, mais elle ne s'affiche
   que pour les comptes renseignés dans RESEAUX ci-dessous. Aucun ne
   l'est encore : une icône qui ne mène nulle part donne l'impression
   d'une page morte, et inventer une adresse de compte enverrait les
   visiteurs chez quelqu'un d'autre. Dès que les adresses sont
   fournies, elles vont ici ET dans le champ sameAs des données
   structurées de l'accueil.

   LES MOYENS DE PAIEMENT
   Ceux que la FAQ annonce : virement, chèque, carte. « Carte », en
   France, veut dire CB, Visa et Mastercard — ce sont les trois
   marques affichées. Rien d'autre (ni American Express, ni PayPal, ni
   paiement mobile) tant que ce n'est pas confirmé : un logo de
   paiement est une promesse d'encaissement. */
const RESEAUX = [
  /* Cette adresse n'a pas été devinée : elle figurait dans la
     configuration du thème de Noël (lienInstagram), en ligne du
     12 novembre au 1er décembre. À confirmer par l'agence. */
  ['instagram', 'https://www.instagram.com/mjagency.eu/', 'Instagram'],
  /* ['facebook',  'https://www.facebook.com/…',  'Facebook'],
     ['linkedin',  'https://www.linkedin.com/company/…', 'LinkedIn'],
     ['tiktok',    'https://www.tiktok.com/@…',   'TikTok'],
     ['youtube',   'https://www.youtube.com/@…',  'YouTube'] */
];

const ICO_RESEAU = {
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.9"/><circle cx="17.1" cy="6.9" r="1" fill="currentColor" stroke="none"/></svg>',
  facebook:  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.6 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.900 1.400-3.900 4v2.200H8v3h2.500V21h3.100Z"/></svg>',
  linkedin:  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.200 8.800h3.100V19H5.200V8.800Zm1.500-4.900a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600ZM10.200 8.800h3v1.400c.4-.8 1.500-1.600 3.100-1.600 3.300 0 3.900 2.100 3.900 4.900V19h-3.100v-4.900c0-1.200 0-2.700-1.700-2.700s-1.900 1.300-1.900 2.600v5h-3.100V8.800h-.2Z"/></svg>',
  tiktok:    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14.200 3h2.800c.2 1.900 1.300 3.300 3.300 3.600v2.900c-1.200 0-2.300-.3-3.300-.900v5.900a5.300 5.300 0 1 1-5.300-5.300c.3 0 .6 0 .9.100v3a2.400 2.400 0 1 0 1.600 2.300V3Z"/></svg>',
  youtube:   '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.300 7.600a2.600 2.600 0 0 0-1.800-1.800C17.900 5.400 12 5.400 12 5.400s-5.900 0-7.500.4A2.600 2.600 0 0 0 2.700 7.600C2.300 9.200 2.300 12 2.300 12s0 2.800.4 4.400c.2.900.9 1.600 1.800 1.800 1.600.4 7.500.4 7.500.4s5.900 0 7.500-.4a2.600 2.600 0 0 0 1.800-1.800c.4-1.600.4-4.400.4-4.400s0-2.800-.4-4.400ZM10.100 15V9l5.200 3-5.200 3Z"/></svg>'
};

/* Les marques de paiement, dessinées au plus simple dans un cartouche
   blanc. Elles disent « nous acceptons », rien de plus. */
const PAIEMENTS = [
  ['Carte bancaire CB',
   '<svg viewBox="0 0 46 30" aria-hidden="true"><rect width="46" height="30" rx="5" fill="#fff"/><rect x="5" y="6" width="36" height="18" rx="3.500" fill="#0B4F9E"/><path d="M5 15h36v5.500a3.500 3.500 0 0 1-3.500 3.500h-29A3.500 3.500 0 0 1 5 20.500V15Z" fill="#2E9E5B"/><text x="23" y="19.200" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="11" fill="#fff">CB</text></svg>'],
  ['Visa',
   '<svg viewBox="0 0 46 30" aria-hidden="true"><rect width="46" height="30" rx="5" fill="#fff"/><text x="23" y="20" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-style="italic" font-weight="700" font-size="13.500" letter-spacing=".5" fill="#1A1F71">VISA</text></svg>'],
  ['Mastercard',
   '<svg viewBox="0 0 46 30" aria-hidden="true"><rect width="46" height="30" rx="5" fill="#fff"/><circle cx="18.500" cy="15" r="7.500" fill="#EB001B"/><circle cx="27.500" cy="15" r="7.500" fill="#F79E1B"/><path d="M23 9a7.500 7.500 0 0 1 0 12 7.500 7.500 0 0 1 0-12Z" fill="#FF5F00"/></svg>']
];
const PAIEMENTS_MOTS = ['Virement', 'Chèque'];

function pied(villes) {
  const n1 = villes.filter(v => v.niveau === 1);

  const col = (titre, liens) =>
    `      <div class="pdp__col">
        <h2>${titre}</h2>
        <ul>
${liens.map(([h, t]) => h.startsWith('http')
      ? `          <li><a href="${h}" target="_blank" rel="noopener">${t}</a></li>`
      : `          <li><a href="${h}">${t}</a></li>`).join('\n')}
        </ul>
      </div>`;

  const reseaux = RESEAUX.length ? `
      <ul class="pdp__soc" aria-label="Nos réseaux">
${RESEAUX.map(([cle, url, nom]) =>
  `        <li><a href="${url}" target="_blank" rel="noopener" aria-label="${nom}">${ICO_RESEAU[cle]}</a></li>`).join('\n')}
      </ul>` : '';

  return `<footer class="pdp">
  <div class="container">
    <div class="pdp__cols">
${col('Services', [
    ...SERVICES.map(s => [`/${s.slug}.html`, s.lienNav]),
    ['/outils-commercants.html', 'Outils commerçants']
  ])}
${col('Villes', n1.map(v => [`/${v.slug}.html`, v.villeCourt || v.ville]))}
${col('Secteurs', SECTEURS.map(s => [`/${s.slug}.html`, s.lienPied]))}
${col('Ressources', [
    ['/guides/index.html', 'Guides'],
    ['/tarifs.html', 'Tarifs'],
    ['/boutique.html', 'Boutique'],
    ['/carte-cadeau.html', 'Carte cadeau'],
    ['/mj-form.html', 'Formations IA — MJ FORM'],
    ['/zone-intervention.html', 'Zone d’intervention']
  ])}
${col('L’agence', [
    ['/work.html', 'Réalisations'],
    ['/methode.html', 'Notre méthode'],
    ['/contact.html', 'Contact'],
    ['/espace-client.html', 'Espace client'],
    ['/index.html#questions', 'Questions fréquentes']
  ])}
      <div class="pdp__col pdp__col--joindre">
        <h2>Nous joindre</h2>
        <address class="pdp__nap">
          <a href="tel:${TEL_URI}">${TEL_AFF}</a>
          <a href="mailto:${MAIL}">${MAIL}</a>
          <span>54 rue Marceau, 34200 Sète</span>
          <span>Lun — Ven · 9 h à 18 h</span>
        </address>
      </div>
    </div>

    <div class="pdp__m">
      <a href="/index.html" class="pdp__logo" aria-label="MJ Agency — retour à l’accueil">
        <span class="dot" aria-hidden="true"></span>MJ <em>Agency</em>
      </a>${reseaux}
    </div>

    <ul class="pdp__pay" aria-label="Moyens de paiement acceptés">
${PAIEMENTS.map(([nom, svg]) => `      <li class="pdp__pm"><span class="vh">${nom}</span>${svg}</li>`).join('\n')}
${PAIEMENTS_MOTS.map(m => `      <li class="pdp__pt">${m}</li>`).join('\n')}
      <li class="pdp__pn">Paiement en 2 ou 3 fois, sans prélèvement automatique</li>
    </ul>

    <nav class="pdp__leg" aria-label="Informations légales">
      <a href="/mentions-legales.html">Mentions légales</a>
      <a href="/confidentialite.html">Politique de confidentialité</a>
      <a href="/contact.html">Contact</a>
    </nav>

    <div class="pdp__bas">
      <span>© 2026 MJ Agency · 54 rue Marceau, 34200 Sète · SIRET 104&nbsp;629&nbsp;019&nbsp;00019</span>
      <span>TVA non applicable, art.&nbsp;293&nbsp;B du CGI</span>
    </div>
  </div>
</footer>`;
}

module.exports = { nav, annonce, barreMobile, menuMobile, pied, OFFRE, MJFORM, MAIL, TEL_AFF, TEL_URI };
