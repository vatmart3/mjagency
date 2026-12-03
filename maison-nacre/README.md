# Maison Nacre — Sète

Site de l'atelier de prothésie ongulaire **Maison Nacre**, centre-ville de Sète (34200).
HTML / CSS / JS purs, sans étape de build. Les bibliothèques et les polices sont
hébergées dans le dossier, aucun CDN.

```
maison-nacre/
  index.html              → accueil (première page livrée)
  assets/css/style.css    → charte : couleurs, typographies, grille, composants
  assets/js/app.js        → défilement, animations, éventail, carte, bandes d'images, curseur…
  assets/js/scene.js      → la 3D : l'ongle, la goutte de l'intro, le « studio » de rendu
  assets/js/teintes.js    → la liste des vernis, partagée par tout le site
  assets/vendor/          → GSAP 3.15 (+ ScrollTrigger, SplitText), Lenis 1.3, Three.js r187
  assets/fonts/           → Jost, Manrope, JetBrains Mono (SIL OFL, licences incluses)
```

En production, la page répond sur `/maison-nacre` (`cleanUrls` est actif dans `vercel.json`).
Pour la regarder en local, il faut la servir en http (les modules ES ne se chargent pas
depuis `file://`) : `npx serve .` à la racine du dépôt, puis `/maison-nacre/`.

## La direction

« Laboratoire de beauté éditorial » : un magazine de mode croisé avec un atelier de
joaillerie. Blanc lait, nacre rosée, encre, bordeaux vernis ; le chrome ne sert qu'aux
reflets et aux liserés. Titres en Jost léger, une géométrique de la famille du Futura, celle
des maisons de mode et de beauté (le titre du hero monte à 9,4 vw), texte en Manrope, détails techniques en JetBrains Mono, comme une
fiche de labo : « N°03 — DURÉE 1 H 30 — TIENT 3 SEM. ». Grille de 12 colonnes, marges de
6 vw, numéros de section posés à la verticale dans la marge. Seuls les éléments « ongle »
sont arrondis (forme amande), tout le reste est net.

Pas de « mot en italique coloré » dans les titres : ce procédé, devenu la signature des
sites générés à la chaîne, a été écarté. Les titres restent à l'encre, l'emphase vient de
la composition (tailles, retraits, débords). Les balises `em` du HTML sont neutralisées
dans les titres et les citations.

## La 3D

Tout est calculé dans le navigateur, sans modèle à télécharger :

- **Le nuancier en éventail** est la pièce maîtresse : 22 baguettes d'acrylique
  transparent montées sur un anneau chromé, une capsule ovale vernie au bout de chacune,
  comme les nuanciers d'atelier. Chaque capsule est une surface calculée (dessus bombé, bord
  fin), avec un matériau physique : vernis (clearcoat), irisation, chrome, paillettes ; les
  reflets viennent d'un studio de boîtes à lumière.
- **Son voyage** : à l'arrivée, l'éventail se déplie à droite du titre du hero, baguette
  après baguette. Sur ordinateur, il se referme dans la marge de droite pendant le
  manifeste, puis se rouvre en se posant dans « Nos couleurs disponibles ». Tant qu'il
  voyage, il reste fixe à l'écran et ne passe jamais sur le texte : titre à gauche,
  éventail à droite, à chaque étape. Sur téléphone, où le texte prend toute la largeur, il
  reste dans ses emplacements, défile avec la page et se déplie en arrivant sur les couleurs.
- **Le choix d'une teinte** : un clic ou un toucher sur une capsule la choisit (la capsule
  sort légèrement de l'éventail). Pas d'animation au survol. La liste de pastilles sous
  l'éventail en est la version clavier et lecteur d'écran, et le repli sans 3D.
- **L'intro** (première visite de la session) : une goutte transparente tombe, se teinte de
  bordeaux, s'écrase, s'étale ; la page apparaît dans une amande qui s'ouvre au centre.
  Ensuite, les arrivées d'une page à l'autre passent par le voile nacré.
- **Les visuels des prestations** (bandes d'images qui défilent, aperçu au survol de la
  carte) sont rendus par le même moteur, une fois la page chargée, dans un second contexte
  WebGL aussitôt libéré. Ce sont des **visuels provisoires**, marqués comme tels.

