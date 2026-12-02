# Photos des chantiers

Déposez ici les photos des réalisations (JPEG, 2 000 px de large au plus, 300 Ko environ).

Puis, dans `realisations.html`, sur la carte du chantier, remplissez `data-photos` avec les
chemins séparés par `|` — la première photo sert de couverture :

```html
<article class="pf-card …" data-id="ex-01" … data-photos="assets/img/chantiers/portail-1.jpg|assets/img/chantiers/portail-2.jpg">
```

La carte affiche alors la photo à la place du dessin, et la fiche détaillée devient une galerie.
