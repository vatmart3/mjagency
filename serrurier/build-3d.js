/* Produit assets/js/cylindre.min.js à partir de assets/src/cylindre.js.

   Three.js n'est plus distribué en version minifiée : on l'assemble ici,
   avec seulement les classes dont le cylindre a besoin, en un seul fichier
   classique (window.Cylindre). esbuild et three ne sont nécessaires qu'au
   moment de cette commande, pas pour servir le site :

     npm i --no-save esbuild three@0.187.0
     node serrurier/build-3d.js
*/
'use strict';
const path = require('path');
require('esbuild').buildSync({
  entryPoints: [path.join(__dirname, 'assets/src/cylindre.js')],
  outfile: path.join(__dirname, 'assets/js/cylindre.min.js'),
  bundle: true,
  minify: true,
  format: 'iife',
  globalName: 'Cylindre',
  target: ['es2019'],
  legalComments: 'eof',
  logLevel: 'info',
});
