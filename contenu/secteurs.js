/* =========================================================
   MJ AGENCY — Les six secteurs de l'Hérault

   Chaque ville appartient à un secteur. Le secteur sert à trois choses :
   une page qui lui est propre, le fil d'Ariane des pages villes
   (Accueil > Zone d'intervention > Secteur > Ville), et le maillage —
   une ville renvoie toujours vers son secteur.

   Les villes que nous n'avons pas pu décrire autrement qu'en répétant
   leur voisine n'ont pas de page à elles : elles sont citées ici, dans
   « aussi ». Mieux vaut une mention honnête qu'une page vide de plus.
   ========================================================= */
'use strict';

const SECTEURS = [
  {
    cle: 'bassin-de-thau',
    slug: 'agence-web-bassin-de-thau',
    nom: 'Bassin de Thau',
    lienPied: 'Bassin de Thau',
    titre: "Agence web dans le bassin de Thau — création de site | MJ Agency",
    desc: "Création de site internet à Sète, Frontignan, Balaruc, Mèze, Marseillan et dans tout le bassin de Thau. Studio installé sur place, déplacement gratuit.",
    h1: "Agence web<br>dans le bassin de Thau",
    intro: "C'est chez nous. Le studio est à Sète, et la plupart de nos rendez-vous se font à moins de vingt minutes de route.",
    contexte: [
      "Le bassin de Thau tient sur une lagune et deux économies qui se regardent : la conchyliculture et la pêche d'un côté, le tourisme et le thermalisme de l'autre. Entre les deux, un tissu dense de commerces de centre-ville et d'artisans qui travaillent pour les deux publics.",
      "La saison change tout. Un établissement de Marseillan ou du Cap peut faire l'essentiel de son année en trois mois, pendant que le boucher de Poussan ou le garagiste de Gigean travaillent douze mois sur douze avec une clientèle qui ne bouge pas. Les deux ont besoin d'un site, mais pas du même.",
      "Le point commun : tout le monde cherche sur mobile, souvent à moins de dix minutes de chez soi, et souvent en marchant. Un site lent ou illisible sur téléphone ne coûte pas une mauvaise impression, il coûte l'appel."
    ],
    aussi: []
  },
  {
    cle: 'montpellier',
    slug: 'agence-web-montpellier-metropole',
    nom: 'Montpellier Métropole',
    lienPied: 'Montpellier Métropole',
    titre: "Agence web Montpellier Métropole — création de site | MJ Agency",
    desc: "Création de site internet à Montpellier, Lattes, Castelnau-le-Lez, Pérols, Saint-Jean-de-Védas, Palavas et dans la métropole. Rendez-vous sur place.",
    h1: "Agence web<br>dans la métropole<br>de Montpellier",
    intro: "Trente minutes de Sète par l'autoroute. Nous nous déplaçons sur rendez-vous, et le reste du suivi se fait en visio et par téléphone.",
    contexte: [
      "Montpellier et sa couronne, c'est l'autre moitié de notre activité. Le marché n'y ressemble pas à celui du bassin : la concurrence en ligne est réelle, les agences sont nombreuses, et un commerçant qui n'a pas de site n'est tout simplement pas trouvé.",
      "La métropole se lit par couronnes. Le centre vit du commerce, de l'étudiant et du tourisme urbain. La première couronne — Castelnau, Lattes, Saint-Jean-de-Védas, Juvignac — est résidentielle et commerçante, desservie par le tram, avec une clientèle qui cherche près de chez elle. Et la frange littorale, Palavas et Pérols, bascule complètement en saison.",
      "Notre place ici n'est pas de rivaliser avec les grosses structures sur les gros budgets. C'est d'être l'interlocuteur direct d'un commerçant ou d'un artisan qui veut parler à la personne qui fabrique son site."
    ],
    aussi: []
  },
  {
    cle: 'biterrois',
    slug: 'agence-web-biterrois',
    nom: 'Biterrois',
    lienPied: 'Biterrois',
    titre: "Agence web dans le Biterrois — création de site à Béziers | MJ Agency",
    desc: "Création de site internet à Béziers, Sérignan, Valras-Plage et dans le Biterrois. Studio sétois, déplacement sur rendez-vous.",
    h1: "Agence web<br>dans le Biterrois",
    intro: "Une heure de Sète. Nous y allons sur rendez-vous, et nous travaillons volontiers avec les domaines viticoles et les commerces du centre.",
    contexte: [
      "Le Biterrois vit de la vigne, du Canal du Midi et d'un littoral qui se remplit l'été. Béziers concentre le commerce et les services ; autour, les domaines viticoles vendent de plus en plus en direct, et c'est là que le site change vraiment quelque chose.",
      "Un domaine qui vend sa production au caveau et par correspondance n'a pas besoin de la même chose qu'un commerce de centre-ville : il lui faut une boutique qui tienne la route, des fiches produits honnêtes, et un référencement qui le fasse sortir sur son appellation.",
      "Le littoral, Valras et Sérignan, vit une saison courte et intense. Le site doit être prêt en mars, pas en juin."
    ],
    aussi: []
  },
  {
    cle: 'agde-pezenas',
    slug: 'agence-web-agde-pezenas',
    nom: 'Agde et Pézenas',
    lienPied: 'Agde & Pézenas',
    titre: "Agence web à Agde et Pézenas — création de site | MJ Agency",
    desc: "Création de site internet à Agde, Cap d'Agde, Pézenas, Florensac. Studio sétois, déplacement gratuit dans l'Hérault.",
    h1: "Agence web<br>entre Agde<br>et Pézenas",
    intro: "Trente minutes de Sète. Deux économies qui ne se ressemblent pas : le tourisme de masse d'un côté, les métiers d'art de l'autre.",
    contexte: [
      "Agde et le Cap vivent du tourisme, et d'un tourisme qui se décide en ligne, souvent des mois à l'avance et depuis un autre pays. Le site est la première impression, parfois la seule : il est consulté avant la réservation, pas après.",
      "Pézenas est l'inverse exact. Une ville d'antiquaires, de métiers d'art et de petits producteurs, avec une clientèle qui vient pour la qualité et qui regarde les détails. Un site bâclé y fait plus de mal qu'ailleurs, parce qu'il contredit ce que la boutique raconte.",
      "Entre les deux, la plaine viticole et Florensac, où les caves coopératives et les domaines ont les mêmes besoins que dans le Biterrois : vendre en direct, et être trouvés sur leur nom."
    ],
    aussi: []
  },
  {
    cle: 'lunellois',
    slug: 'agence-web-lunellois',
    nom: 'Lunellois et Pays de l’Or',
    lienPied: 'Lunellois',
    titre: "Agence web à Lunel et Mauguio — création de site | MJ Agency",
    desc: "Création de site internet à Lunel, Mauguio et dans le Pays de l'Or. Studio sétois, rendez-vous sur place.",
    h1: "Agence web<br>à Lunel<br>et dans le Pays de l’Or",
    intro: "L'est du département, entre Montpellier et le Gard. Quarante-cinq minutes de Sète, et un tissu de commerces et d'artisans encore peu équipés.",
    contexte: [
      "Lunel et Mauguio forment la frange est du département, à la limite du Gard. Le secteur vit de la vigne, du maraîchage, d'un commerce de centre-ville actif, et de la proximité immédiate de l'aéroport et des étangs.",
      "C'est, de tous nos secteurs, celui où l'on croise encore le plus de commerces sans site, ou avec un site laissé à l'abandon depuis des années. Ce qui veut dire, concrètement, que la première place sur une recherche locale y est souvent encore libre.",
      "Le public est local et fidèle. On ne cherche pas ici à toucher la France entière : on cherche à être le premier nom qui sort quand quelqu'un tape votre métier suivi du nom de la commune."
    ],
    aussi: []
  },
  {
    cle: 'coeur-herault',
    slug: 'agence-web-coeur-herault',
    nom: 'Cœur d’Hérault',
    lienPied: 'Cœur d’Hérault',
    titre: "Agence web en Cœur d'Hérault — Clermont, Lodève, Bédarieux | MJ Agency",
    desc: "Création de site internet à Clermont-l'Hérault, Lodève, Bédarieux et en Cœur d'Hérault. Studio sétois, déplacement sur rendez-vous.",
    h1: "Agence web<br>en Cœur d’Hérault",
    intro: "L'arrière-pays, entre le Salagou et les contreforts du Larzac. Moins de monde, plus de distance, et des commerces qui comptent beaucoup sur le passage.",
    contexte: [
      "Le Cœur d'Hérault, c'est Clermont-l'Hérault, Lodève, Bédarieux et les villages autour. Un territoire de vigne, de lac, de randonnée et de tourisme vert, où la saison est plus étalée que sur la côte mais où le passage reste décisif.",
      "Ici, la distance joue contre les commerces : un visiteur qui descend vers le Salagou ou qui remonte vers le Larzac décide en route, sur son téléphone, avec une couverture réseau qui n'est pas toujours excellente. Un site léger n'est pas un confort, c'est une condition.",
      "C'est aussi le secteur où le travail à distance a le plus de sens. Nous nous déplaçons pour le premier rendez-vous et pour la livraison ; entre les deux, la visio évite à tout le monde deux heures de route."
    ],
    aussi: []
  }
];

module.exports = { SECTEURS };
