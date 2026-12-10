# Maison Ambre — Table d'auteur & Bar, Sète

Démo du portfolio MJAGENCY : un restaurant **fictif** de cuisine au feu,
sur le quai Maximin Licciardi, avec un bar lounge à l'étage (Le Salon Ambre).
HTML / CSS / JS purs, sans build. Servi depuis `/maison-ambre`.

```
maison-ambre/
  index.html              Accueil (avec la réservation, #reserver)
  la-maison.html          La Maison & la brigade
  la-carte.html           La Carte & les menus dégustation
  le-bar.html             Le Salon Ambre
  contact.html            Contact, accès, horaires, questions
  assets/css/ambre.css    commun : couleurs, typos, coins, grain, menu, curseur, titres à trois typos,
                          pastilles, champs, onglets, pied de page, rideau de passage
  assets/css/accueil.css  les sections de l'accueil
  assets/css/pages.css    les sections des quatre pages intérieures (et leur version imprimée)
  assets/js/maison.js     commun : horaires en direct, scènes <canvas>, réservation, formulaire de contact,
                          onglets, mouvements au défilement, passage d'une page à l'autre
  assets/js/accueil.js    la mise en scène GSAP de l'accueil
  assets/js/pages.js      ce qui est propre aux pages intérieures (saisons, filtres, rendez-vous…)
  assets/js/gsap.min.js, ScrollTrigger.min.js   GSAP 3.13 (licence « no charge » de GSAP), servis ici
  assets/fonts/           Inter Tight, Cormorant Garamond italique, Bodoni Moda, Mrs Saint Delafield (SIL OFL)
  assets/img/             photos d'ambiance (voir plus bas)
```

Tous les chemins sont absolus (`/maison-ambre/assets/…`) : avec
`trailingSlash: false`, la page répond sur `/maison-ambre` sans barre finale,
et un chemin relatif chercherait les fichiers à la racine du site.

Pour la voir en local, servir **la racine du dépôt**, pas ce dossier, avec un
serveur qui comprend les adresses sans `.html` (comme Vercel avec `cleanUrls`) :

```bash
npx serve -l 8123
```

puis ouvrir `http://127.0.0.1:8123/maison-ambre`. Avec `python3 -m http.server`,
l'accueil marche (`/maison-ambre/index.html`) mais les liens entre pages tombent en 404.

## Pages

