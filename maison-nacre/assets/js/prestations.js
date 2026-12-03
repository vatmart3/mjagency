/* ==========================================================================
   Prestations, options et horaires — la source de la prise de rendez-vous.
   Les durées sont des ordres de grandeur à faire valider par l'atelier (README).
   ========================================================================== */

export const PRESTATIONS = [
  { id: 'semi-permanent', groupe: 'Mains', nom: 'Semi-permanent mains', duree: 45, prix: 35, detail: 'Tient 2 à 3 semaines' },
  { id: 'gainage', groupe: 'Mains', nom: 'Pose gel sur ongles naturels (gainage)', duree: 75, prix: 50, detail: 'Tient 3 à 4 semaines' },
  { id: 'chablon', groupe: 'Mains', nom: 'Extension gel au chablon', duree: 105, prix: 65, detail: 'Longueur sur-mesure, tient 3 à 4 semaines' },
  { id: 'capsules', groupe: 'Mains', nom: 'Capsules américaines', duree: 90, prix: 60, detail: 'Tient 3 à 4 semaines' },
  { id: 'remplissage', groupe: 'Entretien', nom: 'Remplissage (3 à 4 semaines)', duree: 75, prix: 45, detail: 'Pour une pose faite à l’atelier' },
  { id: 'depose', groupe: 'Entretien', nom: 'Dépose complète + soin', duree: 30, prix: 20, detail: 'Ongle naturel nourri' },
  { id: 'pieds', groupe: 'Pieds & grands jours', nom: 'Beauté des pieds + semi-permanent', duree: 60, prix: 45, detail: 'Tient 4 à 5 semaines' },
  { id: 'mariee', groupe: 'Pieds & grands jours', nom: 'Forfait mariée (essai + jour J)', duree: 90, prix: 120, detail: 'Ce rendez-vous est l’essai ; le jour J se fixe ensemble' },
];

/* Options : ajoutées à une prestation compatible */
export const OPTIONS = {
  french: { nom: 'French ou baby boomer', duree: 15, prix: 10, pour: ['semi-permanent', 'gainage', 'chablon', 'capsules', 'remplissage', 'pieds', 'mariee'] },
  nailArt: { nom: 'Nail art sur-mesure', parOngle: { prix: 5, duree: 5, max: 10 }, pour: ['semi-permanent', 'gainage', 'chablon', 'capsules', 'remplissage', 'pieds', 'mariee'] },
};

/* Horaires en minutes depuis minuit, par jour de la semaine (0 = dimanche) */
export const HORAIRES = {
  2: [570, 1140], // mardi 9h30 – 19h
  3: [570, 1140],
  4: [570, 1140],
  5: [570, 1140],
  6: [570, 1140], // samedi
};

export const REGLES = {
  pas: 15,             // un départ de créneau toutes les 15 minutes
  delaiHeures: 2,      // pas de réservation à moins de 2 h
  joursOuverts: 35,    // on réserve jusqu'à 5 semaines à l'avance
  remiseBienvenue: .1, // −10 % sur la première pose
};
