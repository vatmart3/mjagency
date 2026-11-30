/* =========================================================
   MJ AGENCY — Les pages services

   Une page par chose que nous vendons réellement. Pas de page pour une
   prestation que nous ne faisons pas : nous ne faisons ni achat
   publicitaire ni gestion de réseaux sociaux, et nous préférons le dire
   que le sous-traiter.

   Le déroulé en quatre étapes est le même partout parce que c'est
   réellement le même : Écoute, Conception, Création, Mise en ligne. Ce
   qui change d'une prestation à l'autre, c'est ce qu'on y met.
   ========================================================= */
'use strict';

const ETAPES_BASE = [
  ['Écoute', "Un rendez-vous, chez vous quand c'est possible. On regarde votre activité, vos clients, ce qui marche déjà et ce qui vous manque. À la fin, vous avez un prix ferme et écrit."],
  ['Conception', "On décide ensemble de la structure : quelles pages, dans quel ordre, avec quel message. C'est l'étape où l'on gagne ou perd le référencement, bien avant d'écrire une ligne de code."],
  ['Création', "On dessine et on construit. Vous voyez le site avancer sur une adresse privée, et vous dites ce qui ne va pas pendant qu'il est encore facile de le changer."],
  ['Mise en ligne', "Nom de domaine, hébergement, fiche Google, adresse e-mail. On s'occupe de tout, et on vous montre comment faire vos modifications."]
];

