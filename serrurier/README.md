# Atelier Farrieux — serrurerie & métallerie

Page d'accueil de l'Atelier Farrieux, serrurier et métallier artisan : dépannage, serrures,
blindage, et métallerie sur mesure (portails, garde-corps, grilles, escaliers), appuyés sur plus de
30 ans de métier et plus de 500 chantiers. HTML / CSS / JS purs, sans build pour
servir le site. Elle est servie sur `/serrurier/` (`cleanUrls` est déjà actif dans `vercel.json`).

```
serrurier/
  index.html                 → page d'accueil
  realisations.html          → portfolio des chantiers (filtres, fiche détaillée)
  assets/css/style.css       → design system (variables en tête de fichier)
  assets/js/app.js           → intro, Hero pilotée au défilement, feuilles empilées, interactions
  assets/js/cylindre.min.js  → le cylindre 3D (Three.js assemblé, ~150 Ko gzip)
  assets/js/vendor/          → GSAP 3.15 + ScrollTrigger + Flip, Lenis 1.3 (fichiers officiels, non modifiés)
  assets/src/cylindre.js     → source lisible du cylindre
  assets/fonts/              → Cormorant Garamond + Manrope, auto-hébergées (SIL OFL, licences incluses)
  build-3d.js                → régénère cylindre.min.js
```

## ⚠️ Données encore à fournir avant mise en ligne

Confirmé par le client : le **nom** (Atelier Farrieux), les deux métiers (**serrurerie /
dépannage** et **métallerie**), **plus de 30 ans de métier** et **plus de 500 chantiers**.

Tout le reste est encore un exemple, et la page porte `<meta name="robots" content="noindex">`
tant que ce n'est pas remplacé :

| Donnée | Valeur d'exemple | Où |
|---|---|---|
| Téléphone | 04 65 71 20 40 (`+33465712040`), numéro fictif | tous les `tel:`, la FAB, le JSON-LD |
| Email | contact@atelier-farrieux.fr | `index.html`, `app.js` (formulaire) |
| Adresse, ville | 14 rue des Serruriers, 34200 Sète | Hero, contact, pied de page, JSON-LD |
| Zone d'intervention | Sète, Bassin de Thau, Montpellier | liste des villes du pied de page |
| Note Google | 4,9 / 214 avis | Hero, section Avis |
| **Avis clients** | six avis rédigés pour la maquette | section Avis — **à remplacer par de vrais avis**, jamais publiés tels quels |
| Prix « dès » serrurerie | 89 € à 1 290 € | section Serrurerie |
| Prix « dès » métallerie | 250 €/ml à 3 500 € | section Métallerie |
| Délais, garantie | 30 min, 2 ans | Engagements, zone |
| SIRET | à compléter | pied de page |

Une fois remplacées : retirer `noindex`, et ajouter un `aggregateRating` au JSON-LD seulement
avec la vraie note Google.

## La direction

Sapin `#183630` domine (Hero, feuilles fortes, pied de page), Pierre `#E3DAC9` respire, Or sablé
`#E5C690` n'est qu'un accent : filets, chiffres, appels — jamais en aplat, et jamais en texte sur
la pierre (contraste insuffisant). Titres en Cormorant Garamond, texte en Manrope, petites
capitales espacées, parfois verticales comme les codes couleur de la charte.

Les sections sont des **feuilles** aux coins arrondis d'un seul côté : chacune reste collée en bas
de l'écran pendant que la suivante glisse par-dessus, recule et s'assombrit. Les boutons sont
arrondis d'un seul côté eux aussi, comme une tête de clé. La navigation est un **rail vertical**
au bureau (le fût du monogramme), avec sept goupilles qui montent à mesure qu'on avance.

## La mécanique, section par section

