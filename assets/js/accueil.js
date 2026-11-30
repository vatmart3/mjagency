/* =========================================================
   MJ AGENCY — L'accueil

   Quatre choses, et une règle qui vaut pour les quatre : la page est
   complète et juste sans ce fichier. Les maquettes sont déjà à leur
   place en CSS, les traits sont déjà tracés, le formulaire s'envoie
   tout seul. Ce qui suit n'ajoute que du mouvement.

     1. La vitrine qui se redresse au défilement (GSAP, chargé après coup)
     2. Le bouton d'appel qui suit le pouce, une fois le hero passé
     3. Les traits tracés à la main sous les mots-clés
     4. Le formulaire court « être rappelé »

   prefers-reduced-motion coupe les trois premiers d'un bloc : rien ne
   bouge, et tout reste lisible.
   ========================================================= */
(function () {
  'use strict';

  var CALME = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================
     1 · LES TRAITS SOUS LES MOTS-CLÉS

     Chaque tracé porte pathLength="1" : son animation se règle donc en
     fraction de sa longueur, sans avoir à mesurer quoi que ce soit.
     ========================================================= */
  function tracer(sel, classe) {
    var cibles = document.querySelectorAll(sel);
    if (!cibles.length) return;
    if (CALME) {
      cibles.forEach(function (e) { e.classList.add(classe); });
      return;
    }
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add(classe);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: .2 });
    cibles.forEach(function (e) { io.observe(e); });
  }
  tracer('.mot__trait', 'tracee');
  tracer('.etapes', 'tracee');

  /* =========================================================
     2 · LE BOUTON COLLANT

     Il n'apparaît qu'une fois le hero sorti de l'écran. Tant que le
     bouton principal est visible, en poser un second par-dessus ne fait
     que manger de la place sur un petit écran.
     ========================================================= */
  (function collant() {
    var cta = document.querySelector('[data-cta-collant]');
    var hero = document.querySelector('.hero');
    if (!cta || !hero) return;
    new IntersectionObserver(function (e) {
      cta.classList.toggle('visible', !e[0].isIntersecting);
    }, { threshold: 0 }).observe(hero);
  })();

  /* =========================================================
     3 · LE FORMULAIRE COURT

     Il poste en arrière-plan pour ne pas quitter la page. Si le
     JavaScript n'est pas là, le navigateur poste le formulaire
     normalement : l'attribut action est bien renseigné, et l'API
     répond aussi à un envoi classique.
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
      if (!d.nom || !d.nom.trim()) { return dire('Votre prénom, s’il vous plaît.', false); }
      if (tel.length < 10) { return dire('Un numéro à dix chiffres, pour qu’on puisse vous rappeler.', false); }

      bouton.disabled = true;
      dire('Envoi…', true);

      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(d)
      })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { r: r, j: j }; }); })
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
      etat.style.color = ok ? '' : '#8A2B2B';
    }

    /* Si l'envoi échoue, on ne laisse pas le visiteur devant un message
       d'erreur sans suite : on lui donne le numéro, qui marche toujours. */
    function replier(raison) {
      dire('L’envoi n’a pas abouti' + (raison ? ' (' + raison + ')' : '') +
           '. Appelez-nous au 06 11 71 83 68, nous répondons.', false);
    }
  })();

  /* =========================================================
     4 · LA VITRINE QUI SE REDRESSE

     GSAP n'est chargé qu'ici, après le chargement de la page, et
     seulement si la vitrine est présente et le mouvement autorisé. Il
     ne porte aucune responsabilité sur l'affichage : les trois cadres
     sont déjà posés par la feuille de style, et ce qui suit les fait
     seulement venir de la profondeur.
     ========================================================= */
  (function vitrine() {
    var scene = document.querySelector('[data-vitrine]');
    if (!scene || CALME) return;
    if (innerWidth < 860) return;          // sur téléphone, la scène est à plat

    var cadres = scene.querySelectorAll('[data-cadre]');
    if (!cadres.length) return;

    charger([
      'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js',
      'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js'
    ], function () {
      if (!window.gsap || !window.ScrollTrigger) return;
      gsap.registerPlugin(ScrollTrigger);

      /* Les cadres arrivent de la profondeur au chargement, décalés de
         0,08 s, puis le défilement les redresse et les écarte. L'état
         d'arrivée est « aucune transformation ajoutée » : celui que le
         CSS décrit déjà. */
      gsap.from(cadres, {
        z: -520, opacity: 0, duration: .9, ease: 'power3.out', stagger: .08,
        clearProps: 'opacity'
      });

      gsap.to(scene.querySelector('.vitrine__scene'), {
        '--ecart': 1,
        scrollTrigger: { trigger: scene, start: 'top 72%', end: 'bottom 32%', scrub: .6 }
      });

      cadres.forEach(function (c, i) {
        var droite = c.classList.contains('vitrine__cadre--tel');
        var gauche = c.classList.contains('vitrine__cadre--gauche');
        gsap.fromTo(c,
          { rotateY: gauche ? 22 : droite ? -20 : 0, rotateX: 7, y: 26 + i * 6 },
          {
            rotateY: 0, rotateX: 0, y: 0,
            ease: 'none',
            scrollTrigger: { trigger: scene, start: 'top 78%', end: 'bottom 38%', scrub: .6 }
          });
      });
    });

    function charger(urls, fini) {
      var reste = urls.length;
      urls.forEach(function (u, i) {
        var s = document.createElement('script');
        s.src = u; s.async = false;        // l'ordre compte : le greffon suit la bibliothèque
        s.onload = function () { if (--reste === 0) fini(); };
        s.onerror = function () { reste = -1; };   // sans GSAP, la page reste juste
        document.head.appendChild(s);
      });
    }
  })();

  /* =========================================================
     5 · LA BANDE DE CONFIANCE

     Elle défile en CSS. On duplique sa piste pour que la boucle se
     referme sans trou, et on s'arrête net si le mouvement est refusé.
     ========================================================= */
  (function bande() {
    var boite = document.querySelector('[data-bande]');
    if (!boite) return;
    var piste = boite.querySelector('.bande__piste');
    if (!piste) return;
    if (CALME) { piste.style.animation = 'none'; return; }
    var copie = piste.cloneNode(true);
    copie.setAttribute('aria-hidden', 'true');
    boite.appendChild(copie);
  })();

})();
