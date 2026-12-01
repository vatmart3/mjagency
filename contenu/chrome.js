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
const { METIERS } = require('./metiers');
const { SECTEURS } = require('./secteurs');
const { GUIDES } = require('./guides');
const { ICONES } = require('./icones');
const { ASSISTANT } = require('./assistant');

const MJFORM = 'https://mjformv2.vercel.app';
const MAIL = 'mjagency.officiel@gmail.com';
const TEL_AFF = '06 11 71 83 68';
const TEL_URI = '+33611718368';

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
    <span class="promo__t"><b>${OFFRE.intitule}</b><span class="promo__long"> : jusqu’à −${OFFRE.remise} % sur votre site</span></span>
    <a href="/tarifs.html#offres" class="promo__l">Voir les offres</a>
    <span class="promo__cd" data-compte hidden aria-label="Temps restant">
      <b data-cd-j>—</b><i>j</i><b data-cd-h>—</b><i>h</i><b data-cd-m>—</b><i>min</i>
    </span>
  </div>
  <button type="button" class="promo__x" aria-label="Fermer l’annonce">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
  </button>
</aside>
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
    : `<button type="button" class="barre-m__b" data-audit>Audit gratuit</button>`;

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
  <span class="assist-f__t">Une question&nbsp;?</span>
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
    <p class="assist__n">Ce ne sont pas des réponses d’une intelligence artificielle&nbsp;:
    ce sont celles qu’on écrit nous-mêmes, reprises de la FAQ. Pour une question
    qui n’est pas dans la liste&nbsp;: <a href="/contact.html">écrivez-nous</a>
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

    <!-- SOLUTIONS — un menu par métier.
         Il n'a été ajouté qu'une fois les quatre pages métier écrites :
         un menu qui pointe dans le vide est pire qu'un menu absent.
         Quatre entrées et pas six — le brief proposait aussi Santé et
         Immobilier, mais rien dans le projet ne concerne ces secteurs,
         et il aurait fallu inventer ce qu'on y fait. -->
    <div class="nav__sous nav__sous--mega">
      <button type="button" class="nav__sous-b" aria-expanded="false" aria-controls="mega-solutions">
        Solutions <span class="nav__chev" aria-hidden="true"></span>
      </button>
      <div class="mega mega--court" id="mega-solutions">
        <div class="mega__g mega__g--2">
