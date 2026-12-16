/* =========================================================
   MJ AGENCY — Les avis clients

   POURQUOI CE FICHIER EXISTE
   --------------------------
   Les trois avis étaient écrits en dur dans work.html, et le compte
   annoncé juste au-dessus était écrit en dur lui aussi. Il a déjà
   divergé une fois : il annonçait « 4 avis » pour trois avis montrés.
   Le commentaire laissé sur place disait « quand le quatrième avis
   sera fourni, ajouter son <li> ET remonter ce chiffre — les deux vont
   ensemble ». C'est l'aveu d'un piège : deux choses qui doivent rester
   d'accord et que rien n'oblige à l'être.

   Ici, le compte est CALCULÉ à partir de la liste. Ajouter un avis
   suffit ; il n'y a plus de second endroit à ne pas oublier.

   CE QUI EST INTERDIT DANS CE FICHIER
   -----------------------------------
   Inventer un avis. Corriger l'orthographe d'un avis. Changer l'ordre
   pour mettre le plus flatteur devant. Le site affirme, juste sous ces
   avis, qu'ils sont « reproduits ici mot pour mot, sans correction » et
   que « nous n'en modifions ni le contenu ni l'ordre ». Cette phrase
   n'a de valeur que si elle est vraie, et c'est précisément sa
   véracité qui fait la crédibilité de toute la section. Les fautes de
   français des avis ci-dessous sont celles des clients : elles restent.

   D'OÙ ILS VIENNENT
   -----------------
   De la fiche Google Business de l'agence. Pour en ajouter un :
   copier-coller le texte sans y toucher, le prénom tel qu'il apparaît,
   et laisser note à la valeur réelle de l'étoile donnée.
   ========================================================= */
'use strict';

const AVIS = [
  {
    note: 5,
    texte: "Je leurs est demandé de crée mon identité visuel pour ma marque de vêtement. J’en suis très content.",
    qui: 'powerebook',
    source: 'Google'
  },
  {
    note: 5,
    texte: "J’ai fait appel à la MJ AGENCY, pour un événement. Tout s’est très bien passé, je recommande fortement. Équipe professionnelle et à l’écoute.",
    qui: 'valentin',
    source: 'Google'
  },
  {
    note: 5,
    texte: "J’ai choisi de leurs faire confiance, et cela n’a pas loupé. Ont va pas ce mentir ce qui m’a attiré ces leurs prix très variable. Merci encore",
    qui: 'jerom',
    source: 'Google'
  }
];

/* La moyenne et le compte, déduits de la liste.

   La moyenne est arrondie au dixième et écrite à la française, avec
   une virgule : « 5,0 ». Tant que tous les avis sont à 5, elle vaut 5,0
   — mais elle le vaut parce qu'elle a été calculée, pas parce que
   quelqu'un l'a tapée. Le jour où un avis à 4 arrive, le chiffre
   affiché bouge tout seul.

   On n'affiche jamais une moyenne pour moins de trois avis : sur un ou
   deux avis elle ne veut rien dire, et un « 5,0 sur 5 · 1 avis » fait
   plus de mal que pas de note du tout. */
/* Le lien « Laisser un avis » de la fiche Google Business : dans la
   fiche, « Demander des avis » → copier le lien (g.page/r/… ). Tant
   qu'il est vide, le bouton n'apparaît nulle part : un bouton qui mène
   au mauvais endroit est pire que pas de bouton. */
/* Déc. 2026 : lien de partage de la fiche, donné par l'agence. Il ouvre
   la fiche ; le jour où le lien direct « Demander des avis »
   (g.page/r/…/review) est connu, le mettre ici à la place : il ouvre
   directement la fenêtre d'avis. Même lien derrière mjagency.eu/avis
   (vercel.json). */
const LIEN_AVIS_GOOGLE = 'https://share.google/gMKgbAPnaJYP6L7bf';

const NOMBRE = AVIS.length;
const MOYENNE = NOMBRE ? AVIS.reduce((s, a) => s + a.note, 0) / NOMBRE : 0;
const MOYENNE_FR = MOYENNE.toFixed(1).replace('.', ',');
const NOTE_AFFICHABLE = NOMBRE >= 3;

/* « 3 avis Google » plutôt que « 3 avis » : la source est ce qui rend
   l'avis vérifiable, et un visiteur peut aller contrôler. */
const SOURCES = [...new Set(AVIS.map(a => a.source))];
const LIBELLE_COMPTE =
  `${NOMBRE} avis${SOURCES.length === 1 ? ' ' + SOURCES[0] : ''}`;

/* Les étoiles pleines, pour l'affichage. On ne dessine pas de demi-étoile :
   aucune note du site n'en demande, et une demi-étoile mal arrondie est
   un mensonge visuel. */
const etoiles = n => '★'.repeat(Math.round(n));

module.exports = { LIEN_AVIS_GOOGLE, AVIS, NOMBRE, MOYENNE, MOYENNE_FR, NOTE_AFFICHABLE, LIBELLE_COMPTE, etoiles };
