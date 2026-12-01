/* =========================================================
   MJ AGENCY — Les deux pages légales et l'identité de l'entreprise

   Extrait de build-locales.js au moment où le générateur a grossi.
   Le contenu n'a pas changé d'une virgule : seule sa place a changé.

   TOUT CE QUI MANQUE SE REMPLIT ICI, ET NULLE PART AILLEURS.
   ========================================================= */
'use strict';

const SITE = 'https://www.mjagency.eu';
const TEL_AFF = '06 11 71 83 68';
const TEL_URI = '+33611718368';
const MAIL = 'mjagency.officiel@gmail.com';

/* =========================================================
   PAGES LÉGALES

   Un site professionnel français doit publier des mentions légales
   (LCEN, art. 6-III) et informer sur le traitement des données
   personnelles (RGPD, art. 13). Le formulaire de contact collecte des
   données : les deux pages sont obligatoires.

   TOUT CE QUI MANQUE SE REMPLIT CI-DESSOUS, ET NULLE PART AILLEURS.
   Une valeur laissée à null s'affiche en clair comme « à compléter » :
   c'est volontaire. Mieux vaut un visiteur qui voit un trou qu'une
   information inventée dans un document qui engage juridiquement.
   Tant qu'il reste un null, le site n'est pas en règle.
   ========================================================= */
const IDENTITE = {
  denomination: 'MJ Agency',
  forme:        'Micro-entreprise (entrepreneur individuel)',
  // Une micro-entreprise n'a pas de capital social : la ligne ne s'affiche
  // pas du tout plutôt que d'annoncer « néant », qui laisserait croire à
  // une société sans capital.
  capital:      null,
  siege:        '28 rue Condorcet, 34110 Frontignan',
  siret:        '104 629 019 00019',
  // Depuis 2023 toute entreprise française est inscrite au Registre
  // national des entreprises ; le SIREN est le SIRET sans son numéro
  // d'établissement.
  rcs:          'SIREN 104 629 019 — inscrite au Registre national des entreprises (RNE)',
  // Mention exacte exigée par l'article 293 B du CGI pour la franchise
  // en base : « non assujetti » seul ne suffit pas sur une facture.
  tva:          'TVA non applicable, article 293 B du CGI',
  publication:  'Mathéïs Farrieux',
  mail:         MAIL,
  telAff:       TEL_AFF,
  telUri:       TEL_URI,
  // Adresse relevée le 30/11/2026 sur les conditions d'utilisation de
  // Vercel elles-mêmes (vercel.com/legal/terms, clause d'arbitrage), pas
  // de mémoire. À revérifier si Vercel déménage.
  hebergeur:    'Vercel Inc.',
  hebergeurAdr: '440 N Barranca Ave #4133, Covina, CA 91723, États-Unis',
};

const aRemplir = (v, quoi) =>
  v ? v : `<mark class="aremplir" title="Information obligatoire, à renseigner dans build-locales.js">${quoi} à compléter</mark>`;

function pageLegale({ slug, titre, desc, h1, chapo, corps }, NAV, MENU, PIED) {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<title>${titre} | MJ Agency</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}/${slug}">
<meta name="theme-color" content="#FFFFFF">
<meta name="color-scheme" content="light">
<meta name="robots" content="index, follow">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23FFFFFF'/%3E%3Ctext x='50' y='68' font-family='Arial' font-weight='700' font-size='54' fill='%230D0D0F' text-anchor='middle'%3EMJ%3C/text%3E%3C/svg%3E">
<link rel="stylesheet" href="/assets/css/style.css">

<!-- AMORCE DU THÈME DE NOËL ===============================================
     Décide, avant le premier pixel, si la saison est ouverte. Hors période
     ce bloc ne fait rien et aucun fichier du thème n'est téléchargé : le
     site est alors strictement identique à sa version normale.

     ?theme=normal  force le site normal (demandé).
     ?theme=noel    force le thème, pour le relire hors saison.

     Les dates vivent dans assets/js/noel-config.js ; elles sont redites
     ici parce que ce test doit tomber AVANT le chargement de la config —
     sinon le thème s'appliquerait après l'affichage, en sautant à l'écran.
     Une seule ligne à changer l'an prochain, et elle est commentée.
     ====================================================================== -->
