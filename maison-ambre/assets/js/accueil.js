/* =========================================================
   MAISON AMBRE — Accueil : la mise en scène (GSAP + ScrollTrigger)

     1. L'entrée     la façade se dessine, le lockup s'écrit, les
                     volets s'ouvrent sur la cuisine. Version courte
                     au retour dans la même session.
     2. La Hero      la photo se fait nette, les lettres montent ;
                     au défilement, le titre s'éloigne dans la buée.
     3. Le manifeste les mots s'allument un à un.
     4. La brigade   le cadre s'ouvre jusqu'au plein écran (épinglé).
     5. La soirée    défilement horizontal, l'horloge de 18h à 1h.
     6. Le reste     révélations, parallaxe du Salon, occasions.

   Sans JavaScript ou en « mouvement réduit », tout est visible et
   immobile : les états de départ ne sont posés que par ce script.
   ========================================================= */
(function () {
  'use strict';
  var Ambre = window.Ambre || {};
  var gsap = window.gsap, ST = window.ScrollTrigger;
  var entree = document.getElementById('entree');
  var reduit = Ambre.reduit;

  /* Braises de la Hero et du moment « premier feu ». */
  if (Ambre.braises) {
    Ambre.braises(document.getElementById('braises-hero'), { densite: window.innerWidth < 700 ? 18 : 34, vitesse: .7 });
    document.querySelectorAll('[data-braises]').forEach(function (c) { Ambre.braises(c, { densite: 70, vitesse: 1.3, grosses: true }); });
  }

  if (!gsap || !ST || reduit) {
    if (entree) entree.remove();
    return;
  }
  gsap.registerPlugin(ST);

  /* ---------- Découpes ---------- */
  function lettres(el) {
    var t = el.textContent; el.textContent = ''; el.setAttribute('aria-label', t);
    t.split('').forEach(function (c) {
      var s = document.createElement('span'); s.className = 'lettre'; s.setAttribute('aria-hidden', 'true');
      s.textContent = c === ' ' ? '\u00a0' : c; el.appendChild(s);
    });
    return el.querySelectorAll('.lettre');
  }
  /* Les mots d'un paragraphe, sans toucher aux vignettes intercalées. */
  function mots(el) {
    var sortie = [];
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.replace(/\s+/g, ' ').split(/(\s)/).forEach(function (m) {
          if (!m) return;
          if (m === ' ') { frag.appendChild(document.createTextNode(' ')); return; }
          var s = document.createElement('span'); s.className = 'mot'; s.textContent = m;
          frag.appendChild(s); sortie.push(s);
        });
        el.replaceChild(frag, n);
      } else if (n.nodeType === 1) sortie.push(n);
    });
    return sortie;
  }

  var heroLettres = [];
  document.querySelectorAll('.hero [data-lettres]').forEach(function (el) { heroLettres = heroLettres.concat(Array.prototype.slice.call(lettres(el))); });
  var signature = document.querySelector('.hero__signature');
  signature.innerHTML = '<span class="trace">' + signature.textContent + '</span>';
  var trace = signature.firstChild;
  var heroImg = document.querySelector('[data-hero-image] img');
  var accroches = document.querySelectorAll('.hero__accroche .masque > span');
  var metasHero = document.querySelectorAll('[data-hero-meta]');
  var coins = document.querySelectorAll('.coins > *');

  /* États de départ de la Hero (cachés par l'écran d'entrée). */
  gsap.set(heroLettres, { yPercent: 115, rotate: 4, filter: 'blur(10px)' });
  gsap.set(accroches, { yPercent: 105 });
  gsap.set(metasHero, { opacity: 0, y: 14 });
  gsap.set(coins, { opacity: 0, y: -10 });
  gsap.set(heroImg, { scale: 1.32, filter: 'sepia(.22) saturate(1.1) contrast(.94) brightness(.3) blur(18px)' });

  /* ================= 1. L'ENTRÉE ================= */
  function scenarioEntree() {
    return new Promise(function (fin) {
      if (!entree) return fin();
      var court = false;
      try { court = sessionStorage.getItem('ambre:vu') === '1'; sessionStorage.setItem('ambre:vu', '1'); } catch (e) {}
      document.documentElement.style.overflow = 'hidden';

      var traits = entree.querySelectorAll('.facade--trace .trait path');
      var hach = entree.querySelectorAll('.facade--trace .hach');
      traits.forEach(function (p) { var l = p.getTotalLength(); p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });
      var nom = entree.querySelectorAll('[data-e="nom"] span');
      var nomLettres = []; nom.forEach(function (n) { nomLettres = nomLettres.concat(Array.prototype.slice.call(lettres(n))); });
      var scr = entree.querySelector('[data-e="script"]');
      var ligne = entree.querySelector('[data-e="ligne"]');
      var estd = entree.querySelectorAll('[data-e="estd"], [data-e="annee"]');
      var compte = document.getElementById('entree-compte');
      var barre = document.getElementById('entree-ligne');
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
        heroImg.decode ? heroImg.decode().catch(function () {}) : Promise.resolve(),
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

  /* ================= 2. LA HERO ================= */
  function entreeHero() {
    var tl = gsap.timeline();
    tl.to(heroImg, { scale: 1.06, filter: 'sepia(.22) saturate(1.1) contrast(.94) brightness(.8) blur(0px)', duration: 2.6, ease: 'expo.out' }, 0)
      .to(heroLettres, { yPercent: 0, rotate: 0, filter: 'blur(0px)', duration: 1.6, ease: 'expo.out', stagger: .05 }, .25)
      .to(accroches, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: .09 }, .75)
      .to(trace, { clipPath: 'inset(-40% -15% -40% -10%)', duration: 1.8, ease: 'power2.inOut' }, 1.15)
      .to(metasHero, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', stagger: .1 }, 1.3)
      .to(coins, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', stagger: .08 }, 1.4)
      .add(function () { gsap.set(heroLettres, { clearProps: 'filter' }); });
    return tl;
  }

  function scrollHero() {
    var tl = gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    tl.to('.hero__titre', { yPercent: -60, scale: .9, opacity: 0, filter: 'blur(6px)', ease: 'none' }, 0)
      .to('[data-hero-image]', { yPercent: 14, ease: 'none' }, 0)
      .to('.hero__bas', { opacity: 0, y: -40, ease: 'none' }, 0)
      .to('.hero__braises', { opacity: 0, ease: 'none' }, 0);
    /* La souris déplace légèrement le titre et la photo : profondeur. */
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      var qx = gsap.quickTo('.hero__image picture', 'x', { duration: 1.4, ease: 'power3' });
      var qy = gsap.quickTo('.hero__image picture', 'y', { duration: 1.4, ease: 'power3' });
      var tx = gsap.quickTo('.hero__entre', 'x', { duration: 1.2, ease: 'power3' });
      document.getElementById('hero').addEventListener('pointermove', function (e) {
        var dx = e.clientX / window.innerWidth - .5, dy = e.clientY / window.innerHeight - .5;
        qx(dx * -26); qy(dy * -18); tx(dx * 14);
      });
    }
  }

  /* ================= 3 → 8. AU DÉFILEMENT ================= */
  function scrollSections() {
    var mm = gsap.matchMedia();

    /* Les rangées de méta-labels se tracent. */
    gsap.utils.toArray('.rangee-meta').forEach(function (r) {
      gsap.from(r, { opacity: 0, y: 16, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: r, start: 'top 88%' } });
    });

    /* Le manifeste : les mots s'allument. */
    var texte = document.querySelector('[data-mots]');
    var lesMots = mots(texte);
    gsap.fromTo(lesMots, { opacity: .12 }, {
      opacity: 1, ease: 'none', stagger: .1,
      scrollTrigger: { trigger: texte, start: 'top 78%', end: 'bottom 52%', scrub: .6 }
    });
    texte.querySelectorAll('.vignette img').forEach(function (img) {
      gsap.to(img, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom 40%', scrub: true } });
    });
    gsap.from('.manifeste__pied > *', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '.manifeste__pied', start: 'top 88%' } });

    /* La brigade : le cadre s'ouvre, épinglé. */
    mm.add({ grand: '(min-width: 700px)', petit: '(max-width: 699px)' }, function (ctx) {
      var g = ctx.conditions.grand;
      var tl = gsap.timeline({ scrollTrigger: { trigger: '.brigade', start: 'top top', end: '+=140%', scrub: .8, pin: '.brigade__scene', anticipatePin: 1 } });
      tl.fromTo('[data-brigade-cadre]', { clipPath: g ? 'inset(30% 34% 30% 34%)' : 'inset(30% 20% 30% 20%)' }, { clipPath: g ? 'inset(11% 0% 11% 0%)' : 'inset(8% 0% 8% 0%)', ease: 'power2.inOut' }, 0)
        .fromTo('[data-brigade-cadre] img', { scale: 1.3 }, { scale: 1.02, ease: 'power2.inOut' }, 0)
        .fromTo('[data-brigade-g]', { x: g ? '8vw' : 0 }, { x: g ? '-2vw' : 0, ease: 'power2.inOut' }, 0)
        .fromTo('[data-brigade-d]', { x: g ? '-8vw' : 0 }, { x: g ? '2vw' : 0, ease: 'power2.inOut' }, 0)
        .fromTo('.brigade__entre', { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, ease: 'power2.out', duration: .5 }, .3)
        .fromTo('.brigade__coins', { opacity: 0 }, { opacity: 1, duration: .3 }, .6);
    });

    /* La soirée : défilement horizontal, l'horloge suit. */
    var piste = document.getElementById('soiree-piste');
    var heure = document.getElementById('soiree-heure');
    var barre = document.getElementById('soiree-barre');
    var distance = function () { return piste.scrollWidth - window.innerWidth; };
    /* L'horloge lit l'heure du moment qui passe au centre de l'écran,
       et interpole entre deux moments (18:00 → 01:00). */
    var reperes = gsap.utils.toArray('.moment').map(function (m) {
      var t = m.querySelector('.moment__heure').textContent.split(':');
      var min = +t[0] * 60 + +t[1]; if (min < 12 * 60) min += 24 * 60;
      return { el: m, min: min };
    });
    function heureAuCentre(decalage) {
      var centre = decalage + window.innerWidth / 2;
      var pos = reperes.map(function (r) { return r.el.offsetLeft + r.el.offsetWidth / 2; });
      if (centre <= pos[0]) return reperes[0].min;
      for (var i = 1; i < pos.length; i++) {
        if (centre <= pos[i]) {
          var k = (centre - pos[i - 1]) / (pos[i] - pos[i - 1]);
          return Math.round((reperes[i - 1].min + k * (reperes[i].min - reperes[i - 1].min)) / 15) * 15;
        }
      }
      return reperes[reperes.length - 1].min;
    }
    var horizontal = gsap.to(piste, {
      x: function () { return -distance(); }, ease: 'none',
      scrollTrigger: {
        trigger: '.soiree', start: 'top top', end: function () { return '+=' + distance(); },
        pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: function (s) {
          var m = heureAuCentre(s.progress * distance());
          heure.textContent = String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
          barre.style.transform = 'scaleX(' + (m - 18 * 60) / 420 + ')';
        }
      }
    });
    gsap.utils.toArray('.moment').forEach(function (m) {
      var img = m.querySelector('.moment__image img');
      if (img) gsap.fromTo(img, { xPercent: 8 }, { xPercent: -8, ease: 'none', scrollTrigger: { trigger: m, containerAnimation: horizontal, start: 'left right', end: 'right left', scrub: true } });
      gsap.from(m.querySelectorAll('.moment__heure, .moment__titre .accroche > span, .moment__desc'), {
        yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .08,
        scrollTrigger: { trigger: m, containerAnimation: horizontal, start: 'left 72%' }
      });
      gsap.from(m.querySelector('.moment__image'), {
        clipPath: 'inset(100% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut',
        scrollTrigger: { trigger: m, containerAnimation: horizontal, start: 'left 88%' }
      });
    });

    /* Grands titres à trois typos : les mots glissent l'un vers l'autre. */
    [['.menu-saison__titre', '.menu-saison__entre'], ['.reserver__titre', '.reserver__entre']].forEach(function (c) {
      var titre = document.querySelector(c[0]); if (!titre) return;
      var bouts = titre.children;
      var tl = gsap.timeline({ scrollTrigger: { trigger: titre, start: 'top 85%', end: 'top 30%', scrub: .8 } });
      mm.add('(min-width: 700px)', function () {
        tl.fromTo(bouts[0], { x: '-12vw', opacity: .15 }, { x: 0, opacity: 1, ease: 'power2.out' }, 0)
          .fromTo(bouts[2], { x: '12vw', opacity: .15 }, { x: 0, opacity: 1, ease: 'power2.out' }, 0)
          .fromTo(titre.querySelector(c[1]), { opacity: 0, y: 30 }, { opacity: 1, y: 0, ease: 'power2.out' }, .2);
      });
    });

    /* Les plats montent un par un. */
    ST.batch('.plat', {
      start: 'top 90%',
      onEnter: function (els) { gsap.fromTo(els, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: .09, overwrite: true }); }
    });
    gsap.set('.plat', { opacity: 0 });
    gsap.from('.tarifs > *', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '.tarifs', start: 'top 88%' } });

    /* Le Salon : profondeur, cadre qui s'ouvre, lockup. */
    gsap.utils.toArray('[data-vitesse]').forEach(function (el) {
      var v = parseFloat(el.getAttribute('data-vitesse'));
      gsap.fromTo(el, { yPercent: -v * 160 }, { yPercent: v * 160, ease: 'none', scrollTrigger: { trigger: '.salon', start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    var lock = document.querySelector('.salon__lockup');
    var lockTl = gsap.timeline({ scrollTrigger: { trigger: lock, start: 'top 80%' } });
    lockTl.from(lock.querySelector('.facade'), { y: 30, opacity: 0, duration: 1.2, ease: 'expo.out' })
      .from(lock.querySelectorAll('.lockup__haut .capitales'), { opacity: 0, letterSpacing: '1em', duration: 1.4, ease: 'expo.out' }, '<.1')
      .from(lock.querySelectorAll('.lockup__nom span'), { yPercent: 70, opacity: 0, filter: 'blur(8px)', duration: 1.4, ease: 'expo.out', stagger: .12 }, '<.1')
      .fromTo(lock.querySelector('.lockup__script'), { clipPath: 'inset(-40% 100% -40% -10%)' }, { clipPath: 'inset(-40% -15% -40% -10%)', duration: 1.6, ease: 'power2.inOut' }, '<.4')
      .from(lock.querySelector('.lockup__ligne'), { opacity: 0, letterSpacing: '.9em', duration: 1.4, ease: 'expo.out' }, '<.4');
    mm.add({ grand: '(min-width: 700px)', petit: '(max-width: 699px)' }, function (ctx) {
      var ouvert = ctx.conditions.grand ? 'inset(0% 18% 0% 18%)' : 'inset(0% 10% 0% 10%)';
      gsap.timeline({ scrollTrigger: { trigger: '[data-salon-photo]', start: 'top 90%', end: 'center 45%', scrub: .8 } })
        .fromTo('[data-salon-photo]', { clipPath: ouvert }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none' }, 0)
        .fromTo('[data-salon-photo] img', { scale: 1.25 }, { scale: 1, ease: 'none' }, 0);
    });
    gsap.from('.salon__intro', { y: 40, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.salon__intro', start: 'top 88%' } });
    ST.batch('.cocktail', {
      start: 'top 92%',
      onEnter: function (els) { gsap.fromTo(els, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: .08, overwrite: true }); }
    });
    gsap.set('.cocktail', { opacity: 0 });

    /* Occasions : la ligne au centre de l'écran s'allume (le survol prend le relais). */
    gsap.utils.toArray('.occasion').forEach(function (o) {
      gsap.from(o.querySelector('.occasion__nom'), { yPercent: 50, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: o, start: 'top 92%' } });
      ST.create({ trigger: o, start: 'top 55%', end: 'bottom 45%', toggleClass: 'est-actif' });
    });

    /* Réserver : la phrase s'écrit ligne à ligne. */
    gsap.from('.phrase__ligne, .phrase__note, .phrase__pied', { y: 40, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '.phrase', start: 'top 85%' } });

    /* Pied : le nom monte comme une enseigne qu'on allume. */
    var pn = document.querySelector('.pied__nom');
    var pl = lettres(pn);
    gsap.from(pl, { yPercent: 80, opacity: 0, duration: 1.6, ease: 'expo.out', stagger: .035, scrollTrigger: { trigger: pn, start: 'top 98%' } });
    gsap.from('.pied__haut > *', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.pied__haut', start: 'top 88%' } });

    /* Ancres : défilement doux, menu refermé. */
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var cible = document.querySelector(a.getAttribute('href'));
        if (!cible) return;
        e.preventDefault();
        if (Ambre.fermerMenu) Ambre.fermerMenu();
        var y = cible.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: y, behavior: 'smooth' });
        history.replaceState(null, '', a.getAttribute('href'));
      });
    });

    window.addEventListener('load', function () { ST.refresh(); });
    if (document.fonts) document.fonts.ready.then(function () { ST.refresh(); });
  }

  scrollSections();
  scrollHero();
  scenarioEntree().then(entreeHero);
})();
