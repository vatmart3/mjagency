# Maison Ambre — Table d'auteur & Bar, Sète

Démo du portfolio MJAGENCY : un restaurant **fictif** de cuisine au feu,
sur le quai Maximin Licciardi, avec un bar lounge à l'étage (Le Salon Ambre).
HTML / CSS / JS purs, sans build. Servi depuis `/maison-ambre`.

```
maison-ambre/
  index.html              Accueil
  assets/css/ambre.css    commun à toutes les pages : couleurs, typos, coins, grain, menu, curseur
  assets/css/accueil.css  les sections de l'accueil
  assets/js/maison.js     commun : horaires en direct, grain, menu, curseur, braises, réservation
  assets/js/accueil.js    la mise en scène GSAP de l'accueil
  assets/js/gsap.min.js, ScrollTrigger.min.js   GSAP 3.13 (licence « no charge » de GSAP), servis ici
  assets/fonts/           Inter Tight, Cormorant Garamond italique, Bodoni Moda, Mrs Saint Delafield (SIL OFL)
  assets/img/             photos d'ambiance (voir plus bas)
```

Tous les chemins sont absolus (`/maison-ambre/assets/…`) : avec
`trailingSlash: false`, la page répond sur `/maison-ambre` sans barre finale,
et un chemin relatif chercherait les fichiers à la racine du site.

Pour la voir en local, servir **la racine du dépôt**, pas ce dossier :

```bash
python3 -m http.server 8123
```

puis ouvrir `http://127.0.0.1:8123/maison-ambre/index.html`.

## Pages

| Page | Fichier | État |
|---|---|---|
| Accueil | `index.html` | faite |
| La Maison & la brigade | `la-maison.html` | à faire |
| La Carte & menus dégustation | `la-carte.html` | à faire |
| Le Bar | `le-bar.html` | à faire |
| Réserver | `reserver.html` | à faire. Le formulaire existe déjà sur l'accueil (`#reserver`) et tient dans `maison.js` |
| Contact | `contact.html` | à faire |

Le menu plein écran pointe déjà vers ces adresses.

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
| `brigade-hero.webp` (2000 px), `-1100`, `-portrait` | Hero | cuisine en mouvement, plein cadre |
| `passe.webp` | manifeste, brigade | panoramique, environ 5:1 |
| `brigade.webp` | manifeste, 20:30 | panoramique, environ 5:1 |
| `salon-comptoir.webp` | Salon, 23:30 | environ 2,7:1 |
| `salon-lumieres.webp`, `salon-service.webp` | 18:00, 01:00, profondeur du Salon | vertical, environ 1:5 |
| `salon-velours.webp` | fond du menu | libre |

L'étalonnage (sépia, noirs relevés, vignette) est appliqué en CSS (`.photo`).
Il n'y a donc pas besoin de retoucher les fichiers. Le grain est une tuile de
bruit calculée au chargement, qui bouge en CSS. Les braises (Hero, 19:00) sont
dessinées sur un `<canvas>`.

## Mouvement

L'entrée : la façade gravée (SVG fait main) se trace, le lockup s'écrit, puis
deux volets s'ouvrent sur la cuisine. Elle est plus courte au retour dans la même session.
Avec `prefers-reduced-motion`, ou sans JavaScript, il n'y a ni écran d'entrée ni animation, et tout le contenu est visible.