<script>
(function(){
  try{
    var q = new URLSearchParams(location.search).get('theme');
    if (q === 'normal') return;
    var on = (q === 'noel');
    if (!on) {
      /* Date de calendrier à Paris : un visiteur à Montréal ne doit pas
         voir le thème un jour trop tôt, ni un jour trop tard. */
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

    /* async=false garde l'ordre d'exécution pour des scripts injectés :
       la config doit être lue avant le script qui s'en sert. */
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
<noscript><style>.reveal,.rs>*{opacity:1!important;transform:none!important}.masque>span,.hero__title .line>span{transform:none!important}</style></noscript>
</head>
<body>
<canvas id="bg-canvas" aria-hidden="true"></canvas>

${NAV}

${MENU}

<main class="wrap">
  <section class="container" style="padding-top:clamp(120px,16vh,180px);padding-bottom:clamp(28px,4vw,44px)">
    <div class="legal-tete">
      <span class="eyebrow reveal">Informations légales</span>
      <h1 class="h2 reveal">${h1}</h1>
      <p class="lead reveal">${chapo}</p>
    </div>
  </section>

  <section class="container sep" style="padding-top:var(--sec);padding-bottom:var(--sec)">
    <div class="legal reveal">
${corps}
    </div>
  </section>
</main>

${PIED}

<script src="/assets/js/bg.js" defer></script>
<script src="/assets/js/main.js" defer></script>
</body>
</html>
`;
}


/* ---------- Contenu des deux pages légales ---------- */
const MENTIONS = [
  ['Éditeur du site', `
      <p>Le présent site est édité par&nbsp;:</p>
      <ul>
        <li><b>Dénomination</b> : ${IDENTITE.denomination}</li>
        <li><b>Forme juridique</b> : ${aRemplir(IDENTITE.forme, 'Forme juridique')}</li>
        ${IDENTITE.capital ? `<li><b>Capital social</b> : ${IDENTITE.capital}</li>` : ''}
        <li><b>Siège social</b> : ${aRemplir(IDENTITE.siege, 'Adresse du siège')}</li>
        <li><b>SIRET</b> : ${aRemplir(IDENTITE.siret, 'SIRET')}</li>
        <li><b>Immatriculation</b> : ${aRemplir(IDENTITE.rcs, 'RCS ou répertoire des métiers')}</li>
        <li><b>TVA intracommunautaire</b> : ${aRemplir(IDENTITE.tva, 'Numéro de TVA (ou mention de non-assujettissement)')}</li>
        <li><b>Téléphone</b> : <a href="tel:${IDENTITE.telUri}">${IDENTITE.telAff}</a></li>
        <li><b>Courriel</b> : <a href="mailto:${IDENTITE.mail}">${IDENTITE.mail}</a></li>
      </ul>`],

  ['Responsable de la publication', `
      <p>${aRemplir(IDENTITE.publication, 'Nom du responsable de la publication')}, joignable à
      l’adresse <a href="mailto:${IDENTITE.mail}">${IDENTITE.mail}</a>.</p>`],

  ['Hébergement', `
      <p>Le site est hébergé par&nbsp;:</p>
      <ul>
        <li><b>Hébergeur</b> : ${IDENTITE.hebergeur}</li>
        <li><b>Adresse</b> : ${aRemplir(IDENTITE.hebergeurAdr, 'Adresse de l’hébergeur, à recopier depuis vercel.com')}</li>
        <li><b>Site</b> : <a href="https://vercel.com" target="_blank" rel="noopener">vercel.com</a></li>
      </ul>`],

  ['Propriété intellectuelle', `
      <p>L’ensemble des contenus de ce site — textes, images, éléments graphiques,
      animations, code — est la propriété de ${IDENTITE.denomination}, sauf mention
      contraire. Toute reproduction, représentation ou adaptation, totale ou
      partielle, est interdite sans autorisation écrite préalable.</p>
      <p>Les projets présentés dans la rubrique Réalisations restent la propriété de
      leurs commanditaires respectifs et sont montrés à titre de référence, avec
      leur accord.</p>`],

  ['Liens vers d’autres sites', `
      <p>Ce site renvoie vers des sites que nous avons réalisés et vers ceux de nos
      prestataires. Nous n’exerçons aucun contrôle sur leur contenu et n’en assumons
      pas la responsabilité.</p>`],

  ['Droit applicable', `
      <p>Les présentes mentions sont soumises au droit français. En cas de litige, et
      à défaut de résolution amiable, les tribunaux français sont seuls compétents.</p>`],

  ['Signalement d’un contenu', `
      <p>Pour signaler un contenu que vous estimez illicite, écrivez à
      <a href="mailto:${IDENTITE.mail}">${IDENTITE.mail}</a> en précisant l’adresse de
      la page concernée et le motif du signalement.</p>`],
];

const CONFIDENTIALITE = [
  ['En deux lignes', `
      <p>Ce site n’utilise <b>aucun outil de mesure d’audience</b> et ne contient
      <b>aucun traceur publicitaire</b>. Il conserve seulement deux informations
      techniques dans votre navigateur&nbsp;: votre choix sur le bandeau, et le fait
      de vous avoir déjà proposé notre audit offert. Les seules données personnelles
      que nous recevons sont celles que vous nous transmettez volontairement, par le
      formulaire de rendez-vous ou par la demande d’audit.</p>`],

  ['Responsable du traitement', `
      <p>${IDENTITE.denomination} — ${aRemplir(IDENTITE.siege, 'Adresse du siège')} —
      <a href="mailto:${IDENTITE.mail}">${IDENTITE.mail}</a>.</p>`],

  ['Données collectées', `
      <p>Le formulaire de prise de rendez-vous collecte&nbsp;:</p>
      <ul>
        <li>votre <b>nom</b> et votre <b>adresse électronique</b> (obligatoires, pour vous répondre)&nbsp;;</li>
        <li>votre <b>société</b> et votre <b>budget indicatif</b> (facultatifs)&nbsp;;</li>
        <li>la <b>description de votre projet</b> (facultative)&nbsp;;</li>
        <li>la <b>date et l’heure</b> du créneau que vous choisissez.</li>
      </ul>
      <p>La demande d’<b>audit offert</b> collecte&nbsp;:</p>
      <ul>
        <li>votre <b>adresse électronique</b>, pour vous envoyer l’audit&nbsp;;</li>
        <li>l’<b>adresse de votre site</b>, qui est ce que nous relisons.</li>
      </ul>
      <p>Cette demande ne vous inscrit à <b>aucune liste de diffusion</b>&nbsp;: votre
      adresse sert à vous envoyer cet audit, et à rien d’autre.</p>
      <p>Aucune autre donnée n’est collectée. Nous ne recueillons ni votre adresse IP
      à des fins de suivi, ni votre historique de navigation.</p>`],

  ['Ce qui reste dans votre navigateur', `
      <p>Trois valeurs, et seulement trois. Ce ne sont pas des cookies&nbsp;: elles ne
      sont pas envoyées au serveur, elles ne quittent jamais votre appareil et elles
      ne permettent pas de vous identifier.</p>
      <ul>
        <li><b>mj-cookies</b> — votre réponse au bandeau, «&nbsp;oui&nbsp;» ou «&nbsp;non&nbsp;».
        Elle est enregistrée dans les deux cas&nbsp;: sans elle, nous ne pourrions pas
        respecter un refus et le bandeau reviendrait à chaque page.</li>
        <li><b>mj-audit</b> — le fait que la fenêtre d’audit vous a déjà été proposée,
        pour ne pas vous la remontrer. Elle n’est écrite <b>que si vous acceptez</b>.</li>
        <li><b>mj-octobre-</b><i>année</i> — le fait que vous avez écarté le bandeau
        Octobre Rose, pour ne pas vous le remettre à chaque page. Elle n’existe que
        pendant le mois d’octobre.</li>
      </ul>
      <p>Si vous refusez, rien d’autre que votre refus n’est conservé et la fenêtre
      d’audit ne s’ouvre pas. Pour effacer ces deux valeurs, videz les données de site
      dans les réglages de votre navigateur.</p>`],

  ['Pourquoi, et sur quelle base', `
      <p>Ces données servent <b>uniquement</b> à vous recontacter, préparer notre
      échange et établir une proposition. Elles ne sont jamais vendues, louées ni
      cédées à des fins commerciales.</p>
      <p>La base légale est l’<b>exécution de mesures précontractuelles</b> prises à
      votre demande (article 6.1.b du RGPD)&nbsp;: vous nous écrivez pour obtenir une
      proposition ou un audit de votre site.</p>`],

  ['Qui d’autre y a accès', `
      <p>Pour acheminer votre message, nous faisons appel à des sous-traitants&nbsp;:</p>
      <ul>
        <li><b>Vercel Inc.</b> — hébergement du site et de la fonction qui reçoit le formulaire.</li>
        <li><b>Resend</b> (Plus Five Five, Inc.) — acheminement du courriel vers notre boîte.</li>
      </ul>
      <p>Ces deux prestataires sont établis aux États-Unis. Les transferts s’effectuent
      sur la base des <b>clauses contractuelles types</b> de la Commission européenne
      et, le cas échéant, du <b>cadre de protection des données UE–États-Unis</b>.
      Aucun autre destinataire ne reçoit vos données.</p>`],

  ['Combien de temps', `
      <p>Les échanges liés à une demande sans suite sont supprimés au bout de
      <b>trois ans</b> à compter du dernier contact. Les données liées à un projet
      effectivement mené sont conservées pendant la durée de la relation, puis selon
      les obligations comptables et fiscales applicables (dix ans pour les pièces
      comptables).</p>`],

  ['Vos droits', `
      <p>Vous disposez d’un droit d’<b>accès</b>, de <b>rectification</b>,
      d’<b>effacement</b>, de <b>limitation</b>, d’<b>opposition</b> et de
      <b>portabilité</b> sur vos données. Pour l’exercer, écrivez à
      <a href="mailto:${IDENTITE.mail}">${IDENTITE.mail}</a>&nbsp;: nous répondons sous
      un mois au plus.</p>
      <p>Si notre réponse ne vous satisfait pas, vous pouvez saisir la
      <b>CNIL</b> — 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07 —
      <a href="https://www.cnil.fr" target="_blank" rel="noopener">cnil.fr</a>.</p>`],

  ['Cookies', `
      <p>Aucun cookie n’est déposé sur votre appareil, ni par nous ni par un tiers.
      Le site ne conserve rien dans le stockage local de votre navigateur. C’est la
      raison pour laquelle aucune bannière de consentement ne vous est présentée&nbsp;:
      il n’y a rien à consentir.</p>`],

  ['Sécurité', `
      <p>Le site est servi exclusivement en HTTPS. Les clés d’accès aux services
      d’envoi sont conservées côté serveur et n’apparaissent jamais dans les pages.
      Le formulaire est protégé contre les envois automatisés.</p>`],
];

const enSections = (blocs) => blocs.map(([t, c]) =>
  `      <section class="legal__bloc">\n        <h2>${t}</h2>${c}\n      </section>`).join('\n');

const PAGES_LEGALES = [
  { slug: 'mentions-legales',
    titre: 'Mentions légales',
    desc: 'Mentions légales de MJ Agency, agence web à Sète : éditeur, hébergeur, propriété intellectuelle et droit applicable.',
    h1: 'Mentions légales',
    chapo: 'Les informations que tout site professionnel doit rendre publiques, réunies sur une page.',
    corps: enSections(MENTIONS) },
  { slug: 'confidentialite',
    titre: 'Politique de confidentialité',
    desc: 'Comment MJ Agency traite les données du formulaire de contact : finalité, destinataires, durée de conservation et vos droits.',
    h1: 'Politique de confidentialité',
    chapo: 'Ce que nous recevons, pourquoi, qui y a accès, combien de temps — et comment reprendre la main.',
    corps: enSections(CONFIDENTIALITE) },
];


module.exports = { IDENTITE, aRemplir, pageLegale, PAGES_LEGALES, SITE, TEL_AFF, TEL_URI, MAIL };