${METIERS.map(m => carte(`/${m.slug}.html`, m.ico, m.lienNav, m.ligneNav)).join('\n')}
        </div>
      </div>
    </div>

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

    ${lien('/studio.html', 'Le studio', 'studio')}
    ${lien('/contact.html', 'Contact', 'contact')}
  </nav>

  <div class="nav__droite">
    <!-- « Connexion » mène à l'espace stagiaire de MJ FORM, qui existe
         vraiment et demande un identifiant. C'est le seul espace
         connecté de la maison : il n'y en a pas sur ce site, et un
         bouton de connexion qui ne connecte à rien coûte plus cher
         qu'un bouton en moins. -->
    <!-- La pilule « Assistant » : bordure en dégradé violet, picto
         étincelle. C'est le seul élément en pilule qui reste dans
         l'en-tête — le reste est passé en rectangle à 12 px de rayon.
         Elle ouvre le panneau d'assistance, pas une page : un bouton
         qui ouvre quelque chose sur place ne doit pas ressembler à un
         lien de navigation. -->
    <button type="button" class="nav__ia" data-assistant aria-expanded="false" aria-controls="assistant">
      <span class="nav__ia-i" aria-hidden="true">${ICONES.eclair}</span>
      <span class="nav__ia-t">Assistant</span>
    </button>
    <!-- Une seule langue sur ce site : la mention est un état, pas un
         sélecteur. L'afficher comme un menu déroulant promettrait un
         anglais qui n'existe pas. -->
    <span class="nav__lang" aria-label="Site en français">FR</span>
    <!-- Le panier. Il n'existait pas, et le commentaire plus haut disait
         pourquoi : « il n'y a ni espace connecté ni boutique sur ce
         site — un menu qui promet une porte fermée coûte plus cher
         qu'un menu plus court ». La boutique existe maintenant, donc
         le panier aussi. Sa pastille ne s'affiche que s'il contient
         quelque chose : un panier vide n'a rien à annoncer. -->
    <a href="/panier.html" class="nav__pan" aria-label="Votre panier, vide">
      <span class="nav__pan-i" aria-hidden="true">${ICONES.boutique}</span>
      <span class="nav__pan-n" data-panier-nb hidden></span>
    </a>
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
    <button type="button" class="nav__cta" data-audit data-magnetic="0.3">Audit gratuit</button>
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

  <a href="/studio.html" class="mobile-menu__l"><small>05</small>Le studio</a>
  <a href="/contact.html" class="mobile-menu__l"><small>06</small>Contact</a>

  <a href="/espace-client.html" class="mobile-menu__l"><small>07</small>Espace client</a>

  <a href="tel:${TEL_URI}" class="mobile-menu__tel">${TEL_AFF}</a>
  <a href="/boutique.html" class="mobile-menu__a">Boutique</a>
  <a href="/panier.html" class="mobile-menu__a">Panier <span class="nav__pan-n nav__pan-n--m" data-panier-nb hidden></span></a>
  <button type="button" class="btn btn--glow mobile-menu__cta" data-audit>Demander mon audit gratuit</button>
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

  /* Le gros « Parlons-en » a été retiré : la page porte déjà deux
     appels au même endroit — la bande d'appel final juste au-dessus, et
     la barre collante sur mobile. Un troisième, en 52 px, ne faisait
     que répéter. Le pied redevient ce qu'il doit être : un plan du
     site et des coordonnées, sur un écran entier. */
  /* Le pied occupe un écran entier et n'avait, tout en haut, que du vide.
     La marque y prend sa place en grand : c'est le seul logo que nous
     ayons le droit d'afficher — le nôtre. Pas de logo de client, pas de
     logo de collectivité, pas de logo d'outil tiers : aucun de ces
     partenariats n'existe, et les afficher le laisserait croire. */
  /* Le pied porte le fond vert d'un bord à l'autre de l'écran : c'est
     .footer qui est pleine largeur, et .footer__in qui recentre le
     contenu. Avant, .footer portait .container — le vert s'arrêtait donc
     à 1200 px et flottait au milieu de la crème, coins arrondis compris.
     Un pied de page est le socle de la page, pas une carte posée dessus. */
  return `<footer class="footer fond-motif">
  <div class="footer__in container">
  <div class="footer__sceau">
    <a href="/index.html" class="footer__marque" aria-label="MJ Agency — retour à l’accueil">
      <span class="dot" aria-hidden="true"></span>MJ <em>Agency</em>
    </a>
    <p class="footer__sig">Deux personnes, un atelier à Sète, et les commerçants de l’Hérault pour clients.</p>
  </div>
  <div class="footer__cols">
    <div class="footer__col">
      <h2>MJ Agency</h2>
      <p>Agence web et studio créatif à Sète. Sites internet sur mesure, identité de marque et design pour les commerçants et artisans de l’Hérault.</p>
      <address class="nap">
        <span class="nap__line">54 rue Marceau, 34200 Sète</span>
        <a href="tel:${TEL_URI}">${TEL_AFF}</a>
        <a href="mailto:${MAIL}">${MAIL}</a>
        <span class="nap__line">Lun — Ven · 9 h à 18 h</span>
      </address>
    </div>
${col('Services', SERVICES.map(s => [`/${s.slug}.html`, s.lienNav]))}
${col('Solutions', METIERS.map(m => [`/${m.slug}.html`, m.lienNav]))}
${col('Villes', n1.map(v => [`/${v.slug}.html`, v.villeCourt || v.ville]))}
${col('Secteurs', SECTEURS.map(s => [`/${s.slug}.html`, s.lienPied]))}
${col('Ressources', [
    ['/guides/index.html', 'Guides'],
    ['/tarifs.html', 'Tarifs'],
    ['/boutique.html', 'Boutique'],
    ['/carte-cadeau.html', 'Carte cadeau'],
    ['/outils-commercants.html', 'Outils commerçants'],
    ['/mj-form.html', 'Formations IA — MJ FORM'],
    ['/zone-intervention.html', 'Zone d’intervention']
  ])}
${col('L’agence', [
    ['/studio.html', 'Le studio'],
    ['/work.html', 'Réalisations'],
    ['/contact.html', 'Contact'],
    ['/espace-client.html', 'Espace client'],
    ['/index.html#questions', 'Questions fréquentes']
  ])}
  </div>

  <!-- MOYENS DE PAIEMENT
       En toutes lettres, pas en logos. Les logos de CB, Visa ou
       Mastercard sont des marques déposées dont l'usage suppose un
       accord d'acceptation ; et surtout, afficher un logo Stripe
       laisserait croire à un paiement en ligne qui n'existe pas encore
       sur ce site. Ce qui est écrit ici est ce qui se pratique
       vraiment, et c'est repris de la FAQ. -->
  <p class="footer__pay">
    <span>Virement, chèque ou carte</span>
    <span>Paiement en 2 ou 3 fois, une facture à chaque versement</span>
    <span>Aucun prélèvement automatique</span>
  </p>

  <!-- RÉSEAUX SOCIAUX — en attente des adresses réelles.
       La charte demande une rangée de liens sociaux ici. Aucun compte
       n'est renseigné dans le projet, et une icône qui ne mène nulle
       part est pire que pas d'icône : elle donne l'impression d'une
       page morte. Dès que les adresses sont fournies, elles vont ici
       ET dans le champ sameAs des données structurées de l'accueil,
       qui porte le même TODO.
       TODO: <div class="footer__soc">…</div> -->

  <div class="footer__bottom">
    <span>© 2026 MJ Agency — 54 rue Marceau, 34200 Sète — SIRET 104&nbsp;629&nbsp;019&nbsp;00019</span>
    <span class="footer__legal">
      <a href="/mentions-legales.html">Mentions légales</a>
      <a href="/confidentialite.html">Confidentialité</a>
      <span class="footer__tva">TVA non applicable, art.&nbsp;293&nbsp;B du CGI</span>
    </span>
  </div>
  </div>
</footer>`;
}

module.exports = { nav, annonce, barreMobile, menuMobile, pied, OFFRE, MJFORM, MAIL, TEL_AFF, TEL_URI };
