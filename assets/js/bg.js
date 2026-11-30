/* =========================================================
   MJ AGENCY — Le fond 3D : qui décide, et quand

   Ce fichier ne dessine rien. Il répond à trois questions, dans cet
   ordre, et le rendu lui-même vit dans bg-worker.js :

     1. Cet appareil a-t-il de quoi animer ?  Sinon on s'arrête là, et
        l'image fixe posée par le CSS reste le fond du site. Coût : zéro.
     2. Est-ce le bon moment ?  Jamais pendant le chargement. On attend
        `load`, puis un creux du navigateur, puis un vrai geste du
        visiteur.
     3. Peut-on sortir du thread principal ?  Avec OffscreenCanvas, tout
        le lancer de rayons part dans un worker et la page ne porte plus
        que des messages. Sinon, on rend ici, en version allégée.

   Le fond animé est la signature du site. Il n'est pas supprimé : il
   est simplement devenu gratuit tant que le visiteur n'a rien demandé.
   ========================================================= */
(function () {
  'use strict';

  var canvas = document.getElementById('bg-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'bg-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
  }

  /* L'image fixe est déjà peinte : c'est le background-image CSS de
     #bg-canvas. Si jamais la feuille de style manquait, on remet le
     dégradé d'origine comme dernier filet. */
  if (!getComputedStyle(canvas).backgroundImage ||
      getComputedStyle(canvas).backgroundImage === 'none') degrade();

  /* =========================================================
     1 — Cet appareil a-t-il de quoi animer ?
     ========================================================= */
  /* Porte de service pour nos propres essais : ?rendu=force passe outre
     tous les refus, ici comme dans noel.js. Indispensable pour vérifier le
     rendu dans un navigateur sans carte graphique, où le moteur est
     toujours logiciel et où rien ne démarrerait jamais. Aucun visiteur ne
     tombe dessus par hasard. */
  var FORCE = location.search.indexOf('rendu=force') !== -1;

  function peutAnimer() {
    if (FORCE) return true;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;

    var co = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (co && co.saveData) return false;

    var coeurs = navigator.hardwareConcurrency || 0;
    var memoire = navigator.deviceMemory || 0;
    if (coeurs && coeurs <= 4) return false;
    if (memoire && memoire <= 4) return false;

    /* Sur un écran étroit on ne garde l'animation que si le téléphone a
       vraiment les moyens. Huit cœurs, c'est la limite au-dessous de
       laquelle le lancer de rayons se paie en saccades. */
    if (matchMedia('(max-width: 860px)').matches && coeurs < 8) return false;

    return true;
  }
  if (!peutAnimer()) return;

  /* =========================================================
     2 — Est-ce le bon moment ?

     `load`, puis un creux, puis un geste. Un visiteur qui lit sans rien
     toucher garde l'image fixe : c'est voulu, il n'a rien demandé.
     ========================================================= */
  var GESTES = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'scroll', 'keydown'];
  var parti = false;

  function armer() {
    function surGeste() {
      if (parti) return;
      parti = true;
      for (var i = 0; i < GESTES.length; i++) removeEventListener(GESTES[i], surGeste, { passive: true });
      demarrer();
    }
    for (var i = 0; i < GESTES.length; i++) addEventListener(GESTES[i], surGeste, { passive: true });
  }

  function auCreux() {
    if ('requestIdleCallback' in window) requestIdleCallback(armer, { timeout: 2000 });
    else setTimeout(armer, 2000);
  }

  if (document.readyState === 'complete') auCreux();
  else addEventListener('load', auCreux, { once: true });

  /* =========================================================
     3 — Le démarrage
     ========================================================= */
  var petit = matchMedia('(max-width: 860px)').matches;
  var DPR = Math.min(devicePixelRatio || 1, petit ? 1.15 : 1.0);
  var worker = null, rendu = null, boucle = null;

  function demarrer() {
    /* Un moteur logiciel (SwiftShader, llvmpipe, le rendu de secours de
       Windows) fait tomber tout le lancer de rayons sur le processeur.
       C'est exactement le cas que l'on refuse. */
    if (!FORCE) {
      var sonde = document.createElement('canvas');
      var g = sonde.getContext('webgl', { failIfMajorPerformanceCaveat: true });
      if (!g) return;                                 // pas de WebGL correct : image fixe
      var info = g.getExtension('WEBGL_debug_renderer_info');
      if (info) {
        var nom = String(g.getParameter(info.UNMASKED_RENDERER_WEBGL) || '');
        if (/swiftshader|llvmpipe|software|microsoft basic render/i.test(nom)) return;
      }
      var perdre = g.getExtension('WEBGL_lose_context');
      if (perdre) perdre.loseContext();
    }

    if (canvas.transferControlToOffscreen && typeof Worker === 'function') {
      try { versWorker(); return; } catch (e) { /* on retombe sur le thread principal */ }
    }
    surPlace();
  }

  /* ---------- Les signaux à transmettre ---------- */
  var scroll = 0, souris = [0.5, 0.5];
  var dernierGeste = 0, enVeille = false, aEnvoyer = false;

  function lireScroll() {
    scroll = scrollY / Math.max(innerHeight, 1);
    bouge();
  }
  function lireSouris(e) {
    souris = [e.clientX / innerWidth, 1 - e.clientY / innerHeight];
    bouge();
  }
  function bouge() {
    dernierGeste = performance.now();
    aEnvoyer = true;
    if (enVeille) { enVeille = false; reprendre(); }
  }

  /* Un seul envoi par image, pas un par événement : le défilement iOS
     arrive par paquets de plusieurs dizaines d'événements. */
  function pompe() {
    requestAnimationFrame(pompe);
    if (aEnvoyer) {
      aEnvoyer = false;
      if (worker) worker.postMessage({ type: 'etat', scroll: scroll, souris: souris });
      else if (rendu) { cibleLocale.scroll = scroll; cibleLocale.souris = souris; }
    }
    /* Quatre secondes sans un geste : la rotation s'arrête là où elle en
       est. Elle repart au geste suivant, sans saut — l'état est conservé. */
    if (!enVeille && performance.now() - dernierGeste > 4000) {
      enVeille = true;
      suspendre();
    }
  }

  function brancher() {
    lireScroll();
    addEventListener('scroll', lireScroll, { passive: true });
    addEventListener('mousemove', lireSouris, { passive: true });
    addEventListener('touchmove', bouge, { passive: true });
    addEventListener('resize', redimensionner, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) suspendre();
      else if (!enVeille) reprendre();
    });
    dernierGeste = performance.now();
    requestAnimationFrame(pompe);
  }

  function redimensionner() {
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';
    if (worker) worker.postMessage({ type: 'taille', w: innerWidth, h: innerHeight, dpr: DPR });
    else if (rendu) rendu.redimensionner(innerWidth, innerHeight, DPR);
  }
  function suspendre() { if (worker) worker.postMessage({ type: 'arreter' }); else arretLocal(); }
  function reprendre() { if (worker) worker.postMessage({ type: 'lancer' }); else lancerLocal(); }

  /* ---------- Hors du thread principal ---------- */
  function versWorker() {
    worker = new Worker('assets/js/bg-worker.js');
    var off = canvas.transferControlToOffscreen();
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';
    worker.onmessage = function (e) {
      if (e.data && e.data.type === 'echec') { worker.terminate(); worker = null; }
    };
    worker.onerror = function () { worker = null; };
    worker.postMessage({
      type: 'init', canvas: off, w: innerWidth, h: innerHeight, dpr: DPR,
      petit: petit, now: performance.now(), scroll: scrollY / Math.max(innerHeight, 1)
    }, [off]);
    brancher();
  }

  /* ---------- Sur place, en version allégée ---------- */
  var cibleLocale = { scroll: 0, souris: [0.5, 0.5] };
  var etatLocal = { scroll: 0, souris: [0.5, 0.5], elan: 0, temps: 0, now: 0, fondu: 0 };
  var t0 = 0, tFondu = 0, dernierDessin = 0, dernierScroll = 0, temps = [], fige = false;
  var MS = 1000 / 30;

  function surPlace() {
    var s = document.createElement('script');
    s.src = 'assets/js/bg-worker.js';
    s.onload = function () {
      var gl = canvas.getContext('webgl', {
        antialias: false, alpha: true, premultipliedAlpha: false,
        powerPreference: 'low-power', depth: false, stencil: false
      });
      if (!gl || !self.MJ_RENDU) return;
      rendu = self.MJ_RENDU({ gl: gl, canvas: canvas, petit: petit });
      if (!rendu) return;
      canvas.style.width = innerWidth + 'px';
      canvas.style.height = innerHeight + 'px';
      rendu.redimensionner(innerWidth, innerHeight, DPR);
      t0 = tFondu = performance.now();
      cibleLocale.scroll = etatLocal.scroll = dernierScroll = scrollY / Math.max(innerHeight, 1);
      brancher();
      lancerLocal();
    };
    document.head.appendChild(s);
  }

  function imageLocale(now) {
    boucle = requestAnimationFrame(imageLocale);
    if (now - dernierDessin < MS) return;
    var debut = now;
    dernierDessin = now;

    etatLocal.souris[0] += (cibleLocale.souris[0] - etatLocal.souris[0]) * 0.09;
    etatLocal.souris[1] += (cibleLocale.souris[1] - etatLocal.souris[1]) * 0.09;
    etatLocal.scroll += (cibleLocale.scroll - etatLocal.scroll) * 0.18;
    var dy = cibleLocale.scroll - dernierScroll;
    dernierScroll = cibleLocale.scroll;
    etatLocal.elan += (dy * 5.5 - etatLocal.elan) * 0.09;
    etatLocal.temps = (now - t0) / 1000;
    etatLocal.now = now;
    if (etatLocal.fondu < 1) etatLocal.fondu = Math.min(1, (now - tFondu) / 600);

    rendu.dessiner(etatLocal);

    if (!fige) {
      temps.push(performance.now() - debut);
      if (temps.length >= 30) {
        var somme = 0;
        for (var i = 0; i < temps.length; i++) somme += temps[i];
        var moyenne = somme / temps.length;
        temps.length = 0;
        if (moyenne > 20) {
          if (rendu.baisser()) rendu.redimensionner(innerWidth, innerHeight, DPR);
          else { fige = true; arretLocal(); }
        }
      }
    }
  }
  function lancerLocal() { if (!boucle && !fige && rendu) { dernierDessin = 0; boucle = requestAnimationFrame(imageLocale); } }
  function arretLocal() { if (boucle) { cancelAnimationFrame(boucle); boucle = null; } }

  /* Dernier filet : si le CSS n'a pas pu poser l'image fixe. */
  function degrade() {
    canvas.style.background =
      'radial-gradient(70% 55% at 18% 12%, #E8F0FB 0%, rgba(232,240,251,0) 60%),' +
      'radial-gradient(60% 50% at 84% 30%, #F0EDF8 0%, rgba(240,237,248,0) 62%),' +
      'radial-gradient(80% 60% at 50% 100%, #F5F5F7 0%, rgba(245,245,247,0) 70%),' +
      '#FFFFFF';
  }
})();
