# Maison Nacre — Sète

Site de l'atelier de prothésie ongulaire **Maison Nacre**, centre-ville de Sète (34200).
HTML / CSS / JS purs, sans étape de build. Les bibliothèques et les polices sont
hébergées dans le dossier, aucun CDN.

```
maison-nacre/
  index.html              → accueil (première page livrée)
  assets/css/style.css    → charte : couleurs, typographies, grille, composants
  assets/js/app.js        → défilement, animations, nuancier, carte, lookbook, curseur…
  assets/js/scene.js      → la 3D : l'ongle, la goutte de l'intro, le « studio » de rendu
  assets/js/teintes.js    → la liste des vernis, partagée par tout le site
  assets/vendor/          → GSAP 3.15 (+ ScrollTrigger, SplitText), Lenis 1.3, Three.js r187
  assets/fonts/           → Instrument Serif, Manrope, JetBrains Mono (SIL OFL, licences incluses)
```

En production, la page répond sur `/maison-nacre` (`cleanUrls` est actif dans `vercel.json`).
Pour la regarder en local, il faut la servir en http (les modules ES ne se chargent pas
depuis `file://`) : `npx serve .` à la racine du dépôt, puis `/maison-nacre/`.

## La direction

« Laboratoire de beauté éditorial » : un magazine de mode croisé avec un atelier de
joaillerie. Blanc lait, nacre rosée, encre, bordeaux vernis ; le chrome ne sert qu'aux
reflets et aux liserés. Titres en Instrument Serif très grands (le titre du hero monte à
17,5 vw et déborde), texte en Manrope, détails techniques en JetBrains Mono, comme une
fiche de labo : « N°03 — DURÉE 1 H 30 — TIENT 3 SEM. ». Grille de 12 colonnes, marges de
6 vw, numéros de section posés à la verticale dans la marge. Seuls les éléments « ongle »
sont arrondis (forme amande), tout le reste est net.

## La 3D

Tout est calculé dans le navigateur, sans modèle à télécharger :

- **L'ongle** est une surface paramétrique : un contour amande, une section en lentille
  (dessus bombé, bord fin), une légère courbe en C. Matériau physique avec vernis
  (clearcoat) et irisation ; les reflets viennent d'un studio de boîtes à lumière.
- **Le vernissage** : changer de teinte fait passer un pinceau de la cuticule à la pointe
  (shader maison). Le métal et la brillance suivent le pinceau : le chrome n'apparaît que
  là où il est passé.
- **Le nuancier en éventail** (« Nos couleurs disponibles ») : 22 baguettes d'acrylique
  transparent montées sur un anneau chromé, une capsule amande vernie au bout de chacune,
  comme les nuanciers d'atelier. L'éventail se déplie au défilement ; la baguette survolée
  sort du lot et le curseur affiche le nom de la teinte ; au clic, le grand ongle voisin se
  vernit dans cette teinte. La liste de pastilles en dessous en est la version clavier et
  lecteur d'écran (et le repli sans 3D).
- **Au défilement**, l'ongle quitte le hero, passe dans la marge du manifeste, puis se pose
  à côté du nuancier. Il se vernit en chemin : nude, bordeaux, chrome, french, ou la teinte
  choisie par la visiteuse.
- **L'intro** (première visite de la session) : une goutte transparente tombe, se teinte de
  bordeaux, s'écrase, s'étale ; la page apparaît dans une amande qui s'ouvre au centre.
  Ensuite, les arrivées d'une page à l'autre passent par le voile nacré.
- **Les visuels du lookbook et de la carte** sont rendus par le même moteur (quatre
  ongles en éventail sur fond photo), une fois la page chargée, dans un second contexte
  WebGL aussitôt libéré.

Sur téléphone et sur les petites machines, la 3D est allégée (moins de polygones, densité
de pixels plafonnée). Sans WebGL, ou si la visiteuse a demandé moins d'animations, un ongle
dessiné en SVG prend le relais, et les visuels sont dessinés en 2D.

## Ce que la page fait pour la réservation

| Levier | Où |
| --- | --- |
| Rareté : « Plus que 3 créneaux cette semaine » | hero, réservation, barre mobile |
| Preuve sociale : note Google, nombre de clientes, avis | hero, avis, juste avant le CTA final |
| Réciprocité : −10 % sur la première pose, code à copier | section réservation |
| Objections levées : abîme ? tenue ? casse → retouche offerte 7 jours | FAQ courte, protocole |
| Aversion à la perte : « Ne passez plus vos soirées à refaire votre vernis » | carte, CTA final |
| Friction minimale : bouton Réserver collant + WhatsApp sur mobile | partout sur mobile |
| Effet de dotation : la teinte choisie au nuancier est gardée (`localStorage`), affichée au CTA final et passée au lien de réservation (`reservation.html?teinte=bordeaux`) | nuancier → réservation |