Sur téléphone et sur les petites machines, la 3D est allégée (moins de polygones, densité
de pixels plafonnée). Sans WebGL, ou si la visiteuse a demandé moins d'animations, l'éventail
laisse la place à la liste des couleurs, et les visuels sont dessinés en 2D.

## Ce que la page fait pour la réservation

| Levier | Où |
| --- | --- |
| Rareté : « Plus que 3 créneaux cette semaine » | hero, réservation, barre mobile |
| Preuve sociale : note Google, nombre de clientes, avis | hero, avis, juste avant le CTA final |
| Réciprocité : −10 % sur la première pose, code à copier | section réservation |
| Objections levées : abîme ? tenue ? casse → retouche offerte 7 jours | FAQ courte |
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
`assets/js/teintes.js`, dans l'ordre de l'éventail : les baguettes, la liste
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

La bande « Nos prestations en images » est construite à partir de la carte : pour
remplacer un visuel provisoire par une vraie photo, ajouter `data-photo="assets/img/…"` sur
la ligne de la carte correspondante (`.carte__ligne`). Format conseillé : 4:5, 1200 px de
large, WebP ou JPEG. Le nom, la durée et le prix de la vignette viennent de la même ligne.
Pour un salon d'onglerie, **la photo des vraies poses reste l'argument numéro un** : les
rendus 3D posent l'univers en attendant, ils ne remplacent pas le travail réel.

## La prise de rendez-vous

Chaque bouton « Réserver » rejoue la goutte de l'intro, puis ouvre la prise de
rendez-vous par-dessus l'accueil (adresse `#reservation`, « Fermer » ou Échap pour
revenir). La même page existe seule, `reservation.html`, pour les liens directs
(bio Instagram, fiche Google). Les deux utilisent `assets/js/reservation.js`.

1. **Prestation** : une ou plusieurs, options french et nail art (par ongle), teinte
   préremplie depuis le nuancier. Récapitulatif avec durée et prix en direct.
2. **Créneau** : 5 semaines à l'avance, du mardi au samedi, 9h30 – 19h, un départ tous
   les quarts d'heure, jamais à moins de 2 h. Les créneaux tiennent compte de la durée
   totale et des rendez-vous déjà pris : **une cliente à la fois**, deux rendez-vous ne
   se chevauchent jamais. Jour complet ou fermé grisé, « prochain créneau libre » proposé.
3. **Coordonnées** : prénom, nom, téléphone (vérifié), e-mail, un mot pour l'atelier,
   première visite (−10 % avec le code de bienvenue), consentement.
4. **Confirmation** : récapitulatif, fichier agenda (.ics, rappel 2 h avant), message
   WhatsApp prérempli pour l'atelier.

Horaires, durées, pas des créneaux et délai : `assets/js/prestations.js`.

### Où vont les rendez-vous

Le stockage est interchangeable (`creerStockage` dans `reservation.js`) :

| Mode | Quand | Ce qui se passe |
| --- | --- | --- |
| **en ligne** | page publiée sur claude.ai | rendez-vous enregistrés dans la base de la page ; un créneau pris disparaît pour tout le monde ; la propriétaire voit un **espace atelier** (liste, téléphone, annulation). Les coordonnées des clientes ne sont lisibles que par elle. Seuls la propriétaire et les personnes ayant l'accès « Contributeur » peuvent réserver : c'est un **prototype à tester**, pas le canal des vraies clientes. |
| **api** | vrai site, quand `api` est renseigné dans la config | `GET {api}/creneaux` → `[{jour, debut, fin}]` ; `POST {api}/reservations` → `201 {id}` ou `409` si le créneau vient d'être pris. |
| **démo** | sinon | rendez-vous gardés dans le navigateur, pour essayer le parcours. Un bandeau le signale. |

**Pour que les vraies clientes réservent sur le domaine**, il reste à brancher le mode
« api » sur un service qui garde les rendez-vous (par exemple une table Supabase avec
une fonction qui refuse les chevauchements, et une alerte e-mail / WhatsApp à
l'atelier à chaque réservation).

## Les autres pages

La navigation pointe déjà vers les pages prévues : `services.html`, `lookbook.html`,
`tarifs.html`, `a-propos.html`, `faq.html`, `contact.html`, `mentions-legales.html`,
`confidentialite.html`. **Elles restent à créer** : tant qu'elles n'existent pas, ces
liens mènent à une 404. `reservation.html` existe (voir plus haut).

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
