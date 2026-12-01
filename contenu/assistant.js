/* =========================================================
   MJ AGENCY — L'assistant

   CE QUE C'EST, ET CE QUE CE N'EST PAS
   ------------------------------------
   Ce n'est pas une intelligence artificielle. Ce sont cinq réponses
   écrites à l'avance, reprises de la FAQ du site, qu'on peut lire en
   deux clics au lieu de chercher. Le panneau le dit lui-même en toutes
   lettres : laisser croire à un robot qui comprend la question serait
   une promesse qu'on ne tient pas, et la première question hors sujet
   le prouverait au visiteur.

   AUCUN CHIFFRE ICI
   -----------------
   Les prix et les délais vivent dans contenu/offres.js. Les recopier
   ici créerait une seconde source qui divergerait au premier
   changement de tarif. Chaque réponse renvoie donc vers la page qui
   porte le chiffre, et n'en avance aucun.

   UNE SEULE SOURCE POUR DEUX USAGES
   ---------------------------------
   Ce fichier alimente à la fois la section « l'assistant » de
   l'accueil (les cinq barres) et le panneau accessible depuis
   l'en-tête de chaque page. Sans ça, les deux se seraient contredits.
   ========================================================= */
'use strict';

const ASSISTANT = [
  {
    cle: 'prix',
    barre: 'Combien',
    q: 'Combien coûte un site ?',
    r: "Trois formules, de la page unique à la boutique en ligne. Le prix de chacune " +
       "est écrit sur la page Tarifs — pas « sur demande », pas « à partir de » sans suite. " +
       "Après le premier échange, vous recevez un chiffre ferme qui ne bouge plus.",
    lien: ['Voir les tarifs', '/tarifs.html'],
    /* Hauteur de la barre dans la section de l'accueil, en pourcentage.
       Les cinq sont volontairement inégales : cinq barres identiques
       forment un tableau, cinq barres inégales forment un rythme. */
    h: 100
  },
  {
    cle: 'delai',
    barre: 'Quand',
    q: 'En combien de temps ?',
    r: "Cela dépend de la formule, et le délai de chacune est annoncé sur sa fiche. " +
       "Le retard vient presque toujours des contenus — vos textes, vos photos. " +
       "On vous aide à les rassembler, c'est compris.",
    lien: ['Voir les délais par formule', '/tarifs.html'],
    h: 58
  },
  {
    cle: 'zone',
    barre: 'Où',
    q: 'Vous vous déplacez ?',
    r: "Oui, et sans frais, dans tout le bassin de Thau et l'Hérault. Voir votre local, " +
       "vos produits et votre façon de travailler change tout au moment de concevoir " +
       "le site. Ailleurs en France, on travaille entièrement à distance.",
    lien: ['Les communes où l’on se déplace', '/zone-intervention'],
    h: 100
  },
  {
    cle: 'refonte',
    barre: 'Mon site',
    q: 'J’ai déjà un site, je le perds ?',
    r: "Non. Une refonte reprend ce que le site a mis des années à gagner : ses adresses, " +
       "ses positions sur Google, ses contenus qui marchent. Les redirections sont comprises, " +
       "et c'est précisément ce qui fait qu'une refonte ne vous coûte pas vos visiteurs.",
    lien: ['Comment se passe une refonte', '/refonte-site-internet'],
    h: 76
  },
  {
    cle: 'debut',
    barre: 'Commencer',
    q: 'Par où on commence ?',
    r: "Par un audit gratuit, ou par trente minutes au téléphone. On regarde ce que vous " +
       "avez déjà, on dit ce qui manque, et vous décidez ensuite. Rien n'est engagé " +
       "tant qu'un devis n'est pas signé.",
    lien: ['Demander l’audit gratuit', '#audit'],
    h: 100
  }
];

module.exports = { ASSISTANT };
