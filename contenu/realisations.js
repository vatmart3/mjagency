/* =========================================================
   MJ AGENCY — Les réalisations

   Ce fichier alimente le bandeau défilant de /work. Une réalisation
   ajoutée ici apparaît dans le bandeau ; rien d'autre à toucher.

   POUR AJOUTER UN PROJET (site, charte graphique, logo…)
   ------------------------------------------------------
   1. Déposer l'image dans assets/img/realisations/, au format .webp,
      en 16:10, en DEUX tailles : nom.webp (1040 × 650 px) et
      nom-640.webp (640 × 400 px). La petite est celle que reçoit un
      téléphone : la vignette n'y fait que 272 px de large, et lui
      envoyer la grande coûtait une seconde d'affichage (mesuré).
      Pour une charte graphique, une planche qui montre le logo, les
      couleurs et les typographies.
   2. Copier un bloc ci-dessous et remplir :
        nom     le nom du client ou du projet
        genre   ce qu'on a fait : « Site internet », « Identité de
                marque », « Boutique en ligne »…
        detail  une ligne : le métier et la commune
        statut  'client'  un vrai client, projet livré
                'maison'  un projet de l'agence pour elle-même
                'demo'    un site de démonstration, sans client derrière
        image   le chemin de l'image, SANS l'extension
        alt     ce que montre l'image, pour qui ne la voit pas
        lien    la page ou le site, ou null s'il n'y a rien à ouvrir
        site    l'adresse du site, écrite dans la barre du cadre de
                navigateur (affichage seulement ; facultatif)

   CE QUI EST INTERDIT DANS CE FICHIER
   -----------------------------------
   Inventer un client. Marquer « client » un site de démonstration. La
   page annonce que tout ce qui s'y trouve est réellement en ligne et
   que les démonstrations sont signalées : cette phrase n'a de valeur
   que si elle est vraie.

   `vignette` remplace `image` pour les projets dont le visuel
   est dessiné en HTML (voir VIGNETTES dans build-pages.js). Dès qu'une
   vraie capture existe, on met `image` et on retire `vignette`.
   ========================================================= */
'use strict';

