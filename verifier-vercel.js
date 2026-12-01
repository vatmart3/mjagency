/* =========================================================
   MJ AGENCY — Validation de vercel.json

   Pourquoi ce fichier existe : le 1er décembre 2026, une clé "comment"
   a été ajoutée dans un objet de redirection pour expliquer la 301 de
   /offre-noel. JSON n'accepte pas de commentaire, et Vercel valide
   vercel.json STRICTEMENT : toute propriété inconnue fait échouer le
   déploiement entier.

   Rien ne l'a signalé. Le fichier était du JSON valide, le site
   continuait de fonctionner en local, et les builds suivants
   échouaient en silence pendant huit commits — la version en ligne
   restait figée sur le dernier déploiement valide.

   Ce script refuse de laisser passer une clé inconnue. Il s'exécute
   dans le build ; une erreur ici vaut mieux qu'un déploiement refusé
   que personne ne regarde.

   Usage : node verifier-vercel.js
   ========================================================= */
'use strict';
const fs = require('fs');
const path = require('path');

/* Les clés que Vercel accepte réellement, par section. Volontairement
   limité à ce que ce projet utilise : une clé légitime mais absente
   d'ici fera lever une erreur, qu'il suffira de venir ajouter — ce qui
   est exactement le moment où l'on veut y réfléchir. */
const RACINE = new Set([
  '$schema', 'cleanUrls', 'trailingSlash', 'redirects', 'headers',
  'rewrites', 'regions', 'framework', 'buildCommand', 'outputDirectory',
  'installCommand', 'devCommand', 'ignoreCommand', 'public', 'crons', 'images'
]);
const REDIRECTION = new Set(['source', 'destination', 'permanent', 'statusCode', 'has', 'missing']);
const REECRITURE  = new Set(['source', 'destination', 'has', 'missing']);
const ENTETE      = new Set(['source', 'headers', 'has', 'missing']);
const PAIRE       = new Set(['key', 'value']);

const fautes = [];

function verifier(objet, permis, ou) {
  for (const cle of Object.keys(objet)) {
    if (!permis.has(cle)) {
      fautes.push(`${ou} : propriété « ${cle} » inconnue de Vercel — le déploiement serait refusé`);
    }
  }
}

const p = path.join(__dirname, 'vercel.json');
let conf;
try {
  conf = JSON.parse(fs.readFileSync(p, 'utf8'));
} catch (e) {
  console.error(`\nvercel.json : JSON invalide — ${e.message}\n`);
  process.exit(1);
}

verifier(conf, RACINE, 'racine');
(conf.redirects || []).forEach((r, i) => verifier(r, REDIRECTION, `redirects[${i}]`));
(conf.rewrites  || []).forEach((r, i) => verifier(r, REECRITURE,  `rewrites[${i}]`));
(conf.headers   || []).forEach((h, i) => {
  verifier(h, ENTETE, `headers[${i}]`);
  (h.headers || []).forEach((x, j) => verifier(x, PAIRE, `headers[${i}].headers[${j}]`));
});

/* Une redirection doit dire où elle va, et une source doit commencer
   par une barre oblique — sans quoi Vercel la refuse aussi. */
(conf.redirects || []).forEach((r, i) => {
  if (!r.source || !r.source.startsWith('/')) fautes.push(`redirects[${i}] : source absente ou sans « / » initial`);
  if (!r.destination) fautes.push(`redirects[${i}] : destination absente`);
});

if (fautes.length) {
  console.error('\nvercel.json — le déploiement serait refusé :');
  fautes.forEach(f => console.error('  ✗ ' + f));
  console.error('');
  process.exit(1);
}
console.log('  vercel.json  ✓ valide pour Vercel');
