/* =========================================================
   MJ AGENCY — build du fichier unique
   Assemble les 4 pages + CSS + JS en un seul onepage.html
   autonome (navigation interne via le routeur de main.js).

   Usage : node build.js
   ========================================================= */
'use strict';
const fs = require('fs');
const path = require('path');

const root = __dirname;
const read = f => fs.readFileSync(path.join(root, f), 'utf8');

const PAGES = [
  ['index.html', 'home'],
  ['work.html', 'work'],
  ['studio.html', 'studio'],
  ['contact.html', 'contact'],
];

/* Extrait le contenu entre deux marqueurs (bornes incluses en option) */
function slice(html, startMarker, endMarker, { keepMarkers = false } = {}) {
  const s = html.indexOf(startMarker);
  if (s === -1) throw new Error(`Marqueur introuvable : ${startMarker}`);
  const e = html.indexOf(endMarker, s + startMarker.length);
  if (e === -1) throw new Error(`Fin introuvable : ${endMarker}`);
  return keepMarkers
    ? html.slice(s, e + endMarker.length)
    : html.slice(s + startMarker.length, e);
}

const SITE = 'https://www.mjagency.eu';

/* Les liens inter-pages deviennent des cibles du routeur */
function toRouterLinks(html) {
  return html
    /* Les quatre pages que l'aperçu embarque : elles passent par le routeur. */
    .replace(/href="\/?(index|work|studio|contact)(\.html)?"/g,
      (_, name) => `href="#" data-go="${name === 'index' ? 'home' : name}"`)
    .replace(/href="\/"/g, 'href="#" data-go="home"')
    /* Toutes les autres pages du site existent en ligne mais pas dans ce
       fichier unique : on les pointe sur le site plutôt que nulle part. */
    .replace(/href="\/([a-z0-9/-]+)(\.html)?(#[^"]*)?"/g,
      (_, chemin, __, ancre) => `href="${SITE}/${chemin}${ancre || ''}" target="_blank" rel="noopener"`);
}

/* Le fichier unique n'emporte pas les dossiers voisins : un lien relatif
   vers un site client n'y mène nulle part. On le pointe donc sur la version
   en ligne, ouverte dans un nouvel onglet. */
function toExternalSites(html) {
  return html.replace(
    /href="([a-z0-9-]+)\/index\.html"/g,
    (_, dir) => `href="${SITE}/${dir}" target="_blank" rel="noopener"`
  );
}

const index = read('index.html');

const nav        = toRouterLinks(slice(index, '<header class="nav"', '</header>', { keepMarkers: true }));
const mobileMenu = toRouterLinks(slice(index, '<nav class="mobile-menu"', '</nav>', { keepMarkers: true }));
const footer     = toRouterLinks(slice(index, '<footer class="footer container">', '</footer>', { keepMarkers: true }));

const bodies = PAGES.map(([file, name]) => {
  const inner = slice(read(file), '<main class="wrap">', '</main>');
  return `<div class="page${name === 'home' ? ' active' : ''}" id="page-${name}">\n${toExternalSites(toRouterLinks(inner))}\n</div>`;
}).join('\n\n');

const out = `<title>MJ Agency — Studio créatif digital</title>

<script>
/* Ce build est injecté dans un <head> fourni par l'hôte : sans balise viewport,
   un téléphone rendrait la page sur une largeur de 980 px. On la pose nous-mêmes,
   le plus tôt possible, et seulement si elle manque. */
(function(){
  if (document.querySelector('meta[name="viewport"]')) return;
  var m = document.createElement('meta');
  m.name = 'viewport';
  m.content = 'width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content';
  document.head.appendChild(m);
})();
</script>

<style>
${read('assets/css/style.min.css')}
${read('assets/css/noel.min.css')}
/* Le build en fichier unique n'affiche qu'une page à la fois */
.page{display:none}
.page.active{display:block}
</style>

<noscript><style>
  .reveal,.rs>*{opacity:1!important;transform:none!important}
  .loader{display:none}
</style></noscript>

<canvas id="bg-canvas"></canvas>

${nav}

${mobileMenu}

<main class="wrap">

${bodies}

</main>

${footer}

<script>
${read('assets/js/bg.js')}
</script>
<script>
${read('assets/js/main.js')}
</script>

<!-- THÈME DE NOËL — version fichier unique.
     L'amorce des pages normales télécharge le thème ; ici tout est déjà
     inline, elle se réduit donc au test de période. Les liens du thème
     pointent vers des fichiers absents de ce build : dans l'aperçu ils ne
     mènent nulle part, c'est attendu. -->
<script>
(function(){
  try{
    var q = new URLSearchParams(location.search).get('theme');
    if (q === 'normal') return;
    var on = (q === 'noel');
    if (!on) {
      var p = new Intl.DateTimeFormat('fr-FR', { timeZone:'Europe/Paris',
                month:'2-digit', day:'2-digit' })
              .formatToParts(new Date())
              .reduce(function(a,x){ a[x.type]=x.value; return a; }, {});
      on = (+p.month === 12 && +p.day >= 1) || (+p.month === 1 && +p.day <= 6);
    }
    if (!on) return;
    var r = document.documentElement;
    r.className = (r.className ? r.className + ' ' : '') + 'theme-noel';
    document.body.classList.add('p-home');
  } catch (e) {}
})();
${read('assets/js/noel-config.js')}
${read('assets/js/noel.js')}
</script>
`;

fs.writeFileSync(path.join(root, 'onepage.html'), out);
console.log(`onepage.html généré — ${(out.length / 1024).toFixed(1)} Ko`);
