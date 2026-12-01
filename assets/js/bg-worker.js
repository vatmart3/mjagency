/* =========================================================
   MJ AGENCY — Le moteur du fond 3D

   Ce fichier sert deux fois, sans être écrit deux fois :

     — chargé par `new Worker(...)`, il rend hors du thread principal
       (le bloc tout en bas prend alors la main) ;
     — chargé par une balise <script>, il se contente de poser
       self.MJ_RENDU, que bg.js appelle sur le thread principal quand
       OffscreenCanvas n'est pas disponible.

   Le découpage qui change tout par rapport à la version précédente :
   le voile de couleur n'est plus recalculé pour chaque pixel à chaque
   image. Il part dans une texture au quart de la définition, rafraîchie
   dix fois par seconde au plus, et le passage principal se contente
   d'aller y lire. Comme le voile ne fait que glisser avec le défilement,
   on rattrape ce glissement en décalant la lecture — le retard ne se
   voit donc pas, même en défilant vite.

   Pour un pixel qui ne touche pas le ruban — c'est-à-dire la quasi
   totalité de l'écran — il ne reste qu'une lecture de texture, l'ombre
   portée, le dégagement du titre et le tramage. Avant, ces pixels-là
   payaient vingt évaluations de bruit chacun.
   ========================================================= */
'use strict';