| Page | Adresse | Ce qu'on y trouve |
|---|---|---|
| Accueil | `/maison-ambre` | la soirée heure par heure, le menu de saison, le Salon, la réservation (`#reserver`) |
| La Maison | `/maison-ambre/la-maison` | le récit (1891, 1962, 2026), le feu en chiffres, la brigade, la carte des producteurs |
| La Carte | `/maison-ambre/la-carte` | quatre saisons (celle du moment s'ouvre seule), cinq menus, la carte filtrable, les vins, une version à imprimer |
| Le Bar | `/maison-ambre/le-bar` | l'état du Salon en direct, la carte du bar en six onglets, les prochains rendez-vous datés |
| Contact | `/maison-ambre/contact` | coordonnées à copier, itinéraires, horaires, plan chargé à la demande, formulaire, questions fréquentes |

Le bouton « Réserver » de chaque page mène à `/maison-ambre#reserver`.

## Ce qui marche vraiment

- **Horaires en direct**, à l'heure de Paris quel que soit le fuseau du visiteur.
  Cuisine du mercredi au dimanche, 12h–14h et 19h–23h30. Le Salon de 18h à 1h,
  les mêmes soirs (une nuit de dimanche se termine lundi à 1h). L'état s'affiche dans le coin du
  haut, dans le pied de page (la ligne du jour est marquée) et dans la section du bar.
  Il est recalculé toutes les 30 secondes. Les horaires se règlent dans `maison.js` : `OUVERT`, `SERVICES` et `BAR`.
- **Réservation** : la phrase se remplit avec de vraies dates (jours d'ouverture,
  75 jours à l'avance) et de vrais créneaux, toutes les 15 minutes. Déjeuner de 12h à 13h15, dîner
  de 19h à 21h45. Aujourd'hui, les créneaux à moins d'une heure disparaissent ; un
  service passé se grise. Au-delà de 8 couverts, la page renvoie vers le téléphone.
  Le nom, le téléphone et l'email sont contrôlés. La confirmation donne une
  référence, un fichier agenda `.ics` (heure d'été gérée, rappel 3 h avant) et un
  email pré-rempli pour la maison.

### Où partent les réservations

Par défaut, la demande est gardée dans le navigateur (`localStorage`,
clé `maison-ambre:reservations`). La confirmation le dit et propose de
l'envoyer par email. Pour la poster vers un vrai serveur, ajouter avant
`maison.js` :

```html
<script>window.AMBRE_ENVOI = 'https://…/reservations';</script>
```

La demande part alors en `POST`, en JSON : `ref`, `couverts`, `date`
(AAAA-MM-JJ), `service` (`midi` / `soir`), `heure` (en minutes depuis
minuit), `nom`, `telephone`, `email`, `occasion`, `note`, `creee`. Toute réponse
autre que 2xx affiche une erreur et laisse le formulaire en place.

### Le formulaire de contact

Même principe : sans réglage, il prépare un email à reservation@maison-ambre.fr
(sujet et corps remplis) et l'ouvre. Pour l'envoyer à un serveur :

```html
<script>window.AMBRE_CONTACT = 'https://…/messages';</script>
```

`POST` en JSON : `sujet` (`groupe`, `privatisation`, `cadeau`, `evenement`, `presse`, `autre`),
`nom`, `email`, `telephone` (facultatif), `message`. Une adresse
`/maison-ambre/contact?sujet=privatisation&detail=…` coche le sujet et commence le message :
c'est ce qu'utilisent les liens « privatiser » et « s'inscrire » du Bar.

### Le plan

Le contact n'appelle pas Google tant que le visiteur ne le demande pas : un
port la nuit, dessiné sur un `<canvas>`, tient la place, et la carte ne se
charge qu'au clic sur « Afficher le plan ».

## Les images

Les photos de `assets/img/` sont **des découpes des deux images de
référence fournies pour le brief**, sans aucun de leurs textes. La photo de
la Hero (`brigade-hero*.webp`) est recomposée : la bande où se trouvait le
titre de la référence est remplacée par un flou de mouvement vertical
calculé à partir de l'image.

Pour une mise en ligne, les remplacer par de vraies photos de la maison (ou des photos Unsplash
ou Pexels sous licence), aux mêmes noms :

| Fichier | Où | Cadrage |
|---|---|---|
| `brigade-hero.webp` (2000 px), `-1100`, `-portrait` | Hero de l'accueil | cuisine en mouvement, plein cadre |
| `passe.webp` | brigade, 20:30, tête de La Carte | panoramique, environ 5:1 |
| `brigade.webp` | manifeste, La Maison | panoramique, environ 5:1 |
| `salon-comptoir.webp` | Salon, 23:30, tête et récit du Bar | environ 2,7:1 |
| `salon-service.webp` | profondeur du Salon | vertical, environ 1:5 |
| `salon-velours.webp` | 18:00, fond du menu | libre |

Les plans de 19:00 (braises) et de 01:00 (le port) sont des scènes peintes sur
`<canvas>`, comme le bokeh du Salon : `Ambre.scene(canvas, 'braises' | 'bokeh' | 'port')`,
ou simplement `<canvas data-scene="port">` dans la page.

L'étalonnage (sépia, noirs relevés, vignette) est appliqué en CSS (`.photo`).
Il n'y a donc pas besoin de retoucher les fichiers. Le grain est une tuile de
bruit calculée au chargement, qui bouge en CSS. Les braises (Hero, 19:00) sont
dessinées sur un `<canvas>`.

## Mouvement

L'entrée : la façade gravée (SVG fait main) se trace, le lockup s'écrit, puis
deux volets s'ouvrent sur la cuisine. Elle est plus courte au retour dans la même session.
Avec `prefers-reduced-motion`, ou sans JavaScript, il n'y a ni écran d'entrée ni animation, et tout le contenu est visible.

La soirée de l'accueil est une scène épinglée : un cadre au format cinéma
(2,39:1), une horloge qui roule d'une heure à l'autre, cinq plans qui se
balaient dans le sens du temps, et un index cliquable.

Les grands titres posent leurs deux mots de part et d'autre d'une colonne
(l'accroche sur trois lignes, puis la signature en dessous). La colonne prend
la largeur de son texte, et si l'ensemble dépasse, la taille du titre baisse :
rien ne mord sur les mots.

D'une page à l'autre, un rideau noir descend avant de partir et se lève à
l'arrivée. Il n'y a pas de deuxième générique, et l'arrivée sur `#reserver` tombe directement sur la section.
