/* =========================================================
   MJ AGENCY — Le vérificateur d'ancres

   POURQUOI CE FICHIER EXISTE
   --------------------------
   Un relevé sur le site complet a trouvé 309 liens vers des ancres
   absentes. Pas 309 erreurs différentes : TROIS cibles manquantes,
   répétées sur les 65 pages parce qu'elles vivent dans le méga-menu et
   dans le pied de page.

     /tarifs#offres            — visé par la barre de promotion, par la
                                 pastille du premier écran et par le
                                 menu ; l'ancre n'existait pas, le lien
                                 arrivait donc en haut de la page.
     /outils-commercants#nfc   — la page porte #avis, pas #nfc.
     /index#carte-cadeau       — l'ancre n'avait jamais été posée.

   Aucun de ces trois ne casse une page, ne fait d'erreur dans la
   console, ni ne se voit dans une capture : le lien fonctionne, il
   arrive simplement au mauvais endroit. C'est exactement le genre de
   défaut qu'une relecture à l'œil ne trouve jamais et qu'un compteur
   trouve en une seconde.

   CE QU'IL VÉRIFIE
   ----------------
   Tout href qui contient un # : ancre sur la même page, ou ancre sur
   une autre page du dépôt. Les liens externes et les mailto/tel sont
   ignorés — on ne peut rien dire de l'ancre d'un site qu'on n'a pas.

   Sortie non nulle si une ancre manque, pour qu'un enchaînement de
   commandes s'arrête dessus.
   ========================================================= */
'use strict';

const fs = require('fs');
const path = require('path');

const RACINE = __dirname;

/* CE QUI EST EXCLU, ET POURQUOI

   onepage.html  — l'export en fichier unique. Ses liens sont réécrits
                   en absolus vers le site en ligne ; ils ne se
                   vérifient pas ici. Il est régénéré à partir des
                   pages, qui sont vérifiées.
   apercu/       — copie de démonstration produite par build-apercu.js,
                   ignorée par git et absente du déploiement (elle
                   répond 404 en ligne). La vérifier doublait chaque
                   défaut et chaque correction.
   au-bon-pain/  — ce n'est pas le site de l'agence, c'est le site d'un
                   client hébergé dans le même dépôt. Ses ancres sont
                   les siennes.
   nocturne/     — démo autonome (slider produit d'une marque fictive),
                   même raison.
   asme/         — démo autonome (accueil vidéo d'une marque fictive),
                   même raison. hero/ est sa source (Vite + React).
   aurai/        — démo autonome (accueil vidéo d'une marque fictive),
                   même raison. aurai-src/ est sa source (Vite + React).
   mainframe/    — démo autonome (accueil vidéo d'une agence fictive),
                   même raison. mainframe-src/ est sa source.
   maison-ambre/ — démo autonome (restaurant fictif), même raison.
   wildline/     — démo autonome (série animalière fictive), même raison.
   sapheira/     — démo autonome (parcours d'une bague, marque fictive),
                   même raison.
   ember-et-bun/ — démo autonome (smash burger au défilement, cuisine
                   fictive), même raison.
   halden-peaks/ — démo autonome (tour alpine fictive), même raison.
   mes-semaines/ — appli personnelle (carnet de musculation), servie
                   depuis /mes-semaines. mes-semaines-src/ est sa source
                   (Vite + React).
   dossier-001/  — page personnelle (QCM « Bureau des Rencontres
                   Inattendues »), servie depuis /dossier-001.
   dossier-002/  — sa suite, « annexe confidentielle », /dossier-002.
   dossier-003/  — « opération top secret », /dossier-003.
   dossier-004/  — « strictement privé », /dossier-004.

   La liste vient de git plutôt que du disque : ce qui n'est pas suivi
   n'est pas déployé, et n'a donc pas à être vérifié. */
const IGNORE = new Set(['onepage.html']);
const DOSSIERS_HORS = ['apercu/', 'au-bon-pain/', 'nocturne/', 'asme/', 'hero/', 'aurai/', 'aurai-src/', 'maison-ambre/', 'mainframe/', 'mainframe-src/', 'wildline/', 'sapheira/', 'ember-et-bun/', 'halden-peaks/', 'mes-semaines/', 'mes-semaines-src/', 'dossier-001/', 'dossier-002/', 'dossier-003/', 'dossier-004/'];

const fichiers = require('child_process')
  .execFileSync('git', ['ls-files', '*.html'], { cwd: RACINE, encoding: 'utf8' })
  .split('\n')
  .filter(Boolean)
  .filter(f => !IGNORE.has(f) && !DOSSIERS_HORS.some(d => f.startsWith(d)));
const idsDe = new Map();
function ids(f) {
  if (!idsDe.has(f)) {
    const abs = path.join(RACINE, f);
    if (!fs.existsSync(abs)) { idsDe.set(f, null); return null; }
    const h = fs.readFileSync(abs, 'utf8');
    idsDe.set(f, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])));
  }
  return idsDe.get(f);
}

/* « /tarifs », « /tarifs.html », « tarifs.html », « /guides/x » :
   toutes ces écritures désignent le même fichier. cleanUrls est actif
   sur Vercel, donc les deux premières formes existent dans les pages. */
function fichierDe(chemin, depuis) {
  let c = chemin.replace(/^\//, '');
  if (c === '' ) return 'index.html';
  if (!c.endsWith('.html')) c += '.html';
  if (fs.existsSync(path.join(RACINE, c))) return c;
  const voisin = path.posix.join(path.posix.dirname(depuis), c);
  if (fs.existsSync(path.join(RACINE, voisin))) return voisin;
  return null;
}

const manquantes = new Map();   // cible → nombre de liens
let liens = 0;

for (const f of fichiers) {
  const h = fs.readFileSync(path.join(RACINE, f), 'utf8');
  for (const m of h.matchAll(/href="([^"]*#[^"]+)"/g)) {
    const href = m[1];
    if (/^(https?:|mailto:|tel:)/.test(href)) continue;
    const [chemin, ancre] = href.split('#');
    if (!ancre) continue;
    liens++;
    const cible = chemin === '' ? f : fichierDe(chemin, f);
    if (!cible) continue;                    // page hors dépôt : rien à dire
    const jeu = ids(cible);
    if (!jeu) continue;
    if (!jeu.has(ancre)) {
      const cle = (chemin === '' ? '(même page) ' : chemin) + '#' + ancre;
      manquantes.set(cle, (manquantes.get(cle) || 0) + 1);
    }
  }
}

console.log(`${fichiers.length} pages · ${liens} liens à ancre vérifiés`);
if (!manquantes.size) {
  console.log('\n>>> aucune ancre morte');
  process.exit(0);
}
console.log('\n>>> ANCRES MORTES :');
for (const [cle, n] of [...manquantes].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${String(n).padStart(4)} lien(s) → ${cle}`);
}
process.exit(1);
