/* =========================================================
   MJ AGENCY — L'accueil

   Trois comportements, et une règle qui vaut pour les trois : la page
   est complète et juste sans ce fichier. La scène est lisible, le
   texte est là, le formulaire s'envoie. Ce qui suit n'ajoute que du
   mouvement, et prefers-reduced-motion le coupe entièrement.

     1. Le zoom dans l'écran, au défilement
     2. Le bouton d'appel qui suit le pouce
     3. Le formulaire « être rappelé »
   ========================================================= */
(function () {
  'use strict';

  var CALME = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================
     1 · ON ENTRE DANS L'ÉCRAN

     La section fait deux fois la hauteur de la fenêtre et son contenu
     y est collé. Pendant qu'on traverse cette hauteur, on pousse deux
     variables CSS :

       --z      l'échelle de la scène, de 1 à ce qu'il faut pour que
                l'écran remplisse la fenêtre. Elle n'est pas devinée :
                on la calcule depuis la largeur réelle de l'écran, donc
                elle reste juste à n'importe quelle taille de fenêtre.
       --texte  l'opacité du titre, qui s'efface pendant qu'on entre.

     Rien d'autre ne bouge : ni la hauteur, ni la position, ni une
     seule propriété qui obligerait le navigateur à recalculer la page.
     La lecture se fait dans un rAF, l'écriture juste après, pour ne
     pas alterner mesure et modification à chaque image.
     ========================================================= */
  (function zoom() {
    var scene = document.querySelector('[data-scene]');
    if (!scene) return;

    var zoomable = scene.querySelector('[data-zoom]');
    if (!zoomable) return;

    if (CALME) return;                       // la feuille de style s'en charge

    var colle = scene.querySelector('.scene__colle');
    var demande = false;
    var echelleMax = 1;

    var decalX = 0, decalY = 0;

    function mesurer() {
      /* Deux mesures, prises sur l'écran SANS transformation :

         — de combien faut-il grossir pour qu'il couvre la fenêtre ? On
           prend le plus contraignant des deux axes ;
         — de combien son centre est-il décalé de celui de la fenêtre ?
           Il est posé à droite, donc sans ce recentrage il sortirait
           par le bord en grandissant au lieu de venir vers nous. */
      var e = zoomable.style.transform;
      zoomable.style.transform = 'none';
      var b = zoomable.getBoundingClientRect();
      zoomable.style.transform = e;

      var l = b.width || 1, h = b.height || 1;
      echelleMax = Math.max(innerWidth / l, innerHeight / h) * 1.14;
      if (!isFinite(echelleMax) || echelleMax < 1) echelleMax = 1;

      decalX = (innerWidth / 2) - (b.left + l / 2);
      decalY = (innerHeight / 2) - (b.top + h / 2);
    }

    function poser() {
      demande = false;
      var haut = scene.offsetTop;
      var course = scene.offsetHeight - colle.offsetHeight;
      if (course <= 0) return;

      var t = (scrollY - haut) / course;
      t = t < 0 ? 0 : t > 1 ? 1 : t;

      /* Une courbe douce plutôt qu'une progression plate : l'entrée
         s'amorce lentement puis accélère, ce qui se lit comme un
         mouvement voulu et non comme un curseur qu'on tire. */
      var k = t * t * (3 - 2 * t);

      scene.style.setProperty('--z', (1 + (echelleMax - 1) * k).toFixed(4));
      scene.style.setProperty('--dx', (decalX * k).toFixed(1) + 'px');
      scene.style.setProperty('--dy', (decalY * k).toFixed(1) + 'px');
      /* Le texte s'efface sur le premier tiers : il doit avoir disparu
         avant que l'écran ne vienne le recouvrir. */
      var f = 1 - Math.min(t / 0.34, 1);
      scene.style.setProperty('--texte', f.toFixed(3));
    }

    function auDefilement() {
      if (demande) return;
      demande = true;
      requestAnimationFrame(poser);
    }

    mesurer();
    poser();
    addEventListener('scroll', auDefilement, { passive: true });
    addEventListener('resize', function () { mesurer(); poser(); }, { passive: true });
    /* Les images changent la hauteur de la scène en arrivant. */
    scene.querySelectorAll('img').forEach(function (i) {
      if (!i.complete) i.addEventListener('load', function () { mesurer(); poser(); }, { once: true });
    });
  })();

  /* =========================================================
     2 · LE BOUTON COLLANT

     Il n'apparaît qu'une fois la scène passée. Tant que le bouton
     principal est à l'écran, en poser un second par-dessus ne fait que
     manger de la place sur un petit écran.
     ========================================================= */
  (function collant() {
    var cta = document.querySelector('[data-cta-collant]');
    var scene = document.querySelector('[data-scene]');
    if (!cta || !scene) return;
    new IntersectionObserver(function (e) {
      cta.classList.toggle('visible', !e[0].isIntersecting);
    }, { threshold: 0 }).observe(scene);
  })();

  /* =========================================================
     3 · LE FORMULAIRE COURT

     Il poste en arrière-plan pour ne pas quitter la page. Sans
     JavaScript, le navigateur le poste normalement : l'attribut action
     est renseigné et l'API répond aussi à un envoi classique.
     ========================================================= */
  (function formulaireCourt() {
    var f = document.querySelector('[data-form-court]');
    if (!f) return;
    var etat = f.querySelector('.appel__etat');
    var bouton = f.querySelector('button[type=submit]');

    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var d = {};
      new FormData(f).forEach(function (v, k) { d[k] = String(v); });

      var tel = (d.telephone || '').replace(/\D/g, '');
      if (!d.nom || !d.nom.trim()) return dire('Votre prénom, s’il vous plaît.', false);
      if (tel.length < 10) return dire('Un numéro à dix chiffres, pour qu’on puisse vous rappeler.', false);

      bouton.disabled = true;
      dire('Envoi…', true);

      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(d)
      })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) { return { r: r, j: j }; });
        })
        .then(function (o) {
          if (o.r.ok && o.j.ok !== false) {
            f.querySelectorAll('input').forEach(function (i) { if (i.type !== 'hidden') i.value = ''; });
            dire('C’est noté. Nous vous rappelons sous 24 h.', true);
          } else {
            replier(o.j && o.j.error);
          }
        })
        .catch(function () { replier(); })
        .finally(function () { bouton.disabled = false; });
    });

    function dire(txt, ok) {
      if (!etat) return;
      etat.textContent = txt;
      etat.style.color = ok ? '' : '#A42B2B';
    }

    /* Un échec ne laisse pas le visiteur devant un message sans suite :
       on lui donne le numéro, qui marche toujours. */
    function replier(raison) {
      dire('L’envoi n’a pas abouti' + (raison ? ' (' + raison + ')' : '') +
           '. Appelez-nous au 06 11 71 83 68, nous répondons.', false);
    }
  })();

})();
