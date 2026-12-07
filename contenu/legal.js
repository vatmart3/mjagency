/* =========================================================
   MJ AGENCY — Les deux pages légales et l'identité de l'entreprise

   Extrait de build-locales.js au moment où le générateur a grossi.
   Le contenu n'a pas changé d'une virgule : seule sa place a changé.

   TOUT CE QUI MANQUE SE REMPLIT ICI, ET NULLE PART AILLEURS.
   ========================================================= */
'use strict';

const SITE = 'https://www.mjagency.eu';
const TEL_AFF = '06 47 57 13 70';
const TEL_URI = '+33647571370';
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

function pageLegale({ slug, titre, desc, h1, chapo, corps }, NAV, MENU, PIED, BARRE_M_LEGALE) {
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
<!-- Open Graph. Les deux pages légales en étaient dépourvues : partagées
     dans une conversation, elles n'affichaient ni titre, ni résumé, ni
     image — juste une adresse nue. Ce sont pourtant les pages qu'on
     envoie en lien quand quelqu'un demande qui édite le site. -->
<meta property="og:type" content="article">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="MJ Agency">
<meta property="og:title" content="${titre} | MJ Agency">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE}/${slug}">
<meta property="og:image" content="${SITE}/assets/img/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23FFFFFF'/%3E%3Ctext x='50' y='68' font-family='Arial' font-weight='700' font-size='54' fill=%27%230071E3%27 text-anchor='middle'%3EMJ%3C/text%3E%3C/svg%3E">
<link rel="preload" href="/assets/fonts/dmsans-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/style.css">

<noscript><style>.reveal,.rs>*{opacity:1!important;transform:none!important}.masque>span,.hero__title .line>span{transform:none!important}</style></noscript>
</head>
<body>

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

<!-- Pas de bandeau d'annonce sur une page légale : c'est ici qu'on
     vient lire ce que le site fait de ses données, pas recevoir une
     offre. La barre d'appel, elle, reste — ce n'est pas une promotion,
     c'est un moyen de joindre quelqu'un, et son second bouton pointe
     vers le contact plutôt que vers l'audit. -->
${BARRE_M_LEGALE}