## Réglages (en tête de `assets/js/app.js`)

```js
const NACRE = {
  creneauxRestants: 3,       // à mettre à jour chaque semaine (0 masque la mention)
  noteGoogle: '4,9',         // PROVISOIRE
  clientes: '600',           // PROVISOIRE
  codeBienvenue: 'NACRE10',
  whatsapp: '33600000000',
};
```

Les teintes (nom, finition, couleur de la pastille, matière, paillettes) se changent dans
`assets/js/teintes.js`, dans l'ordre de l'éventail : les baguettes, la liste, l'ongle 3D
et les références (01 à 22) suivent. **La liste des 22 teintes est une proposition** : à
remplacer par les références réellement en stock à l'atelier.

## À valider avant mise en ligne

**Ces contenus sont des propositions ou des valeurs d'attente, à remplacer :**

| À remplacer | Où |
| --- | --- |
| Note Google « 4,9/5 » et « 600+ clientes » | `NACRE` dans `app.js` (le HTML est réécrit au chargement) |
| **Les six avis sont des exemples**, marqués « Avis d'exemple » à l'écran. À remplacer par de vrais avis Google, avec l'accord des clientes | section `#avis` et citation de `#reserver` |
| Durées et tenues des prestations (ordres de grandeur, pas des mesures) | `.carte__ligne` : `data-duree`, `data-tenue`, `.carte__info` |
| Parcours, diplôme, certifications de la prothésiste | section `#prothesiste`, liste `.parcours` |
| Portrait : déposer `assets/img/portrait.jpg` (4:5) ; le visuel d'attente disparaît seul | section `#prothesiste` |
| Adresse précise (la page dit « Centre-ville »), téléphone, lien Instagram | pied de page, données structurées |
| Domaine : la page canonique est `mjagency.eu/maison-nacre` tant que `maison-nacre.fr` n'est pas en ligne | `<link rel="canonical">`, JSON-LD |

Les données structurées (`NailSalon`) ne déclarent **pas** de note agrégée : y mettre la
valeur provisoire serait une fausse information envoyée à Google. À ajouter quand la vraie
note sera reprise.

## Les photos

Le lookbook est prêt à recevoir les vraies réalisations : dans `index.html`, renseigner
le `src` de l'image (et ajuster son `alt`). Une image qui a un `src` n'est plus calculée
en 3D. Format conseillé : 4:5, 1200 px de large, WebP ou JPEG.
Pour un salon d'onglerie, **la photo des vraies poses reste l'argument numéro un** : les
rendus 3D posent l'univers en attendant, ils ne remplacent pas le travail réel.

## Les autres pages

La navigation pointe déjà vers les pages prévues : `services.html`, `lookbook.html`,
`tarifs.html`, `a-propos.html`, `faq.html`, `contact.html`, `reservation.html`
(prise de rendez-vous en 3 étapes, qui lira `?teinte=` et le code de bienvenue),
`mentions-legales.html`, `confidentialite.html`. **Elles restent à créer** : tant qu'elles
n'existent pas, ces liens mènent à une 404.

## Régénérer Three.js

`assets/vendor/three.min.js` ne contient que les modules utilisés (liste dans
`assets/vendor/three.entree.js`). Après avoir importé une nouvelle classe dans `scene.js`,
l'ajouter à cette liste puis :

```bash
npm i three@0.187.0 esbuild && npx esbuild maison-nacre/assets/vendor/three.entree.js --bundle --minify --format=esm --legal-comments=inline --outfile=maison-nacre/assets/vendor/three.min.js
```

## Accessibilité et performance

- `prefers-reduced-motion` : ni intro, ni défilement doux, ni 3D, ni boucles ; tout est posé.
- Le curseur personnalisé n'existe que sur souris ; au clavier, le focus est visible en bordeaux.
- Nuancier navigable au clavier (groupe radio, flèches gauche / droite).
- Polices en woff2, préchargées, `font-display: swap`.
- Le rendu de l'ongle s'arrête dès qu'il est sorti de l'écran.
- `?debug` dans l'URL expose `window.nacre.scene` pour régler les poses de l'ongle.
