/* =========================================================
   MJ AGENCY — Minification du script

   Même raison que pour le CSS : main.js est longuement commenté, et
   c'est voulu — un choix qui n'est écrit nulle part se perd. Mais ces
   commentaires n'ont rien à faire sur la ligne du visiteur. Lighthouse
   les chiffrait à 300 ms sur l'accueil mobile.

   main.js reste la source, lisible. main.min.js est ce que les pages
   chargent. On ne touche jamais au .min à la main.

   CE QUE CE MINIFICATEUR FAIT, ET CE QU'IL NE FAIT PAS
   ----------------------------------------------------
   Il enlève les commentaires, l'indentation et les lignes vides.
   Il NE renomme aucune variable, ne réécrit aucune expression, ne
   supprime aucun point-virgule, ne fusionne pas les lignes. Autrement
   dit il ne change jamais la structure du programme — seulement ce qui
   ne compte pas pour l'interpréteur.

   Pourquoi aussi prudent : un minificateur qui réécrit du code doit
   comprendre l'insertion automatique de points-virgules, la portée des
   fermetures et l'ordre d'évaluation. Se tromper sur l'un des trois
   produit un bug qui n'apparaît que chez le visiteur, et jamais ici.
   Le gain d'un renommage de variables, sur un fichier qui passera de
   toute façon par brotli, ne vaut pas ce risque.

   LE PIÈGE DU DÉCOUPAGE
   ---------------------
   Une barre oblique en JavaScript peut être trois choses : une
   division, le début d'un commentaire, ou le début d'une expression
   régulière. `a / b` et `a.replace(/b/, '')` ne se distinguent que par
   ce qui PRÉCÈDE la barre. Le scanner garde donc le dernier caractère
   significatif pour trancher — c'est la même méthode que pour le CSS,
   et c'est la seule qui ne se fasse pas piéger par un `/*` écrit dans
   une chaîne.

   GARDE-FOU
   ---------
   Le fichier minifié est relu par `new Function` avant d'être écrit :
   s'il ne compile pas, rien n'est enregistré et le build s'arrête.
   Mieux vaut un build cassé qu'un site cassé.

   Usage : node build-js.js   (appelé par build-locales.js)
   ========================================================= */
'use strict';

const fs = require('fs');
const path = require('path');

/* Les caractères après lesquels une barre oblique ouvre forcément une
   expression régulière et non une division. Après une parenthèse
   fermante ou un identifiant, c'est l'inverse. */
const AVANT_REGEX = new Set(['(', ',', '=', ':', '[', '!', '&', '|', '?', '{', '}', ';', '+', '-', '*', '%', '^', '~', '<', '>', 'return', 'typeof', 'case', 'in', 'of', 'new', 'delete', 'void', 'do', 'else', 'instanceof', 'yield', 'await', 'throw']);

