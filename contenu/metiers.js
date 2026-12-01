/* =========================================================
   MJ AGENCY — Les quatre métiers

   Le brief demande un menu « Solutions » par métier. Il n'existait
   aucune page métier : un menu qui pointe dans le vide est pire qu'un
   menu absent, et la consigne tenue depuis le début de ce chantier est
   « menus réduits au réel ».

   Ces quatre pages sont donc créées d'abord, et le menu vient après.

   Le contenu n'est PAS inventé pour l'occasion : c'est celui des
   onglets métier de l'ancienne page d'accueil, écrit et relu, qui
   disparaissait avec elle. Il reprend ici sa place, avec de la place
   pour respirer.

   Quatre métiers et pas six : le brief proposait aussi Santé et
   Immobilier. Rien dans le projet — ni réalisation, ni texte, ni
   photo — ne concerne ces deux secteurs. Les ajouter aurait demandé
   d'inventer ce qu'on y fait.
   ========================================================= */
'use strict';

const METIERS = [
  {
    slug: 'solutions-commercants',
    nom: 'Commerçants',
    lienNav: 'Commerces de proximité',
    ligneNav: 'Faire entrer dans la boutique, pas seulement sur le site.',
    ico: 'boutique',
    photo: 'commercants',
    alt: "Devanture d'un commerce de proximité, produits en vitrine",
    h1: 'Un site pour faire entrer<br>dans votre boutique.',
    titre: 'Site internet pour commerçants à Sète et dans l’Hérault | MJ Agency',
    desc: "Création de site pour les commerces de proximité du Bassin de Thau : horaires justes sur Google, carte NFC d'avis, fidélité digitale. Devis gratuit.",
    intro: "Un client qui cherche votre commerce le fait depuis son téléphone, souvent à quelques minutes de chez vous, et souvent juste avant de choisir. Ce qu'il trouve à ce moment-là décide de sa visite.",
    points: [
      ['Vos horaires justes sur Google', 'Y compris les jours fériés et les fermetures exceptionnelles. C’est la première chose qu’on vérifie, et la première qui fait renoncer quand elle est fausse.'],
      ['La carte NFC près de la caisse', 'Le client approche son téléphone, la page d’avis s’ouvre. Dix secondes, sans chercher, sans taper.'],
      ['La carte de fidélité sur le téléphone', 'Elle ne se perd pas au fond d’un sac et vous voyez qui revient.'],
      ['Des photos de vos produits', 'Les vôtres, pas celles d’une banque d’images. C’est ce qui fait la différence entre une vitrine et un catalogue.']
    ],
    offre: 'essentiel'
  },
  {
    slug: 'solutions-artisans',
    nom: 'Artisans',
    lienNav: 'Artisans du bâtiment',
    ligneNav: 'Être trouvé sur la commune où vous intervenez.',
    ico: 'travaux',
    photo: 'artisans',
    alt: 'Artisan au travail sur un chantier',
    h1: 'Être trouvé avant<br>celui d’à côté.',
    titre: 'Site internet pour artisans dans l’Hérault | MJ Agency',
    desc: "Création de site pour artisans du Bassin de Thau et de l'Hérault : une page par commune, chantiers en photo, devis qui arrive sur votre téléphone.",
    intro: "Un particulier qui cherche un artisan tape son besoin et sa commune. S'il n'y a pas de page pour cette commune, vous n'apparaissez pas — quelle que soit la qualité de votre travail.",
    points: [
      ['Une page par commune où vous intervenez', 'Réellement. Pas trente communes recopiées : celles où vous vous déplacez vraiment, chacune avec son texte.'],
      ['Vos chantiers en photo', 'Avant, pendant, après. C’est la preuve que personne ne peut écrire à votre place.'],
      ['Un formulaire de devis qui arrive sur votre téléphone', 'Sans passer par une boîte mail qu’on ouvre le soir. Vous rappelez pendant que le client cherche encore.'],
      ['Vos assurances et garanties affichées', 'Décennale, RC pro, certifications. On vous les demande de toute façon : autant les avoir déjà données.']
    ],
    offre: 'vitrine'
  },
  {
    slug: 'solutions-restaurants',
    nom: 'Restaurants',
    lienNav: 'Restaurants et cafés',
    ligneNav: 'Remplir les tables, sans commission sur chaque couvert.',
    ico: 'fiche',
    photo: 'restaurants',
    alt: 'Salle de restaurant, tables dressées',
    h1: 'Remplir les tables,<br>pas les commissions.',
    titre: 'Site internet pour restaurants à Sète et dans l’Hérault | MJ Agency',
    desc: "Création de site pour restaurants du Bassin de Thau : carte à jour en deux minutes, réservation en direct sans intermédiaire, menu du jour visible avant midi.",
    intro: "Entre le moment où quelqu'un a faim et celui où il choisit, il se passe rarement plus de dix minutes. Pendant ces dix minutes, votre carte doit être lisible et à jour.",
    points: [
      ['La carte à jour en deux minutes', 'Par vous, depuis le téléphone, sans nous rappeler. Une carte de l’an dernier coûte plus cher qu’un site.'],
      ['La réservation en direct', 'Sans intermédiaire qui prélève sur chaque couvert. La table est à vous, la commission aussi.'],
      ['Le menu du jour visible avant midi', 'C’est le moment où on le cherche. Publié à onze heures, il travaille ; publié à quatorze, il ne sert à rien.'],
      ['Les avis Google mis en avant', 'Plutôt que subis. Ils apparaissent sur le site, et la carte NFC en fait arriver d’autres.']
    ],
    offre: 'vitrine'
  },
  {
    slug: 'solutions-independants',
    nom: 'Indépendants',
    lienNav: 'Indépendants et libéraux',
    ligneNav: 'Inspirer confiance avant même le premier appel.',
    ico: 'echange',
    photo: 'independants',
    alt: 'Personne travaillant seule à son bureau',
    h1: 'Inspirer confiance<br>avant le premier appel.',
    titre: 'Site internet pour indépendants et professions libérales | MJ Agency',
    desc: "Création de site pour indépendants et professions libérales de l'Hérault : une page claire, la prise de rendez-vous en ligne, et un site que vous mettez à jour seul.",
    intro: "Quand on travaille seul, le site fait le premier rendez-vous à votre place. Il doit dire ce que vous faites, pour qui, et à quel prix — sans que personne ait à vous écrire pour le savoir.",
    points: [
      ['Une page qui dit ce que vous faites, pour qui, et à quel prix', 'Les trois. Un site qui cache ses tarifs fait partir ceux qui pouvaient payer.'],
      ['La prise de rendez-vous en ligne', 'Reliée à votre agenda. Plus d’allers-retours pour trouver un créneau.'],
      ['Vos références et votre parcours', 'Lisibles en trente secondes. C’est le temps qu’on y passe.'],
      ['Un site que vous mettez à jour sans nous rappeler', 'Changer un tarif ou ajouter une prestation ne doit pas être un devis.']
    ],
    offre: 'essentiel'
  }
];

module.exports = { METIERS };