const REALISATIONS = [
  {
    cle: 'couvreur',
    nom: 'Couvreur Proximité 34',
    genre: 'Site internet',
    detail: 'Couvreur zingueur à Frontignan',
    statut: 'client',
    site: 'couvreurproximite34.fr',
    image: '/assets/img/realisations/couvreur',
    alt: 'Page d’accueil du site Couvreur Proximité 34, couvreur zingueur à Frontignan',
    lien: 'https://couvreurproximite34.fr/',
    action: 'Voir le site'
  },
  {
    cle: 'vatuone',
    nom: 'Boucherie Vatuone',
    genre: 'Programme de fidélité',
    detail: 'Boucherie, carte de fidélité en ligne',
    statut: 'client',
    site: 'boucherievatuonefidelite.fr',
    vignette: 'fidelite',
    /* Le site du programme ne répond plus depuis décembre 2026 (sa base
       de données a disparu). Plus de lien tant qu'il n'est pas réparé :
       un visiteur qui clique sur une réalisation en panne en conclut
       que nos sites tombent en panne. Remettre l'adresse ensuite :
       https://boucherievatuonefidelite.fr — action « Voir le site ». */
    lien: null,
    action: 'Voir le site'
  },
  {
    cle: 'mjform',
    nom: 'MJ FORM',
    genre: 'Site et espace stagiaire',
    detail: 'Nos ateliers d’IA à Sète',
    statut: 'maison',
    site: 'mjform-zeta.vercel.app',
    image: '/assets/img/realisations/mjform',
    alt: 'Page d’accueil du site MJ FORM : « Maîtrisez l’IA qui fait gagner du temps à votre commerce », ateliers IA à Sète',
    lien: 'https://mjform-zeta.vercel.app/',
    action: 'Voir le site'
  },
  {
    cle: 'frescy',
    nom: 'Frescy',
    genre: 'Application',
    detail: 'Anti-gaspillage pour les commerces alimentaires',
    statut: 'maison',
    site: 'frescy.fr',
    image: '/assets/img/realisations/frescy',
    alt: 'Page d’accueil de Frescy : « Avec Frescy, rien ne se perd. » et un téléphone qui scanne la date limite d’un yaourt',
    lien: 'https://www.frescy.fr/',
    action: 'Voir le site'
  },
  /* Les démonstrations : des sites faits par l'agence pour des marques
     ou des commerces fictifs. Nocturne, Asme, Aurai, Maison Ambre,
     Mainframe et Wildline sont en ligne sur ce site (/nocturne, /asme,
     /aurai, /maison-ambre, /mainframe, /wildline). Maison Nacre l'est
     aussi (/maison-nacre), comme Ambrel Grid (/ambrel-grid) : la note « 4,9/5 sur Google » et les avis
     d'exemple de la démo en ont été retirés, une note inventée n'a rien
     à faire sur notre site.
     Halden Peaks est servie depuis /halden-peaks, Ember & Bun depuis
     /ember-et-bun. */
  {
    cle: 'nocturne',
    nom: 'Nocturne',
    genre: 'Landing page produit',
    detail: 'Slider de canettes pour une marque de cold brew fictive',
    statut: 'demo',
    site: 'mjagency.eu/nocturne',
    image: '/assets/img/realisations/nocturne',
    alt: 'Page d’accueil de Nocturne : une canette de cold brew « Crème froide » à côté d’un verre de café glacé, et les flèches du slider',
    lien: '/nocturne',
    action: 'Voir le site'
  },
  {
    cle: 'asme',
    nom: 'Asme',
    genre: 'Landing page vidéo',
    detail: 'Vidéo plein écran et verre liquide pour une newsletter fictive',
    statut: 'demo',
    site: 'mjagency.eu/asme',
    image: '/assets/img/realisations/asme',
    alt: 'Page d’accueil d’Asme : « Pensé pour les curieux » au-dessus d’un champ e-mail, devant une vidéo d’une jeune femme à son ordinateur entourée d’anneaux de lumière et de fleurs jaunes',
    lien: '/asme',
    action: 'Voir le site'
  },
  {
    cle: 'aurai',
    nom: 'Aurai',
    genre: 'Landing page vidéo',
    detail: 'Accueil plein écran pour une application de bien-être fictive',
    statut: 'demo',
    site: 'mjagency.eu/aurai',
    image: '/assets/img/realisations/aurai',
    alt: 'Page d’accueil d’Aurai : « Votre calme est toujours en vous. » au-dessus d’un champ e-mail, devant une vidéo d’une jeune femme de profil, casque sur les oreilles, dans un ciel bleu brumeux',
    lien: '/aurai',
    action: 'Voir le site'
  },
  {
    cle: 'ambre',
    nom: 'Maison Ambre',
    genre: 'Site restaurant',
    detail: 'Table au feu de bois et bar à Sète, réservation en ligne',
    statut: 'demo',
    site: 'mjagency.eu/maison-ambre',
    image: '/assets/img/realisations/ambre',
    alt: 'Page d’accueil de Maison Ambre : « Maison Ambre » en grandes lettres, « au feu de bois, à Sète, sur les quais » entre les deux mots, devant une cuisine ouverte floutée par le mouvement',
    lien: '/maison-ambre',
    action: 'Voir le site'
  },
  {
    cle: 'wildline',
    nom: 'Wildline',
    genre: 'Site immersif',
    detail: 'Série animalière fictive, transitions en portail à travers le soleil',
    statut: 'demo',
    site: 'mjagency.eu/wildline',
    image: '/assets/img/realisations/wildline',
    alt: 'Page d’accueil de Wildline : « La dernière des glaces » à côté d’un soleil rose posé sur une mer arctique, un ours polaire debout sur la banquise et son reflet dans l’eau',
    lien: '/wildline',
    action: 'Voir le site'
  },
  {
    cle: 'sapheira',
    nom: 'Sapheira',
    genre: 'Site immersif',
    detail: 'Haute joaillerie fictive, une bague au saphir de l’écrin à la main',
    statut: 'demo',
    site: 'mjagency.eu/sapheira',
    image: '/assets/img/realisations/sapheira',
    alt: 'Page d’accueil de Sapheira : une bague en or blanc sertie d’un grand saphir ovale, devant le mot « Saphirs » en bleu sur fond noir',
    lien: '/sapheira',
    action: 'Voir le site'
  },
  {
    cle: 'nacre',
    nom: 'Maison Nacre',
    genre: 'Site premium',
    detail: 'Prothésiste ongulaire, nuancier de teintes en 3D',
    statut: 'demo',
    site: 'mjagency.eu/maison-nacre',
    image: '/assets/img/realisations/nacre',
    alt: 'Page d’accueil de Maison Nacre : « Des mains qu’on remarque. » et un éventail de 22 teintes de vernis en 3D',
    lien: '/maison-nacre',
    action: 'Voir le site'
  },
  {
    cle: 'ambrel',
    nom: 'Ambrel Grid',
    genre: 'Site immersif',
    detail: 'Plateforme d’énergie fictive, des fibres de lumière en WebGL qui suivent le défilement',
    statut: 'demo',
    site: 'mjagency.eu/ambrel-grid',
    image: '/assets/img/realisations/ambrel',
    alt: 'Page d’accueil d’Ambrel Grid : « Réseaux énergétiques de nouvelle génération » à gauche, un éventail de fibres de lumière dorées qui part du bord droit et s’arrête sur un mur de perles lumineuses',
    lien: '/ambrel-grid',
    action: 'Voir le site'
  },
  {
    cle: 'halden',
    nom: 'Halden Peaks',
    genre: 'Site immersif',
    detail: 'Résidence alpine fictive, une montée en ascenseur au fil du défilement',
    statut: 'demo',
    site: 'mjagency.eu/halden-peaks',
    image: '/assets/img/realisations/halden',
    alt: 'Page d’accueil de Halden Peaks : « Au-dessus des pins. » au-dessus d’une tour de verre et de bois éclairée au crépuscule, entre des sapins enneigés',
    lien: '/halden-peaks',
    action: 'Voir le site'
  },
  {
    cle: 'ember',
    nom: 'Ember &amp; Bun',
    genre: 'Site immersif',
    detail: 'Cuisine de smash burgers fictive, le burger se monte au fil du défilement',
    statut: 'demo',
    site: 'mjagency.eu/ember-et-bun',
    image: '/assets/img/realisations/ember',
    alt: 'Page d’accueil d’Ember &amp; Bun : « Des burgers, couche par couche. » à côté d’un smash burger monté sur fond noir',
    lien: '/ember-et-bun',
    action: 'Voir le site'
  },
  {
    cle: 'mainframe',
    nom: 'MJ Agency',
    genre: 'Landing page vidéo',
    detail: 'Une vidéo qui suit la souris, en page d’accueil d’agence',
    statut: 'demo',
    site: 'mjagency.eu/mainframe',
    image: '/assets/img/realisations/mainframe',
    alt: 'Page d’accueil vidéo au nom de MJ Agency : un personnage en feutrine sur fond rouge, un message de bienvenue et des boutons en pilule',
    lien: '/mainframe',
    action: 'Voir le site'
  }
];

/* Les libellés des trois statuts. Écrits une fois, ici. */
const STATUTS = { client: 'Client', maison: 'Projet maison', demo: 'Démo' };

module.exports = { REALISATIONS, STATUTS };
