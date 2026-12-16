/* =========================================================
   MAISON AMBRE — Accueil : la mise en scène (GSAP + ScrollTrigger)

     1. L'entrée     la façade se dessine, le lockup s'écrit, les
                     volets s'ouvrent sur la cuisine. Version courte
                     au retour dans la même session ; aucune si l'on
                     arrive d'une autre page ou sur une ancre (#reserver).
     2. La Hero      (Ambre.preparerTete) la photo se fait nette, les
                     lettres montent ; la souris donne de la profondeur.
     3. La brigade   le cadre s'ouvre jusqu'au plein écran (épinglé).
     4. La soirée    une scène épinglée : cinq plans 2.39:1 qui se
                     succèdent, l'heure qui roule, un index cliquable.
     5. Le reste     menu, Salon, occasions, réservation.

   Sans JavaScript ou en « mouvement réduit », tout est visible et
   immobile : les états de départ ne sont posés que par ce script.
   ========================================================= */
(function () {
  'use strict';
  var Ambre = window.Ambre || {};
  var gsap = window.gsap, ST = window.ScrollTrigger;
  var entree = document.getElementById('entree');
  var $ = function (id) { return document.getElementById(id); };

  if (Ambre.braises) Ambre.braises($('braises-hero'), { densite: window.innerWidth < 700 ? 18 : 34, vitesse: .7 });

  if (!Ambre.anime) {
    if (entree) entree.remove();
    document.documentElement.classList.remove('passe');
    return;
  }

  /* Une ancre dans l'adresse (#reserver…) : on y va sans le long générique. */
  var cibleAncre = null;
  if (location.hash.length > 1) { try { cibleAncre = document.querySelector(location.hash); } catch (e) {} }
  if (cibleAncre && 'scrollRestoration' in history) history.scrollRestoration = 'manual';

  var jouerHero = Ambre.preparerTete($('hero'));
  var heroImg = document.querySelector('[data-tete-image] img');

  /* ================= 1. L'ENTRÉE ================= */
  function scenarioEntree() {
    return new Promise(function (fin) {
      if (!entree) return fin();
      if (Ambre.venuParPassage || cibleAncre) { entree.remove(); return Ambre.arrivee().then(fin); }
      var court = false;
      try { court = sessionStorage.getItem('ambre:vu') === '1'; sessionStorage.setItem('ambre:vu', '1'); } catch (e) {}
      document.documentElement.style.overflow = 'hidden';

      var traits = entree.querySelectorAll('.facade--trace .trait path');
      var hach = entree.querySelectorAll('.facade--trace .hach');
      traits.forEach(function (p) { var l = p.getTotalLength(); p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });
      var nomLettres = [];
      entree.querySelectorAll('[data-e="nom"] span').forEach(function (n) { nomLettres = nomLettres.concat(Ambre.lettres(n)); });
      var scr = entree.querySelector('[data-e="script"]');
      var ligne = entree.querySelector('[data-e="ligne"]');
      var estd = entree.querySelectorAll('[data-e="estd"], [data-e="annee"]');
      var compte = $('entree-compte'), barre = $('entree-ligne');
      var contenu = entree.querySelector('.entree__contenu');

      gsap.set(hach, { opacity: 0 });
      gsap.set(nomLettres, { opacity: 0, y: 24, filter: 'blur(8px)' });
      gsap.set(scr, { clipPath: 'inset(-40% 100% -40% -10%)' });
      gsap.set(ligne, { opacity: 0, letterSpacing: '.9em' });
      gsap.set(estd, { opacity: 0 });

      var v = court ? .38 : 1;  // vitesse de lecture
      var prog = { n: 0 };
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.to(traits, { strokeDashoffset: 0, duration: 1.6 * v, ease: 'power2.inOut', stagger: { each: .012 * v, from: 'end' } }, 0)
        .to(hach, { opacity: 1, duration: .8 * v }, 1.1 * v)
        .to(estd, { opacity: 1, duration: .8 * v, stagger: .1 }, .4 * v)
        .to(nomLettres, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1 * v, stagger: .045 * v }, .7 * v)
        .to(scr, { clipPath: 'inset(-40% -15% -40% -10%)', duration: 1.2 * v, ease: 'power2.inOut' }, 1.45 * v)
        .to(ligne, { opacity: 1, letterSpacing: '.35em', duration: 1.2 * v, ease: 'expo.out' }, 1.8 * v)
        .to(prog, { n: 100, duration: 2.6 * v, ease: 'power1.inOut', onUpdate: function () {
          compte.textContent = String(Math.round(prog.n)).padStart(3, '0');
          barre.style.transform = 'scaleX(' + prog.n / 100 + ')';
        } }, 0);

      /* On attend la photo et les polices (au plus 4 s) avant d'ouvrir. */
      var pret = Promise.all([
        heroImg && heroImg.decode ? heroImg.decode().catch(function () {}) : Promise.resolve(),
        document.fonts ? document.fonts.ready : Promise.resolve(),
        new Promise(function (r) { tl.eventCallback('onComplete', r); })
      ]);
      Promise.race([pret, new Promise(function (r) { setTimeout(r, 4000); })]).then(function () {
        var sortie = gsap.timeline({ onComplete: function () { entree.remove(); document.documentElement.style.overflow = ''; } });
        sortie.to(contenu, { y: -40, opacity: 0, filter: 'blur(10px)', duration: .9, ease: 'power3.in' }, court ? 0 : .25)
          .to(entree.querySelectorAll('.coin, .entree__ligne'), { opacity: 0, duration: .5 }, '<')
          .to('.entree__volet--h', { yPercent: -100, duration: 1.3, ease: 'expo.inOut' }, '-=.25')
          .to('.entree__volet--b', { yPercent: 100, duration: 1.3, ease: 'expo.inOut' }, '<')
          .set(entree, { background: 'transparent' }, '<')
          .add(fin, '<.15');
      });
    });
  }

  /* ================= 2. LA HERO : profondeur à la souris ================= */
  function heroSouris() {
    gsap.to('.hero__braises', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var qx = gsap.quickTo('.hero__image picture', 'x', { duration: 1.4, ease: 'power3' });
    var qy = gsap.quickTo('.hero__image picture', 'y', { duration: 1.4, ease: 'power3' });
    var tx = gsap.quickTo('.hero__titre .entre', 'x', { duration: 1.2, ease: 'power3' });
    $('hero').addEventListener('pointermove', function (e) {
      var dx = e.clientX / window.innerWidth - .5, dy = e.clientY / window.innerHeight - .5;
      qx(dx * -26); qy(dy * -18); tx(dx * 14);
    });
  }

  /* ================= 3. LA BRIGADE ================= */
  function brigade() {
    var mm = gsap.matchMedia();
    mm.add({ grand: '(min-width: 700px)', petit: '(max-width: 699px)' }, function (ctx) {
      var g = ctx.conditions.grand;
      var tl = gsap.timeline({ scrollTrigger: { trigger: '.brigade', start: 'top top', end: '+=140%', scrub: .8, pin: '.brigade__scene', anticipatePin: 1 } });
      /* Les deux mots arrivent de loin et s'arrêtent à leur place : à
         l'arrivée, la colonne du milieu a toute sa largeur. */
      tl.fromTo('[data-brigade-cadre]', { clipPath: g ? 'inset(30% 34% 30% 34%)' : 'inset(30% 20% 30% 20%)' }, { clipPath: g ? 'inset(11% 0% 11% 0%)' : 'inset(8% 0% 8% 0%)', ease: 'power2.inOut' }, 0)
        .fromTo('[data-brigade-cadre] img', { scale: 1.3 }, { scale: 1.02, ease: 'power2.inOut' }, 0)
        .fromTo('[data-brigade-g]', { x: g ? '-14vw' : 0, opacity: g ? .2 : 1 }, { x: 0, opacity: 1, ease: 'power2.out', duration: .6 }, 0)
        .fromTo('[data-brigade-d]', { x: g ? '14vw' : 0, opacity: g ? .2 : 1 }, { x: 0, opacity: 1, ease: 'power2.out', duration: .6 }, 0)
        .fromTo('.brigade__titre .entre', { opacity: 0, y: 30 }, { opacity: 1, y: 0, ease: 'power2.out', duration: .35 }, .45)
        .fromTo('.brigade__titre .signature', { clipPath: 'inset(-40% 100% -40% -10%)' }, { clipPath: 'inset(-40% -15% -40% -10%)', ease: 'power1.inOut', duration: .3 }, .6)
        .fromTo('.brigade__coins', { opacity: 0 }, { opacity: 1, duration: .3 }, .6);
    });
  }

  /* ================= 4. UNE SOIRÉE ================= */
  function soiree() {
    var section = document.querySelector('.soiree');
    var scene = $('soiree-scene');
    var plans = gsap.utils.toArray('.plan');
    var boutons = gsap.utils.toArray('[data-aller]');
    var n = plans.length;
    section.classList.add('est-scene');

    /* L'heure qui roule : quatre rouleaux de chiffres. */
    var compteur = document.createElement('div');
    compteur.className = 'soiree__compteur';
    compteur.setAttribute('aria-hidden', 'true');
    var rouleaux = [];
    [0, 1, null, 2, 3].forEach(function (k) {
      if (k === null) { var d = document.createElement('span'); d.className = 'deux-points'; d.textContent = ':'; compteur.appendChild(d); return; }
      var c = document.createElement('span'); c.className = 'chiffre';
      var r = document.createElement('span'); r.className = 'rouleau';
      for (var i = 0; i < 10; i++) { var s = document.createElement('span'); s.textContent = i; r.appendChild(s); }
      c.appendChild(r); compteur.appendChild(c); rouleaux.push(r);
    });
    scene.insertBefore(compteur, scene.querySelector('.soiree__reperes'));
    function heure(txt) {
      txt.replace(':', '').split('').forEach(function (d, i) { rouleaux[i].style.setProperty('--n', d); });
    }

    var lieu = $('soiree-lieu'), numero = $('soiree-plan'), barre = $('soiree-barre');
    var actuel = -1;
    function aller(i, instant) {
      if (i === actuel) return;
      var avant = actuel, sens = i > avant ? 1 : -1;
      actuel = i;
      plans.forEach(function (p, k) {
        p.classList.toggle('est-actif', k === i);
        p.classList.toggle('est-sortant', k === avant);
      });
      boutons.forEach(function (b, k) { b.classList.toggle('est-actif', k === i); b.setAttribute('aria-current', k === i ? 'step' : 'false'); });
      heure(plans[i].querySelector('.plan__heure').textContent.trim());
      numero.textContent = String(i + 1).padStart(2, '0');
      lieu.textContent = plans[i].getAttribute('data-lieu');

      var vis = plans[i].querySelector('.plan__visuel');
      var media = vis.querySelector('img, canvas');
      var texte = plans[i].querySelector('.plan__texte');
      gsap.killTweensOf([vis, media]);
      if (instant || avant < 0) {
        gsap.set(vis, { clipPath: 'inset(0% 0% 0% 0%)' });
        return;
      }
      /* Le nouveau plan glisse comme un volet, dans le sens du temps. */
      gsap.fromTo(vis, { clipPath: sens > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.15, ease: 'expo.inOut',
          onComplete: function () { plans[avant] && plans[avant].classList.remove('est-sortant'); } });
      if (media && media.tagName === 'IMG') gsap.fromTo(media, { scale: 1.22, xPercent: 4 * sens }, { scale: 1.04, xPercent: 0, duration: 1.8, ease: 'expo.out', clearProps: 'transform' });
      var vieux = plans[avant].querySelector('.plan__visuel');
      gsap.fromTo(vieux, { filter: 'brightness(1)' }, { filter: 'brightness(.35)', duration: 1.1, ease: 'power2.in', clearProps: 'filter' });
      gsap.fromTo(texte.querySelectorAll('.plan__titre > span, .plan__desc'), { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: .07, delay: .25 });
    }

    var st = ST.create({
      trigger: section, start: 'top top', end: '+=' + (n - 1) * 85 + '%',
      pin: scene, anticipatePin: 1, scrub: true,
      snap: { snapTo: 1 / (n - 1), duration: { min: .25, max: .7 }, delay: .08, ease: 'power2.inOut' },
      onUpdate: function (s) {
        barre.style.transform = 'scaleX(' + s.progress + ')';
        aller(Math.round(s.progress * (n - 1)));
      }
    });
    aller(0, true);
    boutons.forEach(function (b, k) {
      b.addEventListener('click', function () {
        window.scrollTo({ top: st.start + (st.end - st.start) * k / (n - 1) + 1, behavior: 'smooth' });
      });
    });
    gsap.from('.soiree__tete > *', { y: 30, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: section, start: 'top 75%' } });
  }

  /* ================= 5. LE RESTE ================= */
  function reste() {
    /* Manifeste : les vignettes se resserrent. */
    document.querySelectorAll('.vignette img').forEach(function (img) {
      gsap.to(img, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom 40%', scrub: true } });
    });
    gsap.from('.manifeste__pied > *', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '.manifeste__pied', start: 'top 88%' } });

    /* Les plats montent un par un. */
    gsap.set('.plat', { opacity: 0 });
    ST.batch('.plat', {
      start: 'top 92%',
      onEnter: function (els) { gsap.fromTo(els, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: .09, overwrite: true }); }
    });
    gsap.from('.tarifs > *', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '.tarifs', start: 'top 88%' } });

    /* Le Salon : la salle floue se rapproche, le lockup s'écrit. */
    gsap.timeline({ scrollTrigger: { trigger: '.salon__scene', start: 'top bottom', end: 'bottom top', scrub: true } })
      .fromTo('[data-salon-fond]', { yPercent: -6, scale: 1.18 }, { yPercent: 6, scale: 1, ease: 'none' }, 0);
    var lock = document.querySelector('.salon__lockup');
    var scr = lock.querySelector('.lockup__script');
    scr.innerHTML = '<span class="trace">' + scr.innerHTML + '</span>';
    gsap.timeline({ scrollTrigger: { trigger: lock, start: 'top 78%' } })
      .from(lock.querySelector('.facade'), { y: 30, opacity: 0, duration: 1.2, ease: 'expo.out' })
      .from(lock.querySelectorAll('.lockup__haut .capitales'), { opacity: 0, letterSpacing: '1em', duration: 1.4, ease: 'expo.out' }, '<.1')
      .from(lock.querySelectorAll('.lockup__nom span'), { yPercent: 70, opacity: 0, filter: 'blur(8px)', duration: 1.4, ease: 'expo.out', stagger: .12, clearProps: 'filter' }, '<.1')
      .fromTo(scr.firstChild, { clipPath: 'inset(-40% 100% -40% -10%)' }, { clipPath: 'inset(-40% -15% -40% -10%)', duration: 1.6, ease: 'power2.inOut' }, '<.4')
      .from(lock.querySelector('.lockup__ligne'), { opacity: 0, letterSpacing: '.9em', duration: 1.4, ease: 'expo.out' }, '<.4')
      .from('.salon__coin', { opacity: 0, duration: 1.2, stagger: .08 }, '<');
    gsap.set('.cocktail', { opacity: 0 });
    ST.batch('.cocktail', {
      start: 'top 92%',
      onEnter: function (els) { gsap.fromTo(els, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: .08, overwrite: true }); }
    });

    /* Occasions : la ligne au centre de l'écran s'allume (le survol prend le relais). */
    gsap.utils.toArray('.occasion').forEach(function (o) {
      gsap.from(o.querySelector('.occasion__nom'), { yPercent: 50, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: o, start: 'top 92%' } });
      ST.create({ trigger: o, start: 'top 55%', end: 'bottom 45%', toggleClass: 'est-actif' });
    });

    /* Réserver : les étapes montent, le carton arrive de côté. */
    gsap.utils.toArray('.etape').forEach(function (e) {
      gsap.from(e, { y: 50, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: e, start: 'top 88%' } });
    });
    gsap.from('.carton', { y: 80, rotate: 2.5, opacity: 0, duration: 1.5, ease: 'expo.out', scrollTrigger: { trigger: '.resa', start: 'top 80%' } });
  }

  brigade();
  soiree();
  reste();
  Ambre.mouvements();
  heroSouris();

  scenarioEntree().then(function () {
    if (cibleAncre) {
      ST.refresh();
      window.scrollTo(0, cibleAncre.getBoundingClientRect().top + window.scrollY);
    }
    jouerHero();
  });
})();
