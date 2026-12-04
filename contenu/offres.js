/* =========================================================
   MJ AGENCY — Les offres et les prix

   Source unique. L'accueil, tarifs.html, les pages villes, les pages
   services et les données structurées lisent toutes ce fichier : un prix
   changé ici est changé partout, et il ne peut pas y avoir deux chiffres
   différents sur deux pages.

   Un prix laissé à null devient un TODO visible dans la page plutôt
   qu'un chiffre inventé. On ne devine pas un tarif.
   ========================================================= */
'use strict';

const OFFRES = [
  {
    cle: 'essentiel',
    nom: 'Essentiel',
    prix: 690,
    prixTexte: 'à partir de 690 €',
    pour: "Vous démarrez, ou vous n'avez encore rien en ligne.",
    resume: "Une page, mais une vraie. Tout ce qu'un client cherche avant d'appeler.",
    delai: '2 à 3 semaines',
    /* La version courte, pour la carte. Quatre lignes tirées de la liste
       « inclus » juste en dessous, sans rien y ajouter : la carte résume,
       le détail complet reste sur /tarifs#compris. */
    court: [
      "Une page sur mesure",
      "Nom de domaine et e-mail professionnel",
      "Fiche Google Business",
      "Hébergement de la première année"
    ],
    inclus: [
      "Une page sur mesure, dessinée pour votre activité — pas un modèle recoloré",
      "Votre nom de domaine réservé et configuré",
      "Une adresse e-mail professionnelle à votre nom",
      "Votre fiche Google Business créée ou reprise en main",
      "Formulaire de contact qui arrive dans votre boîte",
      "Hébergement de la première année compris"
    ],
    pourQui: ['Artisan qui démarre', 'Indépendant', 'Commerce de quartier']
  },
  {
    cle: 'vitrine',
    nom: 'Vitrine',
    prix: 1490,
    prixTexte: 'à partir de 1 490 €',
    pour: "Vous avez plusieurs prestations, ou plusieurs communes à couvrir.",
    resume: "Cinq à huit pages, une par chose que vous vendez. C'est ce qui vous fait sortir sur Google.",
    delai: '3 à 4 semaines',
    court: [
      "5 à 8 pages sur mesure",
      "Une page par prestation et par commune",
      "Textes rédigés à partir d'un entretien",
      "Tout ce que contient Essentiel"
    ],
    inclus: [
      "5 à 8 pages sur mesure, structurées pour le référencement local",
      "Une page par prestation et par commune importante",
      "Tout ce que contient l'offre Essentiel",
      "Rédaction des textes à partir d'un entretien avec vous",
      "Photos de votre activité intégrées et optimisées",
      "Suivi des demandes reçues depuis le site"
    ],
    pourQui: ['Artisan du bâtiment', 'Restaurant', 'Cabinet', 'Commerce installé']
  },
  {
    cle: 'boutique',
    nom: 'Boutique',
    prix: 2990,
    prixTexte: 'à partir de 2 990 €',
    pour: "Vous voulez vendre en ligne, livrer ou faire retirer sur place.",
    resume: "Une boutique qui vous appartient, sans commission sur vos ventes.",
    delai: '6 à 8 semaines',
    court: [
      "Boutique et fiches produits sur mesure",
      "Paiement en ligne, sans commission",
      "Livraison, retrait en magasin, ou les deux",
      "Tout ce que contient Vitrine"
    ],
    inclus: [
      "Boutique en ligne sur mesure, catalogue et fiches produits",
      "Paiement en ligne sécurisé, sans commission prélevée par nous",
      "Livraison, retrait en magasin, ou les deux",
      "Tout ce que contient l'offre Vitrine",
      "Formation à la prise en main, chez vous",
      "Gestion des stocks et des commandes"
    ],
    pourQui: ['Caviste', 'Producteur', 'Boutique', 'Créateur']
  },
  {
    cle: 'abonnement',
    nom: 'Abonnement',
    prix: 99,
    unite: '/mois',
    prixTexte: 'à partir de 99 €/mois',
    pour: "Vous préférez étaler la dépense plutôt que de sortir la somme d'un coup.",
    resume: "Aucun frais de mise en service. Au bout de 24 mois, le site est à vous.",
    delai: 'identique à la formule choisie',
    court: [
      "Aucun frais au démarrage",
      "Hébergement, domaine et entretien compris",
      "Corrections et petites évolutions comprises",
      "Le site vous appartient au bout de 24 mois"
    ],
    inclus: [
      "Aucun frais au démarrage",
      "Le site, l'hébergement, le nom de domaine et l'entretien compris",
      "Les corrections et les petites évolutions comprises",
      "Au bout de 24 mois, le site vous appartient — vous pouvez partir avec",
      "Pas de reconduction automatique imposée après ces 24 mois",
      "Facture mensuelle, résiliable avec un préavis d'un mois après la première année"
    ],
    pourQui: ['Trésorerie à ménager', 'Activité qui démarre'],
    /* Ce point est le cœur de ce qui nous distingue d'un site en location :
       à la fin, le client repart avec son site. Il mérite d'être dit
       explicitement partout où l'abonnement est présenté. */
    aVous: true
  }
];

