/* =========================================================
   MAISON AMBRE — Pages intérieures (La Maison, La Carte, Le Bar,
   Contact). Le commun (horaires, menu, scènes, formulaires,
   révélations) est dans maison.js ; ici, ce qui est propre à
   chaque page.
   ========================================================= */
(function () {
  'use strict';
  var Ambre = window.Ambre || {};
  var gsap = window.gsap, ST = window.ScrollTrigger;
  var page = document.body.getAttribute('data-page');
  var tous = function (sel, r) { return Array.prototype.slice.call((r || document).querySelectorAll(sel)); };
  var $ = function (id) { return document.getElementById(id); };
  var H = Ambre.horaires;

  /* ---------------- Contenus calculés (avec ou sans mouvement) ---------------- */

  /* LA CARTE — la saison en cours, les onglets, les filtres, l'impression. */
  if (page === 'carte') {
    var mois = H.paris().m;
    var saison = mois === 12 || mois <= 2 ? 'hiver' : mois <= 5 ? 'printemps' : mois <= 8 ? 'ete' : 'automne';
    var noms = { hiver: 'l’hiver', printemps: 'le printemps', ete: 'l’été', automne: 'l’automne' };
    var tabCourant = $('t-' + saison);
    var sig = document.querySelector('[data-signature-saison]');
    if (sig) sig.textContent = tabCourant.getAttribute('data-signature');
    $('saison-courante').textContent = 'Cette saison : ' + noms[saison];
    tabCourant.innerHTML += '<span class="sr"> (en ce moment)</span>';
    var ong = Ambre.onglets(document.querySelector('.saisons [role=tablist]'));
    ong.choisir(tabCourant, false, true);

    var filtres = tous('.filtre'), plats = tous('#liste-alacarte .cocktail'), compte = $('filtres-compte');
    filtres.forEach(function (f) {
      f.addEventListener('click', function () {
        var v = f.getAttribute('data-filtre'), n = 0;
        filtres.forEach(function (g) { g.setAttribute('aria-pressed', String(g === f)); });
        plats.forEach(function (p) {
          var ok = v === 'tout' || (' ' + p.getAttribute('data-tags') + ' ').indexOf(' ' + v + ' ') >= 0;
          p.classList.toggle('est-filtre', !ok); if (ok) n++;
        });
        compte.textContent = n + ' assiette' + (n > 1 ? 's' : '');
        if (Ambre.anime) {
          gsap.fromTo(plats.filter(function (p) { return !p.classList.contains('est-filtre'); }), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: 'expo.out', stagger: .04 });
          ST.refresh();
        }
      });
    });
    $('imprimer').addEventListener('click', function () { window.print(); });
  }

  /* LE BAR — onglets de la carte ; les prochains rendez-vous, datés. */
  if (page === 'bar') {
    Ambre.onglets(document.querySelector('.carte-bar [role=tablist]')).choisir($('t-signatures'), false, true);

    var RDV = [
      { jour: 4, h: '21h', titre: 'Les jeudis vinyles', desc: 'Un disquaire du quartier apporte ses bacs : jazz, soul, chanson. Entrée libre.', libre: true },
      { jour: 5, premier: true, h: '19h', titre: 'Armagnac, premier vendredi', desc: 'Six armagnacs de 8 à 40 ans, commentés au comptoir. Douze places, 45 €.' },
      { jour: 0, h: '18h', titre: 'Dimanche lent', desc: 'Vermouths, radio, et la cuisine qui monte de petites assiettes jusqu’à 21 h. Entrée libre.', libre: true }
    ];
    var p = H.paris(), dates = [];
    for (var n = 0; n < 45; n++) {
      var cle = H.decale(p.cle, n), j = H.jourDe(cle), d = +cle.slice(8);
      RDV.forEach(function (r) {
        if (r.jour !== j) return;
        if (r.premier && d > 7) return;
        var heure = parseInt(r.h, 10) * 60;
        if (n === 0 && p.min > heure + 120) return;
        dates.push({ cle: cle, n: n, r: r });
      });
    }
    /* les six prochaines dates, et au moins une de chaque rendez-vous */
    var choisies = dates.slice(0, 6);
    RDV.forEach(function (r) {
      if (!choisies.some(function (x) { return x.r === r; })) {
        var premiere = dates.filter(function (x) { return x.r === r; })[0];
        if (premiere) choisies.push(premiere);
      }
    });
    choisies.sort(function (a, b) { return a.n - b.n; });
    var html = choisies.map(function (x) {
      var t = x.cle.split('-'), quand = x.n === 0 ? 'ce soir' : x.n === 1 ? 'demain' : H.JOURS[H.jourDe(x.cle)];
      var lien = x.r.libre
        ? '<span class="meta">Sans inscription</span>'
        : '<a class="lien-meta meta" href="/maison-ambre/contact?sujet=evenement&amp;detail=' + encodeURIComponent('Inscription : ' + x.r.titre + ', ' + H.dateLongue(x.cle) + '.') + '">S’inscrire →</a>';
      return '<li class="rdv__item" data-reveal-rdv><p class="rdv__date"><span class="rdv__jour">' + (+t[2]) + '</span><span class="rdv__mois">' +
        H.MOIS[+t[1] - 1] + '</span></p><div><p class="rdv__titre">' + x.r.titre + '</p><p class="rdv__desc">' + x.r.desc + '</p></div>' +
        '<div class="rdv__fin"><span class="meta">' + quand + ' · ' + x.r.h + '</span>' + lien + '</div></li>';
    }).join('');
    if (html) $('rdv-liste').innerHTML = html;
  }

  /* LA MAISON — la carte des producteurs. */
  if (page === 'maison') {
    var boutons = tous('.prod'), points = tous('.point');
    var activer = function (id) {
      boutons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-point') === id)); });
      points.forEach(function (pt) { pt.classList.toggle('est-actif', pt.getAttribute('data-point') === id); });
    };
    boutons.forEach(function (b) {
      var id = b.getAttribute('data-point');
      b.addEventListener('click', function () { activer(id); });
      b.addEventListener('mouseenter', function () { activer(id); });
      b.addEventListener('focus', function () { activer(id); });
    });
    points.forEach(function (pt) {
      pt.addEventListener('click', function () {
        var id = pt.getAttribute('data-point'); activer(id);
        var b = document.querySelector('.prod[data-point="' + id + '"]');
        if (b) b.focus({ preventScroll: true });
      });
    });
    activer(boutons[0].getAttribute('data-point'));
  }

  /* CONTACT — le plan Google ne se charge qu'au clic (rien n'est envoyé avant). */
  var bPlan = document.querySelector('[data-plan]');
  if (bPlan) bPlan.addEventListener('click', function () {
    var plan = $('plan'), f = document.createElement('iframe');
    f.title = 'Plan d’accès : Quai Maximin Licciardi, Sète';
    f.src = bPlan.getAttribute('data-plan');
    f.referrerPolicy = 'no-referrer-when-downgrade';
    plan.appendChild(f); plan.classList.add('est-charge'); f.focus();
  });

  /* ---------------- Mouvement ---------------- */
  if (!Ambre.anime) { document.documentElement.classList.remove('passe'); return; }

  var tete = document.querySelector('[data-tete]');
  var jouer = Ambre.preparerTete(tete);

  /* La façade de la page « La Maison » se dessine à l'arrivée. */
  var dessin = document.querySelector('.tete__facade');
  var dessiner = function () {};
  if (dessin) {
    var traits = tous('.trait path', dessin), hach = tous('.hach', dessin);
    traits.forEach(function (pth) { var l = pth.getTotalLength(); pth.style.strokeDasharray = l; pth.style.strokeDashoffset = l; });
    gsap.set(hach, { opacity: 0 });
    dessiner = function () {
      gsap.timeline()
        .to(traits, { strokeDashoffset: 0, duration: 2.6, ease: 'power2.inOut', stagger: { each: .015, from: 'end' } })
        .to(hach, { opacity: 1, duration: 1.2 }, '-=.9');
      gsap.to(dessin, { yPercent: 16, scale: 1.08, ease: 'none', scrollTrigger: { trigger: tete, start: 'top top', end: 'bottom top', scrub: true } });
    };
  }

  Ambre.mouvements();

  /* Les chiffres comptent jusqu'à leur valeur. */
  tous('[data-compte]').forEach(function (el) {
    var fin = parseFloat(el.getAttribute('data-compte')), dec = +(el.getAttribute('data-decimales') || 0), o = { v: 0 };
    el.textContent = (0).toFixed(dec).replace('.', ',');
    ST.create({ trigger: el, start: 'top 88%', once: true, onEnter: function () {
      gsap.to(o, { v: fin, duration: 2, ease: 'power3.out', onUpdate: function () { el.textContent = o.v.toFixed(dec).replace('.', ','); } });
    } });
  });

  /* Le générique : chaque nom s'allume en passant au centre de l'écran. */
  tous('.generique__ligne').forEach(function (l) {
    gsap.timeline({ scrollTrigger: { trigger: l, start: 'top bottom', end: 'bottom top', scrub: true } })
      .fromTo(l, { opacity: .08, y: 60, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', ease: 'power1.out', duration: .5 })
      .to(l, { opacity: .08, y: -60, filter: 'blur(6px)', ease: 'power1.in', duration: .5 });
  });

  /* Lignes de listes (plats, cocktails, menus, rendez-vous, années). */
  tous('.menu-ligne, [data-reveal-rdv], .coord__ligne, .question, .prod').forEach(function (el) {
    gsap.from(el, { y: 36, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 94%' } });
  });
  tous('.saison:not([hidden]) .plat, .carte-bar__panneau:not([hidden]) .cocktail, #liste-alacarte .cocktail, .vins .cocktail').forEach(function (el) {
    gsap.from(el, { y: 30, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 95%' } });
  });
  var carte = document.querySelector('.carte-prod__svg');
  if (carte) {
    gsap.from(carte.querySelectorAll('.carte-prod__anneaux circle'), { scale: 0, transformOrigin: '50% 50%', opacity: 0, duration: 1.6, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: carte, start: 'top 75%' } });
    gsap.from(carte.querySelectorAll('.point'), { opacity: 0, duration: .8, stagger: .06, delay: .5, scrollTrigger: { trigger: carte, start: 'top 75%' } });
  }
  var ok = $('m-ok');
  if (ok) gsap.from('.ecrire__form .etape, .ecrire__pied', { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.ecrire__form', start: 'top 85%' } });

  /* Le Bar : la salle floue respire au défilement. */
  if (page === 'bar') {
    gsap.to('.tete__scene', { opacity: 0, ease: 'none', scrollTrigger: { trigger: tete, start: 'top top', end: 'bottom top', scrub: true } });
  }

  Ambre.arrivee().then(function () {
    jouer();
    dessiner();
  });
})();
