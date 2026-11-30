/* =========================================================
   MJ AGENCY — Biterrois, Agde-Pézenas, Lunellois, Cœur d'Hérault

   Le slug de la page existante ne change pas :
   agence-web-agde-cap-d-agde.

   Ces secteurs sont plus loin du studio. Les pages le disent plutôt que
   de laisser croire à une proximité qui n'existe pas : premier rendez-
   vous et livraison sur place, visio entre les deux.
   ========================================================= */
'use strict';

const VILLES_OUEST_EST = [

  /* ================= BITERROIS ================= */
  {
    slug: 'creation-site-internet-beziers', ville: 'Béziers', niveau: 1,
    secteur: 'biterrois', geo: [43.3442, 3.2158],
    distance: "1 heure de Sète.",
    voisines: ['creation-site-internet-serignan', 'creation-site-internet-valras-plage',
               'creation-site-internet-florensac'],
    lienPied: 'Site internet à Béziers',
    titre: "Création de site internet à Béziers — agence web | MJ Agency",
    desc: "Agence web à Béziers : création de site sur mesure, boutique en ligne pour domaines viticoles, refonte. Studio sétois, rendez-vous sur place, prix clair.",
    h1: 'Création de<br>site internet<br>à Béziers',
    intro: "Une heure de notre studio. Nous venons sur rendez-vous, et nous travaillons volontiers avec les domaines et les commerces du centre.",
    contexte: [
      "Béziers est la deuxième ville du département et le cœur d'un vignoble immense. Ces deux réalités ne demandent pas le même travail : le commerce de centre-ville cherche une clientèle de proximité, le domaine viticole cherche des acheteurs partout en France et parfois au-delà.",
      "Pour les domaines, c'est le moment. La vente en direct a pris une place qu'elle n'avait pas il y a dix ans, et beaucoup de producteurs la gèrent encore par téléphone et par mail. Une boutique qui ne prend aucune commission sur les ventes se rembourse souvent en une campagne.",
      "Le centre-ville, lui, est engagé dans une reconquête commerciale visible. Les enseignes qui s'y installent ou s'y maintiennent ont tout intérêt à exister en ligne : une partie du public hésite encore à venir en centre-ville, et c'est en ligne que cette hésitation se lève ou se confirme.",
      "Le Canal du Midi, les écluses de Fonseranes et la cathédrale amènent enfin une fréquentation touristique qui prépare sa visite à distance, souvent depuis l'étranger. Pour un hébergeur ou un restaurant, une page en anglais n'est pas un luxe.",
      "Dernier point, et il compte : la concurrence en ligne y est nettement moins féroce qu'à Montpellier. Un site bien construit et une fiche Google tenue font encore une vraie différence."
    ],
    besoins: [
      ['Domaines &amp; caves', "Une boutique qui vend en direct sans commission, et des pages construites sur vos appellations plutôt qu'un catalogue générique."],
      ['Commerces de centre-ville', "Donner une raison de venir : stock réel, horaires exacts, et une fiche Google qui rassure."],
      ['Restauration &amp; hébergement', "Un public touristique qui réserve à distance, souvent en anglais. Photos honnêtes et réservation directe."],
      ['Artisans &amp; services', "Une page par prestation et par commune. La concurrence en ligne reste faible : les places sont à prendre."]
    ],
    services: ['creation-boutique-en-ligne', 'creation-site-vitrine', 'referencement-local'],
    faq: [
      ["Vous êtes à Sète, cela pose-t-il problème&nbsp;?",
       "Non. Nous venons sur place pour le premier rendez-vous et pour la livraison ; entre les deux, la visio et le téléphone évitent à tout le monde deux heures de route. C'est aussi ce qui nous permet de garder nos prix."],
      ["Je vends déjà par téléphone, pourquoi une boutique&nbsp;?",
       "Parce que les commandes arrivent le soir et le week-end, quand vous ne décrochez pas. Et parce qu'une boutique à vous ne prélève rien sur ce que vous vendez."],
      ["Faut-il une version anglaise&nbsp;?",
       "Sur le tourisme et le canal, souvent oui. Nous la chiffrons à part pour que vous décidiez en connaissance de cause."],
      ["Quels délais&nbsp;?",
       "Trois à quatre semaines pour une vitrine, six à huit pour une boutique, à partir du moment où nous avons vos contenus."]
    ]
  },

  {
    slug: 'creation-site-internet-serignan', ville: 'Sérignan', niveau: 2,
    secteur: 'biterrois', geo: [43.2778, 3.2772],
    distance: "1 heure de Sète.",
    voisines: ['creation-site-internet-valras-plage', 'creation-site-internet-beziers',
               'creation-site-internet-florensac'],
    lienPied: 'Site internet à Sérignan',
    titre: "Création de site internet à Sérignan | MJ Agency",
    desc: "Agence web à Sérignan : site sur mesure pour commerces, hébergeurs et producteurs. Studio sétois, rendez-vous sur place.",
    h1: 'Création de<br>site internet<br>à Sérignan',
    intro: "Une heure du studio, entre l'Orb et la mer. Un village qui vit à l'année et une plage qui change tout l'été.",
    contexte: [
      "Sérignan a cette chance d'avoir deux vies qui se complètent plutôt que de se concurrencer : un village actif toute l'année, avec ses commerces et son marché, et un littoral qui amène sa saison.",
      "Le musée régional d'art contemporain attire par ailleurs un public qui ne ressemble pas au public de plage : plus urbain, qui prépare sa venue, et qui cherche où déjeuner et où dormir avant de partir. C'est un flux que peu de commerces exploitent vraiment.",
      "Pour un hébergeur ou un restaurant, la conséquence est simple : il faut être trouvable par deux publics différents, avec des attentes différentes, et à deux moments de l'année différents."
    ],
    besoins: [
      ['Hébergement &amp; campings', "Réservation en direct, disponibilités à jour, photos honnêtes. La saison se remplit en hiver."],
      ['Restauration &amp; commerces', "Horaires exacts à l'année comme en saison, et une fiche Google tenue."],
      ['Producteurs &amp; marchés', "Dire où et quand on vous trouve, simplement et à jour."]
    ],
    services: ['creation-site-vitrine', 'referencement-local'],
    faq: [
      ["Mon activité double en été, le site doit-il changer&nbsp;?",
       "Pas le site, mais ses horaires et ses informations, oui. Nous vous laissons la main dessus, ou nous nous en chargeons dans l'entretien mensuel."],
      ["Vous venez à Sérignan&nbsp;?",
       "Oui, sur rendez-vous. Une heure depuis Sète pour le premier rendez-vous et la livraison."],
      ["Quel budget minimum&nbsp;?",
       "690 € pour une page unique sur mesure, domaine, adresse e-mail professionnelle et fiche Google compris."]
    ]
  },

  {
    slug: 'creation-site-internet-valras-plage', ville: 'Valras-Plage', niveau: 2,
    secteur: 'biterrois', geo: [43.2472, 3.2928],
    distance: "1 h 10 de Sète.",
    voisines: ['creation-site-internet-serignan', 'creation-site-internet-beziers',
               'agence-web-agde-cap-d-agde'],
    lienPied: 'Site internet à Valras-Plage',
    titre: "Création de site internet à Valras-Plage | MJ Agency",
    desc: "Agence web à Valras-Plage : site sur mesure pour restaurants, campings, locations et commerces de bord de mer. Réservation en direct, prix clair.",
    h1: 'Création de<br>site internet à<br>Valras-Plage',
    intro: "Une heure dix du studio. Une station dont l'année se joue sur un trimestre, et dont le site se prépare en hiver.",
    contexte: [
      "Valras-Plage est une station balnéaire au sens plein : hors saison, la ville respire ; en juillet et en août, elle change d'échelle. L'essentiel de l'activité commerciale tient sur quelques semaines.",
      "Cette concentration a une conséquence qu'on sous-estime souvent : le site ne sert presque à rien pendant la saison, et énormément avant. Les locations, les campings et les restaurants se choisissent au printemps, parfois dès janvier, par des gens qui ne sont pas de la région.",
      "L'autre conséquence, c'est que l'erreur coûte cher. Une information fausse ou une photo trompeuse ne se rattrape pas : la saison passe, les avis restent, et ils pèsent sur l'année suivante."
    ],
    besoins: [
      ['Locations &amp; campings', "Disponibilités à jour et réservation directe. Chaque réservation prise sans intermédiaire est une commission gardée."],
      ['Restaurants de front de mer', "Photos vraies et carte à jour. La comparaison se fait debout, sur téléphone, en moins d'une minute."],
      ['Commerces &amp; loisirs saisonniers', "Être trouvable par un visiteur déjà sur place qui cherche quoi faire dans l'heure."]
    ],
    services: ['creation-site-vitrine', 'referencement-local'],
    faq: [
      ["Quand dois-je lancer mon site&nbsp;?",
       "À l'automne, pour qu'il soit référencé et complet quand les réservations se décident, c'est-à-dire entre janvier et avril."],
      ["La réservation directe vaut-elle le coût du site&nbsp;?",
       "Faites le calcul des commissions versées sur une saison. Dans la plupart des cas, le site est remboursé avant la fin de l'été."],
      ["Vous vous déplacez jusqu’ici&nbsp;?",
       "Oui, pour le premier rendez-vous et la livraison. Le reste se fait en visio."]
    ]
  },

  /* ================= AGDE – PÉZENAS ================= */
  {
    slug: 'agence-web-agde-cap-d-agde', ville: "Agde et Cap d'Agde",
    villeCourt: 'Agde', niveau: 1,
    secteur: 'agde-pezenas', geo: [43.3108, 3.4758],
    distance: "30 minutes de Sète.",
    voisines: ['creation-site-internet-marseillan', 'creation-site-internet-pezenas',
               'creation-site-internet-florensac'],
    lienPied: "Agence web Agde & Cap d'Agde",
    titre: "Agence web à Agde et Cap d'Agde — création de site | MJ Agency",
    desc: "Agence web à Agde et au Cap d'Agde : création de site sur mesure pour hébergeurs, restaurants et commerces. Studio sétois, déplacement gratuit.",
    h1: "Agence web<br>à Agde et<br>au Cap d’Agde",
    intro: "Trente minutes du studio. Un tourisme qui se décide en ligne, longtemps à l'avance, et souvent depuis un autre pays.",
    contexte: [
      "Agde vit du tourisme, et d'un tourisme particulier : massif, international, et qui se décide des mois à l'avance. Votre site est votre première impression, parfois la seule, et il est consulté avant la réservation, jamais après.",
      "La ville elle-même est double. La cité ancienne sur l'Hérault, avec son commerce de centre et son patrimoine, et le Cap avec son port, ses résidences et une économie entièrement saisonnière. Les deux ne parlent pas au même public.",
      "La part étrangère de la clientèle change la donne. Un site en français seulement se coupe d'une partie significative des réservations, surtout sur l'hébergement. L'anglais d'abord, parfois l'allemand et le néerlandais ensuite.",
      "La concurrence locale est réelle mais inégale : beaucoup d'établissements s'en remettent entièrement aux plateformes de réservation. Ils gagnent en visibilité ce qu'ils perdent en commission, et n'ont aucun lien direct avec leur client.",
      "C'est précisément l'intérêt d'un site qui vous appartient : la deuxième réservation, celle du client qui revient, n'a aucune raison de passer par un intermédiaire."
    ],
    besoins: [
      ['Hébergement &amp; locations', "Réservation en direct, disponibilités à jour, photos honnêtes. Et la fidélisation du client qui revient."],
      ['Restaurants &amp; bars', "Carte et horaires justes, réservation immédiate, et des photos qui ne mentent pas."],
      ['Commerces &amp; loisirs', "Être trouvable par un visiteur déjà sur place, qui cherche quoi faire maintenant."],
      ['Clientèle internationale', "Au minimum une version anglaise sur l'hébergement et la restauration."]
    ],
    services: ['creation-site-vitrine', 'referencement-local', 'fiche-google-business'],
    faq: [
      ["Je passe déjà par une plateforme de réservation, pourquoi un site&nbsp;?",
       "Pour la deuxième réservation. Un client satisfait qui revient n'a aucune raison de repasser par un intermédiaire et de vous coûter une commission — encore faut-il qu'il puisse vous réserver en direct."],
      ["Faut-il traduire le site&nbsp;?",
       "L'anglais, le plus souvent oui sur ce secteur. Nous le chiffrons à part pour que la décision vous revienne."],
      ["Quand le site doit-il être prêt&nbsp;?",
       "Avant l'hiver. Les séjours d'été se réservent de janvier à avril, et le référencement a besoin de quelques mois."],
      ["Vous vous déplacez à Agde&nbsp;?",
       "Oui, sans frais. Trente minutes depuis le studio."]
    ]
  },

  {
    slug: 'creation-site-internet-pezenas', ville: 'Pézenas', niveau: 1,
    secteur: 'agde-pezenas', geo: [43.4603, 3.4231],
    distance: "35 minutes de Sète.",
    voisines: ['creation-site-internet-florensac', 'agence-web-agde-cap-d-agde',
               'creation-site-internet-beziers'],
    lienPied: 'Site internet à Pézenas',
    titre: "Création de site internet à Pézenas — agence web | MJ Agency",
    desc: "Agence web à Pézenas : site sur mesure et boutique pour antiquaires, métiers d'art, producteurs et commerces. Studio sétois, déplacement gratuit.",
    h1: 'Création de<br>site internet<br>à Pézenas',
    intro: "Trente-cinq minutes du studio. Une ville où le soin se voit — et où un site bâclé contredit tout ce que la boutique raconte.",
    contexte: [
      "Pézenas est une ville de métiers : antiquaires, brocanteurs, ateliers d'art, artisans d'ameublement, petits producteurs. Une clientèle vient précisément pour cela, parfois de loin, et elle regarde les détails.",
      "C'est ce qui rend le site si important ici, et si risqué. Quand une boutique raconte le travail bien fait et que son site a l'air d'avoir été bâclé en une heure, le message se contredit tout seul. Mieux vaut une page sobre et impeccable qu'un site bavard et approximatif.",
      "Le centre historique et l'héritage de Molière amènent une fréquentation culturelle régulière, étalée sur l'année plutôt que concentrée sur l'été. C'est un public qui prépare, qui lit, et qui réserve.",
      "Pour les antiquaires et les ateliers, la vente à distance est un vrai sujet. Une pièce unique se vend très bien en ligne à condition d'être photographiée correctement et décrite honnêtement. C'est moins une question de technique que de méthode.",
      "Autour de la ville, la plaine viticole et les producteurs complètent le tableau, avec les mêmes besoins qu'ailleurs dans le département : vendre en direct et être trouvé sur son nom."
    ],
    besoins: [
      ['Antiquaires &amp; métiers d’art', "Des pièces uniques bien photographiées et honnêtement décrites. C'est la méthode, pas la technique, qui fait vendre."],
      ['Commerces du centre historique', "Un site à la hauteur de la boutique. Sobre, rapide, soigné — le contraire serait un contresens."],
      ['Hébergement &amp; restauration', "Un public culturel qui prépare sa venue à l'année, pas seulement l'été."],
      ['Producteurs &amp; domaines', "Vendre en direct, sans commission, et sortir sur son appellation."]
    ],
    services: ['creation-boutique-en-ligne', 'identite-de-marque', 'creation-site-vitrine'],
    faq: [
      ["Je vends des pièces uniques, une boutique en ligne est-elle adaptée&nbsp;?",
       "Oui, et c'est même l'un des cas où elle fonctionne le mieux, à condition que chaque pièce ait ses photos et sa description propre. Nous construisons la boutique pour ce fonctionnement-là."],
      ["Mon site doit-il être aussi soigné que ma boutique&nbsp;?",
       "À Pézenas plus qu'ailleurs, oui. Un site approximatif contredit directement ce que vous vendez."],
      ["Faites-vous aussi l’identité visuelle&nbsp;?",
       "Oui. Logo, palette, typographies et les règles pour que tout reste cohérent d'un support à l'autre, à partir de 790 €."],
      ["Vous venez à Pézenas&nbsp;?",
       "Oui, sans frais. Trente-cinq minutes depuis le studio."]
    ]
  },

  {
    slug: 'creation-site-internet-florensac', ville: 'Florensac', niveau: 2,
    secteur: 'agde-pezenas', geo: [43.3861, 3.4617],
    distance: "30 minutes de Sète.",
    voisines: ['creation-site-internet-pezenas', 'agence-web-agde-cap-d-agde',
               'creation-site-internet-marseillan'],
    lienPied: 'Site internet à Florensac',
    titre: "Création de site internet à Florensac | MJ Agency",
    desc: "Agence web à Florensac : boutique en ligne et site vitrine pour caves, producteurs et artisans. Studio sétois, déplacement gratuit.",
    h1: 'Création de<br>site internet<br>à Florensac',
    intro: "Trente minutes du studio, au cœur de la plaine viticole. Un village où la cave et les producteurs font l'essentiel de l'économie.",
    contexte: [
      "Florensac est un village de vigne, structuré autour de sa cave coopérative et de ses producteurs. L'activité est tournée vers la production et la vente, pas vers le passage touristique.",
      "Pour un producteur, la question n'est donc pas d'attirer des promeneurs mais de vendre à distance et de fidéliser. Le client qui a goûté une fois et qui voudrait recommander un carton doit pouvoir le faire en deux minutes, depuis son téléphone, sans vous appeler.",
      "C'est exactement ce qu'une boutique simple permet, et exactement ce qu'un site vitrine sans moyen de commander ne permet pas. La différence se mesure en commandes qui n'arrivent jamais.",
      "La concurrence en ligne, ici, est pratiquement nulle à l'échelle de la commune. Une page correcte prend la première place sur son nom sans qu'on ait à se battre."
    ],
    besoins: [
      ['Caves &amp; producteurs', "Une boutique qui encaisse et expédie sans commission, et une fiche produit par cuvée."],
      ['Artisans &amp; services', "Une page par prestation et par commune desservie, pour élargir au-delà du village."],
      ['Commerces de proximité', "Horaires justes et fiche Google complète. Le socle, et il suffit souvent."]
    ],
    services: ['creation-boutique-en-ligne', 'referencement-local'],
    faq: [
      ["Mes clients me commandent par téléphone, pourquoi changer&nbsp;?",
       "Vous ne changez rien pour eux. Vous ajoutez simplement un moyen de commander le soir et le week-end, quand vous ne décrochez pas."],
      ["Quelle commission prenez-vous sur mes ventes&nbsp;?",
       "Aucune. La boutique vous appartient. Il reste les frais du prestataire de paiement, identiques pour tout le monde."],
      ["Vous venez à Florensac&nbsp;?",
       "Oui, sans frais. Trente minutes depuis le studio."]
    ]
  },

  /* ================= LUNELLOIS – PAYS DE L'OR ================= */
  {
    slug: 'creation-site-internet-lunel', ville: 'Lunel', niveau: 2,
    secteur: 'lunellois', geo: [43.6772, 4.1358],
    distance: "50 minutes de Sète.",
    voisines: ['creation-site-internet-mauguio', 'agence-web-montpellier',
               'creation-site-internet-perols'],
    lienPied: 'Site internet à Lunel',
    titre: "Création de site internet à Lunel | MJ Agency",
    desc: "Agence web à Lunel : site sur mesure pour commerces de centre-ville, artisans et producteurs. Studio sétois, rendez-vous sur place.",
    h1: 'Création de<br>site internet<br>à Lunel',
    intro: "Cinquante minutes du studio, à la limite du Gard. Un secteur où beaucoup de commerces n'ont encore rien en ligne.",
    contexte: [
      "Lunel est une ville de commerce et de vigne, à la charnière de l'Hérault et du Gard, avec une tradition camarguaise bien ancrée. Le centre-ville garde une activité réelle, portée par une clientèle locale et fidèle.",
      "C'est, de tous nos secteurs, celui où nous croisons le plus de commerces sans aucune présence en ligne, ou avec un site laissé à l'abandon depuis des années. Dit autrement : la première place sur une recherche locale y est souvent encore libre.",
      "Le public est local et revient. On ne cherche pas ici à toucher la France entière, mais à être le premier nom qui sort quand quelqu'un tape un métier suivi du nom de la commune. C'est un objectif modeste et parfaitement atteignable.",
      "Les manifestations traditionnelles et la vie associative rythment l'année et amènent une fréquentation ponctuelle que les commerces et restaurants peuvent capter, à condition d'avoir des horaires justes en ligne ce jour-là."
    ],
    besoins: [
      ['Commerces de centre-ville', "Être simplement présent, avec des horaires exacts. Beaucoup de concurrents ne le sont pas encore."],
      ['Artisans &amp; bâtiment', "Une page par prestation et par commune, jusqu'au Gard si vous y travaillez."],
      ['Producteurs &amp; vigne', "Vendre en direct et tenir un calendrier de marchés à jour."]
    ],
    services: ['creation-site-vitrine', 'fiche-google-business'],
    faq: [
      ["Mes concurrents n’ont pas de site, pourquoi en faire un&nbsp;?",
       "C'est précisément la raison. Quand personne n'est présent, la première place se prend vite et se garde longtemps."],
      ["Je travaille aussi dans le Gard, est-ce gênant&nbsp;?",
       "Pas du tout, il faut juste le dire : une page dédiée aux communes gardoises que vous desservez réellement."],
      ["Vous vous déplacez jusqu’à Lunel&nbsp;?",
       "Oui, sur rendez-vous, pour le premier échange et la livraison. Entre les deux, visio et téléphone."]
    ]
  },

  {
    slug: 'creation-site-internet-mauguio', ville: 'Mauguio', niveau: 2,
    secteur: 'lunellois', geo: [43.6169, 4.0083],
    distance: "40 minutes de Sète.",
    voisines: ['creation-site-internet-perols', 'creation-site-internet-lunel',
               'creation-site-internet-lattes'],
    lienPied: 'Site internet à Mauguio',
    titre: "Création de site internet à Mauguio | MJ Agency",
    desc: "Agence web à Mauguio et Carnon : site sur mesure pour maraîchers, commerces, hébergeurs et entreprises. Studio sétois, rendez-vous sur place.",
    h1: 'Création de<br>site internet<br>à Mauguio',
    intro: "Quarante minutes du studio. Une commune qui va de la terre agricole au bord de mer, avec l'aéroport au milieu.",
    contexte: [
      "Mauguio est une commune étendue qui réunit des mondes très différents : un centre ancien et son activité de proximité, des terres agricoles et maraîchères, la proximité immédiate de l'aéroport et de ses zones d'activité, et le littoral de Carnon.",
      "Cette diversité fait qu'il n'y a pas un besoin type ici, mais quatre. Un maraîcher qui vend en direct, une entreprise installée près de l'aéroport, un commerce du centre et un loueur de Carnon n'ont à peu près rien en commun.",
      "Le point qui les réunit, c'est la concurrence : elle vient de Montpellier, toute proche, qui aspire une partie de la clientèle. Exister en ligne sur sa propre commune est le moyen le plus simple de retenir ce qui peut l'être.",
      "Côté littoral, Carnon suit la logique de toutes les stations : la saison se prépare en hiver, et un site mis à jour en juin a déjà manqué l'essentiel."
    ],
    besoins: [
      ['Maraîchers &amp; vente directe', "Dire ce que vous cultivez, où et quand on vous trouve. Simple et à jour."],
      ['Entreprises &amp; zones d’activité', "Un site qui tient face à un professionnel : spécialités, références, moyens."],
      ['Hébergement à Carnon', "Réservation en direct et disponibilités justes, préparées avant l'hiver."],
      ['Commerces du centre', "Retenir la clientèle que la métropole aspire, en étant trouvable sur sa commune."]
    ],
    services: ['creation-site-vitrine', 'referencement-local'],
    faq: [
      ["Montpellier est à côté, puis-je lutter&nbsp;?",
       "Pas sur les recherches larges, et nous ne vous le promettrons pas. Sur votre métier associé à votre commune, oui, très bien."],
      ["Je suis maraîcher, quel site me faut-il&nbsp;?",
       "Une page claire suffit souvent : vos produits, vos jours de vente, vos points de retrait. L'offre Essentiel couvre ce besoin à 690 €."],
      ["Vous venez à Mauguio&nbsp;?",
       "Oui, sur rendez-vous. Quarante minutes depuis le studio."]
    ]
  },

  /* ================= CŒUR D'HÉRAULT ================= */
  {
    slug: 'creation-site-internet-clermont-l-herault', ville: "Clermont-l'Hérault", niveau: 2,
    secteur: 'coeur-herault', geo: [43.6275, 3.4283],
    distance: "45 minutes de Sète.",
    voisines: ['creation-site-internet-lodeve', 'creation-site-internet-bedarieux',
               'creation-site-internet-pezenas'],
    lienPied: "Site internet à Clermont-l'Hérault",
    titre: "Création de site internet à Clermont-l'Hérault | MJ Agency",
    desc: "Agence web à Clermont-l'Hérault : site sur mesure pour commerces, hébergeurs du Salagou et producteurs. Studio sétois, rendez-vous sur place.",
    h1: "Création de<br>site internet à<br>Clermont-l’Hérault",
    intro: "Quarante-cinq minutes du studio. La porte du Salagou, et un commerce de centre-ville qui vit autant du passage que des habitants.",
    contexte: [
      "Clermont-l'Hérault est la ville-centre d'un territoire qui vit de la vigne, du marché et du tourisme vert. Le lac du Salagou tout proche amène une fréquentation étalée du printemps à l'automne, plus longue que la saison du littoral.",
      "Ce visiteur-là décide en route. Il descend vers le lac ou remonte vers le Larzac, il cherche où déjeuner ou où dormir sur son téléphone, parfois avec une couverture réseau moyenne. Un site lourd ne se charge pas, et il va voir ailleurs.",
      "C'est pour cette raison que nous construisons des sites statiques et légers plutôt que des usines à gaz. Ce n'est pas une préférence technique : sur ce territoire, c'est la condition pour être vu.",
      "Pour les commerces du centre et le marché, la logique reste celle de la proximité : une clientèle locale et fidèle, qui vérifie les horaires avant de se déplacer."
    ],
    besoins: [
      ['Hébergement &amp; tourisme vert', "Réservation directe et pages légères, pour un visiteur qui cherche en route avec un réseau moyen."],
      ['Commerces &amp; marché', "Horaires exacts et fiche Google tenue. C'est ce qu'on vérifie avant de venir."],
      ['Producteurs &amp; domaines', "Vendre en direct et être trouvé sur son appellation."]
    ],
    services: ['creation-site-vitrine', 'referencement-local'],
    faq: [
      ["Mon site doit-il être léger&nbsp;?",
       "Ici, c'est essentiel. Une partie de vos visiteurs cherche en déplacement, avec une couverture réseau inégale. Nos sites sont statiques et se chargent en moins de deux secondes."],
      ["La saison dure-t-elle vraiment&nbsp;?",
       "Plus longtemps que sur la côte : le Salagou et l'arrière-pays attirent du printemps à l'automne. Le site travaille donc sur une bonne moitié de l'année."],
      ["Vous vous déplacez&nbsp;?",
       "Oui, sur rendez-vous, pour le premier échange et la livraison."]
    ]
  },

  {
    slug: 'creation-site-internet-lodeve', ville: 'Lodève', niveau: 2,
    secteur: 'coeur-herault', geo: [43.7322, 3.3178],
    distance: "1 heure de Sète.",
    voisines: ['creation-site-internet-clermont-l-herault', 'creation-site-internet-bedarieux',
               'agence-web-montpellier'],
    lienPied: 'Site internet à Lodève',
    titre: "Création de site internet à Lodève | MJ Agency",
    desc: "Agence web à Lodève : site sur mesure pour commerces, artisans d'art, hébergeurs et producteurs. Studio sétois, rendez-vous sur place.",
    h1: 'Création de<br>site internet<br>à Lodève',
    intro: "Une heure du studio, au pied du Larzac. Une ville d'art et de patrimoine, et un tourisme qui se prépare longtemps à l'avance.",
    contexte: [
      "Lodève est une ville de patrimoine et de savoir-faire, porte d'entrée du Larzac et du Haut-Languedoc. L'atelier de la Savonnerie et le musée lui donnent une notoriété culturelle qui dépasse largement son bassin de vie.",
      "Ce public culturel ne ressemble pas au public de plage : il prépare, il lit, il réserve à l'avance, et il vient hors saison autant qu'en été. Pour un hébergeur ou un restaurant, c'est une clientèle précieuse parce qu'elle lisse l'année.",
      "Les artisans d'art et les producteurs de la vallée ont tout à gagner à vendre à distance. Une pièce ou un produit bien photographié trouve preneur bien au-delà du département, et l'éloignement cesse d'être un handicap.",
      "Pour le commerce de proximité, en revanche, la réalité est celle d'un bassin de vie restreint. Le site sert surtout à être trouvé juste : horaires exacts, fiche Google complète, et rien d'inutile."
    ],
    besoins: [
      ['Hébergement &amp; tourisme culturel', "Un public qui prépare et qui vient hors saison. Réservation directe et informations précises."],
      ['Artisans d’art &amp; producteurs', "Vendre à distance, avec de vraies photos et des descriptions honnêtes."],
      ['Commerces de proximité', "Horaires justes et fiche Google complète. L'essentiel, bien fait."]
    ],
    services: ['creation-site-vitrine', 'creation-boutique-en-ligne'],
    faq: [
      ["L’éloignement est-il un handicap pour vendre en ligne&nbsp;?",
       "Au contraire : c'est ce qui rend la vente à distance intéressante. Votre marché cesse d'être limité à votre vallée."],
      ["Vous venez jusqu’à Lodève&nbsp;?",
       "Oui, pour le premier rendez-vous et la livraison. Entre les deux, la visio nous évite à tous les deux heures de route."],
      ["Quel délai&nbsp;?",
       "Trois à quatre semaines pour une vitrine, une fois vos textes et vos photos réunis."]
    ]
  },

  {
    slug: 'creation-site-internet-bedarieux', ville: 'Bédarieux', niveau: 2,
    secteur: 'coeur-herault', geo: [43.6161, 3.1556],
    distance: "1 h 10 de Sète.",
    voisines: ['creation-site-internet-lodeve', 'creation-site-internet-clermont-l-herault',
               'creation-site-internet-beziers'],
    lienPied: 'Site internet à Bédarieux',
    titre: "Création de site internet à Bédarieux | MJ Agency",
    desc: "Agence web à Bédarieux : site sur mesure pour commerces, artisans et hébergeurs du Haut-Languedoc. Studio sétois, rendez-vous sur place.",
    h1: 'Création de<br>site internet<br>à Bédarieux',
    intro: "Une heure dix du studio, dans la vallée de l'Orb. Un commerce de centre-ville qui dessert tout un arrière-pays.",
    contexte: [
      "Bédarieux est une ville-relais : son commerce et ses services ne desservent pas seulement ses habitants, mais tous les villages de la vallée de l'Orb et des contreforts alentour. Le bassin réel est bien plus large que la commune.",
      "C'est une donnée que beaucoup de commerces n'exploitent pas en ligne. Un site qui ne parle que de Bédarieux se prive de tous les habitants des communes voisines qui viennent y faire leurs courses, leurs démarches et leurs achats.",
      "Le tourisme de nature — randonnée, vélo, le Haut-Languedoc — complète l'économie, avec un public qui prépare son séjour en ligne et qui arrive souvent de loin.",
      "L'éloignement relatif joue enfin en faveur des commerces qui se rendent visibles : quand on vient de vingt minutes de route, on vérifie avant de partir. Celui qui a des horaires faux en ligne perd le déplacement."
    ],
    besoins: [
      ['Commerces de centre-ville', "Parler à toute la vallée, pas seulement à la commune. Une page par secteur desservi."],
      ['Hébergement &amp; tourisme de nature', "Un public qui prépare son séjour de loin. Photos honnêtes, accès, et réservation directe."],
      ['Artisans &amp; services', "Zone d'intervention affichée clairement, village par village."]
    ],
    services: ['creation-site-vitrine', 'referencement-local'],
    faq: [
      ["Mes clients viennent des villages autour, comment les toucher&nbsp;?",
       "En les nommant. Une page qui cite réellement les communes que vous desservez vous fait sortir sur leurs recherches, ce qu'une page générique ne fait jamais."],
      ["Le tourisme justifie-t-il un site&nbsp;?",
       "Si vous hébergez ou si vous recevez, oui : ce public réserve à distance et ne vous trouvera pas autrement."],
      ["Vous vous déplacez jusqu’ici&nbsp;?",
       "Oui, pour le premier rendez-vous et la livraison. Une heure dix depuis Sète."]
    ]
  }
];

module.exports = { VILLES_OUEST_EST };
