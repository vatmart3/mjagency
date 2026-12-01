# La photographie du premier écran

Un marché de village du Midi : étals de figues, mur en pierre sèche,
prix écrits à la main en euros. C'est ce que fait MJ Agency — des sites
pour les gens qui tiennent ces étals.

| Fichier | Usage | Photo d'origine |
|---|---|---|
| `marche.webp` / `marche@2x.webp` | écrans larges, 1440 × 810 et 2000 × 1125 | pexels.com/photo/32615777 |
| `marche-haut.webp` / `marche-haut@2x.webp` | téléphones, 640 × 1138 et 1000 × 1778 | la même, recadrée |

Licence Pexels : usage commercial autorisé, aucune attribution
obligatoire, modification autorisée.

## Deux cadrages, pas un seul redimensionné

En paysage on voit la rue, les acheteurs et le commerçant. Recadrée en
portrait au centre, il ne restait que des barquettes de figues : le
sujet disparaissait. Le cadrage vertical est donc pris plus haut dans
l'image, pour garder l'arche de pierre, les maisons et l'étal.

C'est `<source media="(max-width:760px)">` qui choisit. Un téléphone ne
télécharge jamais la version large.

## Ce qu'elle n'est pas

**Ce n'est pas une photo de client, ni une photo de Sète.** Aucun texte
ne le laisse entendre. Les pages Pexels étant inaccessibles depuis
l'atelier, il était impossible de vérifier le lieu exact : revendiquer
une ville qu'on n'a pas vérifiée, sur le site d'une agence locale, se
retourne au premier visiteur du coin qui reconnaît l'endroit.

Le jour où une photo de Sète, prise par vous ou libre de droits et
vérifiée, est disponible, elle prend la place de celle-ci.

## Son traitement

`-modulate 97,92` : à peine assombrie, à peine désaturée. Une première
version à `80,48` avait été faite pour tenir sous un voile vert dense ;
ce voile a été supprimé — il éteignait la photo — et l'image est
revenue à ses couleurs.

Le voile actuel est un gris très sombre et presque neutre, léger, plus
une ombre attachée au bloc de texte. Les contrastes du titre, du chapô,
des gages et des liens ont été mesurés **sur les pixels réels de la
photo**, pas sur une couleur de fond supposée : au-dessus d'une image,
il n'existe pas de couleur de fond à interroger.