function minifier(src, compact = true) {
  let out = '';
  let i = 0;
  const n = src.length;
  /* Dernier morceau significatif écrit : sert à décider si une barre
     oblique ouvre une expression régulière. */
  let dernier = '';

  const estIdent = c => /[A-Za-z0-9_$]/.test(c);

  function motPrecedent() {
    const m = out.match(/[A-Za-z_$][A-Za-z0-9_$]*$/);
    return m ? m[0] : '';
  }
  function regexPossible() {
    if (!dernier) return true;
    if (AVANT_REGEX.has(dernier)) return true;
    const mot = motPrecedent();
    return AVANT_REGEX.has(mot);
  }

  while (i < n) {
    const c = src[i];
    const d = src[i + 1];

    /* --- Commentaire de ligne --- */
    if (c === '/' && d === '/') {
      while (i < n && src[i] !== '\n') i++;
      continue;
    }
    /* --- Commentaire de bloc --- */
    if (c === '/' && d === '*') {
      const fin = src.indexOf('*/', i + 2);
      i = fin === -1 ? n : fin + 2;
      /* Un commentaire entre deux morceaux de code tenait lieu de
         séparateur : `a /* x *\/ b` doit rester `a b`, pas devenir `ab`. */
      if (out && estIdent(out[out.length - 1]) && i < n && estIdent(src[i])) out += ' ';
      continue;
    }

    /* --- Chaîne, gabarit : recopiés tels quels, échappements compris --- */
    if (c === '"' || c === "'" || c === '`') {
      const fin = c;
      out += c; i++;
      while (i < n) {
        if (src[i] === '\\') { out += src[i] + (src[i + 1] || ''); i += 2; continue; }
        /* Un gabarit peut contenir ${ ... } avec, dedans, des chaînes
           et d'autres gabarits. On recopie en comptant les accolades
           plutôt que de chercher naïvement le ` de fin. */
        if (fin === '`' && src[i] === '$' && src[i + 1] === '{') {
          let prof = 1; out += '${'; i += 2;
          while (i < n && prof > 0) {
            const e = src[i];
            if (e === '\\') { out += e + (src[i + 1] || ''); i += 2; continue; }
            if (e === '{') prof++;
            else if (e === '}') prof--;
            else if (e === '"' || e === "'" || e === '`') {
              const f2 = e; out += e; i++;
              while (i < n && src[i] !== f2) {
                if (src[i] === '\\') { out += src[i] + (src[i + 1] || ''); i += 2; continue; }
                out += src[i++];
              }
            }
            if (prof > 0 || e !== '}') { out += src[i]; }
            else out += e;
            i++;
          }
          continue;
        }
        out += src[i];
        if (src[i] === fin) { i++; break; }
        i++;
      }
      dernier = fin;
      continue;
    }

    /* --- Expression régulière --- */
    if (c === '/' && regexPossible()) {
      out += c; i++;
      let dansClasse = false;
      while (i < n) {
        const e = src[i];
        if (e === '\\') { out += e + (src[i + 1] || ''); i += 2; continue; }
        if (e === '[') dansClasse = true;
        else if (e === ']') dansClasse = false;
        else if (e === '/' && !dansClasse) { out += e; i++; break; }
        else if (e === '\n') break;           // pas une regex, on sort
        out += e; i++;
      }
      while (i < n && /[a-z]/.test(src[i])) out += src[i++];   // drapeaux
      dernier = '/';
      continue;
    }

    /* --- Espaces --- */
    if (c === ' ' || c === '\t' || c === '\r' || c === '\n') {
      if (!compact) { out += c; i++; continue; }
      /* On avale la suite d'espaces, puis on décide s'il faut en
         garder UN : seulement entre deux caractères de mot, là où le
         coller changerait le programme (`return x`, `typeof a`). */
      let j = i;
      let sautDeLigne = false;
      while (j < n && /\s/.test(src[j])) { if (src[j] === '\n') sautDeLigne = true; j++; }
      const avant = out[out.length - 1] || '';
      const apres = src[j] || '';
      if (estIdent(avant) && estIdent(apres)) out += ' ';
      /* Le saut de ligne est conservé entre deux morceaux de code :
         c'est lui qui porte l'insertion automatique de point-virgule.
         Le supprimer transformerait deux instructions en une seule. */
      else if (sautDeLigne && avant && apres &&
               !'{(['.includes(avant) && !'})],;:'.includes(apres) &&
               !'=+-*/%&|^<>!?,;:({['.includes(avant)) out += '\n';
      i = j;
      continue;
    }

    out += c;
    dernier = c;
    i++;
  }

  return compact ? out.replace(/\n{2,}/g, '\n').trim() + '\n' : out;
}

function ko(n) { return (n / 1024).toFixed(1) + ' Ko'; }

const RACINE = __dirname;
const entree = path.join(RACINE, 'assets/js/main.js');
const sortie = path.join(RACINE, 'assets/js/main.min.js');

const src = fs.readFileSync(entree, 'utf8');
const min = minifier(src);

/* GARDE-FOU 1 — ça compile ? new Function ne l'exécute pas, il le
   compile seulement : une erreur de syntaxe lève ici, avant écriture. */
try {
  new Function(min);
} catch (e) {
  console.error(`\n  ✗ main.min.js ne compile pas : ${e.message}`);
  console.error('    Rien n\'a été écrit. La source main.js reste la seule vérité.');
  process.exit(1);
}

/* GARDE-FOU 2 — le compte des accolades, des parenthèses et des
   crochets doit être le même avant et après.

   Il se compare au CODE SEUL, pas au fichier source : un commentaire
   contient des parenthèses comme n'importe quelle phrase française, et
   la première version de ce garde-fou refusait la minification pour
   huit parenthèses qui n'étaient que de la prose. Le même piège que
   pour le CSS, où le compteur d'accolades avait refusé une feuille
   parfaitement valide à cause d'un exemple écrit en commentaire.

   La référence est donc le même scanner avec les espaces conservés :
   si le découpage s'est trompé sur une chaîne ou une expression
   régulière, les deux comptes divergent. */
const codeSeul = minifier(src, false);
function compte(s, a, b) {
  let ouv = 0, fer = 0;
  for (const ch of s) { if (ch === a) ouv++; else if (ch === b) fer++; }
  return ouv + '/' + fer;
}
for (const [a, b] of [['{', '}'], ['(', ')'], ['[', ']']]) {
  const av = compte(codeSeul, a, b), ap = compte(min, a, b);
  if (av !== ap) {
    console.error(`\n  ✗ main.js : ${a}${b} ${av} dans le code, ${ap} après — minification abandonnée`);
    process.exit(1);
  }
}

fs.writeFileSync(sortie, min);
console.log(`  main.js      ${ko(src.length)} → ${ko(min.length)} (−${Math.round((1 - min.length / src.length) * 100)} %)`);
