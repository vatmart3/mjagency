/* =========================================================
   MJ AGENCY — L'accueil

   Cinq comportements, et une règle qui vaut pour les cinq : la page est
   complète et juste sans ce fichier. Les titres sont lisibles, l'index
   est parcourable, le formulaire s'envoie. Ce qui suit n'ajoute que du
   mouvement, et prefers-reduced-motion le coupe entièrement.

     1. La révélation des titres, ligne par ligne, au masque
     2. L'aperçu qui suit le curseur sur l'index des réalisations
     3. Le bouton d'appel qui suit le pouce
     4. Le formulaire « être rappelé »
     5. Le sommaire qui suit le chapitre où l'on se trouve
   ========================================================= */
(function () {
  'use strict';

  var CALME = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SOURIS = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* =========================================================
     1 · LES TITRES QUI SE DÉCOUVRENT

     Chaque ligne est un bloc qui cache son contenu ; c'est le contenu
     qui monte, pas le bloc. Un fondu aurait fait apparaître le texte
     de nulle part ; là, il arrive de sous la ligne précédente, comme
     une page qu'on compose.

     La classe « prete » n'est posée qu'ici : tant que le JavaScript
     n'est pas passé, le texte est à sa place, sans transformation.
     C'est ce qui évite le titre invisible chez qui bloque les scripts.
     ========================================================= */
  (function titres() {
    var cibles = document.querySelectorAll('[data-lignes]');
    if (!cibles.length) return;

    if (CALME) { cibles.forEach(function (t) { t.classList.add('vue'); }); return; }

    cibles.forEach(function (t) { t.classList.add('prete'); });

    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('vue');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: .15 });

    cibles.forEach(function (t) {
      /* Le titre d'ouverture est déjà à l'écran : il part tout de suite,
         sans attendre un défilement qui n'aura pas lieu. */
      if (t.closest('.ouverture')) {
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { t.classList.add('vue'); });
        });
      } else {
        io.observe(t);
      }
    });
  })();

  /* =========================================================
     2 · L'APERÇU QUI SUIT LE CURSEUR

     L'image ne saute pas sous la souris : elle la rattrape. Un
     douzième de l'écart à chaque image, ce qui donne ce léger retard
     qu'on lit comme du poids plutôt que comme de la latence.

     Rien de tout cela sur un écran tactile : la vignette est alors
     posée sous la ligne, en dur dans le HTML.
     ========================================================= */
  (function apercu() {
    var liste = document.querySelector('[data-index]');
    var boite = document.querySelector('[data-apercu-boite]');
    if (!liste || !boite || !SOURIS || CALME) return;

    var img = boite.querySelector('img');
    var vise = { x: innerWidth / 2, y: innerHeight / 2 };
    var pose = { x: vise.x, y: vise.y };
    var anime = false;

    liste.querySelectorAll('a[data-apercu]').forEach(function (a) {
      a.addEventListener('mouseenter', function () {
        var src = a.getAttribute('data-apercu');
        if (img.getAttribute('src') !== src) img.setAttribute('src', src);
        boite.classList.add('vue');
        if (!anime) { anime = true; pose.x = vise.x; pose.y = vise.y; boucle(); }
      });
    });

    liste.addEventListener('mouseenter', function () { liste.setAttribute('data-survol', ''); });
    liste.addEventListener('mouseleave', function () {
      liste.removeAttribute('data-survol');
      boite.classList.remove('vue');
    });
    liste.querySelectorAll('.index__l').forEach(function (l) {
      l.addEventListener('mouseleave', function () { boite.classList.remove('vue'); });
    });

    addEventListener('mousemove', function (e) { vise.x = e.clientX; vise.y = e.clientY; }, { passive: true });

    function boucle() {
      pose.x += (vise.x - pose.x) / 12;
      pose.y += (vise.y - pose.y) / 12;
      boite.style.transform = 'translate3d(' + Math.round(pose.x - innerWidth / 2) + 'px,' +
                               Math.round(pose.y - innerHeight / 2) + 'px,0) translate(-50%,-50%)' +
                              (boite.classList.contains('vue') ? ' scale(1)' : ' scale(.94)');
      if (boite.classList.contains('vue') || Math.abs(vise.x - pose.x) > 1) {
        requestAnimationFrame(boucle);
      } else {
        anime = false;
      }
    }
  })();

  /* =========================================================
     3 · LE BOUTON COLLANT
     ========================================================= */
  (function collant() {
    var cta = document.querySelector('[data-cta-collant]');
    var ouverture = document.querySelector('.ouverture');
    if (!cta || !ouverture) return;
    new IntersectionObserver(function (e) {
      cta.classList.toggle('visible', !e[0].isIntersecting);
    }, { threshold: 0 }).observe(ouverture);
  })();

  /* =========================================================
     4 · LE FORMULAIRE COURT

     Il poste en arrière-plan pour ne pas quitter la page. Sans
     JavaScript, le navigateur le poste normalement : l'attribut action
     est renseigné et l'API répond aussi à un envoi classique.
     ========================================================= */
  (function formulaireCourt() {
    var f = document.querySelector('[data-form-court]');
    if (!f) return;
    var etat = f.querySelector('.rappel__etat');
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
      etat.style.color = ok ? '' : '#F0B894';
    }

    /* Un échec ne laisse pas le visiteur devant un message sans suite :
       on lui donne le numéro, qui marche toujours. */
    function replier(raison) {
      dire('L’envoi n’a pas abouti' + (raison ? ' (' + raison + ')' : '') +
           '. Appelez-nous au 06 11 71 83 68, nous répondons.', false);
    }
  })();

  /* =========================================================
     5 · LE SOMMAIRE SUIT LE CHAPITRE

     Il indique où l'on se trouve dans la page. Sans lui, un document
     de cette longueur se parcourt à l'aveugle.
     ========================================================= */
  (function sommaire() {
    var liens = [].slice.call(document.querySelectorAll('.sommaire a[href^="#"]'));
    if (!liens.length) return;
    var sections = liens.map(function (a) { return document.querySelector(a.getAttribute('href')); });

    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        var i = sections.indexOf(e.target);
        if (i === -1) return;
        liens[i].classList.toggle('ici', e.isIntersecting && e.intersectionRatio > .25);
      });
    }, { threshold: [0, .25, .6] });

    sections.forEach(function (s) { if (s) io.observe(s); });
  })();

})();