- **Intro** — le monogramme (colonne percée d'une entrée de clé) se dessine trait par trait, le
  compteur passe de 00 à 05 goupilles, puis le monogramme rejoint sa place dans la Hero.
- **Hero** — un cylindre européen de démonstration, corps en verre, goupilles en laiton. La Hero
  reste épinglée : la clé entre, et chaque goupille suit **réellement** le profil des dents (la
  hauteur est calculée à chaque image depuis la géométrie de la clé). Le compteur passe à 5/5, un
  filet d'or marque la ligne de coupe, la clé tourne d'un quart de tour, le panneton tourne, le pêne
  recule. Puis la page s'ouvre en deux battants : « Ouvert, sans casse. »
- **Engagements** — quatre casiers verrouillés : l'entrée de clé tourne, les deux battants
  s'écartent, le chiffre roule comme un compteur mécanique.
- **Atelier** — le manifeste (dépanner au quotidien, bien faire par métier) s'allume mot à mot ;
  les compteurs roulent jusqu'à +30 ans et +500 chantiers ; à côté, une carte « Voyez ce que
  l'atelier sait faire » mène aux réalisations.
- **Serrurerie & dépannage** — six colonnes décalées comme des goupilles ; au défilement elles s'alignent sur
  une ligne de coupe dorée qui traverse les prix. Survol (ou toucher) : la colonne s'ouvre.
- **Métallerie** — une planche technique (élévation d'un portillon ferronné, dont les volutes
  reprennent celles du monogramme) se dessine au défilement ; à côté, six ouvrages avec prix « dès »,
  chacun « soudé » d'un trait d'or à son apparition. Fond plus sombre, comme la forge.
- **Méthode** — un engrenage à cliquet avance d'un cran par étape, le pignon suit au bon rapport.
- **Avis** — note qui roule, étoiles qui se remplissent, deux colonnes d'avis en parallaxe inverse.
- **Réalisations (appel)** — deux bandes de mots en contour qui se croisent au défilement
  (portails, garde-corps, escaliers…) et un très grand bouton « Voir les réalisations ». Le
  portfolio est aussi rappelé dans la Hero, en pastille dorée dans le rail et dans la barre
  mobile : c'est là que le visiteur voit ce que l'artisan propose.
- **Zone d'intervention** — plus de section : les villes sont listées en petit dans le pied de
  page (elles alimentent aussi le champ Ville du formulaire).
- **Contact** — numéro géant, formulaire de devis.

Toujours visibles : le **bouton d'appel flottant** en or (« Intervention rapide » + numéro), et un
CTA d'action à la fin de chaque section.

## Page Réalisations

`realisations.html` reprend le rail, la barre, le menu, la FAB et le pied de page de l'accueil
(dont les liens pointent vers `index.html#…`).

- **En-tête** — trois planches empilées en éventail qui se tracent puis s'écartent au défilement,
  compteurs +500 chantiers / +30 ans / 2 métiers.
- **Grille** — dix chantiers en cartes de tailles alternées ; chaque carte monte et son dessin
  se trace à l'apparition. Filtres Tous / Métallerie / Serrurerie animés avec GSAP Flip ; les
  cartes restantes reprennent le rythme de la grille.
- **Fiche** — un clic ouvre une fiche (`<dialog>`) : grand dessin, description, caractéristiques,
  CTA devis, précédent/suivant (flèches du clavier aussi), Échap pour fermer.
- **Photos** — une carte qui a des photos les montre à la place du dessin (la première en
  couverture, un badge « N photos »), et sa fiche devient une galerie.

### Mettre ses propres photos

Deux façons, selon l'endroit :

1. **Sur le site en ligne (Vercel)** — déposer les fichiers dans `assets/img/chantiers/` et les
   déclarer sur la carte : `data-photos="assets/img/chantiers/a.jpg|assets/img/chantiers/b.jpg"`
   (mode d'emploi dans `assets/img/chantiers/LISEZMOI.md`). Les dix chantiers d'origine sont des
   exemples : les remplacer, ou en ajouter en copiant une carte.
2. **Dans l'aperçu claude.ai** — un **espace photos** apparaît sur la page Réalisations pour les
   personnes qui peuvent modifier l'aperçu (et pour elles seules) : « Ajouter un chantier »
   (titre, ville, année, métier, description, photos par glisser-déposer), « Photos » sur chaque
   carte pour modifier, changer la couverture ou retirer une photo, et « Retirer ce chantier »
   (un exemple retiré peut être réaffiché). Les photos sont réduites à 2 000 px en JPEG avant
   l'envoi. Les chantiers sont des documents `chantiers/<id>` (capacité `db`, écriture réservée
   aux éditeurs), les photos des fichiers de l'aperçu (capacité `assets`). Le code est le même
   que celui du site : sans ces capacités, il ne fait simplement rien.

   Dans cet aperçu, seule la page principale reçoit ces capacités : la copie publiée sur
   claude.ai range donc la vue Réalisations dans un `<template>` de la page d'accueil et
   l'affiche à l'adresse `#realisations`. Le site en ligne, lui, garde ses deux pages.


## Mobile d'abord

La FAB occupe toute la largeur sous le pouce ; la barre du haut et son petit logo restent affichés pendant tout le défilement ; la Hero met le cylindre au-dessus du titre, le
compteur de goupilles dans le coin ; les colonnes de services deviennent un accordéon ; les avis
défilent horizontalement. Le rendu 3D est plafonné (densité de pixels, pas d'anticrénelage sur
petit écran) et s'arrête dès que la Hero est passée.

## Le formulaire

Il n'y a pas encore de serveur pour ce client : le formulaire valide nom et téléphone, puis ouvre
la messagerie du visiteur avec la demande pré-remplie (`mailto:`). Pour un envoi direct, le
brancher sur une fonction comme `api/contact.js` du site de l'agence.

## Accessibilité et repli

- `prefers-reduced-motion` : pas d'intro, pas d'épinglage ni de feuilles collantes, cylindre
  affiché clé engagée, tous les contenus visibles d'emblée.
- Sans WebGL : le monogramme remplace le cylindre. Sans GSAP : la page reste complète.
- axe-core : **0 violation**, au bureau avec animations et au téléphone en mouvement réduit.

## Régénérer le cylindre 3D

Three.js n'est plus distribué minifié ; on l'assemble avec seulement ce que le cylindre utilise :

```bash
npm i --no-save esbuild three@0.187.0
node serrurier/build-3d.js
```

## Images

Aucune photo : le réseau de développement n'avait pas accès à Unsplash/Pexels, et le brief les
voulait « uniquement si nécessaire ». Tout est dessiné (3D, SVG, typographie), ce qui garde la
page légère. Les vraies photos de l'atelier trouveront naturellement leur place dans la section
Atelier, à côté de la planche technique.

## Reste à faire

- Remplacer les données d'exemple (tableau ci-dessus).
- Pages À propos, Serrurerie, Métallerie, Contact : la navigation pointe pour l'instant vers les
  sections de l'accueil.
- Photos de chantiers de métallerie : elles prendront place à côté de la planche du portillon.
- Brancher le formulaire sur un envoi serveur.