self.MJ_RENDU = function creerRendu(options) {
  var gl = options.gl;
  var petit = !!options.petit;

  /* ---- Les crans de qualité ----
     Le premier est celui qu'on vise, on descend si la machine ne suit pas.
     Mobile part plus bas : l'écran est petit, la mise à l'échelle par le
     CSS se voit beaucoup moins que les saccades. */
  var CRANS = petit ? [0.50, 0.42, 0.34] : [0.60, 0.50, 0.40];
  var cran = 0;

  var PAS = petit ? 32 : 48;          // pas de la marche de rayons
  var DIV_VOILE = 4;                  // le voile est rendu au quart

  /* ---------- Les deux programmes ---------- */

  var VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

  /* Le bruit et le brouillard fractal : inchangés, mais ils ne tournent
     plus que dans le passage « voile », au quart de la définition. */
  var BRUIT = [
    'mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }',
    'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float bruit(vec2 p){',
    '  vec2 i = floor(p), f = fract(p);',
    '  float a = hash(i),                  b = hash(i + vec2(1.0, 0.0));',
    '  float c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));',
    '  vec2 u = f * f * (3.0 - 2.0 * f);',
    '  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;',
    '}',
    'float fbm(vec2 p){',
    '  float v = 0.0, a = 0.5;',
    '  for (int i = 0; i < 4; i++){ v += a * bruit(p); p = rot(0.6) * p * 2.02; a *= 0.5; }',
    '  return v;',
    '}'
  ].join('\n');

  /* ---- Passage 1 : le voile ----
     Exactement les mêmes couleurs et les mêmes fréquences qu'avant, pour
     que le rendu ne bouge pas d'un cheveu. Seule la définition change. */
  var FRAG_VOILE =
    'precision highp float;\n' +
    'uniform vec2 u_res; uniform float u_time; uniform vec2 u_mouse; uniform float u_scroll;\n' +
    BRUIT + '\n' +
    'void main(){\n' +
    '  vec2 q = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;\n' +
    '  vec2 m = (u_mouse - 0.5);\n' +
    '  vec2 d = q;\n' +
    '  d.y += u_scroll * 0.42;\n' +
    '  d = rot(u_scroll * 0.10) * d;\n' +
    '  vec2 w1 = vec2(fbm(d * 1.10 + u_time * 0.018 + m * 0.16), fbm(d * 1.10 - u_time * 0.014 + 3.1));\n' +
    '  vec2 w2 = vec2(fbm(d * 1.35 + w1 * 1.2 + u_time * 0.023), fbm(d * 1.35 + w1 * 1.2 - u_time * 0.018));\n' +
    '  float f = fbm(d * 1.20 + w2 * 1.1);\n' +
    '  vec3 blanc   = vec3(1.000, 1.000, 1.000);\n' +
    '  vec3 casse   = vec3(0.961, 0.961, 0.969);\n' +
    '  vec3 bleute  = vec3(0.898, 0.933, 0.984);\n' +
    '  vec3 lavande = vec3(0.941, 0.925, 0.973);\n' +
    '  vec3 col = mix(blanc, casse, smoothstep(0.22, 0.78, f));\n' +
    '  col = mix(col, bleute,  smoothstep(0.30, 0.80, w2.x));\n' +
    '  col = mix(col, lavande, smoothstep(0.36, 0.86, w1.y) * 0.80);\n' +
    '  gl_FragColor = vec4(col, 1.0);\n' +
    '}';

  /* ---- Passage 2 : le ruban, par-dessus le voile ---- */
  var FRAG_OBJET =
    'precision highp float;\n' +
    'uniform vec2  u_res;\n' +
    'uniform float u_time;\n' +
    'uniform vec2  u_mouse;\n' +
    'uniform float u_scroll;\n' +
    'uniform vec2  u_decal;\n' +
    'uniform float u_taille;\n' +
    'uniform float u_petit;\n' +
    'uniform float u_elan;\n' +
    'uniform sampler2D u_voile;\n' +
    'uniform float u_glisse;   // rattrapage du retard du voile\n' +
    'uniform float u_fondu;    // 0 au démarrage, 1 une fois fondu\n' +
    '\n' +
    'mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }\n' +
    'float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\n' +
    '\n' +
    'float g_ay, g_ax;\n' +
    '\n' +
    'float objet(vec3 p){\n' +
    '  p /= u_taille;\n' +
    '  p.yz = rot(g_ax) * p.yz;\n' +
    '  p.xz = rot(g_ay) * p.xz;\n' +
    '  float a = atan(p.z, p.x);\n' +
    '  float r = length(p.xz) - 1.22;\n' +
    '  vec2  q = vec2(r, p.y);\n' +
    '  q = rot(a * 1.5) * q;\n' +
    '  q.x = abs(q.x) - 0.40;\n' +
    '  return (length(q) - 0.205) * u_taille;\n' +
    '}\n' +
    '\n' +
    'vec3 normale(vec3 p){\n' +
    '  vec2 e = vec2(0.0022, 0.0);\n' +
    '  return normalize(vec3(\n' +
    '    objet(p + e.xyy) - objet(p - e.xyy),\n' +
    '    objet(p + e.yxy) - objet(p - e.yxy),\n' +
    '    objet(p + e.yyx) - objet(p - e.yyx)));\n' +
    '}\n' +
    '\n' +
    '/* Trois sondes au lieu de cinq. Les deux dernières ne pesaient plus\n' +
    '   que quelques millièmes dans le résultat (le poids est multiplié par\n' +
    '   0,72 à chaque pas) : on compense par le facteur final. */\n' +
    'float occlusion(vec3 p, vec3 n){\n' +
    '  float o = 0.0, s = 1.0;\n' +
    '  for (int i = 1; i <= 3; i++){\n' +
    '    float h = 0.022 * float(i) * float(i);\n' +
    '    o += (h - objet(p + n * h)) * s;\n' +
    '    s *= 0.72;\n' +
    '  }\n' +
    '  return clamp(1.0 - 2.55 * o, 0.0, 1.0);\n' +
    '}\n' +
    '\n' +
    'vec3 environnement(vec3 n){\n' +
    '  float h = n.y * 0.5 + 0.5;\n' +
    '  vec3 c = mix(vec3(0.855, 0.870, 0.905), vec3(1.0), smoothstep(0.38, 1.0, h));\n' +
    '  c = mix(c, vec3(0.800, 0.860, 0.960), smoothstep(0.46, 0.0, h) * 0.55);\n' +
    '  return c;\n' +
    '}\n' +
    '\n' +
    'void main(){\n' +
    '  vec2 q = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;\n' +
    '  float t = u_time;\n' +
    '  vec2  m = (u_mouse - 0.5);\n' +
    '\n' +
    '  /* Le voile vient de la texture. Le décalage vertical rattrape ce qui\n' +
    '     a défilé depuis son dernier calcul : le glissement est une simple\n' +
    '     translation, donc une lecture décalée le reproduit à l identique. */\n' +
    '  vec2 uv = gl_FragCoord.xy / u_res;\n' +
    '  uv.y += u_glisse;\n' +
    '  vec3 col = texture2D(u_voile, clamp(uv, 0.001, 0.999)).rgb;\n' +
    '\n' +
    '  vec2 p2 = q - u_decal;\n' +
    '  float rayon = 0.78 * u_taille;\n' +
    '  float ombre = smoothstep(rayon, 0.0, length((p2 - vec2(0.06, -0.07)) * vec2(1.0, 1.15)));\n' +
    '  ombre *= mix(1.0, 1.0 - smoothstep(0.22, 0.80, u_scroll), u_petit);\n' +
    '  col = mix(col, vec3(0.878, 0.890, 0.914), ombre * 0.55);\n' +
    '\n' +
    '  g_ay = t * 0.16 + u_scroll * 1.05 + m.x * 0.40 + u_elan * 0.85;\n' +
    '  g_ax = 0.34 + sin(t * 0.11) * 0.16 - m.y * 0.22 + u_elan * 0.22;\n' +
    '\n' +
    '  vec3 ro = vec3(0.0, 0.0, 3.9);\n' +
    '  vec3 rd = normalize(vec3(p2, -1.65));\n' +
    '\n' +
    '  float R = 1.83 * u_taille;\n' +
    '  float b = dot(ro, rd), c = dot(ro, ro) - R * R;\n' +
    '  float delta = b * b - c;\n' +
    '\n' +
    '  /* Hors de la sphère englobante : on sort tout de suite. Aucune normale,\n' +
    '     aucune occlusion, aucun bruit — c est le cas de la très grande\n' +
    '     majorité des pixels. */\n' +
    '  if (delta > 0.0){\n' +
    '    float rd_ = sqrt(delta);\n' +
    '    float t0 = max(-b - rd_, 0.0), t1 = -b + rd_;\n' +
    '    float dist = t0, h = 1.0;\n' +
    '    for (int i = 0; i < ' + PAS + '; i++){\n' +
    '      h = objet(ro + rd * dist);\n' +
    '      if (h < 0.0012 || dist > t1) break;\n' +
    '      dist += h * 0.55;\n' +
    '    }\n' +
    '    if (dist <= t1 && h < 0.008){\n' +
    '      vec3 pos = ro + rd * dist;\n' +
    '      vec3 n   = normale(pos);\n' +
    '      float ao = occlusion(pos, n);\n' +
    '      vec3 l1 = normalize(vec3(-0.52, 0.78, 0.52));\n' +
    '      vec3 l2 = normalize(vec3( 0.82, 0.12, 0.34));\n' +
    '      float dif1 = max(dot(n, l1), 0.0);\n' +
    '      float dif2 = max(dot(n, l2), 0.0);\n' +
    '      float spe1 = pow(max(dot(reflect(-l1, n), -rd), 0.0), 46.0);\n' +
    '      float spe2 = pow(max(dot(reflect(-l2, n), -rd), 0.0), 18.0);\n' +
    '      float fres = pow(1.0 - max(dot(n, -rd), 0.0), 2.6);\n' +
    '      vec3 mat = vec3(1.0);\n' +
    '      vec3 o = mat * environnement(n) * (0.34 + 0.60 * dif1);\n' +
    '      o += mat * dif2 * vec3(0.78, 0.85, 1.00) * 0.28;\n' +
    '      o *= mix(0.55, 1.0, ao);\n' +
    '      o += spe1 * 0.62;\n' +
    '      o += spe2 * vec3(0.30, 0.58, 1.00) * 0.22;\n' +
    '      o += fres * vec3(0.00, 0.44, 0.89) * 0.75;\n' +
    '      float couv = 1.0 - smoothstep(0.0012, 0.005, h);\n' +
    '      couv *= mix(1.0, mix(0.46, 1.0, 1.0 - smoothstep(0.20, 0.92, u_scroll)), u_petit);\n' +
    '      col = mix(col, min(o, vec3(1.0)), couv * 0.94);\n' +
    '    }\n' +
    '  }\n' +
    '\n' +
    '  float sx = gl_FragCoord.x / u_res.x - 0.5;\n' +
    '  float bx = 1.0 - smoothstep(0.19, 0.44, abs(sx + 0.04));\n' +
    '  float by = 1.0 - smoothstep(0.20, 0.48, abs(q.y - 0.16));\n' +
    '  float degage = bx * by * (1.0 - smoothstep(0.05, 0.85, u_scroll));\n' +
    '  col = mix(col, vec3(1.0), degage * 0.88);\n' +
    '\n' +
    '  float grain = (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.006;\n' +
    '  gl_FragColor = vec4(col + grain, u_fondu);\n' +
    '}';

  /* ---------- Compilation ---------- */
  function compiler(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
    return s;
  }
  function lier(fragSrc) {
    var vs = compiler(gl.VERTEX_SHADER, VERT);
    var fs = compiler(gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) return null;
    var p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.bindAttribLocation(p, 0, 'p');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    return p;
  }

  var progVoile = lier(FRAG_VOILE);
  var progObjet = lier(FRAG_OBJET);
  if (!progVoile || !progObjet) return null;

  var tampon = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, tampon);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  function uniformes(p, noms) {
    var u = {};
    for (var i = 0; i < noms.length; i++) u[noms[i]] = gl.getUniformLocation(p, 'u_' + noms[i]);
    return u;
  }
  var uV = uniformes(progVoile, ['res', 'time', 'mouse', 'scroll']);
  var uO = uniformes(progObjet, ['res', 'time', 'mouse', 'scroll', 'decal', 'taille', 'petit', 'elan', 'voile', 'glisse', 'fondu']);

  /* ---------- La cible hors écran du voile ---------- */
  var texVoile = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texVoile);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  var cadre = gl.createFramebuffer();

  var L = 1, H = 1, LV = 1, HV = 1;

  function redimensionner(largeurCss, hauteurCss, dpr) {
    var e = CRANS[cran];
    L = Math.max(1, Math.round(largeurCss * dpr * e));
    H = Math.max(1, Math.round(hauteurCss * dpr * e));
    options.canvas.width = L;
    options.canvas.height = H;
    LV = Math.max(1, Math.round(L / DIV_VOILE));
    HV = Math.max(1, Math.round(H / DIV_VOILE));
    gl.bindTexture(gl.TEXTURE_2D, texVoile);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, LV, HV, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, cadre);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texVoile, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    voileFait = 0;                     // le voile doit être refait à la nouvelle taille
  }

  var voileFait = 0;                   // horodatage du dernier calcul du voile
  var voileScroll = 0;                 // défilement au moment de ce calcul
  var MS_VOILE = 100;                  // dix fois par seconde, au plus

  var taille = petit ? 0.22 : 0.40;

  function dessiner(e) {
    // --- le voile, si son tour est venu ---
    if (e.now - voileFait >= MS_VOILE || !voileFait) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, cadre);
      gl.viewport(0, 0, LV, HV);
      gl.useProgram(progVoile);
      gl.uniform2f(uV.res, LV, HV);
      gl.uniform1f(uV.time, e.temps);
      gl.uniform2f(uV.mouse, e.souris[0], e.souris[1]);
      gl.uniform1f(uV.scroll, e.scroll);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      voileFait = e.now;
      voileScroll = e.scroll;
    }

    // --- le ruban, par-dessus ---
    gl.viewport(0, 0, L, H);
    gl.useProgram(progObjet);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texVoile);
    gl.uniform1i(uO.voile, 0);
    gl.uniform2f(uO.res, L, H);
    gl.uniform1f(uO.time, e.temps);
    gl.uniform2f(uO.mouse, e.souris[0], e.souris[1]);
    gl.uniform1f(uO.scroll, e.scroll);
    gl.uniform1f(uO.elan, e.elan);
    gl.uniform1f(uO.taille, taille);
    gl.uniform1f(uO.petit, petit ? 1 : 0);
    gl.uniform1f(uO.glisse, (e.scroll - voileScroll) * 0.42);
    gl.uniform1f(uO.fondu, e.fondu);

    var x = (petit ? 0.09 : 0.45) + Math.sin(e.scroll * 0.42) * (petit ? 0.17 : 0.10);
    var y = (petit ? -0.36 : 0.04) - Math.sin(e.scroll * 0.58) * (petit ? 0.22 : 0.26);
    gl.uniform2f(uO.decal, x, y);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  return {
    dessiner: dessiner,
    redimensionner: redimensionner,
    /* Descend d'un cran. Rend false quand il n'y a plus de cran en dessous :
       l'appelant fige alors la dernière image et arrête la boucle. */
    baisser: function () { if (cran >= CRANS.length - 1) return false; cran++; return true; }
  };
};

