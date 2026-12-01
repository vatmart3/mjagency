/* =========================================================
   MJ AGENCY — La minification n'a-t-elle rien changé ?

   Né d'un vrai bug : le minificateur supprimait les espaces autour du
   « + », ce qui rendait tout calc() invalide. Le navigateur jetait la
   déclaration sans rien dire, et le hero perdait son padding sur
   téléphone. Rien dans le fichier ne le laissait voir.

   La seule vérification qui vaut est donc comparative : on charge la
   même page deux fois, une fois avec la feuille source et une fois avec
   la minifiée, et on compare les styles RÉELLEMENT CALCULÉS sur un
   large échantillon d'éléments.

   Usage : node verifier-css.js   (le serveur local doit tourner)
   ========================================================= */
'use strict';
const { chromium } = require('/opt/node22/lib/node_modules/playwright/index.js');

const BASE = process.env.BASE || 'http://127.0.0.1:8100';
const PAGES = ['/index', '/tarifs', '/contact', '/zone-intervention',
               '/creation-site-internet-sete', '/guides/site-en-location-ou-site-achete'];
const LARGEURS = [[1280, 900], [390, 844]];

/* Les propriétés où une différence se voit : géométrie, couleur, mise en
   page. Inutile de tout comparer, on cherche une rupture, pas un audit. */
const PROPS = ['display', 'position', 'width', 'height', 'paddingTop', 'paddingBottom',
  'paddingLeft', 'marginTop', 'marginBottom', 'color', 'backgroundColor', 'fontSize',
  'fontWeight', 'lineHeight', 'borderRadius', 'gridTemplateColumns', 'flexDirection',
  'justifyContent', 'alignItems', 'opacity', 'transform', 'zIndex', 'overflow'];

(async () => {
  const b = await chromium.launch({
    executablePath: '/opt/pw-browsers/chromium',
    args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox']
  });

  const soucis = [];

  for (const page of PAGES) {
    for (const [w, h] of LARGEURS) {
      const releve = async (source) => {
        const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 500 });
        const p = await ctx.newPage();
        if (source) {
          /* On repointe la feuille minifiée vers sa source avant que la
             page ne s'affiche. */
          await p.route('**/assets/css/*.min.css', r =>
            r.continue({ url: r.request().url().replace('.min.css', '.css') }));
        }
        await p.goto(BASE + page);
        await p.waitForTimeout(1600);
        const r = await p.evaluate((PROPS) => {
          const out = {};
          /* On écarte ce qui bouge en permanence : le gyroscope, son ombre,
             le bandeau d'avis. Comparer deux instants d'une animation ne dit
             rien de la feuille de style, seulement de l'horloge. */
          /* Le bandeau saisonnier est posé par JavaScript et change la
             hauteur de tête de la page. Entre le relevé source et le
             relevé minifié, il pouvait être là d'un côté et pas de
             l'autre : la comparaison portait alors sur deux mises en
             page différentes, pas sur deux feuilles de style. */
          document.querySelectorAll('[class*="bandeau"]').forEach(e => e.remove());
          document.documentElement.style.setProperty('--bandeau-h', '0px');

          const anime = e => {
            /* Deux sources de mouvement, et aucune ne relève de la
               feuille de style :
                 — une animation CSS en cours ;
                 — une transformation posée en ligne par GSAP, sur la
                   vitrine du hero, que le défilement fait évoluer. Le
                   relevé source et le relevé minifié tombent alors sur
                   deux images différentes de la même animation. */
            if (e.closest('[data-vitrine]')) return true;
            for (let n = e; n && n !== document.body; n = n.parentElement) {
              const cs = getComputedStyle(n);
              if (cs.animationName && cs.animationName !== 'none') return true;
            }
            return false;
          };
          const els = [...document.querySelectorAll('body *')].slice(0, 400).filter(e => !anime(e));
          els.forEach((e, i) => {
            const cs = getComputedStyle(e);
            const cle = i + ':' + e.tagName + '.' + ((e.className.baseVal ?? e.className) || '').toString().split(' ')[0];
            out[cle] = PROPS.map(p => cs[p]).join('|');
          });
          return out;
        }, PROPS);
        await ctx.close();
        return r;
      };

      const [src, min] = [await releve(true), await releve(false)];
      const cles = new Set([...Object.keys(src), ...Object.keys(min)]);
      let n = 0;
      for (const c of cles) {
        if (src[c] === min[c]) continue;
        n++;
        if (n <= 3) {
          const a = (src[c] || '').split('|'), z = (min[c] || '').split('|');
          const diff = PROPS.map((p, i) => a[i] !== z[i] ? `${p} ${a[i]} → ${z[i]}` : null)
            .filter(Boolean).slice(0, 3).join(', ');
          soucis.push(`${page} ${w}px · ${c} : ${diff}`);
        }
      }
      if (n > 3) soucis.push(`${page} ${w}px : ${n - 3} autre(s) écart(s)`);
      console.log(`  ${page.padEnd(42)} ${w}px — ${n ? n + ' écart(s)' : 'identique'}`);
    }
  }

  console.log(soucis.length ? '\n>>> ÉCARTS :\n  ' + soucis.join('\n  ')
                            : '\n>>> la minification ne change rien au rendu');
  if (soucis.length) process.exitCode = 1;
  await b.close();
})();