<script src="/assets/js/main.min.js" defer></script>
</body>
</html>
`;
}


/* ---------- Contenu des deux pages légales ---------- */
const MENTIONS = [
  ['Éditeur du site', `
      <p>Le présent site est édité par</p>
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
      <p>Le site est hébergé par</p>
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
      <p>Ce site ne contient <b>aucun cookie</b> et <b>aucun traceur publicitaire</b>.
      Il compte ses visites de façon anonyme, sans adresse IP ni identifiant qui
      vous suive d’un jour à l’autre, et garde deux informations techniques dans
      votre navigateur. Votre choix sur le bandeau, et le fait de vous avoir déjà
      proposé notre audit offert. Les seules données personnelles
      que nous recevons sont celles que vous nous transmettez volontairement, par le
      formulaire de contact, par la demande de devis ou par la demande d’audit.</p>`],

  ['Responsable du traitement', `
      <p>${IDENTITE.denomination} — ${aRemplir(IDENTITE.siege, 'Adresse du siège')} —
      <a href="mailto:${IDENTITE.mail}">${IDENTITE.mail}</a>.</p>`],

  ['Données collectées', `
      <p>Le formulaire de contact collecte</p>
      <ul>
        <li>votre <b>prénom</b>, votre <b>nom</b> et votre <b>adresse électronique</b> (obligatoires, pour vous répondre)&nbsp;;</li>
        <li>votre <b>téléphone</b> (facultatif)&nbsp;;</li>
        <li>le <b>message</b> que vous nous écrivez.</li>
      </ul>
      <p>La demande de <b>devis</b> collecte</p>
      <ul>
        <li>votre <b>nom</b> et votre <b>adresse électronique</b> (obligatoires, pour vous répondre)&nbsp;;</li>
        <li>votre <b>téléphone</b> (facultatif, si vous préférez être rappelé)&nbsp;;</li>
        <li>la <b>formule</b> qui vous intéresse, et la <b>page</b> depuis laquelle vous avez fait la demande.</li>
      </ul>
      <p>La demande d’<b>audit offert</b> collecte</p>
      <ul>
        <li>votre <b>adresse électronique</b>, pour vous envoyer l’audit&nbsp;;</li>
        <li>l’<b>adresse de votre site</b>, qui est ce que nous relisons.</li>
      </ul>
      <p>Cette demande ne vous inscrit à <b>aucune liste de diffusion</b>. Votre
      adresse sert à vous envoyer cet audit, et à rien d’autre.</p>
      <p>Aucune autre donnée n’est collectée. Nous ne recueillons ni votre adresse IP
      à des fins de suivi, ni votre historique de navigation.</p>`],

  ['Mesure d’audience', `
      <p>Pour savoir quelles pages sont lues et si le site remplit son rôle, nous
      comptons les visites nous-mêmes, sans outil tiers. À chaque page, le site
      envoie la <b>page lue</b>, le <b>site d’où vous arrivez</b> (son nom seul),
      le <b>type d’écran</b> (téléphone, tablette ou ordinateur), la <b>ville
      approximative</b> de votre connexion et, le cas échéant, le fait que vous avez
      cliqué sur un bouton de contact. Tant que la page est ouverte et visible, un
      signal toutes les 30 secondes indique que la visite se poursuit.</p>
      <p>La ville est déduite par notre hébergeur au moment de la visite, à partir de
      la connexion&nbsp;; nous ne recevons que le nom de la ville, le pays et le centre
      de la ville (au kilomètre près). Ce qui n’est <b>pas</b> collecté : ni cookie,
      ni adresse IP, ni empreinte de votre navigateur. Pour compter une visite une seule fois, un numéro tiré au
      hasard est gardé <b>le temps de l’onglet</b> (il disparaît à sa fermeture) :
      il ne permet pas de vous reconnaître d’une visite à l’autre ni de vous
      identifier.</p>
      <p>Cette mesure sert uniquement à produire des statistiques anonymes pour
      notre propre usage. Elle entre dans l’exemption de consentement prévue par la
      CNIL pour la mesure d’audience. Les données sont effacées au bout de
      <b>13 mois</b>.</p>`],

  ['Ce qui reste dans votre navigateur', `
      <p>Trois valeurs, et seulement trois. Ce ne sont pas des cookies. Elles ne
      sont pas envoyées au serveur, elles ne quittent jamais votre appareil et elles
      ne permettent pas de vous identifier. S’y ajoute, le temps de l’onglet, le
      numéro de visite décrit plus haut.</p>
      <ul>
        <li><b>mj-cookies</b> — votre réponse au bandeau, «&nbsp;oui&nbsp;» ou «&nbsp;non&nbsp;».
        Elle est enregistrée dans les deux cas. Sans elle, nous ne pourrions pas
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
      votre demande (article 6.1.b du RGPD). Vous nous écrivez pour obtenir une
      proposition ou un audit de votre site.</p>`],

  ['Qui d’autre y a accès', `
      <p>Pour recevoir et acheminer votre message, nous faisons appel à des sous-traitants</p>
      <ul>
        <li><b>Vercel Inc.</b> — hébergement des pages du site.</li>
        <li><b>Supabase Inc.</b> — réception du formulaire et conservation de votre
        demande, sur des serveurs situés à <b>Paris</b>. C’est aussi là que sont
        comptées les visites.</li>
        <li><b>Resend</b> (Plus Five Five, Inc.) — acheminement du courriel vers notre boîte.</li>
      </ul>
      <p>Ces trois prestataires sont établis aux États-Unis. Les transferts s’effectuent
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
      <a href="mailto:${IDENTITE.mail}">${IDENTITE.mail}</a>. Nous répondons sous
      un mois au plus.</p>
      <p>Si notre réponse ne vous satisfait pas, vous pouvez saisir la
      <b>CNIL</b> — 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07 —
      <a href="https://www.cnil.fr" target="_blank" rel="noopener">cnil.fr</a>.</p>`],

  ['Cookies', `
      <p>Aucun cookie n’est déposé sur votre appareil, ni par nous ni par un tiers.
      Le stockage de votre navigateur ne garde que les valeurs techniques décrites
      plus haut, et la mesure d’audience est exemptée de consentement. Le bandeau
      ne vous demande votre accord que pour la fenêtre d’audit offert.</p>`],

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
