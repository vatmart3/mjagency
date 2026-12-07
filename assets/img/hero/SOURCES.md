# L'image du premier écran

Un port méditerranéen au coucher du soleil, avec un arc violet dans le
ciel qui reprend l'accent de la charte.

| Fichier | Usage |
|---|---|
| `port.webp` / `port@2x.webp` | écrans larges — 1440 × 810 et 1672 × 941 |
| `port-haut.webp` / `port-haut@2x.webp` | téléphones — 640 × 1138 et 941 × 1672 |

**Ce sont deux images distinctes**, fournies toutes les deux par le
client : une cadrée en paysage, une cadrée en portrait. Ce n'est pas un
même fichier redimensionné, et c'est ce qui fait la différence — une
version intermédiaire avait été découpée dans la droite du paysage,
faute de portrait disponible, et le voilier comme le soleil en étaient
absents. La version portrait les garde.

**Fournie par le client.** Elle remplace une photographie de marché sous
licence Pexels, qui est supprimée du dépôt (l'historique git la garde).

## Ce qu'elle est, et ce qu'elle n'est pas

**C'est une illustration, pas une photographie.** L'eau y est trop
lisse, les façades trop régulières, la ville est un composite
méditerranéen. Ce n'est pas davantage une vue de Sète.

Conséquence tenue partout sur le site : aucun texte ne la présente
comme une photo, aucune légende ne lui attribue un lieu, et son `alt`
est vide — elle est décorative au sens strict, le titre juste à côté dit
déjà ce qu'elle évoque.

Si elle doit un jour être présentée comme une vue de Sète, il faut
d'abord une vraie photographie de Sète. Un visiteur du coin reconnaît sa
ville, et ne pas la reconnaître sur le site d'une agence qui se dit
locale, c'est le seul détail qu'il retiendra.

## Pourquoi `srcset` en largeurs et non en `1x`/`2x`

Les sources font 1672 px (paysage) et 941 px (portrait) de large.
Annoncer une version « 2x » de 2880 px serait faux : il n'y a pas de 2x.
Les largeurs réelles (640w, 941w, 1440w, 1672w) laissent le navigateur
prendre la plus grande disponible en sachant ce qu'il prend.

## Poids

40 à 83 Ko selon la version — contre 115 à 255 Ko pour la photographie
qu'elle remplace. Un dégradé lisse se compresse beaucoup mieux qu'un
étal de figues. C'est autant de gagné sur le premier affichage.

## port-phare (premier écran de l'accueil, depuis le 7 décembre 2026)

- Fichier fourni par l'agence (2000 × 1333 px, JPEG qualité ~92).
- Lieu : port de pêche avec phare de pierre. Les chalutiers portent
  l'immatriculation « ML » (quartier maritime de Molfetta, Italie) :
  ce n'est PAS Sète. Ne jamais la légender comme Sète.
- Licence : à confirmer par l'agence (origine de la photo).
- Variantes : port-phare-2000.webp (qualité 92), port-phare-1280.webp
  (qualité 90). SSIM 0,994 avec l'original.
- Pour un rendu parfaitement net sur les très grands écrans et les
  téléphones en portrait, remplacer par l'original en 3000 px ou plus.