const SERVICES = [
  {
    slug: 'creation-site-vitrine',
    nom: 'Création de site vitrine',
    lienNav: 'Site vitrine',
    titre: "Création de site vitrine sur mesure dans l'Hérault | MJ Agency",
    desc: "Création de site vitrine sur mesure pour commerçants et artisans de l'Hérault. À partir de 690 €, prix annoncé d'avance, le site vous appartient.",
    h1: 'Création de<br>site vitrine',
    intro: "Un site qui dit qui vous êtes, ce que vous faites et pourquoi on devrait vous choisir. Dessiné pour votre activité, pas décalqué d'un modèle.",
    offre: 'vitrine',
    villes: ['creation-site-internet-sete', 'creation-site-internet-frontignan-bassin-de-thau', 'agence-web-montpellier'],
    pourQui: [
      "Vous n'avez rien en ligne, ou une page de réseau social qui ne suffit plus.",
      "Vous avez un site qui date et qui vous gêne plus qu'il ne vous sert.",
      "Vous voulez enfin apparaître quand quelqu'un cherche votre métier près de chez vous."
    ],
    corps: [
      ["Ce qu'est vraiment un site vitrine",
       "Un site vitrine n'est pas une plaquette en ligne. C'est l'endroit où quelqu'un qui hésite se décide. Il arrive souvent par une recherche, il reste quelques dizaines de secondes, et il cherche trois choses : est-ce que vous faites ce dont j'ai besoin, est-ce que vous êtes sérieux, et comment je vous joins. Tout le reste est du décor."],
      ["Pourquoi sur mesure plutôt qu'un modèle",
       "Un modèle vous impose sa structure, et sa structure a été pensée pour personne. On finit par tordre son activité pour la faire rentrer dans des cases prévues pour un autre métier. Nous partons de l'inverse : vos prestations, vos communes, vos clients, et la structure qui en découle. C'est aussi ce qui fait la différence en référencement, parce que Google lit la structure avant de lire le style."],
      ["La vitesse n'est pas un détail technique",
       "Nos sites sont statiques : il n'y a pas de base de données à interroger ni de système à faire tourner à chaque visite. Concrètement, la page s'affiche en moins de deux secondes sur un téléphone avec une connexion moyenne. Ce n'est pas un luxe d'ingénieur : c'est ce qui fait qu'un visiteur attend au lieu de partir."]
    ],
    inclusTitre: "Ce qui est compris",
    faq: [
      ["Combien de pages faut-il&nbsp;?",
       "Cinq à huit dans la plupart des cas : une page d'accueil, une par prestation importante, une par commune que vous voulez travailler, une page à propos et un contact. Moins, et vous vous privez de référencement ; beaucoup plus, et on dilue le message."],
      ["Qui écrit les textes&nbsp;?",
       "Nous, à partir d'un entretien avec vous. Vous parlez de votre métier mieux que personne, mais l'écrire est un autre travail. Vous relisez et vous corrigez autant de fois qu'il faut."],
      ["Et si je n'ai pas de photos&nbsp;?",
       "On fait avec ce que vous avez, et on vous dit honnêtement ce qui manque. Des photos prises au téléphone dans de bonnes conditions valent mieux que des images d'illustration achetées, qui se repèrent immédiatement."],
      ["Le site m'appartient-il&nbsp;?",
       "Entièrement. Les fichiers, le nom de domaine et tous les accès sont à vous. Vous pouvez partir avec et confier la suite à qui vous voulez, sans nous demander la permission."],
      ["Combien de temps&nbsp;?",
       "Trois à quatre semaines à partir du moment où nous avons vos textes et vos photos. C'est souvent vous qui fixez le rythme, pas nous."]
    ]
  },

  {
    slug: 'creation-boutique-en-ligne',
    nom: 'Création de boutique en ligne',
    lienNav: 'Boutique en ligne',
    titre: "Création de boutique en ligne sur mesure dans l'Hérault | MJ Agency",
    desc: "Création de boutique en ligne sur mesure : producteurs, cavistes, commerçants. À partir de 2 990 €, aucune commission sur vos ventes, la boutique vous appartient.",
    h1: 'Création de<br>boutique en ligne',
    intro: "Vendre en ligne sans qu'une plateforme prenne sa part sur chaque commande. La boutique est à vous, et ce que vous vendez l'est aussi.",
    offre: 'boutique',
    villes: ['creation-site-internet-meze', 'creation-site-internet-beziers', 'creation-site-internet-pezenas'],
    pourQui: [
      "Vous expédiez déjà, mais par téléphone et par mail, et cela vous prend du temps.",
      "Vous vendez sur une place de marché qui prélève une commission sur chaque vente.",
      "Vous voulez un deuxième canal qui travaille le soir et le week-end."
    ],
    corps: [
      ["La commission est le vrai sujet",
       "Une place de marché prend sa part sur chaque commande, chaque mois, indéfiniment. Faites le calcul sur un an de ventes : dans la plupart des cas que nous rencontrons, le montant dépasse largement le prix d'une boutique qui vous appartiendrait. La différence, c'est qu'une boutique s'achète une fois et que la commission se paie toujours."],
      ["Ce qu'on construit autour de votre façon d'expédier",
       "Une boutique de producteur n'a rien à voir avec une boutique de créateur. Fenêtres d'expédition, emballage isotherme, retrait sur place, jours de livraison, pointe de décembre : ce sont ces contraintes-là qui dessinent la boutique, pas l'inverse. Nous commençons par les comprendre."],
      ["Les pièces uniques, un cas à part",
       "Antiquaires, ateliers d'art, créateurs : quand chaque pièce est différente, le catalogue classique ne fonctionne pas. Il faut une fiche par pièce, de vraies photos et une description honnête. C'est plus de travail au départ, et c'est ce qui fait qu'une pièce se vend à quelqu'un qui ne l'a jamais vue."]
    ],
    inclusTitre: "Ce qui est compris",
    faq: [
      ["Prenez-vous une commission sur mes ventes&nbsp;?",
       "Aucune. La boutique vous appartient. Il reste les frais du prestataire de paiement, qui sont les mêmes pour tout le monde et que vous payez directement."],
      ["Puis-je gérer mes produits moi-même&nbsp;?",
       "Oui, et nous vous formons à la prise en main, chez vous. Ajouter un produit, changer un prix, mettre en rupture : ce sont des gestes simples."],
      ["Mon gros mois est décembre, le site tiendra-t-il&nbsp;?",
       "C'est un point que nous testons avant la mise en ligne. Le site est statique et diffusé par un réseau mondial : il encaisse une pointe de trafic sans ralentir."],
      ["Et la livraison&nbsp;?",
       "Nous configurons vos zones, vos tarifs et vos délais réels. Si vous ne livrez que dans l'Hérault le mardi, la boutique le dit et ne prend pas de commande impossible."],
      ["Combien de temps&nbsp;?",
       "Six à huit semaines, le catalogue étant généralement l'étape la plus longue — c'est lui qui demande vos photos et vos textes."]
    ]
  },

  {
    slug: 'refonte-site-internet',
    nom: 'Refonte de site internet',
    lienNav: 'Refonte',
    titre: "Refonte de site internet dans l'Hérault | MJ Agency",
    desc: "Refonte de site internet : site plus rapide, lisible sur mobile, sans perdre vos positions acquises. Redirections comprises. Studio sétois, prix annoncé d'avance.",
    h1: 'Refonte de<br>site internet',
    intro: "Votre site existe, il a vieilli, et il vous gêne. On le reprend sans jeter ce qu'il a mis des années à gagner.",
    offre: 'vitrine',
    villes: ['agence-web-montpellier', 'creation-site-internet-sete', 'creation-site-internet-saint-jean-de-vedas'],
    pourQui: [
      "Votre site est lent, surtout sur téléphone, et vous le savez.",
      "Il ne ressemble plus à ce que vous êtes devenu.",
      "Vous ne pouvez rien y modifier sans rappeler quelqu'un."
    ],
    corps: [
      ["Ce qu'une refonte mal faite détruit",
       "Un site qui existe depuis des années a accumulé quelque chose d'invisible et de précieux : des adresses connues de Google, des liens pointant vers lui, un historique. Refaire le site en changeant toutes les adresses sans redirections, c'est repartir de zéro — et beaucoup de refontes font exactement cela. La chute de trafic arrive deux mois plus tard, quand plus personne ne fait le lien."],
      ["Comment nous procédons",
       "On relève d'abord toutes les adresses existantes et celles qui reçoivent du trafic. Chaque ancienne adresse reçoit une redirection permanente vers sa nouvelle équivalente. Les contenus qui fonctionnaient sont repris et améliorés, pas jetés. Ce travail est invisible et c'est le plus important de la refonte."],
      ["Ce qui change vraiment pour vos visiteurs",
       "La vitesse d'abord, surtout sur mobile où se fait l'essentiel des visites. La lisibilité ensuite : beaucoup de sites anciens ont un texte trop petit et trop pâle, que leurs propriétaires ne voient plus. Et la capacité à vous joindre, qui est souvent reléguée au bas d'une page de contact alors qu'elle devrait être visible partout."]
    ],
    inclusTitre: "Ce qui est compris",
    faq: [
      ["Vais-je perdre mon référencement&nbsp;?",
       "Pas si les redirections sont faites. C'est précisément le travail que beaucoup de refontes négligent, et c'est celui par lequel nous commençons."],
      ["Peut-on garder mon nom de domaine&nbsp;?",
       "Oui, toujours. Il est à vous, et il porte votre notoriété. On le garde et on le pointe vers le nouveau site."],
      ["Et mes contenus actuels&nbsp;?",
       "On récupère tout ce qui mérite de l'être, on réécrit ce qui a vieilli, on supprime ce qui ne sert plus. Vous validez chaque décision."],
      ["Combien de temps le site sera-t-il coupé&nbsp;?",
       "Pas une minute. Le nouveau site est construit en parallèle sur une adresse privée, et la bascule se fait quand tout est prêt."],
      ["Est-ce moins cher qu'un site neuf&nbsp;?",
       "Pas forcément : le travail de reprise et de redirection a un coût. Mais vous gardez l'acquis, ce qui rapporte beaucoup plus que l'économie que vous feriez en repartant de zéro."]
    ]
  },

  {
    slug: 'referencement-local',
    nom: 'Référencement local',
    lienNav: 'Référencement local',
    titre: "Référencement local dans l'Hérault | MJ Agency",
    desc: "Référencement local : sortir sur les recherches de votre métier dans votre commune. Structure, contenus, fiche Google. Studio sétois, suivi mensuel possible.",
    h1: 'Référencement<br>local',
    intro: "Sortir quand quelqu'un tape votre métier suivi du nom de votre commune. C'est la recherche qui amène des clients, pas celle qui flatte.",
    offre: 'vitrine',
    villes: ['creation-site-internet-frontignan-bassin-de-thau', 'creation-site-internet-lunel', 'creation-site-internet-beziers'],
    pourQui: [
      "On vous trouve si l'on connaît déjà votre nom, et pas autrement.",
      "Vous êtes derrière des concurrents que vous jugez moins sérieux que vous.",
      "Vous desservez plusieurs communes mais n'apparaissez que dans une."
    ],
    corps: [
      ["La seule recherche qui compte",
       "Être premier sur « agence web » n'intéresse personne ; être premier sur « couvreur Frontignan » change une entreprise. Le référencement local, c'est travailler les recherches qui contiennent une intention d'achat et un lieu. Elles sont moins nombreuses, beaucoup moins disputées, et ce sont elles qui font sonner le téléphone."],
      ["Une page par commune, réellement écrite",
       "C'est le levier le plus efficace et le plus mal utilisé. Une page par commune que vous desservez vraiment, avec un contenu propre à chacune : le tissu économique local, les communes voisines, ce que vous y faites. Une page dupliquée dont on ne change que le nom de la ville est détectée et déclassée — Google appelle cela une page satellite, et il les sanctionne."],
      ["La fiche Google pèse souvent plus que le site",
       "Sur une recherche locale depuis un téléphone, l'encadré qui apparaît avant les résultats vient de Google Business Profile, pas de votre site. Une fiche complète, avec les bonnes catégories, des photos récentes et des avis, pèse souvent plus lourd que trois mois de travail sur le site. Nous la mettons en place et nous vous montrons comment l'entretenir."],
      ["Ce que nous ne faisons pas",
       "Nous n'achetons pas de liens, nous ne promettons pas de position, et nous ne faisons pas d'achat publicitaire. Si quelqu'un vous garantit la première place sur une recherche disputée, il vous vend quelque chose qu'il ne contrôle pas."]
    ],
    inclusTitre: "Ce que couvre la prestation",
    faq: [
      ["En combien de temps voit-on un effet&nbsp;?",
       "Quelques semaines pour les appels venus de la fiche Google, trois à six mois pour le référencement du site lui-même. Quiconque vous annonce des résultats en quinze jours vous ment."],
      ["Garantissez-vous la première place&nbsp;?",
       "Non, et personne ne le peut honnêtement. Nous garantissons le travail : structure, vitesse, contenus réellement écrits, fiche tenue. C'est ce qui produit les positions."],
      ["Faut-il un suivi mensuel&nbsp;?",
       "Pas obligatoirement. Un site bien construit travaille seul. Le suivi mensuel sert à ajouter des contenus, entretenir la fiche et surveiller les positions — utile quand la concurrence est active."],
      ["Combien de communes puis-je travailler&nbsp;?",
       "Autant que vous en desservez réellement. Le critère n'est pas le nombre mais l'honnêteté : si vous n'y allez pas, la page ne tiendra pas."]
    ]
  },

  {
    slug: 'fiche-google-business',
    nom: 'Fiche Google Business',
    lienNav: 'Fiche Google',
    titre: "Fiche Google Business Profile — création et optimisation | MJ Agency",
    desc: "Création et optimisation de votre fiche Google Business Profile dans l'Hérault : catégories, photos, horaires, avis. Studio sétois, accompagnement sur place.",
    h1: 'Votre fiche<br>Google Business',
    intro: "C'est l'encadré qui apparaît avant tous les résultats quand on cherche un commerce près de chez soi. C'est souvent gratuit, souvent mal rempli, et décisif.",
    offre: 'essentiel',
    villes: ['creation-site-internet-sete', 'creation-site-internet-balaruc-les-bains', 'creation-site-internet-perols'],
    pourQui: [
      "Vous n'avez pas de fiche, ou vous n'en avez jamais pris le contrôle.",
      "Vos horaires affichés sur Google sont faux et vous ne savez pas les changer.",
      "Vous avez peu d'avis et vous ne savez pas comment en demander."
    ],
    corps: [
      ["Pourquoi elle compte autant",
       "Quand quelqu'un cherche un commerce ou un artisan depuis son téléphone, Google affiche d'abord une carte et trois établissements. Cet encadré capte une grande partie des clics, avant même le premier résultat classique. Y figurer est souvent plus rentable que de gagner trois places dans les résultats en dessous."],
      ["Les erreurs qui coûtent le plus",
       "Des horaires faux, en premier lieu : un client qui se déplace pour trouver porte close ne revient pas, et il le dit. Ensuite, une catégorie principale mal choisie, qui vous fait sortir sur les mauvaises recherches. Enfin, l'absence de photos récentes : une fiche sans photo inspire la même confiance qu'une boutique aux vitres sales."],
      ["Les avis, honnêtement",
       "Les avis pèsent, et il n'existe qu'une façon correcte d'en obtenir : les demander à de vrais clients satisfaits, au bon moment. Acheter des avis est une pratique commerciale trompeuse, sanctionnée par le code de la consommation, et Google les supprime. Nous proposons une carte NFC posée près de la caisse : le client approche son téléphone, l'avis s'ouvre. C'est simple et c'est légal."]
    ],
    inclusTitre: "Ce que couvre la prestation",
    faq: [
      ["Est-ce payant chez Google&nbsp;?",
       "Non, la fiche est gratuite. Ce que nous facturons, c'est le temps de la créer ou de la revendiquer correctement, de choisir les bonnes catégories et de vous former à l'entretenir."],
      ["Je n'ai pas accès à ma fiche, que faire&nbsp;?",
       "C'est fréquent quand la fiche a été créée automatiquement ou par un ancien prestataire. La procédure de revendication prend un peu de temps mais aboutit presque toujours. Nous la menons pour vous."],
      ["Puis-je supprimer un avis négatif&nbsp;?",
       "Seulement s'il enfreint les règles de Google, et c'est rare. La meilleure réponse à un avis négatif reste une réponse publique, calme et factuelle — elle est souvent lue plus attentivement que l'avis lui-même."],
      ["La carte NFC d'avis, comment ça marche&nbsp;?",
       "Vous la posez près de la caisse. Le client approche son téléphone, la page d'avis s'ouvre directement. Pas d'application, pas de recherche à faire : c'est la friction en moins qui transforme une bonne journée en avis écrit."]
    ]
  },

  {
    slug: 'identite-de-marque',
    nom: 'Identité de marque',
    lienNav: 'Identité de marque',
    titre: "Création d'identité de marque et de logo dans l'Hérault | MJ Agency",
    desc: "Création d'identité de marque : logo, palette, typographies et règles d'usage. À partir de 790 €. Studio sétois, travail sur mesure.",
    h1: 'Identité<br>de marque',
    intro: "Un logo ne suffit pas. Ce qui fait qu'on vous reconnaît, c'est que tout se ressemble : l'enseigne, le site, la carte, le camion, la page Instagram.",
    offre: null,
    optionCle: 'identite',
    villes: ['creation-site-internet-pezenas', 'creation-site-internet-sete', 'agence-web-montpellier'],
    pourQui: [
      "Vous créez votre activité et vous partez de zéro.",
      "Votre logo a été fait il y a longtemps, vite, et il vous gêne.",
      "Chaque support a sa version, ses couleurs, sa police, et rien ne va ensemble."
    ],
    corps: [
      ["Ce qu'on achète vraiment",
       "On ne commande pas un logo, on commande une cohérence. Un logo seul, livré en deux fichiers, se dégrade en six mois : quelqu'un le recolore pour un flyer, quelqu'un d'autre change la police sur un panneau, et la marque se dilue sans que personne ne l'ait décidé. Ce qui tient, c'est un ensemble de règles assez simples pour être suivies."],
      ["Comment nous travaillons",
       "On part de votre métier et de vos clients, pas d'une tendance. Une boucherie, un couvreur et un institut de beauté n'ont pas les mêmes codes, et les copier d'un secteur à l'autre se voit tout de suite. On propose des directions, vous choisissez, on affine."],
      ["Ce que vous recevez",
       "Le logo dans tous les formats utiles, y compris vectoriels, utilisables par un imprimeur comme par un enseigniste. La palette avec les références exactes. Les typographies et leurs règles. Et un document court qui dit comment s'en servir, pour que la personne qui fera votre prochain flyer n'ait pas à deviner."]
    ],
    inclusTitre: "Ce que vous recevez",
    faq: [
      ["Puis-je prendre l'identité sans le site&nbsp;?",
       "Oui, les deux sont indépendants. Beaucoup de clients commencent par l'identité et font le site plus tard."],
      ["Combien de propositions&nbsp;?",
       "Trois directions distinctes, puis des allers-retours sur celle que vous choisissez. On ne vous noie pas sous vingt variantes : trois directions bien différentes forcent une vraie décision."],
      ["Les fichiers m'appartiennent-ils&nbsp;?",
       "Oui, entièrement, dans tous les formats, avec la cession des droits. Vous pouvez les confier à n'importe quel imprimeur ou prestataire."],
      ["Combien de temps&nbsp;?",
       "Deux à trois semaines en général, selon le nombre d'allers-retours."]
    ]
  }
];

module.exports = { SERVICES, ETAPES_BASE };
