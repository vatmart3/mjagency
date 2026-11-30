/* =========================================================
   MJ AGENCY — Minification des feuilles de style

   Nos CSS sont longuement commentés, et c'est voulu : un choix de
   conception qui n'est écrit nulle part se perd. Mais ces commentaires
   n'ont rien à faire sur la ligne du visiteur — mesuré à 374 ms de
   blocage du rendu sur l'accueil.

   D'où ce découpage : style.css reste la source, lisible et commentée,
   et style.min.css est ce que les pages chargent. On ne touche jamais
   au fichier .min à la main.

   Le minificateur est volontairement conservateur. Il ne réécrit pas
   les valeurs, ne réordonne rien, ne fusionne pas les règles : il
   enlève les commentaires et l'espace inutile, rien d'autre. Un
   minificateur agressif sur un CSS qui joue sur l'ordre de la cascade
   est un bon moyen de casser une page sans savoir pourquoi.

   Usage : node build-css.js   (appelé par build-locales.js)
   ========================================================= */
'use strict';

const fs = require('fs');
const path = require('path');

/* Parcours caractère par caractère : c'est la seule façon sûre de ne pas
   confondre un commentaire avec un /* qui vivrait dans une chaîne ou
   dans une url(data:...). Une expression régulière se ferait piéger. */