/* =========================================================
   Le mode « worker »

   Pas de `document` ici : c'est à ça qu'on reconnaît qu'on tourne dans un
   worker plutôt que derrière une balise <script>.
   ========================================================= */
if (typeof document === 'undefined') {
  (function () {
    var rendu = null, toile = null;
    var etat = { scroll: 0, souris: [0.5, 0.5], elan: 0, temps: 0, now: 0, fondu: 0 };
    var tFondu = 0;
    var cible = { scroll: 0, souris: [0.5, 0.5] };
    var dernierScroll = 0, t0 = 0, dernierDessin = 0, boucle = null;
    var css = { w: 1, h: 1, dpr: 1 };
    var temps = [], FIGE = false;

    var MS = 1000 / 30;                 // trente images par seconde au plus

    var rAF = self.requestAnimationFrame
      ? self.requestAnimationFrame.bind(self)
      : function (f) { return setTimeout(function () { f(Date.now()); }, MS); };
    var annuler = self.cancelAnimationFrame
      ? self.cancelAnimationFrame.bind(self)
      : clearTimeout;

    function image(now) {
      boucle = rAF(image);
      if (now - dernierDessin < MS) return;
      var debut = now;
      dernierDessin = now;

      etat.souris[0] += (cible.souris[0] - etat.souris[0]) * 0.09;
      etat.souris[1] += (cible.souris[1] - etat.souris[1]) * 0.09;
      etat.scroll += (cible.scroll - etat.scroll) * 0.18;
      var dy = cible.scroll - dernierScroll;
      dernierScroll = cible.scroll;
      etat.elan += (dy * 5.5 - etat.elan) * 0.09;
      etat.temps = (now - t0) / 1000;
      etat.now = now;
      /* Fondu de 600 ms depuis l'image fixe, qui reste en fond CSS du
         canvas : on écrit l'alpha dans le framebuffer, le compositeur
         fait le mélange. Passer par l'opacité CSS de l'élément aurait
         effacé l'image fixe en même temps que le canvas. */
      if (etat.fondu < 1) etat.fondu = Math.min(1, (now - tFondu) / 600);

      rendu.dessiner(etat);

      /* Budget d'images : on mesure sur trente images, et si la moyenne
         dépasse vingt millisecondes on descend d'un cran. Au cran le plus
         bas, on fige la dernière image plutôt que de ramer. */
      if (!FIGE) {
        temps.push(performance.now() - debut);
        if (temps.length >= 30) {
          var somme = 0;
          for (var i = 0; i < temps.length; i++) somme += temps[i];
          var moyenne = somme / temps.length;
          temps.length = 0;
          if (moyenne > 20) {
            if (rendu.baisser()) rendu.redimensionner(css.w, css.h, css.dpr);
            else { FIGE = true; arreter(); self.postMessage({ type: 'fige' }); }
          }
        }
      }
    }

    function lancer() { if (!boucle && !FIGE) { dernierDessin = 0; boucle = rAF(image); } }
    function arreter() { if (boucle) { annuler(boucle); boucle = null; } }

    self.onmessage = function (ev) {
      var d = ev.data;
      if (d.type === 'init') {
        toile = d.canvas;
        var gl = toile.getContext('webgl', {
          antialias: false, alpha: true, premultipliedAlpha: false,
          powerPreference: 'low-power', depth: false, stencil: false });
        if (!gl) { self.postMessage({ type: 'echec' }); return; }
        rendu = self.MJ_RENDU({ gl: gl, canvas: toile, petit: d.petit });
        if (!rendu) { self.postMessage({ type: 'echec' }); return; }
        css = { w: d.w, h: d.h, dpr: d.dpr };
        rendu.redimensionner(css.w, css.h, css.dpr);
        t0 = d.now;
        tFondu = d.now;
        cible.scroll = etat.scroll = dernierScroll = d.scroll || 0;
        // Une première image tout de suite, pour avoir quelque chose à fondre.
        image(d.now);
        self.postMessage({ type: 'pret' });
      } else if (d.type === 'etat') {
        cible.scroll = d.scroll;
        if (d.souris) cible.souris = d.souris;
      } else if (d.type === 'taille') {
        css = { w: d.w, h: d.h, dpr: d.dpr };
        if (rendu) rendu.redimensionner(css.w, css.h, css.dpr);
      } else if (d.type === 'lancer') { lancer(); }
      else if (d.type === 'arreter') { arreter(); }
    };
  })();
}
