/* =========================================================
   MJ AGENCY — Bassin de Thau

   Une page par commune, et un contenu qui ne pourrait pas être recopié
   d'une commune à l'autre : c'est la seule chose qui sépare une page
   locale utile d'une page satellite que Google finit par déclasser.

   Règle tenue partout : aucun chiffre sans source. Les distances sont
   données en ordre de grandeur routier depuis Sète, pas au kilomètre
   près. Tout le reste est qualitatif.

   Les slugs des deux pages qui existaient avant ne changent pas :
   creation-site-internet-sete et
   creation-site-internet-frontignan-bassin-de-thau.
   ========================================================= */
'use strict';

const VILLES_THAU = [

  /* ------------------------------------------------------------------ */
  {
    slug: 'creation-site-internet-sete', ville: 'Sète', niveau: 1,
    secteur: 'bassin-de-thau', geo: [43.4053, 3.6969],
    distance: "Le studio y est installé.",
    voisines: ['creation-site-internet-frontignan-bassin-de-thau',
               'creation-site-internet-balaruc-les-bains', 'creation-site-internet-marseillan'],
    lienPied: 'Site internet à Sète',
    titre: 'Création de site internet à Sète — agence web | MJ Agency',
    desc: "Agence web à Sète (34200) : création de site internet sur mesure, refonte et boutique en ligne. Studio installé sur place, déplacement gratuit, prix annoncé d'avance.",
    h1: 'Agence web à Sète,<br>création de<br>site internet',
    intro: "Nous sommes installés à Sète. Pas de plateforme à distance ni de commercial de passage : on se voit, on regarde votre activité, et on construit un site qui vous ressemble.",
    contexte: [
      "Sète vit du port, de la pêche, du tourisme et d'un centre-ville commerçant dense. Trois économies avec trois publics différents : un restaurant des quais, un artisan du quartier Haut et une entreprise du port n'ont ni la même clientèle ni le même besoin en ligne.",
      "Le tourisme y est saisonnier et concentré. Votre site doit être irréprochable au moment précis où les visiteurs cherchent : sur mobile, en terrasse, avec une connexion moyenne, et souvent à dix minutes à pied de chez vous.",
      "La ville a aussi une particularité que peu de communes partagent : une identité forte, immédiatement reconnaissable. Les joutes, les canaux, le mont Saint-Clair, la criée. Un site sétois qui ressemble à n'importe quel autre site passe à côté de son meilleur argument.",
      "Enfin, la concurrence en ligne y est réelle mais inégale. Beaucoup de commerces du centre n'ont qu'une page Facebook laissée de côté. Sortir sur une recherche locale y est souvent plus accessible qu'on ne le croit."
    ],
    besoins: [
      ['Restaurants &amp; commerces des quais', "Carte à jour, horaires visibles, réservation en un geste. La plupart des recherches se font sur mobile, à moins de dix minutes de chez vous, et souvent juste avant de choisir."],
      ['Artisans du quartier Haut', "Un site simple qui prouve votre sérieux et donne envie d'appeler. Photos de vos chantiers, zone d'intervention, devis en ligne."],
      ['Entreprises du port', "Un site professionnel, au besoin en français et en anglais, pensé pour des interlocuteurs qui ne sont pas forcément de la région."],
      ['Hébergeurs &amp; meublés', "Disponibilités claires, photos qui tiennent la comparaison, et une réservation directe qui vous évite une commission sur chaque nuit."]
    ],
    services: ['creation-site-vitrine', 'referencement-local', 'fiche-google-business'],
    faq: [
      ["Combien de temps pour un site à Sète&nbsp;?",
       "Deux à trois semaines pour une page unique, trois à quatre pour un site vitrine, à partir du moment où nous avons vos textes et vos photos. Une boutique en ligne demande plutôt six à huit semaines."],
      ["Vous vous déplacez dans Sète&nbsp;?",
       "Oui, sans frais, et nous préférons même commencer par là. Voir votre local, vos produits et votre façon de travailler change tout au moment de concevoir le site."],
      ["Le référencement est-il compris&nbsp;?",
       "Les bases le sont toujours : structure, vitesse, balises, données locales, et l'aide à la mise en place de votre fiche Google Business. Le référencement local se gagne surtout là, plus que dans le code."],
      ["Reprenez-vous un site existant&nbsp;?",
       "Oui, la refonte représente une bonne moitié de notre activité à Sète. Nous récupérons vos contenus, redirigeons les anciennes adresses vers les nouvelles pour ne perdre aucun positionnement acquis, et remettons le site aux standards de vitesse et de mobile."]
    ]
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'creation-site-internet-frontignan-bassin-de-thau', ville: 'Frontignan',
    villeCourt: 'Frontignan', niveau: 1,
    secteur: 'bassin-de-thau', geo: [43.4486, 3.7556],
    distance: "10 minutes de Sète.",
    voisines: ['creation-site-internet-sete', 'creation-site-internet-balaruc-les-bains',
               'creation-site-internet-vic-la-gardiole'],
    lienPied: 'Site internet à Frontignan',
    titre: "Création de site internet à Frontignan — agence web | MJ Agency",
    desc: "Agence web à Frontignan et dans le bassin de Thau : création de site sur mesure, refonte, boutique en ligne. Dix minutes de notre studio sétois, déplacement gratuit.",
    h1: 'Création de<br>site internet<br>à Frontignan',
    intro: "Dix minutes de route depuis le studio. Frontignan est la commune où nous intervenons le plus souvent après Sète, et notre réalisation phare y est installée.",
    contexte: [
      "Frontignan est une commune à trois visages, et c'est ce qui rend le travail intéressant. Le centre ancien et ses commerces de proximité, La Peyrade et sa zone d'activité, et le front de mer avec les Aresquiers qui bascule complètement l'été.",
      "Le muscat de Frontignan donne à la commune une notoriété qui dépasse largement le bassin. Pour un domaine ou un caveau, cela change la donne : on ne cherche pas seulement à être trouvé par un voisin, mais par quelqu'un qui tape le nom de l'appellation depuis l'autre bout du pays. La vente en direct y a un vrai potentiel.",
      "Côté artisanat et bâtiment, la commune est dense et la concurrence en ligne reste faible. Beaucoup d'entreprises sérieuses n'ont qu'une fiche Google incomplète. C'est exactement le terrain où un site bien construit se voit vite.",
      "Un détail qui compte : une bonne partie de la clientèle de Frontignan habite Sète, Balaruc ou Vic, et inversement. Une page qui ne parle que de sa propre commune se prive de la moitié de son public."
    ],
    besoins: [
      ['Artisans &amp; bâtiment', "Couvreurs, plombiers, maçons, électriciens : un site qui dit ce que vous faites, où vous intervenez, et qui donne confiance avant l'appel. C'est précisément ce que nous avons construit pour Couvreur Proximité 34."],
      ['Domaines &amp; caveaux du muscat', "Une boutique qui vend en direct, sans commission prélevée sur chaque bouteille, et un référencement sur l'appellation."],
      ['Commerces du centre', "Horaires justes, photos réelles, et une fiche Google tenue à jour. Dans une commune de cette taille, c'est souvent ce qui décide."],
      ['Locations &amp; hébergement', "Un site qui prend la réservation en direct plutôt que de laisser une plateforme prendre sa part sur chaque séjour."]
    ],
    services: ['creation-site-vitrine', 'referencement-local', 'creation-boutique-en-ligne'],
    faq: [
      ["Vous avez déjà travaillé à Frontignan&nbsp;?",
       "Oui. Couvreur Proximité 34, couvreur zingueur installé à Frontignan, est notre réalisation la plus complète : plus de trente pages, et nous avons géré le domaine, la fiche Google et l'adresse e-mail professionnelle en plus du site."],
      ["Le déplacement est-il facturé&nbsp;?",
       "Non. Frontignan est à dix minutes du studio, nous venons autant de fois qu'il le faut."],
      ["Mon site doit-il parler des communes voisines&nbsp;?",
       "Souvent oui. Une bonne partie de votre clientèle vient de Sète, de Balaruc ou de Vic-la-Gardiole. Une page par commune importante, rédigée et non dupliquée, est l'une des choses qui rapportent le plus en référencement local."],
      ["Je vends du muscat, vaut-il mieux une boutique ou une vitrine&nbsp;?",
       "Cela dépend de votre volume. Si vous expédiez déjà régulièrement, la boutique se rentabilise vite puisque aucune commission n'est prélevée sur vos ventes. Si vous vendez surtout au caveau, une vitrine solide avec un bon référencement suffit souvent pour commencer."]
    ]
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'creation-site-internet-balaruc-les-bains', ville: 'Balaruc-les-Bains', niveau: 1,
    secteur: 'bassin-de-thau', geo: [43.4433, 3.6797],
    distance: "15 minutes de Sète.",
    voisines: ['creation-site-internet-sete', 'creation-site-internet-balaruc-le-vieux',
               'creation-site-internet-frontignan-bassin-de-thau'],
    lienPied: 'Site internet à Balaruc-les-Bains',
    titre: "Création de site internet à Balaruc-les-Bains | MJ Agency",
    desc: "Agence web à Balaruc-les-Bains : site internet sur mesure pour meublés de curistes, commerces et praticiens. Studio sétois à quinze minutes, déplacement gratuit.",
    h1: 'Création de<br>site internet à<br>Balaruc-les-Bains',
    intro: "Quinze minutes du studio. Balaruc est un cas à part dans le bassin : une clientèle qui vient pour plusieurs semaines, et qui prépare son séjour longtemps à l'avance.",
    contexte: [
      "Balaruc-les-Bains est la première station thermale de France par sa fréquentation. Cela crée une économie qu'on ne retrouve nulle part ailleurs autour de l'étang : une clientèle de curistes qui séjourne trois semaines, revient souvent chaque année, et réserve son hébergement des mois à l'avance.",
      "Pour un propriétaire de meublé, c'est décisif. La recherche ne se fait pas sur place : elle se fait depuis chez soi, parfois depuis un autre département, plusieurs mois avant la cure. Si votre logement n'est pas trouvable en ligne, avec des photos honnêtes et des disponibilités claires, il n'existe pas.",
      "La saison thermale s'étale de l'hiver à l'automne, bien plus longue que la saison balnéaire du reste du bassin. C'est une chance : le site travaille presque toute l'année, et pas seulement en juillet.",
      "Autour des thermes, tout un tissu vit du même flux : commerces de proximité, restauration, praticiens de santé, petits services. Le point commun, c'est un public âgé en moyenne, qui lit sur téléphone avec des caractères agrandis. Un site dense et mal contrasté perd ce public immédiatement."
    ],
    besoins: [
      ['Meublés &amp; hébergeurs de curistes', "Disponibilités, photos réelles, distance à pied des thermes, et la réservation en direct plutôt qu'une commission versée à une plateforme sur chaque séjour."],
      ['Commerces &amp; restauration', "Horaires justes, carte lisible, et une fiche Google tenue. Une clientèle de passage prolongé regarde tout, et revient si elle a été bien reçue."],
      ['Praticiens &amp; bien-être', "Un site sobre et rassurant, avec la prise de rendez-vous et les informations pratiques immédiatement accessibles."],
      ['Accessibilité réelle', "Gros corps de texte, contrastes francs, boutons larges. Ce n'est pas une option ici, c'est la condition pour être lu."]
    ],
    services: ['creation-site-vitrine', 'referencement-local', 'fiche-google-business'],
    faq: [
      ["Je loue un meublé à des curistes, que me faut-il&nbsp;?",
       "Un site simple mais irréprochable : photos honnêtes et nombreuses, distance à pied des thermes, équipements, et un calendrier de disponibilités à jour. L'offre Essentiel suffit dans la plupart des cas, et elle se rembourse avec les commissions que vous ne versez plus."],
      ["Mon site sera-t-il lisible par une clientèle âgée&nbsp;?",
       "C'est un point sur lequel nous ne transigeons pas, à Balaruc plus qu'ailleurs. Texte suffisamment grand, contrastes francs, boutons larges, et une navigation qui tient sur un pouce. Nous vérifions chaque page sur un vrai téléphone."],
      ["Quand faut-il que le site soit en ligne&nbsp;?",
       "Le plus tôt possible avant l'ouverture de la saison thermale, puisque les curistes réservent longtemps à l'avance. Un site livré en juin pour une saison qui commence au printemps a perdu l'essentiel de son intérêt."],
      ["Vous vous déplacez à Balaruc&nbsp;?",
       "Oui, sans frais. Quinze minutes de route depuis le studio."]
    ]
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'creation-site-internet-meze', ville: 'Mèze', niveau: 1,
    secteur: 'bassin-de-thau', geo: [43.4253, 3.6064],
    distance: "25 minutes de Sète.",
    voisines: ['creation-site-internet-bouzigues', 'creation-site-internet-loupian',
               'creation-site-internet-marseillan'],
    lienPied: 'Site internet à Mèze',
    titre: "Création de site internet à Mèze — agence web | MJ Agency",
    desc: "Agence web à Mèze : site sur mesure et boutique en ligne pour conchyliculteurs, commerces et restaurants du port. Studio sétois, déplacement gratuit.",
    h1: 'Création de<br>site internet<br>à Mèze',
    intro: "Vingt-cinq minutes par la rive nord de l'étang. Mèze est la commune du bassin où la vente directe est la plus ancrée.",
    contexte: [
      "Mèze est le plus grand port conchylicole de l'étang de Thau, et la vente directe y fait partie de la culture locale depuis longtemps. Les producteurs ont l'habitude de recevoir, d'expliquer et de vendre sur place.",
      "C'est précisément pour ce genre d'activité qu'une boutique en ligne a du sens. Un conchyliculteur qui expédie déjà ses huîtres à Noël n'a pas besoin qu'on lui explique la vente à distance : il a besoin d'un outil qui ne lui prenne pas une commission sur chaque colis et qui tienne la charge au moment du rush de fin d'année.",
      "Le centre-ville et le port forment l'autre moitié de l'économie locale : restaurants, commerces, marché. Une clientèle mélangée, locale toute l'année et touristique l'été, qui cherche d'abord sur son téléphone.",
      "Mèze est aussi la porte d'entrée de la rive nord. Une bonne partie de ce qui s'y décide concerne aussi Bouzigues, Loupian et Marseillan : un site qui couvre honnêtement ce périmètre travaille pour plusieurs communes à la fois."
    ],
    besoins: [
      ['Conchyliculteurs &amp; vente directe', "Une boutique qui encaisse sans commission, gère les expéditions et tient le choc de décembre. C'est le mois qui fait l'année."],
      ['Restaurants du port', "Carte à jour, réservation en un geste, et des photos qui donnent envie. L'essentiel des recherches se fait à moins d'une heure du repas."],
      ['Commerces de centre-ville', "Horaires justes et fiche Google tenue : dans une ville de cette taille, c'est souvent ce qui fait la différence."],
      ['Producteurs &amp; marchés', "Dire où vous êtes et quand, simplement. Un calendrier de marchés à jour vaut beaucoup de publicité."]
    ],
    services: ['creation-boutique-en-ligne', 'creation-site-vitrine', 'referencement-local'],
    faq: [
      ["Une boutique en ligne pour des huîtres, est-ce que ça tient&nbsp;?",
       "Oui, à condition que la logistique soit pensée en amont : fenêtres d'expédition, emballage isotherme, jours de livraison. Nous construisons la boutique autour de votre façon d'expédier, pas l'inverse."],
      ["Combien me coûte une vente en ligne&nbsp;?",
       "Avec une boutique qui vous appartient, rien de notre côté : nous ne prélevons aucune commission. Il reste les frais du prestataire de paiement, qui sont les mêmes pour tout le monde."],
      ["Décembre est mon gros mois, le site tiendra-t-il&nbsp;?",
       "C'est justement le point que nous testons avant la mise en ligne. Le site est statique et hébergé sur un réseau de diffusion : il encaisse une pointe de trafic sans ralentir."],
      ["Vous venez à Mèze&nbsp;?",
       "Oui, sans frais. Vingt-cinq minutes par la rive nord."]
    ]
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'creation-site-internet-marseillan', ville: 'Marseillan', niveau: 1,
    secteur: 'bassin-de-thau', geo: [43.3567, 3.5306],
    distance: "30 minutes de Sète.",
    voisines: ['creation-site-internet-meze', 'agence-web-agde-cap-d-agde',
               'creation-site-internet-sete'],
    lienPied: 'Site internet à Marseillan',
    titre: "Création de site internet à Marseillan — agence web | MJ Agency",
    desc: "Agence web à Marseillan et Marseillan-Plage : site sur mesure pour domaines, restaurants, hébergeurs et commerces. Studio sétois, déplacement gratuit.",
    h1: 'Création de<br>site internet<br>à Marseillan',
    intro: "Trente minutes de Sète. Deux communes en une : le port et le village d'un côté, Marseillan-Plage de l'autre, avec des rythmes opposés.",
    contexte: [
      "Marseillan a cette particularité d'être deux endroits différents sous un seul nom. Le port et le village vivent à l'année, avec les chais, les restaurants du quai et un centre ancien. Marseillan-Plage, elle, se remplit et se vide au rythme de la saison balnéaire.",
      "Le nom de Marseillan porte loin, grâce aux chais et à la conchyliculture. Pour un producteur ou un caviste, c'est un atout de départ : des gens cherchent le nom de la commune depuis l'autre bout du pays. Encore faut-il que quelque chose de propre les attende.",
      "Côté plage, la logique est celle de toutes les stations : la décision se prend en ligne, en hiver, pour un séjour d'été. Un camping, un restaurant de bord de mer ou un loueur qui met son site à jour en juin a déjà perdu la saison.",
      "Entre les deux, le canal du Midi débouche ici sur l'étang. Le tourisme fluvial amène un public qui prépare son itinéraire longtemps à l'avance et qui réserve à distance."
    ],
    besoins: [
      ['Domaines, chais &amp; cavistes', "Une boutique qui expédie sans commission, et un référencement sur le nom de la commune, qui porte déjà loin."],
      ['Restaurants du port &amp; de la plage', "Deux saisons, deux rythmes. Le site doit être prêt avant le printemps et rester juste toute l'année."],
      ['Campings &amp; hébergeurs', "Réservation en direct, photos honnêtes, disponibilités claires. Chaque réservation prise en direct est une commission économisée."],
      ['Tourisme fluvial &amp; loisirs', "Un public qui prépare son itinéraire des mois à l'avance, souvent depuis l'étranger. Une version anglaise se rentabilise vite."]
    ],
    services: ['creation-boutique-en-ligne', 'creation-site-vitrine', 'referencement-local'],
    faq: [
      ["Mon activité est saisonnière, quand faut-il lancer le site&nbsp;?",
       "Avant l'hiver, pour que le référencement ait le temps de s'installer et que le site soit en place quand les réservations se décident — c'est-à-dire bien avant la saison."],
      ["Faut-il une version anglaise&nbsp;?",
       "Sur le secteur de la plage et du canal, souvent oui. Nous la chiffrons à part pour que vous décidiez en connaissance de cause."],
      ["Vous vous déplacez à Marseillan&nbsp;?",
       "Oui, sans frais, village comme plage. Trente minutes depuis Sète."],
      ["Puis-je payer en plusieurs fois&nbsp;?",
       "Oui, en deux ou trois versements, avec une facture à chaque fois et aucun prélèvement automatique. L'abonnement mensuel est l'autre possibilité si vous préférez ne rien sortir au démarrage."]
    ]
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'creation-site-internet-bouzigues', ville: 'Bouzigues', niveau: 2,
    secteur: 'bassin-de-thau', geo: [43.4494, 3.6572],
    distance: "20 minutes de Sète.",
    voisines: ['creation-site-internet-meze', 'creation-site-internet-loupian',
               'creation-site-internet-balaruc-les-bains'],
    lienPied: 'Site internet à Bouzigues',
    titre: "Création de site internet à Bouzigues | MJ Agency",
    desc: "Agence web à Bouzigues : boutique en ligne et site vitrine pour conchyliculteurs, dégustations et restaurants. Studio sétois, déplacement gratuit.",
    h1: 'Création de<br>site internet<br>à Bouzigues',
    intro: "Vingt minutes du studio. Un nom que la France entière associe à l'huître, et qui est à lui seul un actif commercial.",
    contexte: [
      "Bouzigues est l'un des rares villages de cette taille dont le nom est connu partout. Pour un producteur, cela veut dire que des gens tapent « huîtres de Bouzigues » sans jamais être venus. La question n'est pas d'être connu, elle est d'être trouvable.",
      "L'économie du village tourne autour des mas conchylicoles, des dégustations en bord d'étang et des restaurants. Une activité qui vit du sur-place en saison, mais qui a tout à gagner à vendre à distance le reste de l'année.",
      "Le piège, ici, c'est la page unique laissée à l'abandon. Beaucoup de mas ont une présence en ligne minimale qui ne dit ni les horaires réels, ni comment commander, ni s'il faut réserver. Le visiteur repart chez le voisin."
    ],
    besoins: [
      ['Mas &amp; dégustations', "Horaires réels, réservation, et le chemin pour vous trouver. Les trois choses qu'on cherche en voiture, à dix minutes de là."],
      ['Expédition à distance', "Une boutique qui encaisse sans commission et gère les fenêtres d'envoi, surtout en décembre."],
      ['Restaurants de bord d’étang', "Des photos vraies et une carte à jour valent mieux que n'importe quelle promesse."]
    ],
    services: ['creation-boutique-en-ligne', 'fiche-google-business'],
    faq: [
      ["Le nom « Bouzigues » m’aide-t-il vraiment&nbsp;?",
       "Beaucoup, mais seulement si votre site le porte clairement et si votre fiche Google est complète. Un nom connu mal exploité profite surtout aux revendeurs."],
      ["Je vends surtout sur place, ai-je besoin d’un site&nbsp;?",
       "Au minimum d'une page honnête avec vos horaires, votre adresse et vos photos. C'est ce que les gens regardent avant de prendre la route."],
      ["Vous venez à Bouzigues&nbsp;?",
       "Oui, sans frais. Vingt minutes depuis Sète."]
    ]
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'creation-site-internet-balaruc-le-vieux', ville: 'Balaruc-le-Vieux', niveau: 2,
    secteur: 'bassin-de-thau', geo: [43.4617, 3.6836],
    distance: "15 minutes de Sète.",
    voisines: ['creation-site-internet-balaruc-les-bains', 'creation-site-internet-poussan',
               'creation-site-internet-sete'],
    lienPied: 'Site internet à Balaruc-le-Vieux',
    titre: "Création de site internet à Balaruc-le-Vieux | MJ Agency",
    desc: "Agence web à Balaruc-le-Vieux : site sur mesure pour commerces, artisans et enseignes de la zone commerciale. Studio sétois, déplacement gratuit.",
    h1: 'Création de<br>site internet à<br>Balaruc-le-Vieux',
    intro: "Quinze minutes du studio. Un village perché d'un côté, l'une des principales zones commerciales du bassin de l'autre.",
    contexte: [
      "Balaruc-le-Vieux juxtapose deux mondes : un village ancien sur sa butte, et en contrebas une zone commerciale qui attire bien au-delà de la commune. Les besoins n'ont rien à voir.",
      "Pour les commerces de la zone, la difficulté est la visibilité individuelle. On vient pour l'enseigne principale et on repart sans avoir vu le reste. Un site et une fiche Google bien tenus sont ce qui fait exister une boutique indépendante au milieu d'un flux qui ne lui était pas destiné.",
      "Pour les artisans et services installés sur la commune, la logique est l'inverse : une clientèle locale, qui cherche un métier suivi d'un nom de commune, et chez qui le premier résultat crédible emporte l'appel."
    ],
    besoins: [
      ['Commerces de la zone', "Exister à côté des grandes enseignes : horaires, stock, fiche Google à jour, et une page qui dit ce que vous avez de différent."],
      ['Artisans &amp; services', "Une page par prestation et par commune desservie. C'est ce qui vous fait sortir sur les recherches locales."],
      ['Professions de santé', "Informations pratiques et prise de rendez-vous, sans fioriture."]
    ],
    services: ['creation-site-vitrine', 'fiche-google-business'],
    faq: [
      ["Je suis dans la zone commerciale, un site change quoi&nbsp;?",
       "Il vous rend trouvable autrement que par hasard. Beaucoup de gens cherchent un produit précis avant de se déplacer : s'ils ne trouvent pas que vous l'avez, ils vont ailleurs."],
      ["Mon activité est très locale, cela vaut-il la dépense&nbsp;?",
       "C'est justement là que ça rapporte le plus vite : la concurrence en ligne est faible, et une première place sur une recherche locale se gagne avec un site propre et une fiche tenue."],
      ["Le déplacement est-il compris&nbsp;?",
       "Oui, sans frais. Quinze minutes depuis le studio."]
    ]
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'creation-site-internet-poussan', ville: 'Poussan', niveau: 2,
    secteur: 'bassin-de-thau', geo: [43.4847, 3.6678],
    distance: "20 minutes de Sète.",
    voisines: ['creation-site-internet-gigean', 'creation-site-internet-balaruc-le-vieux',
               'creation-site-internet-montbazin'],
    lienPied: 'Site internet à Poussan',
    titre: "Création de site internet à Poussan | MJ Agency",
    desc: "Agence web à Poussan : site sur mesure pour artisans, commerces de village et producteurs. Studio sétois à vingt minutes, déplacement gratuit.",
    h1: 'Création de<br>site internet<br>à Poussan',
    intro: "Vingt minutes du studio, entre l'étang et la garrigue. Une commune résidentielle où les commerces vivent de leurs habitants, pas du passage.",
    contexte: [
      "Poussan est un village qui a grandi sans devenir une ville. Le centre ancien garde ses commerces de proximité, et autour se sont installés des pavillons et des familles qui travaillent à Sète, Montpellier ou Balaruc.",
      "Cela donne une clientèle très différente de celle du littoral : elle habite là, elle revient, et elle choisit par recommandation autant que par recherche. Le site ne sert pas à attirer un touriste de passage, il sert à rassurer un voisin qui hésite entre deux artisans.",
      "C'est aussi une commune de bascule : beaucoup d'artisans installés à Poussan travaillent sur tout le bassin et jusqu'à la métropole. Leur site doit dire clairement jusqu'où ils se déplacent, sinon on suppose qu'ils ne viennent pas."
    ],
    besoins: [
      ['Artisans &amp; bâtiment', "Dire votre zone d'intervention noir sur blanc. Un client de Gigean ou de Montbazin ne devinera pas que vous venez."],
      ['Commerces de village', "Horaires exacts et fiche Google tenue. Une boulangerie dont les horaires sont faux en ligne perd des clients tous les jours."],
      ['Producteurs &amp; marchés', "Un calendrier des marchés à jour, et un moyen simple de vous commander."]
    ],
    services: ['creation-site-vitrine', 'referencement-local'],
    faq: [
      ["Je travaille sur tout le bassin, comment le dire&nbsp;?",
       "Avec une page par commune importante, rédigée et non dupliquée. C'est long à faire, mais c'est ce qui fait sortir un artisan sur plusieurs villes à la fois."],
      ["Un commerce de village a-t-il besoin d’un site&nbsp;?",
       "D'une page, au minimum, et surtout d'une fiche Google exacte. Les horaires faux sont le premier motif de client perdu."],
      ["Vous venez à Poussan&nbsp;?",
       "Oui, sans frais. Vingt minutes depuis Sète."]
    ]
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'creation-site-internet-gigean', ville: 'Gigean', niveau: 2,
    secteur: 'bassin-de-thau', geo: [43.4961, 3.7122],
    distance: "20 minutes de Sète.",
    voisines: ['creation-site-internet-poussan', 'creation-site-internet-montbazin',
               'creation-site-internet-frontignan-bassin-de-thau'],
    lienPied: 'Site internet à Gigean',
    titre: "Création de site internet à Gigean | MJ Agency",
    desc: "Agence web à Gigean : site sur mesure pour artisans, entreprises de la zone d'activité et commerces. Studio sétois, déplacement gratuit.",
    h1: 'Création de<br>site internet<br>à Gigean',
    intro: "Vingt minutes du studio, au pied de la Gardiole. Une commune bien placée sur les axes, et qui en vit.",
    contexte: [
      "Gigean doit beaucoup à sa position : au pied du massif de la Gardiole, sur l'axe qui relie Sète à Montpellier, à proximité immédiate de l'autoroute. Cela a attiré des entreprises et une zone d'activité qui rayonne au-delà du village.",
      "Pour une entreprise installée là, le public n'est pas seulement local. Un prestataire de Gigean travaille couramment sur la métropole et sur tout le bassin, et son site doit le montrer plutôt que de le laisser deviner.",
      "Le village lui-même garde une vie de proximité, avec ses commerces et ses artisans, et l'abbaye Saint-Félix de Montceau qui amène une fréquentation de promeneurs le week-end."
    ],
    besoins: [
      ['Entreprises de la zone', "Un site qui tient face à des donneurs d'ordre : ce que vous faites, pour qui, et des références vérifiables."],
      ['Artisans &amp; bâtiment', "Une page par prestation, une page par commune desservie, et un devis en ligne qui ne décourage personne."],
      ['Commerces &amp; restauration', "Horaires justes et fiche Google tenue, pour capter le passage comme les habitants."]
    ],
    services: ['creation-site-vitrine', 'referencement-local'],
    faq: [
      ["Mes clients sont des entreprises, pas des particuliers. Est-ce le même travail&nbsp;?",
       "Le même soin, un ton différent. On met en avant vos références, vos moyens et vos délais plutôt que des photos d'ambiance."],
      ["Je veux être trouvé sur Montpellier aussi, c’est possible&nbsp;?",
       "Oui, avec une page dédiée à la métropole et un contenu qui lui est propre. Une simple mention dans un coin de page ne suffit pas."],
      ["Le déplacement est-il facturé&nbsp;?",
       "Non. Vingt minutes depuis le studio."]
    ]
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'creation-site-internet-loupian', ville: 'Loupian', niveau: 2,
    secteur: 'bassin-de-thau', geo: [43.4475, 3.6208],
    distance: "25 minutes de Sète.",
    voisines: ['creation-site-internet-meze', 'creation-site-internet-bouzigues',
               'creation-site-internet-poussan'],
    lienPied: 'Site internet à Loupian',
    titre: "Création de site internet à Loupian | MJ Agency",
    desc: "Agence web à Loupian : site sur mesure pour domaines viticoles, producteurs et artisans de la rive nord de l'étang. Studio sétois, déplacement gratuit.",
    h1: 'Création de<br>site internet<br>à Loupian',
    intro: "Vingt-cinq minutes du studio, sur la rive nord. Vignes, villa gallo-romaine, et une économie de production plus que de passage.",
    contexte: [
      "Loupian vit de la vigne et de la terre, avec un patrimoine qui attire une fréquentation régulière — la villa gallo-romaine et ses mosaïques amènent un public curieux, qui prépare sa visite en ligne.",
      "Pour un domaine, la logique est celle de la vente directe : le visiteur qui goûte au caveau est aussi celui qui recommandera un carton trois mois plus tard, s'il sait comment faire. Sans boutique ni formulaire clair, cette commande n'arrive jamais.",
      "La commune est petite et la concurrence en ligne quasi inexistante. Un site correct y prend la première place sur son nom presque mécaniquement."
    ],
    besoins: [
      ['Domaines &amp; caveaux', "Un moyen simple de recommander à distance, et un référencement sur votre appellation."],
      ['Hébergement &amp; patrimoine', "Un public qui prépare sa visite : horaires, accès, tarifs, et des photos qui donnent envie de faire le détour."],
      ['Artisans', "Une page qui dit votre métier, votre zone et comment vous joindre. Souvent, cela suffit à prendre la première place ici."]
    ],
    services: ['creation-boutique-en-ligne', 'referencement-local'],
    faq: [
      ["Ma commune est petite, le référencement a-t-il un sens&nbsp;?",
       "Oui, et il y est plus facile qu'ailleurs : avec peu de concurrence en ligne, un site propre et une fiche tenue suffisent souvent à sortir premier."],
      ["Je veux vendre mon vin à distance, par où commencer&nbsp;?",
       "Par une vitrine solide avec un formulaire de commande, si le volume est encore modeste. La boutique complète devient intéressante dès que les expéditions deviennent régulières."],
      ["Vous venez à Loupian&nbsp;?",
       "Oui, sans frais. Vingt-cinq minutes par la rive nord."]
    ]
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'creation-site-internet-vic-la-gardiole', ville: 'Vic-la-Gardiole', niveau: 2,
    secteur: 'bassin-de-thau', geo: [43.4858, 3.7919],
    distance: "20 minutes de Sète.",
    voisines: ['creation-site-internet-mireval', 'creation-site-internet-frontignan-bassin-de-thau',
               'creation-site-internet-villeneuve-les-maguelone'],
    lienPied: 'Site internet à Vic-la-Gardiole',
    titre: "Création de site internet à Vic-la-Gardiole | MJ Agency",
    desc: "Agence web à Vic-la-Gardiole : site sur mesure pour artisans, hébergeurs et commerces entre étangs et garrigue. Studio sétois, déplacement gratuit.",
    h1: 'Création de<br>site internet à<br>Vic-la-Gardiole',
    intro: "Vingt minutes du studio, entre les étangs et la Gardiole. Une commune à mi-chemin entre le bassin et la métropole, et qui travaille avec les deux.",
    contexte: [
      "Vic-la-Gardiole occupe une position de charnière : assez près de Sète et de Frontignan pour en dépendre, assez près de Villeneuve et de Montpellier pour en vivre aussi. Beaucoup d'habitants travaillent d'un côté et consomment de l'autre.",
      "Pour un artisan ou un prestataire, cela veut dire que la zone d'intervention naturelle couvre deux secteurs très différents. Ne le dire nulle part revient à se couper de la moitié des demandes.",
      "L'église fortifiée et les étangs amènent une fréquentation de promeneurs et de cyclistes, surtout aux beaux jours. Un hébergeur ou un café qui soigne sa page capte ce flux ; les autres le regardent passer."
    ],
    besoins: [
      ['Artisans &amp; services', "Annoncer franchement les deux secteurs : bassin de Thau et métropole. Une page pour chacun, rédigée séparément."],
      ['Hébergement &amp; chambres', "Réservation directe, photos honnêtes, et la distance réelle aux plages et aux étangs."],
      ['Commerces &amp; cafés', "Horaires exacts, surtout en saison, et une fiche Google à jour."]
    ],
    services: ['creation-site-vitrine', 'referencement-local'],
    faq: [
      ["Je travaille sur Sète et sur Montpellier, comment m’y prendre&nbsp;?",
       "Deux pages distinctes, avec un contenu propre à chaque secteur. C'est plus de travail qu'une page fourre-tout, et c'est la seule méthode qui fonctionne durablement."],
      ["Ma clientèle est saisonnière, le site sert-il l’hiver&nbsp;?",
       "Il travaille toute l'année pour le référencement, et c'est l'hiver que se préparent les réservations de l'été."],
      ["Le déplacement est-il compris&nbsp;?",
       "Oui. Vingt minutes depuis le studio."]
    ]
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'creation-site-internet-mireval', ville: 'Mireval', niveau: 2,
    secteur: 'bassin-de-thau', geo: [43.5008, 3.7983],
    distance: "25 minutes de Sète.",
    voisines: ['creation-site-internet-vic-la-gardiole', 'creation-site-internet-villeneuve-les-maguelone',
               'creation-site-internet-frontignan-bassin-de-thau'],
    lienPied: 'Site internet à Mireval',
    titre: "Création de site internet à Mireval | MJ Agency",
    desc: "Agence web à Mireval : boutique en ligne et site vitrine pour domaines du muscat, artisans et commerces. Studio sétois, déplacement gratuit.",
    h1: 'Création de<br>site internet<br>à Mireval',
    intro: "Vingt-cinq minutes du studio. Une appellation qui porte le nom de la commune, et qui mérite mieux qu'une page oubliée.",
    contexte: [
      "Mireval a ceci de précieux qu'une appellation porte son nom. Le muscat de Mireval est cherché pour lui-même, par des gens qui ne sont jamais venus et qui veulent en commander.",
      "C'est un avantage de départ rare pour une commune de cette taille, et largement sous-exploité en ligne. Un domaine qui structure correctement son site sur l'appellation part avec une longueur d'avance que beaucoup de communes voisines n'ont pas.",
      "Autour, le tissu est celui d'un village de la plaine : artisans, services de proximité, et une population qui travaille souvent vers Montpellier."
    ],
    besoins: [
      ['Domaines du muscat', "Une boutique qui expédie sans commission, et des pages construites autour de l'appellation plutôt que d'un catalogue générique."],
      ['Artisans &amp; services', "Une page par prestation, et la zone d'intervention affichée clairement vers la métropole."],
      ['Commerces de proximité', "Horaires justes et fiche Google tenue."]
    ],
    services: ['creation-boutique-en-ligne', 'referencement-local'],
    faq: [
      ["L’appellation m’aide-t-elle à être trouvé&nbsp;?",
       "Beaucoup, si le site est construit autour d'elle : une page qui l'explique, des fiches produits qui la nomment, et une fiche Google complète."],
      ["Je préfère vendre au caveau, un site sert-il quand même&nbsp;?",
       "Oui, ne serait-ce que pour les horaires, l'accès et les photos. C'est ce qu'on regarde avant de prendre la route."],
      ["Vous venez à Mireval&nbsp;?",
       "Oui, sans frais. Vingt-cinq minutes depuis le studio."]
    ]
  },

  /* ------------------------------------------------------------------ */
  {
    slug: 'creation-site-internet-montbazin', ville: 'Montbazin', niveau: 2,
    secteur: 'bassin-de-thau', geo: [43.4931, 3.6442],
    distance: "25 minutes de Sète.",
    voisines: ['creation-site-internet-poussan', 'creation-site-internet-gigean',
               'creation-site-internet-loupian'],
    lienPied: 'Site internet à Montbazin',
    titre: "Création de site internet à Montbazin | MJ Agency",
    desc: "Agence web à Montbazin : site sur mesure pour artisans, producteurs et commerces de village. Studio sétois, déplacement gratuit.",
    h1: 'Création de<br>site internet<br>à Montbazin',
    intro: "Vingt-cinq minutes du studio, en arrière du bassin. Un village de vigne et d'artisans, où presque personne n'est encore vraiment présent en ligne.",
    contexte: [
      "Montbazin fait partie de ces communes de l'arrière-bassin qui vivent de la vigne, de l'artisanat et d'une population résidentielle. Pas de flux touristique à capter, pas de concurrence en ligne non plus.",
      "C'est un terrain où le calcul est simple : il suffit souvent d'un site propre et d'une fiche Google complète pour occuper la première place sur son métier et sa commune. Peu de communes offrent encore ce confort.",
      "La contrepartie, c'est que le marché local est limité. Un artisan de Montbazin a tout intérêt à couvrir aussi Poussan, Gigean et le reste du bassin, et donc à construire son site pour plusieurs communes dès le départ."
    ],
    besoins: [
      ['Artisans', "Une page par commune réellement desservie. C'est ce qui élargit le marché sans mentir sur la zone."],
      ['Producteurs &amp; vigne', "Un moyen simple de commander à distance, et un calendrier de marchés à jour."],
      ['Services de proximité', "Horaires, contact, et une fiche Google complète. Le socle, et il suffit souvent."]
    ],
    services: ['creation-site-vitrine', 'fiche-google-business'],
    faq: [
      ["Mon village est petit, à quoi bon&nbsp;?",
       "Justement parce qu'il est petit : il n'y a presque aucune concurrence en ligne, donc la première place se prend vite. Et votre site peut couvrir les communes voisines en plus."],
      ["Combien ça coûte, au minimum&nbsp;?",
       "L'offre Essentiel démarre à 690 €, domaine, adresse e-mail professionnelle et fiche Google compris. Le prix est annoncé avant de commencer et il ne bouge pas."],
      ["Vous venez jusqu’ici&nbsp;?",
       "Oui, sans frais. Vingt-cinq minutes depuis le studio."]
    ]
  }
];

module.exports = { VILLES_THAU };