function minifier(css) {
  let out = '';
  let i = 0;
  const n = css.length;

  while (i < n) {
    const c = css[i];

    // --- Commentaire ---
    if (c === '/' && css[i + 1] === '*') {
      const fin = css.indexOf('*/', i + 2);
      i = fin === -1 ? n : fin + 2;
      // Un commentaire enlevé laisse la place d'une espace : sans elle,
      // « a /*x*/ b » deviendrait « ab ».
      if (out && !/[\s{};:,>+~(]$/.test(out)) out += ' ';
      continue;
    }

    // --- Chaîne : recopiée telle quelle, échappements compris ---
    if (c === '"' || c === "'") {
      const guillemet = c;
      out += c; i++;
      while (i < n) {
        if (css[i] === '\\') { out += css[i] + (css[i + 1] || ''); i += 2; continue; }
        out += css[i];
        if (css[i] === guillemet) { i++; break; }
        i++;
      }
      continue;
    }

    // --- url(...) sans guillemets : recopiée telle quelle ---
    if ((c === 'u' || c === 'U') && /^url\(/i.test(css.slice(i, i + 4))) {
      const fin = css.indexOf(')', i);
      if (fin !== -1 && !/["']/.test(css.slice(i + 4, fin))) {
        out += css.slice(i, fin + 1); i = fin + 1; continue;
      }
    }

    // --- Espace : réduite à une seule, supprimée autour des séparateurs ---
    if (/\s/.test(c)) {
      let j = i;
      while (j < n && /\s/.test(css[j])) j++;
      const avant = out[out.length - 1] || '';
      const apres = css[j] || '';
      /* On garde une espace sauf de part et d'autre des quelques signes
         qui n'en ont jamais besoin.

         + - > ~ en sont volontairement exclus. Ce sont des combinateurs de
         sélecteur, où l'espace est facultatif — mais ce sont AUSSI des
         opérateurs dans calc() et dans les requêtes de média à intervalle,
         où l'espace est OBLIGATOIRE. « calc(108px + var(--x)) » écrit
         « calc(108px+var(--x)) » est invalide : la déclaration entière est
         jetée par le navigateur, en silence. C'est exactement ce qui est
         arrivé au padding du hero. */
      if (avant && apres && !/[{};:,(\[]/.test(avant) && !/[{};:,)\]]/.test(apres)) out += ' ';
      i = j;
      continue;
    }

    out += c;
    i++;
  }

  return out
    .replace(/;\}/g, '}')        // le dernier point-virgule d'un bloc ne sert à rien
    .replace(/\s*([{};:,])\s*/g, '$1')
    .trim();
}

const fichiers = ['assets/css/style.css', 'assets/css/noel.css'];
const resultats = [];

for (const f of fichiers) {
  const p = path.join(__dirname, f);
  if (!fs.existsSync(p)) continue;
  const src = fs.readFileSync(p, 'utf8');
  const min = minifier(src);
  const sortie = p.replace(/\.css$/, '.min.css');
  fs.writeFileSync(sortie,
    `/* Généré par build-css.js — ne pas modifier. La source est ${path.basename(f)}. */\n` + min);
  resultats.push([path.basename(f), src.length, min.length]);
}

/* Garde-fou : une minification qui perd une accolade casse tout le site
   en silence. On compte les blocs avant et après. */
for (const f of fichiers) {
  const p = path.join(__dirname, f);
  if (!fs.existsSync(p)) continue;
  const compte = s => [(s.match(/\{/g) || []).length, (s.match(/\}/g) || []).length];
  const [a1, a2] = compte(fs.readFileSync(p, 'utf8'));
  const [b1, b2] = compte(fs.readFileSync(p.replace(/\.css$/, '.min.css'), 'utf8'));
  if (a1 !== b1 || a2 !== b2) {
    throw new Error(`${f} : ${a1}/${a2} accolades avant, ${b1}/${b2} après — minification abandonnée`);
  }
}

/* Second garde-fou, né d'un vrai bug : un calc dont les espaces ont
   disparu autour de + ou de - est invalide, et le navigateur jette la
   déclaration sans rien dire. */
for (const f of fichiers) {
  const p = path.join(__dirname, f.replace(/\.css$/, '.min.css'));
  if (!fs.existsSync(p)) continue;
  const min = fs.readFileSync(p, 'utf8');
  const fautifs = min.match(/calc\([^()]*[\w%)][+-][\w(]/g);
  if (fautifs) {
    throw new Error(`${f} : calc() sans espace autour de l'opérateur — ` +
                    `${fautifs.slice(0, 3).join(', ')}`);
  }
}

/* Troisième garde-fou, né lui aussi d'un vrai bug : une fin de commentaire
   orpheline, laissée là où aucun commentaire n'était ouvert.

   En complétant un commentaire du CSS j'avais laissé la fin de l'ancien en
   place, si bien que ma phrase se retrouvait hors commentaire. Le navigateur
   la lisait comme un sélecteur, cherchait son bloc, et avalait la règle
   suivante avec. Rien dans la page ne le signalait : la feuille se chargeait,
   la règle manquait simplement. Il a fallu que Lighthouse mesure le LCP à
   2,87 s au lieu de 1,47 pour qu'on la voie disparaître.

   Les accolades, elles, restaient équilibrées : le premier garde-fou ne
   pouvait rien voir. Celui-ci lit la source commentaire par commentaire.

   (Et le piège se referme aussi en JavaScript : écrire la séquence en
   toutes lettres dans ce commentaire-ci le fermait au milieu.) */
for (const f of fichiers) {
  const p = path.join(__dirname, f);
  if (!fs.existsSync(p)) continue;
  const src = fs.readFileSync(p, 'utf8');
  let i = 0, ligne = 1;
  while (i < src.length) {
    if (src[i] === '\n') ligne++;
    if (src.startsWith('/*', i)) {
      const fin = src.indexOf('*/', i + 2);
      if (fin === -1) throw new Error(`${f} : commentaire ouvert ligne ${ligne} et jamais fermé`);
      ligne += (src.slice(i, fin).match(/\n/g) || []).length;
      i = fin + 2;
      continue;
    }
    if (src.startsWith('*/', i)) {
      throw new Error(`${f} : « */ » orphelin ligne ${ligne} — le navigateur jetterait ` +
                      `la règle qui suit sans rien dire`);
    }
    i++;
  }
}

for (const [nom, avant, apres] of resultats) {
  console.log(`  ${nom.padEnd(12)} ${(avant / 1024).toFixed(1)} Ko → ${(apres / 1024).toFixed(1)} Ko ` +
              `(−${Math.round((1 - apres / avant) * 100)} %)`);
}
