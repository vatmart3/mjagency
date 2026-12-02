/* Atelier Farrieux — interactions.
   GSAP + ScrollTrigger pour tout ce qui bouge, Lenis pour le défilement,
   Cylindre (Three.js, assets/src/cylindre.js) pour la Hero.

   Sans GSAP, ou si le visiteur demande moins d'animations, la page reste
   complète et lisible : rien n'est caché qui ne soit révélé par le CSS. */
(function () {
  'use strict';

  var d = document, html = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  var motion = !!(gsap && ST) && !reduce;
  var desktop = window.matchMedia('(min-width: 1024px)');
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  if (!motion) html.classList.add('no-motion');
  if (gsap && ST) gsap.registerPlugin(ST);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ------------------------------------------------------------
     Préparation du texte : mots découpés, compteurs à rouleaux
     ------------------------------------------------------------ */
  function splitWords(el, wrapClass) {
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/);
          var frag = d.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(' ')); return; }
            var outer = d.createElement('span');
            outer.className = wrapClass;
            if (wrapClass === 'w') {
              var inner = d.createElement('span');
              inner.textContent = p;
              outer.appendChild(inner);
            } else outer.textContent = p;
            frag.appendChild(outer);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
  }
  $$('[data-split]').forEach(function (el) { splitWords(el, 'w'); });
  $$('[data-light]').forEach(function (el) { splitWords(el, 'lw'); });

  // Compteurs : chaque chiffre est un rouleau 0-9 0-9, comme un compteur mécanique
  $$('.odo').forEach(function (el) {
    var value = el.getAttribute('data-value') || el.textContent.trim();
    el.textContent = '';
    var sr = d.createElement('span'); sr.className = 'sr'; sr.textContent = value;
    el.appendChild(sr);
    value.split('').forEach(function (ch) {
      var dg = d.createElement('span'); dg.className = 'odo__d'; dg.setAttribute('aria-hidden', 'true');
      var r = d.createElement('span'); r.className = 'odo__r';
      for (var k = 0; k < 20; k++) { var s = d.createElement('span'); s.textContent = String(k % 10); r.appendChild(s); }
      r.setAttribute('data-digit', ch);
      dg.appendChild(r); el.appendChild(dg);
    });
    if (!motion) rollOdo(el, true);
  });
  function rollOdo(el, instant) {
    if (!el || el._rolled) return;
    el._rolled = true;
    $$('.odo__r', el).forEach(function (r, j) {
      var target = -(10 + Number(r.getAttribute('data-digit'))) * 5;
      if (instant || !gsap) { r.style.transform = 'translateY(' + target + '%)'; return; }
      gsap.fromTo(r, { yPercent: 0 }, { yPercent: target, duration: 1.5 + j * .25, ease: 'power3.inOut' });
    });
  }

  /* ------------------------------------------------------------
     Cadran de la zone d'intervention (généré depuis la liste)
     ------------------------------------------------------------ */
  var NS = 'http://www.w3.org/2000/svg';
  var dialSvg = $('.dial__svg');
  var RINGS = [70, 114, 156];
  var needle = null, needleAngle = { a: 0, r: 0 };
  function svgEl(tag, attrs, parent) {
    var e = d.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  if (dialSvg) {
    var bezel = svgEl('g', { 'class': 'bezel-g' }, dialSvg);
    svgEl('circle', { r: 178, 'class': 'bezel' }, bezel);
    for (var t = 0; t < 72; t++) {
      var a = t * 5 * Math.PI / 180, major = t % 6 === 0;
      var r1 = 178, r2 = major ? 190 : 184;
      svgEl('line', { x1: r1 * Math.sin(a), y1: -r1 * Math.cos(a), x2: r2 * Math.sin(a), y2: -r2 * Math.cos(a), 'class': 'tick' + (major ? ' tick--major' : '') }, bezel);
    }
    [['N', 0], ['E', 90], ['S', 180], ['O', 270]].forEach(function (c) {
      var a = c[1] * Math.PI / 180;
      var tx = svgEl('text', { x: 202 * Math.sin(a), y: -202 * Math.cos(a), 'class': 'cardinal' }, bezel);
      tx.textContent = c[0];
    });
    RINGS.forEach(function (r, i) { svgEl('circle', { r: r, 'class': 'ring-c ring-c--' + i }, dialSvg); });
    needle = svgEl('g', { 'class': 'needle-g' }, dialSvg);
    var needleLine = svgEl('line', { x1: 0, y1: 0, x2: 0, y2: -RINGS[0], 'class': 'needle' }, needle);
    var needleTip = svgEl('circle', { cx: 0, cy: -RINGS[0], r: 3, 'class': 'needle-tip' }, needle);
    svgEl('circle', { r: 7, 'class': 'home' }, dialSvg);
    svgEl('circle', { r: 13, fill: 'none', stroke: '#E5C690', 'stroke-opacity': .4 }, dialSvg);

    var cityNodes = new Map();
    $$('.cities li').forEach(function (li) {
      var ring = Number(li.getAttribute('data-ring'));
      if (ring < 0) { cityNodes.set(li, null); return; }
      var b = Number(li.getAttribute('data-bearing')) * Math.PI / 180;
      var r = RINGS[ring];
      var x = r * Math.sin(b), y = -r * Math.cos(b);
      var g = svgEl('g', { 'class': 'city' }, dialSvg);
      svgEl('circle', { cx: x, cy: y, r: 4 }, g);
      var right = x >= -2;
      var tx = svgEl('text', { x: x + (right ? 9 : -9), y: y + 3, 'text-anchor': right ? 'start' : 'end' }, g);
      tx.textContent = li.getAttribute('data-short') || li.textContent;
      cityNodes.set(li, g);
    });

    var read = $('.dial__read');
    var setCity = function (li) {
      cityNodes.forEach(function (g, k) { k.classList.toggle('is-hot', k === li); if (g) g.classList.toggle('is-hot', k === li); });
      var ring = Number(li.getAttribute('data-ring'));
      var bearing = Number(li.getAttribute('data-bearing'));
      var len = ring < 0 ? 0 : RINGS[ring];
      var time = li.closest('.ring').querySelector('h3 span').textContent;
      $('strong', read).textContent = time;
      $('span', read).textContent = li.textContent;
      var apply = function () {
        needle.setAttribute('transform', 'rotate(' + needleAngle.a + ')');
        needleLine.setAttribute('y2', -needleAngle.r);
        needleTip.setAttribute('cy', -needleAngle.r);
      };
      if (motion) gsap.to(needleAngle, { a: bearing, r: len, duration: .9, ease: 'back.out(1.8)', onUpdate: apply });
      else { needleAngle.a = bearing; needleAngle.r = len; apply(); }
    };
    $$('.cities li').forEach(function (li) {
      li.addEventListener('mouseenter', function () { setCity(li); });
      li.addEventListener('click', function () { setCity(li); });
    });
    setCity($('.cities li'));

    // les villes servent aussi au formulaire
    var dl = $('#villes');
    if (dl) $$('.cities li').forEach(function (li) { var o = d.createElement('option'); o.value = li.textContent; dl.appendChild(o); });
  }

  /* ------------------------------------------------------------
     Engrenages de la méthode
     ------------------------------------------------------------ */
  function gearPath(n, rRoot, rTip) {
    var step = Math.PI * 2 / n, p = '';
    for (var i = 0; i < n; i++) {
      var a = i * step;
      var pts = [[a - step * .32, rRoot], [a - step * .17, rTip], [a + step * .17, rTip], [a + step * .32, rRoot]];
      pts.forEach(function (q, j) {
        var x = (q[1] * Math.cos(q[0])).toFixed(2), y = (q[1] * Math.sin(q[0])).toFixed(2);
        p += (i === 0 && j === 0 ? 'M' : 'L') + x + ' ' + y;
      });
    }
    return p + 'Z';
  }
  var gearBig = $('.gear--big'), gearSmall = $('.gear--small');
  var gearState = { a: 0 };
  var BIG_N = 18, SMALL_N = 10;
  if (gearBig && gearSmall) {
    // le petit pignon est posé exactement à la somme des rayons primitifs
    var pitchBig = 111, pitchSmall = pitchBig * SMALL_N / BIG_N, dir = -35 * Math.PI / 180;
    var cx = 170 + (pitchBig + pitchSmall) * Math.cos(dir), cy = 200 + (pitchBig + pitchSmall) * Math.sin(dir);
    gearSmall.setAttribute('transform', 'translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ')');
    [[gearBig, BIG_N, 104, 118], [gearSmall, SMALL_N, pitchSmall - 7, pitchSmall + 7]].forEach(function (g) {
      var rot = svgEl('g', { 'class': 'gear__rot' });
      while (g[0].firstChild) rot.appendChild(g[0].firstChild);
      g[0].appendChild(rot);
      $('.gear__teeth', rot).setAttribute('d', gearPath(g[1], g[2], g[3]));
    });
    var sp = '';
    for (var k = 0; k < 6; k++) { var a2 = k * Math.PI / 3; sp += 'M' + (36 * Math.cos(a2)).toFixed(1) + ' ' + (36 * Math.sin(a2)).toFixed(1) + 'L' + (86 * Math.cos(a2)).toFixed(1) + ' ' + (86 * Math.sin(a2)).toFixed(1); }
    $('.gear__spokes', gearBig).setAttribute('d', sp);
    var setGears = function () {
      $('.gear__rot', gearBig).setAttribute('transform', 'rotate(' + (gearState.a - 5) + ')');
      $('.gear__rot', gearSmall).setAttribute('transform', 'rotate(' + (-gearState.a * BIG_N / SMALL_N + 1) + ')');
    };
    setGears();
  }

  /* ------------------------------------------------------------
     Services : accordéon (une goupille ouverte à la fois)
     ------------------------------------------------------------ */
  var pins = $$('.pin');
  function openPin(pin, toggle) {
    var willOpen = toggle ? !pin.classList.contains('is-open') : true;
    pins.forEach(function (p) {
      var on = p === pin ? willOpen : false;
      if (desktop.matches && p === pin) on = true; // au bureau, une colonne reste toujours ouverte
      p.classList.toggle('is-open', on);
      $('.pin__head', p).setAttribute('aria-expanded', String(on));
    });
  }
  pins.forEach(function (pin) {
    var head = $('.pin__head', pin);
    head.addEventListener('click', function () { openPin(pin, !desktop.matches); });
    if (finePointer) pin.addEventListener('mouseenter', function () { if (desktop.matches) openPin(pin, false); });
  });

  /* ------------------------------------------------------------
     Menu mobile
     ------------------------------------------------------------ */
  var menu = $('#menu'), menuBtn = $('.topbar__menu'), lenis = null;
  function setMenu(open) {
    if (!menu) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    $('.topbar__label', menuBtn).textContent = open ? 'Fermer' : 'Menu';
    if (open) {
      menu.hidden = false;
      html.classList.add('is-locked');
      if (lenis) lenis.stop();
      if (motion) {
        gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .7, ease: 'power4.inOut' });
        gsap.fromTo($$('.menu__list a', menu), { yPercent: 110 }, { yPercent: 0, duration: .8, stagger: .05, delay: .25, ease: 'power4.out' });
      }
      var first = $('.menu__list a', menu); if (first) first.focus({ preventScroll: true });
    } else {
      var done = function () { menu.hidden = true; };
      html.classList.remove('is-locked');
      if (lenis) lenis.start();
      if (motion) gsap.to(menu, { clipPath: 'inset(0 0 100% 0)', duration: .55, ease: 'power3.inOut', onComplete: done });
      else done();
    }
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuBtn && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); }
  });

  /* ------------------------------------------------------------
     Formulaire de devis : ouvre la messagerie, pré-remplie
     ------------------------------------------------------------ */
  var form = $('#devis');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var status = $('.devis__status', form);
    var nom = form.nom.value.trim(), tel = form.tel.value.trim();
    var ok = true;
    [['nom', nom.length > 1], ['tel', /[0-9]{6,}/.test(tel.replace(/\D/g, ''))]].forEach(function (f) {
      form[f[0]].closest('.field').classList.toggle('has-error', !f[1]);
      form[f[0]].setAttribute('aria-invalid', String(!f[1]));
      if (!f[1]) ok = false;
    });
    if (!ok) { status.textContent = 'Indiquez au moins votre nom et un numéro où vous rappeler.'; return; }
    var besoin = (form.querySelector('input[name="besoin"]:checked') || {}).value || '';
    var body = 'Nom : ' + nom + '\nTéléphone : ' + tel + '\nVille : ' + form.ville.value.trim() + '\nBesoin : ' + besoin + '\n\n' + form.message.value.trim();
    window.location.href = 'mailto:contact@atelier-farrieux.fr?subject=' + encodeURIComponent('Demande de devis — ' + besoin) + '&body=' + encodeURIComponent(body);
    status.textContent = 'Votre messagerie s\'ouvre avec la demande pré-remplie. Nous rappelons sous une heure.';
    if (motion) gsap.fromTo($('.btn__key', form), { rotation: 0 }, { rotation: 90, duration: .5, ease: 'back.out(3)' });
  });

  /* ------------------------------------------------------------
     Cylindre 3D
     ------------------------------------------------------------ */
  var hero = $('.hero'), canvas = $('.hero__canvas'), hud = $('.hud');
  var hudPins = $$('.hud__pins i'), hudCount = $('.hud__count span'), hudState = $('.hud__state');
  var cyl = null;
  function onAlign(n) {
    hudPins.forEach(function (p, i) { p.classList.toggle('is-set', i < n); });
    if (hudCount) hudCount.textContent = String(n);
  }
  try {
    if (!canvas) throw new Error('pas de Hero 3D sur cette page');
    if (!window.Cylindre) throw new Error('3D absente');
    cyl = window.Cylindre.createCylindre(canvas, { onAlign: onAlign, lowPower: window.innerWidth < 700 });
  } catch (err) {
    html.classList.add('no-webgl');
    cyl = null;
  }
  if (cyl && finePointer) {
    window.addEventListener('pointermove', function (e) {
      cyl.setPointer((e.clientX / window.innerWidth - .5) * 2, (e.clientY / window.innerHeight - .5) * 2);
    }, { passive: true });
  }
  var resizeT = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(function () { if (cyl) cyl.resize(); }, 120);
  });

  // la page Réalisations (filtres, fiche détaillée) marche aussi sans animation
  initPortfolio();

  /* ------------------------------------------------------------
     Sans animation : état final, et on s'arrête là
     ------------------------------------------------------------ */
  if (!motion) {
    if (cyl) { cyl.setIntro(1); cyl.setProgress(.52); cyl.start(); canvas.style.opacity = '1'; }
    $$('.odo').forEach(function (o) { rollOdo(o, true); });
    if (hudState) hudState.textContent = 'Aligné';
    return;
  }

  /* ============================================================
     À partir d'ici : GSAP
     ============================================================ */
  ST.config({ ignoreMobileResize: true });

  // Défilement doux (molette), le tactile reste natif
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: .095, smoothWheel: true });
    lenis.on('scroll', ST.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- Hero : intro + verrou piloté par le défilement ---------- */
  var intro = $('.intro');
  // l'ouverture ne se joue qu'une fois par visite, et pas sur une arrivée par ancre
  var introSeen = false;
  try { introSeen = sessionStorage.getItem('farrieux-intro') === '1'; sessionStorage.setItem('farrieux-intro', '1'); } catch (e) { /* stockage indisponible */ }
  if (intro && (introSeen || location.hash.length > 1 || !hero)) { intro.remove(); intro = null; }

  if (hero) {
  var heroLines = $$('.hero__title .line > span');
  var heroItems = $$('[data-hero-item]');
  var heroIntro = { v: 0 };
  gsap.set(heroLines, { yPercent: 110 });
  gsap.set(heroItems, { y: 30, autoAlpha: 0 });
  gsap.set([hud, '.hero__cue', '.hero__vertical', '.hero__mark'], { autoAlpha: 0 });

  function heroIn() {
    var tl = gsap.timeline();
    tl.to(heroLines, { yPercent: 0, duration: 1.25, stagger: .09, ease: 'power4.out' }, 0)
      .to('.hero__mark', { autoAlpha: 1, duration: .6 }, 0)
      .to(heroItems, { y: 0, autoAlpha: 1, duration: 1, stagger: .08, ease: 'power3.out' }, .35)
      .to(heroIntro, { v: 1, duration: 2.1, ease: 'power3.out', onUpdate: function () { if (cyl) cyl.setIntro(heroIntro.v); } }, .1)
      .to([hud, '.hero__cue', '.hero__vertical'], { autoAlpha: 1, duration: .8, stagger: .1 }, .9);
    return tl;
  }

  if (location.hash.length < 2) window.scrollTo(0, 0);
  if (cyl) cyl.start();
  if (intro) {
    html.classList.add('is-locked');
    if (lenis) lenis.stop();
    var introLogo = $('.intro__logo', intro), count = $('.intro__count span', intro);
    var cnt = { n: 0 };
    var tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } });
    tl.fromTo(introLogo, { '--d': 1 }, { '--d': 0, duration: 1.35 })
      .to(cnt, { n: 5, duration: 1.2, ease: 'steps(5)', onUpdate: function () { count.textContent = '0' + Math.round(cnt.n); } }, 0.1)
      .add(function () {
        // le monogramme rejoint sa place dans la Hero (ou dans la barre, au téléphone)
        var target = desktop.matches ? $('.hero__logo') : $('.topbar__brand svg');
        var a = introLogo.getBoundingClientRect(), b = target.getBoundingClientRect();
        gsap.to(introLogo, {
          x: (b.left + b.width / 2) - (a.left + a.width / 2),
          y: (b.top + b.height / 2) - (a.top + a.height / 2),
          scale: b.width / a.width, duration: 1, ease: 'power4.inOut',
        });
        gsap.to('.intro__panel', { yPercent: -101, duration: 1.05, ease: 'power4.inOut' });
        gsap.to('.intro__count', { autoAlpha: 0, duration: .3 });
        gsap.delayedCall(.55, heroIn);
        gsap.delayedCall(1.05, function () {
          intro.remove();
          html.classList.remove('is-locked');
          if (lenis) lenis.start();
          ST.refresh();
        });
      }, '+=.05');
  } else heroIn();

  // Le verrou : la Hero reste épinglée pendant que la clé entre et tourne
  var doors = $$('.hero__door'), seam = $('.hero__seam');
  var heroProg = { p: 0 };
  var stateTxt = '';
  var setState = function (t) { if (t !== stateTxt && hudState) { stateTxt = t; hudState.textContent = t; hud.classList.toggle('is-open', t === 'Ouvert'); } };
  var heroTl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: hero, start: 'top top', end: function () { return '+=' + Math.round(window.innerHeight * (desktop.matches ? 2.8 : 2.4)); },
      pin: true, scrub: .7, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: function (self) {
        if (rail) rail.classList.toggle('on-light', self.progress > .9);
      },
      // le rendu 3D s'arrête dès que la Hero est passée
      onLeave: function () { if (cyl) cyl.stop(); },
      onEnterBack: function () { if (cyl) cyl.start(); },
    },
  });
  heroTl
    .to(heroProg, { p: 1, duration: .86, onUpdate: function () {
      if (cyl) cyl.setProgress(heroProg.p);
      var p = heroProg.p;
      setState(p < .5 ? 'Verrouillé' : p < .6 ? 'Aligné' : 'Ouvert');
      if (!cyl) onAlign(Math.min(5, Math.floor(p * 10.5)));
    } }, 0)
    .to('.hero__cue', { autoAlpha: 0, duration: .04 }, 0)
    .to(heroLines, { yPercent: -120, opacity: 0, duration: .12, stagger: .025, ease: 'power2.in' }, desktop.matches ? .24 : .04)
    .to(heroItems.concat($$('.hero__mark')), { y: -40, autoAlpha: 0, duration: .1, stagger: .015, ease: 'power2.in' }, desktop.matches ? .22 : .02)
    .to(seam, { opacity: 1, duration: .03 }, .43)
    .to(seam, { opacity: 0, duration: .06 }, .47)
    .to(seam, { opacity: 1, duration: .04 }, .71)
    .to(hud, { autoAlpha: 0, duration: .06 }, .72)
    .to('.hero__vertical', { autoAlpha: 0, duration: .06 }, .72)
    .to(doors[0], { xPercent: -101, duration: .22, ease: 'power3.inOut' }, .76)
    .to(doors[1], { xPercent: 101, duration: .22, ease: 'power3.inOut' }, .76)
    .to(seam, { opacity: 0, duration: .05 }, .76)
    .fromTo('.hero__beyond', { scale: 1.18, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .24, ease: 'power2.out' }, .76);
  } // fin de la Hero


  /* ---------- feuilles empilées ---------- */
  var sheets = $$('.sheet');
  var marks = sheets.map(function (s) {
    var m = d.createElement('div');
    m.className = 'sheet-mark';
    m.setAttribute('aria-hidden', 'true');
    s.parentNode.insertBefore(m, s);
    return m;
  });
  function setStick() {
    var vh = window.innerHeight;
    sheets.forEach(function (s) { s.style.top = Math.min(0, vh - s.offsetHeight) + 'px'; });
  }
  // Les feuilles collantes faussent les mesures : on les mesure à plat
  ST.addEventListener('refreshInit', function () { html.classList.add('is-measuring'); setStick(); });
  ST.addEventListener('refresh', function () { html.classList.remove('is-measuring'); });
  setStick();

  var stackTargets = sheets.concat([$('.footer')]);
  sheets.forEach(function (s, i) {
    var next = stackTargets[i + 1];
    if (!next) return;
    gsap.fromTo(s, { '--dim': 0, scale: 1 }, {
      '--dim': next.classList.contains('footer') ? .35 : .6,
      scale: .94,
      ease: 'none',
      transformOrigin: function () { return '50% ' + (s.offsetHeight - window.innerHeight / 2) + 'px'; },
      scrollTrigger: { trigger: i + 1 < marks.length ? marks[i + 1] : next, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true },
    });
  });

  // Position « à plat » d'un élément (les feuilles collantes trompent getBoundingClientRect)
  function flowTop(el) {
    var sheet = el.closest('.sheet');
    if (!sheet) return el.getBoundingClientRect().top + window.scrollY;
    var mark = marks[sheets.indexOf(sheet)];
    var sheetTop = mark.getBoundingClientRect().top + window.scrollY + parseFloat(getComputedStyle(sheet).marginTop);
    return sheetTop + (el.getBoundingClientRect().top - sheet.getBoundingClientRect().top);
  }
  function goTo(hash) {
    if (hash === '#accueil' || hash === '#') { scrollToY(0); return; }
    var el = $(hash);
    if (!el) return;
    var y = flowTop(el);
    if (el.classList.contains('sheet')) y += parseFloat(getComputedStyle(el).paddingTop) * .45;
    else y -= 90;
    scrollToY(y);
  }
  function scrollToY(y) {
    if (lenis) lenis.scrollTo(y, { duration: 1.6, easing: function (t) { return 1 - Math.pow(1 - t, 4); } });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var h = a.getAttribute('href');
      if (h.length < 2 || (h !== '#accueil' && !$(h))) return;
      e.preventDefault();
      if (menuBtn && menuBtn.getAttribute('aria-expanded') === 'true') setMenu(false);
      goTo(h);
      if (h === '#devis') setTimeout(function () { var f = $('#f-nom'); if (f) f.focus({ preventScroll: true }); }, 1500);
    });
  });

  /* ---------- titres, paragraphes ---------- */
  $$('[data-split]').forEach(function (el) {
    gsap.from($$('.w > span', el), {
      yPercent: 115, rotation: 3, duration: 1.15, stagger: .045, ease: 'power4.out',
      scrollTrigger: { trigger: el, start: 'top 86%', toggleActions: 'play none none none' },
    });
  });
  $$('[data-light]').forEach(function (el) {
    gsap.to($$('.lw', el), {
      opacity: 1, stagger: .06, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 42%', scrub: .6 },
    });
  });
  $$('.head__aside, .atelier__cols, .cta-row, .fineprint, .rings, .coords, .bigtel, .zone .lead, .steps').forEach(function (el) {
    gsap.from(el, { y: 36, autoAlpha: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none none' } });
  });

  /* ---------- garanties : casiers qui se déverrouillent ---------- */
  $$('.locker').forEach(function (el, i) {
    var cover = $('.locker__cover', el), halves = $$('.locker__half', el), hole = $('.locker__hole', el), tag = $('.locker__tag', el);
    var tl = gsap.timeline({ paused: true });
    tl.to(hole, { rotation: 90, duration: .5, ease: 'back.out(3.2)' })
      .to(hole, { scale: .6, autoAlpha: 0, duration: .28, ease: 'power2.in' }, '+=.1')
      .to(tag, { autoAlpha: 0, duration: .2 }, '<')
      .to(halves[0], { yPercent: -102, duration: .95, ease: 'power4.inOut' }, '<.05')
      .to(halves[1], { yPercent: 102, duration: .95, ease: 'power4.inOut' }, '<')
      .from($('.locker__body', el), { scale: .94, duration: 1, ease: 'power3.out' }, '<.2')
      .add(function () { rollOdo($('.odo', el)); }, '<.1')
      .set(cover, { display: 'none' });
    ST.create({ trigger: el, start: 'top 84%', toggleActions: 'play none none none', onEnter: function () { tl.delay((i % 4) * .16).play(); } });
  });

  /* ---------- atelier : chiffres et planche ---------- */
  $$('.facts .odo, .score .odo, .pf-stats .odo').forEach(function (o) {
    ST.create({ trigger: o, start: 'top 88%', toggleActions: 'play none none none', onEnter: function () { rollOdo(o); } });
  });
  $$('.plate').forEach(function (plate) {
    gsap.to($$('.plate__draw path, .plate__draw circle', plate), {
      strokeDashoffset: 0, stagger: .06, ease: 'none',
      scrollTrigger: { trigger: plate, start: 'top 85%', end: 'bottom 35%', scrub: 1 },
    });
    gsap.from($$('.plate__labels text', plate), { autoAlpha: 0, x: -8, stagger: .1, duration: .8, scrollTrigger: { trigger: plate, start: 'top 55%', toggleActions: 'play none none none' } });
    gsap.fromTo($('.plate__svg', plate), { yPercent: 6 }, { yPercent: -4, ease: 'none', scrollTrigger: { trigger: plate, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---------- métallerie : chaque ligne est « soudée » d'un trait d'or ---------- */
  $$('.work').forEach(function (w, i) {
    gsap.timeline({ scrollTrigger: { trigger: w, start: 'top 88%', toggleActions: 'play none none none' } })
      .fromTo(w, { '--weld': 0 }, { '--weld': 1, duration: .9, ease: 'power3.inOut', delay: (i % 2) * .08 })
      .from(w.children, { y: 18, autoAlpha: 0, duration: .7, stagger: .06, ease: 'power3.out' }, .25);
  });

  /* ---------- services : les goupilles s'alignent ---------- */
  var bitting = $('.bitting');
  if (bitting) {
    var list = $('.bitting__list', bitting), shear = $('.bitting__shear', bitting);
    gsap.timeline({
      scrollTrigger: {
        trigger: bitting, start: 'top 88%', end: 'top 28%', scrub: .8,
        onLeave: function () { bitting.classList.add('is-aligned'); gsap.fromTo(shear, { opacity: .3 }, { opacity: 1, duration: .5, repeat: 1, yoyo: true }); },
        onEnterBack: function () { bitting.classList.remove('is-aligned'); },
      },
    })
      .fromTo(list, { '--lift': 1 }, { '--lift': 0, ease: 'power2.inOut', duration: 1 }, 0)
      .fromTo(shear, { scaleX: 0 }, { scaleX: 1, ease: 'power2.out', duration: .6 }, .2);
    // opacité seulement : le transform des colonnes appartient au CSS (--off × --lift)
    gsap.from(pins, {
      autoAlpha: 0, duration: 1, stagger: .07, ease: 'power2.out',
      scrollTrigger: { trigger: bitting, start: 'top 90%', toggleActions: 'play none none none' },
    });
  }

  /* ---------- méthode : un cran par étape ---------- */
  var steps = $$('.step'), readout = $('.methode__step-read span'), pawl = $('.pawl');
  var pawlState = { a: 0 };
  function setStep(i) {
    steps.forEach(function (s, k) { s.classList.toggle('is-active', k === i); s.classList.toggle('is-done', k < i); });
    if (readout) readout.textContent = '0' + (i + 1);
    gsap.to(gearState, { a: i * 60, duration: .75, ease: 'back.out(2.4)', overwrite: true, onUpdate: function () {
      $('.gear__rot', gearBig).setAttribute('transform', 'rotate(' + (gearState.a - 5) + ')');
      $('.gear__rot', gearSmall).setAttribute('transform', 'rotate(' + (-gearState.a * BIG_N / SMALL_N + 1) + ')');
    } });
    if (pawl) gsap.fromTo(pawlState, { a: -9 }, { a: 0, duration: .45, ease: 'back.out(4)', onUpdate: function () {
      pawl.setAttribute('transform', 'rotate(' + pawlState.a + ' 300 300)');
    } });
  }
  steps.forEach(function (s, i) {
    ST.create({ trigger: s, start: 'top 62%', end: 'bottom 62%', onToggle: function (self) { if (self.isActive) setStep(i); } });
  });
  if (gearBig) gsap.from('.gears', { rotation: -30, scale: .9, autoAlpha: 0, duration: 1.6, ease: 'power3.out', transformOrigin: '42% 50%', scrollTrigger: { trigger: '.methode', start: 'top 70%', toggleActions: 'play none none none' } });

  /* ---------- avis ---------- */
  var cols = $$('.reviews__col');
  ST.matchMedia({
    '(min-width: 1024px)': function () {
      if (cols[0]) gsap.fromTo(cols[0], { y: 60 }, { y: -170, ease: 'none', scrollTrigger: { trigger: '.reviews', start: 'top bottom', end: 'bottom top', scrub: true } });
      if (cols[1]) gsap.fromTo(cols[1], { y: -100 }, { y: 60, ease: 'none', scrollTrigger: { trigger: '.reviews', start: 'top bottom', end: 'bottom top', scrub: true } });
    },
  });
  gsap.from('.review', { y: 40, autoAlpha: 0, duration: 1, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '.reviews', start: 'top 85%', toggleActions: 'play none none none' } });
  gsap.from('.score__fill', { width: '0%', duration: 1.6, ease: 'power3.inOut', scrollTrigger: { trigger: '.score', start: 'top 85%', toggleActions: 'play none none none' } });

  /* ---------- zone : le cadran tourne avec la page ---------- */
  if (dialSvg) {
    gsap.fromTo('.bezel-g', { rotation: 24 }, { rotation: -24, ease: 'none', svgOrigin: '0 0', scrollTrigger: { trigger: '.dial', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.dial .city', { autoAlpha: 0, scale: .4, svgOrigin: '0 0', duration: .9, stagger: .04, ease: 'back.out(2)', scrollTrigger: { trigger: '.dial', start: 'top 75%', toggleActions: 'play none none none' } });
  }

  /* ---------- formulaire ---------- */
  gsap.from('.devis', { y: 80, rotation: 1.2, autoAlpha: 0, duration: 1.3, ease: 'power4.out', transformOrigin: '0% 100%', scrollTrigger: { trigger: '.devis', start: 'top 92%', toggleActions: 'play none none none' } });

  /* ---------- rail, barre mobile ---------- */
  var rail = $('.rail'), railLinks = $$('.rail__nav a'), railPins = $$('.rail__pins i');
  // chaque section dit à quel lien du rail elle appartient (data-rail)
  var topSection = $('main > section:not(.sheet)');
  var railSections = (topSection ? [topSection] : []).concat(sheets);
  function setSection(i) {
    var sec = railSections[i];
    var key = sec && sec.getAttribute('data-rail');
    railLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-nav') === key); });
    railPins.forEach(function (p, k) { p.classList.toggle('is-set', k < i); p.classList.toggle('is-now', k === i); });
    if (rail && sec !== hero) rail.classList.toggle('on-light', !!(sec && sec.classList.contains('sheet--pierre')));
  }
  var offset = topSection ? 1 : 0;
  sheets.forEach(function (s, i) {
    ST.create({
      trigger: marks[i], start: 'top 55%',
      endTrigger: marks[i + 1] || '.footer', end: 'top 55%',
      onToggle: function (self) { if (self.isActive) setSection(i + offset); },
    });
  });
  if (topSection) ST.create({ trigger: topSection, start: 'top top', end: 'bottom 55%', onToggle: function (self) { if (self.isActive) setSection(0); } });

  // La barre mobile (et son petit logo) reste toujours affichée ; elle se pose sur un fond au défilement
  var topbar = $('.topbar');
  if (topbar) ST.create({
    start: 0, end: 'max',
    onUpdate: function (self) { topbar.classList.toggle('is-solid', self.scroll() > 60); },
  });

  window.addEventListener('load', function () {
    ST.refresh();
    // arrivée depuis une autre page sur une ancre (index.html#services, par exemple)
    if (location.hash.length > 1 && $(location.hash)) gsap.delayedCall(.2, function () { goTo(location.hash); });
  });

  /* ============================================================
     Réalisations : filtres (Flip), apparition, fiche détaillée,
     et l'espace photos où l'atelier publie ses propres chantiers.

     Les photos viennent de deux sources :
     - sur le site en ligne, l'attribut data-photos de chaque carte
       (chemins vers assets/img/chantiers/…, séparés par « | ») ;
     - dans l'aperçu claude.ai, l'espace photos : chaque chantier est
       un document « chantiers/<id> » (db), ses photos des fichiers
       envoyés (assets). Sans ces capacités, rien de tout cela n'apparaît.
     ============================================================ */
  function initPortfolio() {
    var grid = $('.pf-grid');
    if (!grid) return;
    var cards = $$('.pf-card', grid);
    var filters = $$('.pf-filter');
    var countEl = $('.pf-count');
    var Flip = window.Flip;
    var animated = motion && !!Flip;
    if (animated) gsap.registerPlugin(Flip);
    var currentFilter = 'tous';
    var RYTHME = ['l', 's', 's', 'l', 'm', 'm', 's', 'l', 'l', 's'];
    var LABEL = { metallerie: 'Métallerie', serrurerie: 'Serrurerie' };
    var admin = null; // { col, assets } une fois l'espace photos ouvert

    function splitPhotos(s) { return s ? s.split('|').filter(Boolean) : []; }
    // un identifiant d'asset sert sous /_blob/<id> ; un chemin reste un chemin
    function photoSrc(p) { return /[\/.]/.test(p) ? p : '/_blob/' + encodeURIComponent(p); }
    function idOf(c) { return c.getAttribute('data-id'); }
    function cardById(id) { return cards.filter(function (c) { return idOf(c) === id; })[0] || null; }

    function readCard(c) {
      var meta = $('.pf-card__meta', c).textContent.split(' · ');
      return {
        titre: $('h3', c).textContent,
        lieu: meta[0] || '', annee: meta[1] || '',
        cat: c.getAttribute('data-cat'),
        texte: ($('.pf-card__more p', c) || { textContent: '' }).textContent,
        specs: $$('.pf-specs div', c).map(function (d) { return [$('dt', d).textContent, $('dd', d).textContent]; }),
        photos: splitPhotos(c.getAttribute('data-photos')),
      };
    }
    // ce que dit chaque carte d'exemple d'origine, pour pouvoir y revenir
    var originals = {};
    cards.forEach(function (c) { originals[idOf(c)] = readCard(c); });
    var proto = cards[0].cloneNode(true);

    function el(tag, cls, text) {
      var e = d.createElement(tag);
      if (cls) e.className = cls;
      if (text != null) e.textContent = text;
      return e;
    }

    // Tout ce qui vient des données passe par textContent, jamais par du HTML
    function writeCard(c, data) {
      var cat = data.cat === 'serrurerie' ? 'serrurerie' : 'metallerie';
      c.setAttribute('data-cat', cat);
      $('h3', c).textContent = data.titre || 'Chantier sans titre';
      $('.pf-card__meta', c).textContent = [data.lieu, data.annee].filter(Boolean).join(' · ');
      $('.pf-card__tag', c).textContent = LABEL[cat];
      var more = $('.pf-card__more', c);
      more.textContent = '';
      if (data.texte) more.appendChild(el('p', '', data.texte));
      if (data.specs && data.specs.length) {
        var dl = el('dl', 'pf-specs');
        data.specs.forEach(function (s) { var r = el('div'); r.appendChild(el('dt', '', s[0])); r.appendChild(el('dd', '', s[1])); dl.appendChild(r); });
        more.appendChild(dl);
      }
      var photos = (data.photos || []).filter(function (p) { return typeof p === 'string' && p; }).slice(0, 30);
      c.setAttribute('data-photos', photos.join('|'));
      var art = $('.pf-card__art', c), img = $('.pf-card__photo', art), badge = $('.pf-card__count', art);
      if (photos.length) {
        if (!img) { img = el('img', 'pf-card__photo'); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; art.insertBefore(img, art.firstChild); }
        img.src = photoSrc(photos[0]);
        if (!badge) { badge = el('span', 'pf-card__count'); art.appendChild(badge); }
        badge.textContent = photos.length + (photos.length > 1 ? ' photos' : ' photo');
      } else {
        if (img) img.remove();
        if (badge) badge.remove();
      }
      c.classList.toggle('has-photo', photos.length > 0);
    }
    cards.forEach(function (c) { if (c.getAttribute('data-photos')) writeCard(c, originals[idOf(c)]); });

    function renumber() {
      cards.forEach(function (c, i) { $('.pf-card__no', c).textContent = 'N° ' + (i < 9 ? '0' : '') + (i + 1); });
    }
    function updateCounts() {
      var live = cards.filter(function (c) { return !c.classList.contains('is-removed'); });
      var by = { tous: live.length, metallerie: 0, serrurerie: 0 };
      live.forEach(function (c) { by[c.getAttribute('data-cat')]++; });
      filters.forEach(function (f) { var s = $('span', f); if (s) s.textContent = by[f.getAttribute('data-filter')]; });
    }

    function applyFilter(cat, instant) {
      currentFilter = cat;
      filters.forEach(function (f) {
        var on = f.getAttribute('data-filter') === cat;
        f.classList.toggle('is-on', on);
        f.setAttribute('aria-pressed', String(on));
      });
      var state = animated && !instant ? Flip.getState(cards) : null;
      var n = 0;
      // les cartes visibles reprennent le rythme de la grille (larges et étroites alternées)
      cards.forEach(function (c) {
        var show = !c.classList.contains('is-removed') && (cat === 'tous' || c.getAttribute('data-cat') === cat);
        c.hidden = !show;
        if (!show) return;
        c.classList.remove('pf-card--l', 'pf-card--s', 'pf-card--m');
        c.classList.add('pf-card--' + RYTHME[n % RYTHME.length]);
        n++;
      });
      if (countEl) countEl.textContent = n + (n > 1 ? ' chantiers affichés' : ' chantier affiché');
      if (!state) { if (motion) ST.refresh(); return; }
      Flip.from(state, {
        duration: .85, ease: 'power3.inOut', absolute: true, scale: true, nested: true,
        onEnter: function (els) { return gsap.fromTo(els, { autoAlpha: 0, scale: .92 }, { autoAlpha: 1, scale: 1, duration: .6, ease: 'power3.out' }); },
        onLeave: function (els) { return gsap.to(els, { autoAlpha: 0, scale: .92, duration: .35 }); },
        onComplete: function () { ST.refresh(); },
      });
    }
    filters.forEach(function (f) {
      f.addEventListener('click', function () { applyFilter(f.getAttribute('data-filter')); });
    });

    // en-tête : les trois planches se déploient en éventail, puis s'écartent au défilement
    var stack = $$('.pf-stack__card');
    if (motion && stack.length) {
      gsap.from(stack, { y: 90, rotation: 0, autoAlpha: 0, duration: 1.4, stagger: .14, ease: 'power4.out', delay: .2 });
      gsap.fromTo($$('.pf-stack__card svg'), { '--d': 1 }, { '--d': 0, duration: 2.2, stagger: .2, ease: 'power2.inOut', delay: .4 });
      stack.forEach(function (c, i) {
        gsap.to(c, { yPercent: [-18, 10, -6][i], rotation: '+=' + [-5, 5, 0][i], ease: 'none', scrollTrigger: { trigger: '.pf-hero', start: 'top top', end: 'bottom top', scrub: true } });
      });
    }

    // apparition : la carte monte, puis son dessin se trace
    if (motion) cards.forEach(function (c, i) {
      var art = $('.pf-card__art svg', c);
      gsap.timeline({ scrollTrigger: { trigger: c, start: 'top 90%', toggleActions: 'play none none none' } })
        .from(c, { y: 70, autoAlpha: 0, duration: 1, ease: 'power3.out', delay: (i % 2) * .1 })
        .fromTo(art, { '--d': 1 }, { '--d': 0, duration: 2, ease: 'power2.inOut' }, .2);
    });

    /* ---------- fiche détaillée ---------- */
    var dlg = $('.pf-dialog');
    var hasDialog = !!(dlg && typeof dlg.showModal === 'function');
    var current = null, lastFocus = null;
    function visibleCards() { return cards.filter(function (c) { return !c.hidden; }); }
    function showPhoto(src) {
      var ph = $('.pf-dialog__photo', dlg);
      ph.src = src;
      $$('.pf-dialog__thumbs button', dlg).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-src') === src)); });
    }
    function fill(card) {
      current = card;
      var photos = splitPhotos(card.getAttribute('data-photos'));
      var art = $('.pf-dialog__art', dlg), svg = $('svg', art), ph = $('.pf-dialog__photo', dlg), thumbs = $('.pf-dialog__thumbs', dlg);
      $('use', svg).setAttribute('href', card.getAttribute('data-art') || '#d-portail');
      art.classList.toggle('has-photo', photos.length > 0);
      svg.style.display = photos.length ? 'none' : '';
      ph.hidden = !photos.length;
      thumbs.textContent = '';
      thumbs.hidden = photos.length < 2;
      if (photos.length) {
        ph.alt = 'Photo du chantier : ' + $('h3', card).textContent;
        photos.forEach(function (p, i) {
          var b = el('button', 'pf-thumb');
          b.type = 'button';
          b.setAttribute('data-src', photoSrc(p));
          b.setAttribute('aria-label', 'Photo ' + (i + 1));
          var im = el('img'); im.src = photoSrc(p); im.alt = ''; im.loading = 'lazy';
          b.appendChild(im);
          b.addEventListener('click', function () { showPhoto(photoSrc(p)); });
          thumbs.appendChild(b);
        });
        showPhoto(photoSrc(photos[0]));
      }
      $('.pf-dialog__title', dlg).textContent = $('h3', card).textContent;
      $('.pf-dialog__meta', dlg).textContent = $('.pf-card__meta', card).textContent;
      var more = $('.pf-dialog__more', dlg);
      more.textContent = '';
      Array.prototype.forEach.call($('.pf-card__more', card).childNodes, function (n) { more.appendChild(n.cloneNode(true)); });
      var list = visibleCards();
      $('.pf-dialog__pos', dlg).textContent = (list.indexOf(card) + 1) + ' / ' + list.length;
      if (motion) {
        if (!photos.length) gsap.fromTo(svg, { '--d': 1 }, { '--d': 0, duration: 1.8, ease: 'power2.inOut' });
        else gsap.fromTo(ph, { scale: 1.06, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .9, ease: 'power3.out' });
        gsap.fromTo($$('.pf-dialog__body > *', dlg), { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .7, stagger: .05, ease: 'power3.out' });
      }
    }
    function lockPage() { html.classList.add('is-locked'); if (lenis) lenis.stop(); }
    function unlockPage() { html.classList.remove('is-locked'); if (lenis) lenis.start(); }
    function openCard(card) {
      if (!hasDialog) return;
      lastFocus = d.activeElement;
      fill(card);
      dlg.showModal();
      lockPage();
      if (motion) gsap.fromTo($('.pf-dialog__inner', dlg), { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .7, ease: 'power4.out' });
    }
    function closeDialog() {
      var done = function () {
        if (dlg.open) dlg.close();
        unlockPage();
        if (lastFocus) lastFocus.focus({ preventScroll: true });
      };
      if (motion) gsap.to($('.pf-dialog__inner', dlg), { y: 40, autoAlpha: 0, duration: .35, ease: 'power2.in', onComplete: done });
      else done();
    }
    function step(delta) {
      var list = visibleCards(), i = list.indexOf(current);
      if (list.length) fill(list[(i + delta + list.length) % list.length]);
    }
    function bindCard(c) {
      $('.pf-card__open', c).addEventListener('click', function () { openCard(c); });
    }
    cards.forEach(bindCard);
    if (hasDialog) {
      $('.pf-dialog__close', dlg).addEventListener('click', closeDialog);
      dlg.addEventListener('cancel', function (e) { e.preventDefault(); closeDialog(); });
      dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDialog(); });
      $$('[data-step]', dlg).forEach(function (b) { b.addEventListener('click', function () { step(Number(b.getAttribute('data-step'))); }); });
      dlg.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') step(1);
        if (e.key === 'ArrowLeft') step(-1);
      });
      $$('a', dlg).forEach(function (a) { a.addEventListener('click', function () { if (dlg.open) dlg.close(); unlockPage(); }); });
    }

    /* ---------- les chantiers enregistrés (espace photos) ---------- */
    var saved = {}; // id -> données enregistrées
    function newCard(id) {
      var c = proto.cloneNode(true);
      c.id = 'chantier-' + id;
      c.setAttribute('data-id', id);
      c.setAttribute('data-art', '#d-portail');
      c.hidden = false;
      bindCard(c);
      if (admin) addEditButton(c);
      cards.push(c);
      grid.appendChild(c);
      return c;
    }
    function merged(id) {
      var base = originals[id] || { titre: '', lieu: '', annee: '', cat: 'metallerie', texte: '', specs: [], photos: [] };
      var s = saved[id] || {};
      var out = {};
      Object.keys(base).forEach(function (k) { out[k] = base[k]; });
      Object.keys(s).forEach(function (k) { out[k] = s[k]; });
      return out;
    }
    function applySaved(snap) {
      var seen = {};
      snap.docs.forEach(function (doc) {
        var data = doc.data() || {};
        seen[doc.id] = true;
        saved[doc.id] = data;
        var c = cardById(doc.id) || newCard(doc.id);
        writeCard(c, merged(doc.id));
        c.classList.toggle('is-removed', !!data.masque);
      });
      cards.slice().forEach(function (c) {
        var id = idOf(c);
        if (seen[id] || !saved[id]) return;
        delete saved[id];
        if (originals[id]) { writeCard(c, originals[id]); c.classList.remove('is-removed'); }
        else { c.remove(); cards.splice(cards.indexOf(c), 1); }
      });
      // les chantiers ajoutés passent devant, du plus récent au plus ancien
      var added = cards.filter(function (c) { return !originals[idOf(c)]; })
        .sort(function (a, b) { return (Number((saved[idOf(b)] || {}).cree) || 0) - (Number((saved[idOf(a)] || {}).cree) || 0); });
      var examples = cards.filter(function (c) { return originals[idOf(c)]; });
      cards = added.concat(examples);
      cards.forEach(function (c) { grid.appendChild(c); });
      renumber();
      updateCounts();
      applyFilter(currentFilter, true);
      if (admin) refreshAdminBar();
    }

    var cl = window.claude;
    if (!cl || typeof cl.use !== 'function') return;
    cl.use('db').then(function (db) {
      if (!db) return null;
      var col = db.collection('chantiers');
      col.onSnapshot(applySaved, function () { /* lecture refusée : les exemples restent affichés */ });
      return cl.use('assets').then(function (assets) { if (assets) enableAdmin(col, assets); });
    }).catch(function () { /* espace photos indisponible : la page reste telle quelle */ });

    /* ---------- l'espace photos (personnes qui peuvent modifier la page) ---------- */
    var bar = $('.pf-admin');
    var edit = $('.pf-edit');
    function addEditButton(c) {
      if ($('.pf-card__edit', c)) return;
      var b = el('button', 'pf-card__edit', 'Photos');
      b.type = 'button';
      b.setAttribute('aria-label', 'Modifier ce chantier et ses photos');
      b.addEventListener('click', function () { openEditor(c); });
      c.appendChild(b);
    }
    function refreshAdminBar() {
      var removed = cards.filter(function (c) { return c.classList.contains('is-removed'); });
      var btn = $('.pf-admin__restore', bar);
      if (!removed.length) { if (btn) btn.remove(); return; }
      if (!btn) {
        btn = el('button', 'pf-admin__restore');
        btn.type = 'button';
        btn.addEventListener('click', function () {
          var ids = cards.filter(function (c) { return c.classList.contains('is-removed'); }).map(idOf);
          // un document à la fois
          ids.reduce(function (p, id) { return p.then(function () { return admin.col.doc(id).delete(); }); }, Promise.resolve()).catch(function () {});
        });
        bar.appendChild(btn);
      }
      btn.textContent = removed.length > 1 ? 'Réafficher les ' + removed.length + ' exemples retirés' : 'Réafficher l\'exemple retiré';
    }

    // une photo de téléphone pèse vite 5 Mo : on la ramène à 2 000 px en JPEG
    function prepare(file) {
      var simple = /^image\/(jpeg|png|webp|gif)$/.test(file.type);
      if (!window.createImageBitmap || file.type === 'image/gif') return Promise.resolve(file);
      return createImageBitmap(file).then(function (bmp) {
        var k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
        if (simple && k === 1 && file.size < 2.5e6) return file;
        var cv = d.createElement('canvas');
        cv.width = Math.round(bmp.width * k);
        cv.height = Math.round(bmp.height * k);
        cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
        return new Promise(function (res) { cv.toBlob(function (b) { res(b || file); }, 'image/jpeg', .86); });
      }).catch(function () { return file; });
    }

    var ed = { id: null, items: [], removed: [], busy: false, confirmDelete: false };
    function renderThumbs() {
      var ul = $('.pf-thumbs', edit);
      ul.textContent = '';
      ed.items.forEach(function (it, i) {
        var li = el('li', 'pf-thumbs__item' + (i === 0 ? ' is-cover' : ''));
        var im = el('img'); im.alt = ''; im.src = it.preview || photoSrc(it.ref);
        li.appendChild(im);
        if (i === 0) li.appendChild(el('span', 'pf-thumbs__cover', 'Couverture'));
        var acts = el('span', 'pf-thumbs__acts');
        if (i > 0) {
          var up = el('button', '', 'Couverture'); up.type = 'button';
          up.addEventListener('click', function () { ed.items.unshift(ed.items.splice(i, 1)[0]); renderThumbs(); });
          acts.appendChild(up);
        }
        var rm = el('button', '', 'Retirer'); rm.type = 'button';
        rm.addEventListener('click', function () {
          var gone = ed.items.splice(i, 1)[0];
          if (gone.ref) ed.removed.push(gone.ref);
          if (gone.preview) URL.revokeObjectURL(gone.preview);
          renderThumbs();
        });
        acts.appendChild(rm);
        li.appendChild(acts);
        ul.appendChild(li);
      });
    }
    function addFiles(list) {
      var refused = 0;
      Array.prototype.forEach.call(list, function (f) {
        if (!/^image\//.test(f.type)) { refused++; return; }
        ed.items.push({ file: f, preview: URL.createObjectURL(f) });
      });
      setStatus(refused ? refused + ' fichier(s) ignoré(s) : seules les images sont acceptées.' : '');
      renderThumbs();
    }
    function setStatus(t) { $('.pf-edit__status', edit).textContent = t; }

    function openEditor(card) {
      var id = card ? idOf(card) : null;
      var data = card ? merged(id) : { titre: '', lieu: '', annee: String(new Date().getFullYear()), cat: currentFilter === 'serrurerie' ? 'serrurerie' : 'metallerie', texte: '', photos: [] };
      ed = { id: id, items: (data.photos || []).map(function (p) { return { ref: p }; }), removed: [], busy: false, confirmDelete: false };
      var f = $('form', edit);
      f.titre.value = data.titre || '';
      f.lieu.value = data.lieu || '';
      f.annee.value = data.annee || '';
      f.texte.value = data.texte || '';
      $$('input[name="cat"]', f).forEach(function (r) { r.checked = r.value === (data.cat || 'metallerie'); });
      $('.pf-edit__heading', edit).textContent = card ? 'Modifier le chantier' : 'Nouveau chantier';
      var del = $('.pf-edit__delete', edit);
      del.hidden = !card;
      del.textContent = 'Retirer ce chantier';
      setStatus('');
      renderThumbs();
      lastFocus = d.activeElement;
      edit.showModal();
      lockPage();
      f.titre.focus();
      if (motion) gsap.fromTo($('.pf-edit__form', edit), { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .6, ease: 'power4.out' });
    }
    function closeEditor() {
      if (ed.busy) return;
      ed.items.forEach(function (it) { if (it.preview) URL.revokeObjectURL(it.preview); });
      if (edit.open) edit.close();
      unlockPage();
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    }
    function setBusy(on) {
      ed.busy = on;
      $$('button, input, textarea', edit).forEach(function (b) { b.disabled = on; });
    }
    function uploadError(e) {
      var c = e && e.code;
      if (c === 'unsupported_type') return 'Format refusé : enregistrez la photo en JPEG ou PNG puis réessayez.';
      if (c === 'too_large') return 'Photo trop lourde (20 Mo au plus).';
      if (c === 'quota_exceeded') return 'L\'espace de stockage est plein : retirez d\'anciennes photos.';
      if (c === 'not_granted' || c === 'forbidden') return 'Vous n\'avez pas le droit d\'ajouter des photos sur cette page.';
      return 'L\'envoi a échoué. Vérifiez la connexion et réessayez.';
    }

    function enableAdmin(col, assets) {
      admin = { col: col, assets: assets };
      if (!bar || !edit || typeof edit.showModal !== 'function') return;
      bar.hidden = false;
      cards.forEach(addEditButton);
      refreshAdminBar();
      $('.pf-admin__add', bar).addEventListener('click', function () { openEditor(null); });
      $$('[data-close]', edit).forEach(function (b) { b.addEventListener('click', closeEditor); });
      edit.addEventListener('cancel', function (e) { e.preventDefault(); closeEditor(); });
      var input = $('input[type="file"]', edit), drop = $('.pf-drop', edit);
      input.addEventListener('change', function () { addFiles(input.files); input.value = ''; });
      ['dragenter', 'dragover'].forEach(function (t) { drop.addEventListener(t, function (e) { e.preventDefault(); drop.classList.add('is-over'); }); });
      ['dragleave', 'drop'].forEach(function (t) { drop.addEventListener(t, function () { drop.classList.remove('is-over'); }); });
      drop.addEventListener('drop', function (e) { e.preventDefault(); if (e.dataTransfer) addFiles(e.dataTransfer.files); });

      $('form', edit).addEventListener('submit', function (e) {
        e.preventDefault();
        if (ed.busy) return;
        var f = e.target;
        var titre = f.titre.value.trim();
        if (!titre) { setStatus('Donnez un titre au chantier.'); f.titre.focus(); return; }
        var id = ed.id || ('c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
        var before = saved[id] || {};
        setBusy(true);
        var refs = [];
        var total = ed.items.filter(function (it) { return it.file; }).length, sent = 0;
        // les photos partent une à une, dans l'ordre choisi
        ed.items.reduce(function (p, it) {
          return p.then(function () {
            if (!it.file) { refs.push(it.ref); return null; }
            setStatus('Envoi des photos… ' + (sent + 1) + ' / ' + total);
            return prepare(it.file).then(function (blob) { return assets.upload(blob); }).then(function (r) { sent++; refs.push(r.id); });
          });
        }, Promise.resolve()).then(function () {
          setStatus('Enregistrement…');
          var doc = {
            titre: titre.slice(0, 80),
            lieu: f.lieu.value.trim().slice(0, 60),
            annee: f.annee.value.trim().slice(0, 4),
            cat: (f.querySelector('input[name="cat"]:checked') || { value: 'metallerie' }).value,
            texte: f.texte.value.trim().slice(0, 600),
            photos: refs,
            cree: before.cree || Date.now(),
          };
          if (originals[id]) doc.specs = (saved[id] && saved[id].specs) || originals[id].specs;
          return col.doc(id).set(doc);
        }).then(function () {
          // les photos retirées sont supprimées pour de bon, une fois l'enregistrement fait
          return ed.removed.filter(function (r) { return !/[\/.]/.test(r); })
            .reduce(function (p, r) { return p.then(function () { return assets.delete(r).catch(function () {}); }); }, Promise.resolve());
        }).then(function () {
          setBusy(false);
          setStatus('Enregistré.');
          closeEditor();
        }).catch(function (err) {
          setBusy(false);
          setStatus(err && err.code && /upload|type|large|quota|granted/.test(err.code + '') ? uploadError(err) : (err && err.code === 'permission_denied' ? 'Vous n\'avez pas le droit de modifier ces chantiers.' : uploadError(err)));
        });
      });

      // retirer : un second clic confirme (les boîtes de confirmation sont bloquées ici)
      $('.pf-edit__delete', edit).addEventListener('click', function () {
        var del = this;
        if (!ed.id || ed.busy) return;
        if (!ed.confirmDelete) { ed.confirmDelete = true; del.textContent = 'Confirmer : retirer ce chantier'; return; }
        var id = ed.id, data = merged(id);
        setBusy(true);
        setStatus('Retrait…');
        var op = originals[id]
          ? col.doc(id).set({ masque: true, cree: (saved[id] || {}).cree || Date.now() })
          : col.doc(id).delete();
        op.then(function () {
          return (data.photos || []).filter(function (r) { return !/[\/.]/.test(r); })
            .reduce(function (p, r) { return p.then(function () { return assets.delete(r).catch(function () {}); }); }, Promise.resolve());
        }).then(function () { setBusy(false); closeEditor(); })
          .catch(function () { setBusy(false); setStatus('Le retrait a échoué. Réessayez.'); });
      });
    }
  }
})();