/* Prestations complémentaires. Celles dont le prix est à null sont
   affichées avec un TODO plutôt qu'un chiffre inventé. */
const OPTIONS = [
  { cle: 'entretien', nom: 'Entretien mensuel', prix: null, unite: '/mois',
    desc: "Hébergement, sauvegardes, mises à jour de sécurité, et vos petites modifications de contenu." },
  { cle: 'nfc-avis', nom: "Carte NFC d'avis Google", prix: null,
    desc: "Posée près de la caisse. Le client approche son téléphone, l'avis s'ouvre. C'est ce qui transforme une bonne journée en avis écrit." },
  { cle: 'fidelite', nom: 'Carte de fidélité digitale', prix: null, unite: '/mois',
    desc: "Sans application à installer. Le client scanne un QR code ou approche son téléphone, ses points sont comptés." },
  { cle: 'identite', nom: 'Identité de marque', prix: 790, prixTexte: 'à partir de 790 €',
    desc: "Logo, palette, typographies, et les règles pour que tout reste cohérent d'un support à l'autre." },
  { cle: 'page-sup', nom: 'Page supplémentaire', prix: 180, prixTexte: 'à partir de 180 €',
    desc: "Une prestation de plus, une commune de plus. Rédigée, pas dupliquée." },
  { cle: 'seo-local', nom: 'Référencement local mensuel', prix: 190, unite: '/mois', prixTexte: 'à partir de 190 €/mois',
    desc: "Fiche Google entretenue, contenus ajoutés, positions suivies, et un point tous les mois." }
];

const SUR_MESURE = {
  nom: 'Sur mesure premium',
  prixTexte: 'sur devis',
  desc: "Plateforme, espace client, réservation en ligne, connexion à votre logiciel de caisse ou de gestion, " +
        "site multilingue. Quand le besoin sort du cadre, on le chiffre après l'avoir compris — pas avant."
};

/* Les promesses qui accompagnent tous les prix. Elles sont la contrepartie
   du « prix clair » : on les répète sous chaque grille. */
const REASSURANCE = [
  ['Devis gratuit · Réponse sous 24 h',
   "Un chiffre ferme et écrit après le premier échange. Il ne bouge plus ensuite."],
  ['Paiement en 2 ou 3 fois',
   "Une facture à chaque versement. Aucun prélèvement automatique, aucun mandat à signer."],
  ["Pas d'engagement piège",
   "Le site vous appartient. Vous partez avec les fichiers, le domaine et les accès, quand vous voulez."]
];

/* =========================================================
   TOUS LES TARIFS, RANGÉS PAR FAMILLE

   C'est ce que lit le sélecteur à pastilles de /tarifs. Il ne contient
   AUCUN prix : chaque ligne désigne une offre ou une option par sa clé,
   et le prix affiché est celui de la fiche d'origine, plus haut dans ce
   fichier. Un tarif ne peut donc pas exister en deux exemplaires.

   Une ligne dont la fiche a `prix: null` s'affiche « sur devis » — on
   ne devine pas un tarif. Le jour où le prix est renseigné plus haut,
   la ligne le reprend toute seule.

   `page` est le lien vers la page qui détaille la prestation, quand
   elle existe. Pas de page, pas de lien.
   ========================================================= */
const FAMILLES = [
  { cle: 'sites', nom: 'Sites internet',
    intro: "Trois formules, et le prix d'une page de plus.",
    lignes: [
      { offre: 'essentiel', page: '/creation-site-vitrine' },
      { offre: 'vitrine', page: '/creation-site-vitrine' },
      { offre: 'boutique', page: '/creation-boutique-en-ligne' },
      { option: 'page-sup' }
    ] },
  { cle: 'mensuel', nom: 'Abonnement',
    intro: "Le même site, payé au mois plutôt qu'en une fois.",
    lignes: [
      { offre: 'abonnement' },
      { option: 'entretien' }
    ] },
  { cle: 'marque', nom: 'Identité de marque',
    intro: "Le logo et tout ce qui va avec.",
    lignes: [
      { option: 'identite', page: '/identite-de-marque' }
    ] },
  { cle: 'visibilite', nom: 'Référencement',
    intro: "Pour qu'on vous trouve sur Google, dans votre commune.",
    lignes: [
      { option: 'seo-local', page: '/referencement-local' }
    ] },
  { cle: 'commerce', nom: 'Outils commerçants',
    intro: "Deux objets posés près de la caisse.",
    lignes: [
      { option: 'nfc-avis', page: '/outils-commercants#avis' },
      { option: 'fidelite', page: '/outils-commercants#fidelite' }
    ] },
  { cle: 'sur-mesure', nom: 'Sur mesure',
    intro: "Quand le besoin sort du cadre.",
    lignes: [
      { surMesure: true }
    ] }
];

module.exports = { OFFRES, OPTIONS, SUR_MESURE, REASSURANCE, FAMILLES };
