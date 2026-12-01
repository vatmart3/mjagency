/* =========================================================
   MJ AGENCY — Les pictogrammes

   Dessinés au trait, en SVG inline, à une seule source. Inline et non
   en fichier : à cette taille un picto pèse moins qu'un en-tête de
   requête, et il hérite de la couleur du texte — donc il suit tout seul
   les fonds de section, y compris le vert forêt.

   Tous partagent la même grille de 24, la même épaisseur de trait et
   les mêmes extrémités arrondies. C'est ce qui les fait lire comme une
   famille plutôt que comme une collection ramassée ici et là.

   aria-hidden parce qu'ils doublent toujours un intitulé écrit à côté :
   les annoncer une seconde fois à un lecteur d'écran est du bruit.
   ========================================================= */
'use strict';

const T = 'fill="none" stroke="currentColor" stroke-width="1.6" ' +
          'stroke-linecap="round" stroke-linejoin="round"';

const svg = corps =>
  `<svg viewBox="0 0 24 24" ${T} aria-hidden="true" focusable="false">${corps}</svg>`;

const ICONES = {
  /* Une fenêtre de navigateur : le site vitrine. */
  vitrine: svg('<rect x="2.5" y="4" width="19" height="16" rx="2.5"/>' +
               '<path d="M2.5 8.5h19"/><circle cx="5.6" cy="6.2" r=".55" fill="currentColor"/>' +
               '<circle cx="7.9" cy="6.2" r=".55" fill="currentColor"/>'),

  /* Un cabas, pas un caddie : on parle à des commerçants. */
  boutique: svg('<path d="M4 8h16l-1.2 11.2a1.6 1.6 0 0 1-1.6 1.4H6.8a1.6 1.6 0 0 1-1.6-1.4Z"/>' +
                '<path d="M8.6 10.6V7a3.4 3.4 0 0 1 6.8 0v3.6"/>'),

  /* Deux flèches qui tournent : la refonte. */
  refonte: svg('<path d="M20 11a8 8 0 0 0-13.6-5.1L3.5 8.5"/><path d="M3.5 4.3v4.2h4.2"/>' +
               '<path d="M4 13a8 8 0 0 0 13.6 5.1l2.9-2.6"/><path d="M20.5 19.7v-4.2h-4.2"/>'),

  /* Une épingle de carte : le référencement local. */
  local: svg('<path d="M12 21.2s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/>' +
             '<circle cx="12" cy="10.1" r="2.6"/>'),

  /* Une étoile dans un cadre : la fiche Google et ses avis. */
  fiche: svg('<rect x="3" y="3.5" width="18" height="17" rx="3"/>' +
             '<path d="m12 8.2 1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.5Z"/>'),

  /* Un nuancier : l'identité de marque. */
  marque: svg('<circle cx="8.4" cy="8.4" r="4.9"/><circle cx="15.6" cy="15.6" r="4.9"/>'),

  /* Une carte à puce sans contact : la carte NFC d'avis. */
  nfc: svg('<rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/>' +
           '<rect x="5.5" y="9" width="4.5" height="3.6" rx="1"/>' +
           '<path d="M14.6 9.6a4 4 0 0 1 0 4.8M17.2 7.8a7 7 0 0 1 0 8.4"/>'),

  /* Dix tampons sur une carte : la fidélité. */
  fidelite: svg('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/>' +
                '<circle cx="7" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/>' +
                '<circle cx="17" cy="12" r="1.5"/>'),

  /* Un livre ouvert : les guides. */
  guide: svg('<path d="M12 6.4S10 4.6 6.6 4.6c-1.4 0-2.4.3-3.1.6v13c.7-.3 1.7-.6 3.1-.6 3.4 0 5.4 1.8 5.4 1.8"/>' +
             '<path d="M12 6.4s2-1.8 5.4-1.8c1.4 0 2.4.3 3.1.6v13c-.7-.3-1.7-.6-3.1-.6-3.4 0-5.4 1.8-5.4 1.8"/>' +
             '<path d="M12 6.4v13"/>'),

  /* Un mortier d'étudiant : les formations. */
  formation: svg('<path d="M12 4 2.8 8.4 12 12.8l9.2-4.4L12 4Z"/>' +
                 '<path d="M6.4 10.5v4.9c0 1.6 2.5 2.9 5.6 2.9s5.6-1.3 5.6-2.9v-4.9"/>' +
                 '<path d="M21.2 8.4v5.2"/>'),

  /* Une carte de l'Hérault, simplifiée : la zone d'intervention. */
  zone: svg('<path d="m3 6.6 6-2.2 6 2.2 6-2.2v12.9l-6 2.2-6-2.2-6 2.2Z"/>' +
            '<path d="M9 4.4v12.9M15 6.6v12.9"/>'),

  /* Une étiquette de prix : les tarifs. */
  tarif: svg('<path d="M11.1 3.2H19a1.8 1.8 0 0 1 1.8 1.8v7.9a1.8 1.8 0 0 1-.5 1.3l-6.9 6.9a1.8 1.8 0 0 1-2.6 0l-7-7a1.8 1.8 0 0 1 0-2.6l6.9-6.9a1.8 1.8 0 0 1 1.3-.5Z"/>' +
             '<circle cx="16.1" cy="7.9" r="1.3"/>'),

  /* Un cadre avec une image : les réalisations. */
  travaux: svg('<rect x="2.6" y="4.2" width="18.8" height="15.6" rx="2.6"/>' +
               '<path d="m3.4 16.6 4.4-4.1a2 2 0 0 1 2.7 0l3.9 3.6"/>' +
               '<path d="m13.4 14.2 1.9-1.7a2 2 0 0 1 2.7 0l2.6 2.4"/>' +
               '<circle cx="8.6" cy="9" r="1.3"/>'),

  /* Une carte cadeau, nœud compris. */
  cadeau: svg('<rect x="2.8" y="9.2" width="18.4" height="11.4" rx="2"/>' +
              '<path d="M2.8 13.4h18.4M12 9.2v11.4"/>' +
              '<path d="M12 9.2S10.6 4 8.2 4a2.2 2.2 0 0 0 0 5.2Z"/>' +
              '<path d="M12 9.2S13.4 4 15.8 4a2.2 2.2 0 0 1 0 5.2Z"/>'),

  /* Une bulle : le premier échange. */
  echange: svg('<path d="M20.5 11.6a7.6 7.6 0 0 1-8.2 7.6 8.6 8.6 0 0 1-2.4-.4l-5.4 1.5 1.5-4.6a7.4 7.4 0 0 1-1.1-4.1 7.6 7.6 0 0 1 8.2-7.6 7.7 7.7 0 0 1 7.4 7.6Z"/>'),

  /* Une planche à dessin : la conception. */
  conception: svg('<rect x="3" y="3.6" width="18" height="16.8" rx="2.4"/>' +
                  '<path d="M3 9.2h18M9.2 9.2v11.2"/>'),

  /* Des chevrons : la création. */
  code: svg('<path d="m8.4 8.6-4 3.4 4 3.4M15.6 8.6l4 3.4-4 3.4M13.4 5.4l-2.8 13.2"/>'),

  /* Une flèche qui monte hors d'une boîte : la mise en ligne. */
  envol: svg('<path d="M12 16.4V4.2"/><path d="m7.6 8.6 4.4-4.4 4.4 4.4"/>' +
             '<path d="M4.4 15.2v3.2a1.8 1.8 0 0 0 1.8 1.8h11.6a1.8 1.8 0 0 0 1.8-1.8v-3.2"/>'),

  /* Un téléphone. */
  tel: svg('<path d="M8.1 3.6H5.8A2.2 2.2 0 0 0 3.6 6c.5 7.6 6.8 13.9 14.4 14.4a2.2 2.2 0 0 0 2.4-2.2v-2.3a1.5 1.5 0 0 0-1.2-1.5l-3-.6a1.5 1.5 0 0 0-1.5.6l-.9 1.2a12.6 12.6 0 0 1-5.4-5.4l1.2-.9a1.5 1.5 0 0 0 .6-1.5l-.6-3a1.5 1.5 0 0 0-1.5-1.2Z"/>'),

  /* Un éclair : les agents et l'automatisation. */
  eclair: svg('<path d="M13.4 2.8 4.6 13.4h6.2l-1.2 7.8 8.8-10.6h-6.2Z"/>'),

  /* Un bouclier : la réassurance, les données, le RGPD. */
  bouclier: svg('<path d="M12 21.2s7.4-3.4 7.4-9V5.6L12 2.8 4.6 5.6v6.6c0 5.6 7.4 9 7.4 9Z"/>' +
                '<path d="m8.8 11.8 2.3 2.3 4.1-4.5"/>'),

  /* Une clé : « vous restez propriétaire ». */
  cle: svg('<circle cx="8" cy="15.8" r="4"/><path d="m10.9 13 8.3-8.3"/>' +
           '<path d="m16.4 7.5 2 2M14.2 9.7l2 2"/>'),

  /* Un marqueur de maison : on se déplace chez vous. */
  maison: svg('<path d="M3.6 10.4 12 3.6l8.4 6.8"/>' +
              '<path d="M5.6 9v10.2a1.2 1.2 0 0 0 1.2 1.2h10.4a1.2 1.2 0 0 0 1.2-1.2V9"/>' +
              '<path d="M9.8 20.4v-5.6h4.4v5.6"/>')
};

module.exports = { ICONES };
