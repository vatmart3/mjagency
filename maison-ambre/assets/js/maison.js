/* =========================================================
   MAISON AMBRE — Le script commun à toutes les pages

     Horaires     l'état en direct, à l'heure de Paris, partout où la
                  page l'affiche ([data-etat], #horaires…).
     Grain        le bruit de film, calculé une fois, qui bouge en CSS.
     Rideau       le menu plein écran (Échap pour fermer).
     Curseur      un rond de laiton, seulement avec une souris.
     Scènes       des <canvas> peints : braises, bokeh de lampes, port
                  la nuit. Ils s'arrêtent hors de l'écran.
     Titres       les titres à trois typos tiennent toujours en largeur.
     Passages     un rideau de velours entre deux pages de la Maison.
     Mouvement    les révélations communes (GSAP + ScrollTrigger).
     Onglets      [role=tablist], au clavier comme à la souris.
     Copier       [data-copier] met un texte dans le presse-papiers.
     Réserver     couverts, calendrier, créneaux, coordonnées, et le
                  carton qui se remplit à mesure ; fichier .ics.
     Écrire       le formulaire de contact.

   RÉGLAGES — où partent les demandes
   ----------------------------------
   Sans réglage, une réservation est gardée dans le navigateur
   (localStorage) et peut être envoyée par email depuis la
   confirmation ; un message de contact ouvre l'email pré-rempli.
   Pour les poster vers un serveur, définir avant ce script :
     <script>window.AMBRE_ENVOI = 'https://…/reservations';
             window.AMBRE_CONTACT = 'https://…/messages';</script>
   Elles y partent en JSON (POST). Voir le README du dossier.
   ========================================================= */
(function () {
  'use strict';

  var Ambre = window.Ambre = window.Ambre || {};
  var reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  var anime = !!(gsap && ST && !reduit);
  if (anime) gsap.registerPlugin(ST);
  Ambre.reduit = reduit;
  Ambre.anime = anime;
  var $ = function (id) { return document.getElementById(id); };
  var tous = function (sel, racine) { return Array.prototype.slice.call((racine || document).querySelectorAll(sel)); };

  /* ================================================================
     HORAIRES
     Mercredi → dimanche. Cuisine 12h–14h et 19h–23h30.
     Le Salon (bar, à l'étage) de 18h à 1h, les mêmes soirs.
     Le téléphone répond de 10h à 12h et de 15h à 18h, les mêmes jours.
     ================================================================ */
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var OUVERT = { 0: true, 3: true, 4: true, 5: true, 6: true };       // getDay()
  var SERVICES = {
    midi: { debut: 12 * 60, fin: 14 * 60, premiere: 12 * 60, derniere: 13 * 60 + 15, duree: 105, nom: 'déjeuner' },
    soir: { debut: 19 * 60, fin: 23 * 60 + 30, premiere: 19 * 60, derniere: 21 * 60 + 45, duree: 150, nom: 'dîner' }
  };
  var BAR = { debut: 18 * 60, fin: 25 * 60 };                           // 25h = 1h le lendemain
  var TEL = [[10 * 60, 12 * 60], [15 * 60, 18 * 60]];
  var DELAI_MIN = 60;                                                   // réserver au moins 1 h avant
  var HORIZON = 75;                                                     // jours réservables

  var fmtParis = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });

  /* L'heure de Paris, quel que soit le fuseau du visiteur. */
  function paris(date) {
    var p = {};
    fmtParis.formatToParts(date || new Date()).forEach(function (x) { p[x.type] = x.value; });
    var y = +p.year, m = +p.month, d = +p.day;
    return {
      y: y, m: m, d: d,
      jour: new Date(Date.UTC(y, m - 1, d)).getUTCDay(),
      min: (+p.hour % 24) * 60 + (+p.minute),
      cle: p.year + '-' + p.month + '-' + p.day
    };
  }
  /* Le jour qui suit (ou précède) une date « a-m-j », sans fuseau. */
  function decale(cle, n) {
    var t = cle.split('-');
    return new Date(Date.UTC(+t[0], +t[1] - 1, +t[2] + n)).toISOString().slice(0, 10);
  }
  function jourDe(cle) { var t = cle.split('-'); return new Date(Date.UTC(+t[0], +t[1] - 1, +t[2])).getUTCDay(); }
  function ecart(a, b) { /* jours de a à b */
    var x = a.split('-'), y = b.split('-');
    return Math.round((Date.UTC(+y[0], +y[1] - 1, +y[2]) - Date.UTC(+x[0], +x[1] - 1, +x[2])) / 864e5);
  }
  function hhmm(min, sep) {
    var h = Math.floor(min / 60) % 24, m = min % 60;
    return sep === 'h' ? h + ' h' + (m ? ' ' + String(m).padStart(2, '0') : '')
                       : String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }
  function hCourt(min) { var h = Math.floor(min / 60) % 24, m = min % 60; return h + 'h' + (m ? String(m).padStart(2, '0') : ''); }
  function dateLongue(cle) { var t = cle.split('-'); return JOURS[jourDe(cle)] + ' ' + (+t[2]) + ' ' + MOIS[+t[1] - 1]; }
  function dateCourte(cle) { var t = cle.split('-'); return JOURS[jourDe(cle)].slice(0, 3) + '. ' + (+t[2]) + ' ' + MOIS[+t[1] - 1].slice(0, 4).replace(/\.?$/, '') + (MOIS[+t[1] - 1].length > 4 ? '.' : ''); }
  function duree(min) { var h = Math.floor(min / 60), m = min % 60; return (h ? h + ' h ' : '') + (m ? String(m).padStart(h ? 2 : 1, '0') + ' min' : '').trim(); }

  function etat(maintenant) {
    var p = paris(maintenant), m = p.min;
    var ouvertAuj = !!OUVERT[p.jour];
    var veilleOuverte = !!OUVERT[(p.jour + 6) % 7];
    var service = null;
    if (ouvertAuj) {
      if (m >= SERVICES.midi.debut && m < SERVICES.midi.fin) service = 'midi';
      if (m >= SERVICES.soir.debut && m < SERVICES.soir.fin) service = 'soir';
    }
    var bar = (ouvertAuj && m >= BAR.debut) || (veilleOuverte && m < BAR.fin - 24 * 60);
    var tel = ouvertAuj && TEL.some(function (t) { return m >= t[0] && m < t[1]; });
    return { p: p, service: service, bar: bar, tel: tel, ouvertAuj: ouvertAuj, prochaine: prochaine(p) };
  }

  /* Prochain service de cuisine, à partir de maintenant. */
  function prochaine(p) {
    for (var n = 0; n < 8; n++) {
      var cle = decale(p.cle, n), j = jourDe(cle);
      if (!OUVERT[j]) continue;
      var debuts = [SERVICES.midi.debut, SERVICES.soir.debut];
      for (var i = 0; i < debuts.length; i++) {
        if (n === 0 && debuts[i] <= p.min) continue;
        var quand = n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : JOURS[j];
        return { n: n, jour: j, min: debuts[i], texte: quand + ' à ' + hCourt(debuts[i]) };
      }
    }
    return null;
  }
  /* Prochaine ouverture du Salon, en minutes depuis maintenant. */
  function prochainBar(p) {
    for (var n = 0; n < 8; n++) {
      var cle = decale(p.cle, n);
      if (!OUVERT[jourDe(cle)]) continue;
      if (n === 0 && p.min >= BAR.debut) continue;
      return { n: n, cle: cle, dans: n * 1440 + BAR.debut - p.min };
    }
    return null;
  }

  function phrasesEtat(e) {
    if (e.service === 'midi') return { ouvert: true, l1: 'Ouvert — service du midi', l2: 'Cuisine jusqu’à 14h' };
    if (e.service === 'soir') return { ouvert: true, l1: 'Ouvert — service du soir', l2: 'Cuisine jusqu’à 23h30 · Salon jusqu’à 1h' };
    if (e.bar && e.p.min >= BAR.debut && e.p.min < SERVICES.soir.debut) return { ouvert: true, l1: 'Le Salon est ouvert', l2: 'Cuisine à 19h' };
    if (e.bar) return { ouvert: true, l1: 'Le Salon est ouvert', l2: 'Jusqu’à 1h · cuisine fermée' };
    return { ouvert: false, l1: 'Fermé en ce moment', l2: e.prochaine ? 'Réouverture ' + e.prochaine.texte : '' };
  }

  function afficherEtat() {
    var e = etat(), t = phrasesEtat(e);
    var pastille = '<span class="pastille ' + (t.ouvert ? 'pastille--ouvert' : 'pastille--ferme') + '"></span>';
    var haut = $('etat');
    if (haut) haut.innerHTML = pastille + t.l1 + '<br>' + t.l2;

    var pb = prochainBar(e.p);
    var bar = e.bar
      ? { court: 'Le Salon est ouvert · jusqu’à 1h', long: 'Ouvert en ce moment, jusqu’à 1h.' }
      : { court: 'Bar & lounge · 18h — 1h', long: pb ? (pb.n === 0 ? 'Ouvre ce soir à 18h, dans ' + duree(pb.dans) + '.' : 'Ouvre ' + (pb.n === 1 ? 'demain' : JOURS[jourDe(pb.cle)]) + ' à 18h.') : '' };
    var tel = e.tel ? 'Le téléphone répond en ce moment.' : 'Le téléphone répond du mercredi au dimanche, 10h–12h et 15h–18h.';
    var textes = { l1: t.l1, l2: t.l2, resume: t.l1 + '. ' + t.l2 + '.', bar: bar.court, 'bar-long': bar.long, tel: tel };
    tous('[data-etat]').forEach(function (el) {
      var k = el.getAttribute('data-etat');
      if (k === 'pastille') { el.className = 'pastille ' + ((el.hasAttribute('data-bar') ? e.bar : t.ouvert) ? 'pastille--ouvert' : 'pastille--ferme'); return; }
      if (k === 'tel-pastille') { el.className = 'pastille ' + (e.tel ? 'pastille--ouvert' : 'pastille--ferme'); return; }
      if (textes[k] != null) el.textContent = textes[k];
    });
    var bh = $('etat-bar'); if (bh) bh.textContent = bar.court;
    var pied = $('pied-etat'); if (pied) pied.textContent = textes.resume;

    tous('.horaires tbody').forEach(function (tb) {
      if (!tb.dataset.fait) {
        tb.dataset.fait = '1';
        var ordre = [1, 2, 3, 4, 5, 6, 0];
        var bar = tb.closest('table').hasAttribute('data-bar');
        tb.innerHTML = ordre.map(function (j) {
          var cap = JOURS[j].charAt(0).toUpperCase() + JOURS[j].slice(1);
          var h = OUVERT[j] ? (bar ? '18h — 1h' : '12h–14h · 19h–23h30') : '<span class="ferme">fermé</span>';
          return '<tr data-jour="' + j + '"><th scope="row">' + cap + '</th><td>' + h + '</td></tr>';
        }).join('');
      }
      Array.prototype.forEach.call(tb.rows, function (r) { r.classList.toggle('est-aujourdhui', +r.dataset.jour === e.p.jour); });
    });
  }
  Ambre.horaires = {
    paris: paris, etat: etat, decale: decale, jourDe: jourDe, ecart: ecart, hhmm: hhmm,
    dateLongue: dateLongue, dateCourte: dateCourte, JOURS: JOURS, MOIS: MOIS, SERVICES: SERVICES, OUVERT: OUVERT
  };
  afficherEtat();
  setInterval(afficherEtat, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) afficherEtat(); });

  /* ================================================================
     GRAIN DE FILM — une tuile de bruit, déplacée en CSS (steps).
     ================================================================ */
  (function () {
    var el = $('grain');
    if (!el) return;
    var c = document.createElement('canvas'), n = 220;
    c.width = c.height = n;
    var x = c.getContext('2d'), img = x.createImageData(n, n), d = img.data;
    for (var i = 0; i < d.length; i += 4) {
      var v = Math.random() * 255 | 0;
      d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    el.style.backgroundImage = 'url(' + c.toDataURL('image/png') + ')';
  })();

  /* ================================================================
     LE VOILE DES COINS — dès que la tête de page est passée.
     ================================================================ */
  (function () {
    var coins = $('coins');
    if (!coins) return;
    var maj = function () { coins.classList.toggle('est-voile', window.scrollY > window.innerHeight * .6); };
    window.addEventListener('scroll', maj, { passive: true }); maj();
  })();

  /* ================================================================
     RIDEAU — le menu plein écran
     ================================================================ */
  (function () {
    var bouton = $('bouton-menu');
    var rideau = $('rideau');
    if (!bouton || !rideau) return;
    var fond = $('rideau-fond');
    var etatTxt = $('menu-etat');
    var liens = rideau.querySelectorAll('.rideau__liste a');
    var ouvert = false, dernierFocus = null;

    function basculer(force) {
      ouvert = typeof force === 'boolean' ? force : !ouvert;
      bouton.setAttribute('aria-expanded', String(ouvert));
      rideau.setAttribute('aria-hidden', String(!ouvert));
      etatTxt.textContent = ouvert ? '(fermer)' : '(06)';
      document.documentElement.style.overflow = ouvert ? 'hidden' : '';
      if (ouvert) {
        dernierFocus = document.activeElement;
        rideau.classList.add('est-ouvert');
        if (anime) {
          gsap.killTweensOf([rideau, liens]);
          gsap.fromTo(rideau, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut' });
          gsap.fromTo(liens, { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: .06, delay: .35 });
        } else { rideau.style.clipPath = 'none'; }
        setTimeout(function () { liens[0] && liens[0].focus({ preventScroll: true }); }, 400);
      } else {
        var fin = function () { rideau.classList.remove('est-ouvert'); };
        if (anime) {
          gsap.killTweensOf([rideau, liens]);
          gsap.to(rideau, { clipPath: 'inset(0% 0% 100% 0%)', duration: .8, ease: 'expo.inOut', onComplete: fin });
        } else { rideau.style.clipPath = ''; fin(); }
        if (dernierFocus) dernierFocus.focus({ preventScroll: true });
      }
    }
    bouton.addEventListener('click', function () { basculer(); });
    document.addEventListener('keydown', function (e) {
      if (!ouvert) return;
      if (e.key === 'Escape') basculer(false);
      if (e.key === 'Tab') { /* le focus reste dans le rideau */
        var f = [bouton].concat(tous('a', rideau));
        var i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    Array.prototype.forEach.call(liens, function (a) {
      a.addEventListener('mouseenter', function () {
        var src = a.getAttribute('data-fond');
        if (src && fond) { fond.firstElementChild.src = src; fond.classList.add('est-visible'); }
      });
      a.addEventListener('mouseleave', function () { fond && fond.classList.remove('est-visible'); });
    });
    Ambre.fermerMenu = function () { if (ouvert) basculer(false); };
  })();

  /* ================================================================
     CURSEUR — seulement avec une vraie souris.
     ================================================================ */
  (function () {
    var c = $('curseur');
    if (!c || reduit || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    document.documentElement.classList.add('a-souris');
    var rond = c.querySelector('.curseur__rond'), point = c.querySelector('.curseur__point'), texte = c.querySelector('.curseur__texte');
    var mx = -100, my = -100, rx = -100, ry = -100;
    window.addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    (function boucle() {
      rx += (mx - rx) * .16; ry += (my - ry) * .16;
      point.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
      rond.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      texte.style.left = rx + 'px'; texte.style.top = ry + 'px';
      requestAnimationFrame(boucle);
    })();
    document.addEventListener('pointerover', function (e) {
      var cible = e.target.closest('a, button, select, input, textarea, label, [tabindex]');
      var lab = e.target.closest('[data-curseur]');
      c.classList.toggle('est-lien', !!cible);
      c.classList.toggle('a-texte', !!lab);
      if (lab) texte.textContent = lab.getAttribute('data-curseur');
    });
    document.addEventListener('pointerleave', function () { mx = my = -100; });
  })();

  /* ================================================================
     SCÈNES PEINTES — <canvas data-scene="braises|bokeh|port">
     Chaque scène tourne seulement quand elle est à l'écran.
     ================================================================ */
  var SCENES = {
    /* Étincelles qui montent d'un foyer. */
    braises: function (W, H, o) {
      var parts = [], n = o.densite || 40;
      function une(debut) {
        return { x: Math.random() * W, y: debut ? Math.random() * H : H + Math.random() * 40,
          r: .6 + Math.random() * (o.grosses ? 2.4 : 1.6), vy: .25 + Math.random() * (o.vitesse || .9),
          vx: (Math.random() - .5) * .3, ph: Math.random() * 6.28, vie: 0, duree: 240 + Math.random() * 420, t: 22 + Math.random() * 22 };
      }
      for (var i = 0; i < n; i++) parts.push(une(true));
      return function (ctx, dt) {
        if (o.foyer) { /* la lueur du foyer, en bas, qui respire */
          var f = ctx.createRadialGradient(W / 2, H * 1.08, 0, W / 2, H * 1.08, H * .9);
          var a = .5 + Math.sin(Date.now() / 900) * .06 + Math.sin(Date.now() / 340) * .03;
          f.addColorStop(0, 'rgba(240,138,60,' + a + ')'); f.addColorStop(.35, 'rgba(150,62,22,' + a * .6 + ')'); f.addColorStop(1, 'rgba(14,11,8,0)');
          ctx.fillStyle = f; ctx.fillRect(0, 0, W, H);
        }
        for (var i = 0; i < parts.length; i++) {
          var p = parts[i];
          p.vie += dt; p.y -= p.vy * dt; p.x += (p.vx + Math.sin(p.vie * .03 + p.ph) * .35) * dt;
          var k = p.vie / p.duree;
          if (k >= 1 || p.y < -10) { parts[i] = une(false); continue; }
          var al = Math.sin(Math.PI * k) * (.55 + .45 * Math.sin(p.vie * .2 + p.ph)), rr = p.r * 6;
          var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr);
          g.addColorStop(0, 'hsla(' + (p.t + 12) + ',100%,82%,' + al + ')');
          g.addColorStop(.18, 'hsla(' + p.t + ',95%,58%,' + al * .55 + ')');
          g.addColorStop(1, 'hsla(' + p.t + ',90%,40%,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, 6.283); ctx.fill();
        }
      };
    },
    /* Lampes floues, comme vues à travers un objectif ouvert. */
    bokeh: function (W, H, o) {
      var disques = [], n = o.densite || 26;
      for (var i = 0; i < n; i++) {
        disques.push({ x: Math.random() * W, y: H * (.15 + Math.random() * .75), r: 14 + Math.random() * (o.grand || 60),
          vx: (Math.random() - .5) * .12, ph: Math.random() * 6.28, f: .004 + Math.random() * .01, t: 28 + Math.random() * 16 });
      }
      return function (ctx, dt, t) {
        for (var i = 0; i < disques.length; i++) {
          var d = disques[i];
          d.x += d.vx * dt; if (d.x < -d.r) d.x = W + d.r; if (d.x > W + d.r) d.x = -d.r;
          var a = (o.force || .22) * (.6 + .4 * Math.sin(t * d.f + d.ph));
          var g = ctx.createRadialGradient(d.x, d.y, d.r * .2, d.x, d.y, d.r);
          g.addColorStop(0, 'hsla(' + d.t + ',85%,70%,' + a + ')');
          g.addColorStop(.75, 'hsla(' + d.t + ',80%,60%,' + a * .7 + ')');
          g.addColorStop(.92, 'hsla(' + (d.t + 6) + ',90%,78%,' + a * .9 + ')');
          g.addColorStop(1, 'hsla(' + d.t + ',80%,60%,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283); ctx.fill();
        }
      };
    },
    /* Le port la nuit : la ville au loin, les chalutiers à quai, les
       lampadaires, et leurs reflets qui tremblent sur l'eau. */
    port: function (W, H, o) {
      var horizon = H * (o.horizon || .5), ville = [], lampes = [], bateaux = [];
      for (var i = 0; i < Math.round(W / 9); i++) {
        ville.push({ x: Math.random() * W, y: horizon - 6 - Math.pow(Math.random(), 1.6) * H * .16,
          r: .5 + Math.random() * .9, t: Math.random() < .15 ? 200 : 30 + Math.random() * 16, ph: Math.random() * 6.28 });
      }
      var nl = Math.max(5, Math.round(W / 150));
      for (i = 0; i < nl; i++) {
        lampes.push({ x: (i + .25 + Math.random() * .5) * W / nl, y: horizon - H * (.05 + Math.random() * .04),
          r: 1.6 + Math.random() * 1.6, t: Math.random() < .25 ? 205 : 33 + Math.random() * 10, ph: Math.random() * 6.28 });
      }
      var x = -W * .05;
      while (x < W) {
        var l = W * (.12 + Math.random() * .12);
        bateaux.push({ x: x, l: l, h: H * (.025 + Math.random() * .03), mat: H * (.12 + Math.random() * .14), cab: .25 + Math.random() * .4 });
        x += l * (.8 + Math.random() * .7);
      }
      function reflet(ctx, f, t, force, n) {
        for (var k = 0; k < n; k++) {
          var yy = horizon + 3 + k * k * (H - horizon) / (n * n * .9);
          if (yy > H) break;
          var ondule = Math.sin(t * .05 + k * .8 + f.ph) * (1.5 + k * .45);
          var larg = (2 + k * .7) * (.55 + .45 * Math.sin(t * .08 + k * 1.9 + f.ph));
          var al = force * (1 - k / n) * (.5 + .5 * Math.sin(t * .11 + k * 1.3 + f.ph));
          if (al <= 0.01) continue;
          ctx.fillStyle = 'hsla(' + f.t + ',' + (f.t > 100 ? 35 : 85) + '%,' + (f.t > 100 ? 82 : 68) + '%,' + al + ')';
          ctx.fillRect(f.x + ondule - larg / 2, yy, larg, 1.2 + k * .14);
        }
      }
      return function (ctx, dt, t) {
        /* le ciel, un reste de lumière orange au-dessus de la ville */
        ctx.globalCompositeOperation = 'source-over';
        var ciel = ctx.createLinearGradient(0, 0, 0, horizon);
        ciel.addColorStop(0, 'rgba(10,8,6,1)'); ciel.addColorStop(.7, 'rgba(36,22,12,1)'); ciel.addColorStop(1, 'rgba(78,44,20,1)');
        ctx.fillStyle = ciel; ctx.fillRect(0, 0, W, horizon);
        var eau = ctx.createLinearGradient(0, horizon, 0, H);
        eau.addColorStop(0, 'rgba(30,18,10,1)'); eau.addColorStop(1, 'rgba(6,5,4,1)');
        ctx.fillStyle = eau; ctx.fillRect(0, horizon, W, H - horizon);
        /* la ville */
        ctx.globalCompositeOperation = 'lighter';
        for (var i = 0; i < ville.length; i++) {
          var v = ville[i], a = .35 + .3 * Math.sin(t * .03 + v.ph);
          ctx.fillStyle = 'hsla(' + v.t + ',70%,70%,' + a + ')';
          ctx.beginPath(); ctx.arc(v.x, v.y, v.r, 0, 6.283); ctx.fill();
          if (i % 3 === 0) reflet(ctx, v, t, .18, 8);
        }
        /* les chalutiers, en ombres chinoises, qui tanguent un peu */
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#080605'; ctx.strokeStyle = '#080605'; ctx.lineWidth = 1.2;
        for (i = 0; i < bateaux.length; i++) {
          var b = bateaux[i], roulis = Math.sin(t * .02 + i) * 1.5;
          ctx.beginPath();
          ctx.moveTo(b.x, horizon - b.h + roulis); ctx.lineTo(b.x + b.l, horizon - b.h * 1.3 + roulis);
          ctx.lineTo(b.x + b.l * .92, horizon + 2); ctx.lineTo(b.x + b.l * .06, horizon + 2); ctx.closePath(); ctx.fill();
          ctx.fillRect(b.x + b.l * b.cab, horizon - b.h * 2.4 + roulis, b.l * .22, b.h * 1.5);
          ctx.beginPath(); ctx.moveTo(b.x + b.l * (b.cab + .3), horizon - b.h + roulis); ctx.lineTo(b.x + b.l * (b.cab + .3), horizon - b.mat + roulis); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(b.x + b.l * (b.cab + .3), horizon - b.mat + roulis); ctx.lineTo(b.x + b.l * .95, horizon - b.h * 1.3 + roulis); ctx.stroke();
        }
        ctx.fillStyle = '#060504'; ctx.fillRect(0, horizon, W, 3);
        /* les lampadaires du quai et leurs reflets */
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < lampes.length; i++) {
          var f = lampes[i], sat = f.t > 100 ? 35 : 90, lum = f.t > 100 ? 85 : 72;
          var a2 = .85 + .15 * Math.sin(t * .05 + f.ph);
          var halo = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 16);
          halo.addColorStop(0, 'hsla(' + f.t + ',' + sat + '%,' + (lum + 12) + '%,' + a2 + ')');
          halo.addColorStop(.1, 'hsla(' + f.t + ',' + sat + '%,' + lum + '%,' + a2 * .45 + ')');
          halo.addColorStop(1, 'hsla(' + f.t + ',' + sat + '%,' + lum + '%,0)');
          ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 16, 0, 6.283); ctx.fill();
          reflet(ctx, f, t, .55, 30);
        }
      };
    }
  };
  Ambre.scene = function (canvas, type, options) {
    if (!canvas || reduit || !SCENES[type]) return;
    var o = options || {};
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    var W = 0, H = 0, dessine = null, actif = false, raf = 0, t0 = 0, t = 0;
    function taille() {
      var r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dessine = SCENES[type](W, H, o);
    }
    function frame(now) {
      if (!actif) return;
      var dt = Math.min(2.5, (now - (t0 || now)) / 16.67); t0 = now; t += dt;
      if (!dessine) taille();
      if (dessine) {
        ctx.clearRect(0, 0, W, H);
        ctx.globalCompositeOperation = o.mode || 'lighter';
        dessine(ctx, dt, t);
      }
      raf = requestAnimationFrame(frame);
    }
    var attente;
    window.addEventListener('resize', function () { clearTimeout(attente); attente = setTimeout(taille, 150); });
    new IntersectionObserver(function (es) {
      var vis = es[0].isIntersecting;
      if (vis && !actif) { actif = true; t0 = 0; taille(); raf = requestAnimationFrame(frame); }
      if (!vis) { actif = false; cancelAnimationFrame(raf); }
    }, { rootMargin: '100px' }).observe(canvas);
  };
  Ambre.braises = function (c, o) { Ambre.scene(c, 'braises', o); };
  tous('canvas[data-scene]').forEach(function (c) {
    var o = {}; try { o = JSON.parse(c.getAttribute('data-options') || '{}'); } catch (e) {}
    Ambre.scene(c, c.getAttribute('data-scene'), o);
  });

  /* ================================================================
     TITRES À TROIS TYPOS — ils tiennent sur une ligne sans déborder.
     Au-delà de 94 % de la largeur, la taille diminue d'autant.
     ================================================================ */
  function ajusterTitres() {
    tous('.titre3').forEach(function (t) {
      t.style.fontSize = '';
      if (window.innerWidth < 700) return;
      var dispo = t.parentElement.clientWidth * .94, large = 0;
      Array.prototype.forEach.call(t.children, function (c) {
        var cs = getComputedStyle(c);
        large += c.offsetWidth + parseFloat(cs.marginLeft) + parseFloat(cs.marginRight);
      });
      if (large > dispo) t.style.fontSize = (parseFloat(getComputedStyle(t).fontSize) * dispo / large) + 'px';
    });
  }
  Ambre.ajusterTitres = ajusterTitres;
  ajusterTitres();
  window.addEventListener('resize', ajusterTitres);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ajusterTitres(); if (ST) ST.refresh(); });

  /* ================================================================
     DÉCOUPES — lettres et mots, pour les animer un à un.
     ================================================================ */
  Ambre.lettres = function (el) {
    var t = el.textContent; el.textContent = ''; el.setAttribute('aria-label', t);
    t.split('').forEach(function (c) {
      var s = document.createElement('span'); s.className = 'lettre'; s.setAttribute('aria-hidden', 'true');
      s.textContent = c === ' ' ? ' ' : c; el.appendChild(s);
    });
    return tous('.lettre', el);
  };
  Ambre.mots = function (el) {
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
  };

  /* ================================================================
     TÊTE DE PAGE — l'entrée : la photo se fait nette, les lettres
     montent, l'écriture se trace. Renvoie une fonction qui joue.
     ================================================================ */
  Ambre.preparerTete = function (racine) {
    if (!anime || !racine) return function () {};
    var lettres = [];
    tous('[data-lettres]', racine).forEach(function (el) { lettres = lettres.concat(Ambre.lettres(el)); });
    var img = racine.querySelector('[data-tete-image] img');
    var accroches = tous('.accroche .masque > span', racine);
    var metas = tous('[data-tete-meta]', racine);
    var traces = tous('.signature, .lockup__script', racine).map(function (s) {
      s.innerHTML = '<span class="trace">' + s.innerHTML + '</span>'; return s.firstChild;
    });
    var lockup = tous('.lockup__haut, .lockup__nom > span, .lockup__ligne', racine);
    var coins = tous('.coins > *');
    var filtreNet = img ? getComputedStyle(img).filter.replace(/blur\([^)]*\)/, '') : '';
    /* (seulement ce qui existe sur la page : pas d'avertissement GSAP) */
    var set = function (t, v) { if (t.length) gsap.set(t, v); };
    set(lettres, { yPercent: 115, rotate: 4, filter: 'blur(10px)' });
    set(accroches, { yPercent: 105 });
    set(metas, { opacity: 0, y: 14 });
    set(lockup, { opacity: 0, y: 30, filter: 'blur(8px)' });
    set(traces, { clipPath: 'inset(-40% 100% -40% -10%)' });
    set(coins, { opacity: 0, y: -10 });
    if (img) gsap.set(img, { scale: 1.3, filter: (filtreNet === 'none' ? '' : filtreNet) + ' brightness(.35) blur(18px)' });
    return function () {
      var tl = gsap.timeline();
      var to = function (t, v, pos) { if (t.length) tl.to(t, v, pos); };
      if (img) tl.to(img, { scale: 1.06, filter: (filtreNet === 'none' ? '' : filtreNet) + ' brightness(1) blur(0px)', duration: 2.6, ease: 'expo.out', clearProps: 'filter' }, 0);
      to(lettres, { yPercent: 0, rotate: 0, filter: 'blur(0px)', duration: 1.6, ease: 'expo.out', stagger: .05, clearProps: 'filter' }, .2);
      to(lockup, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.5, ease: 'expo.out', stagger: .12, clearProps: 'filter' }, .2);
      to(accroches, { yPercent: 0, duration: 1.3, ease: 'expo.out', stagger: .09 }, .7);
      to(traces, { clipPath: 'inset(-40% -15% -40% -10%)', duration: 1.8, ease: 'power2.inOut', stagger: .2 }, 1.05);
      to(metas, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', stagger: .1 }, 1.2);
      to(coins, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', stagger: .08 }, 1.3);
      /* au défilement, le titre s'éloigne dans la buée */
      var titre = racine.querySelector('[data-tete-titre]') || racine.querySelector('h1');
      var fond = racine.querySelector('[data-tete-image]');
      var defil = gsap.timeline({ scrollTrigger: { trigger: racine, start: 'top top', end: 'bottom top', scrub: true } });
      if (titre) defil.to(titre, { yPercent: -40, opacity: 0, filter: 'blur(6px)', ease: 'none' }, 0);
      if (fond) defil.to(fond, { yPercent: 14, ease: 'none' }, 0);
      if (metas.length) defil.to(metas, { opacity: 0, ease: 'none' }, 0);
      return tl;
    };
  };

  /* ================================================================
     PASSAGES — un rideau de velours entre deux pages de la Maison.
     ================================================================ */
  var passage = $('passage');
  var racineHtml = document.documentElement;
  var promesseArrivee = null;
  Ambre.venuParPassage = racineHtml.classList.contains('passe');
  try { sessionStorage.removeItem('ambre:passage'); } catch (e) {}
  Ambre.arrivee = function () {
    /* Le rideau d'arrivée se retire (s'il couvre la page). */
    if (promesseArrivee) return promesseArrivee;
    promesseArrivee = new Promise(function (fin) {
      if (!passage || !Ambre.venuParPassage || !anime) { racineHtml.classList.remove('passe'); return fin(); }
      gsap.fromTo(passage, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: 'expo.inOut', delay: .15,
        onStart: function () { setTimeout(fin, 300); },
        onComplete: function () { racineHtml.classList.remove('passe'); gsap.set(passage, { clearProps: 'clipPath' }); } });
    });
    return promesseArrivee;
  };
  if (passage && anime) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || a.target === '_blank' || a.hasAttribute('download')) return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname.indexOf('/maison-ambre') !== 0) return;
      if (url.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '').replace(/\/index(\.html)?$/, '') && url.hash) return; // ancre sur la même page
      if (url.href === location.href) return;
      e.preventDefault();
      if (Ambre.fermerMenu) Ambre.fermerMenu();
      try { sessionStorage.setItem('ambre:passage', '1'); } catch (er) {}
      gsap.fromTo(passage, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .9, ease: 'expo.inOut',
        onComplete: function () { location.href = url.href; } });
    });
    /* retour arrière depuis le cache : pas de rideau resté fermé */
    window.addEventListener('pageshow', function (e) { if (e.persisted) { racineHtml.classList.remove('passe'); gsap.set(passage, { clearProps: 'clipPath' }); } });
  }

  /* Ancres de la même page : défilement doux, menu refermé. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href*="#"]');
    if (!a) return;
    var url = new URL(a.href, location.href);
    var ici = location.pathname.replace(/\/$/, '').replace(/\/index(\.html)?$/, '');
    if (url.pathname.replace(/\/$/, '').replace(/\/index(\.html)?$/, '') !== ici || !url.hash) return;
    var cible = document.querySelector(url.hash);
    if (!cible) return;
    e.preventDefault();
    if (Ambre.fermerMenu) Ambre.fermerMenu();
    window.scrollTo({ top: cible.getBoundingClientRect().top + window.scrollY, behavior: reduit ? 'auto' : 'smooth' });
    history.replaceState(null, '', url.hash);
  });

  /* ================================================================
     MOUVEMENTS COMMUNS (au défilement)
       [data-reveal]          monte et apparaît
       [data-reveal-enfants]  ses enfants, l'un après l'autre
       [data-parallax="0.15"] glisse plus ou moins vite que la page
       [data-mots]            les mots s'allument au fil de la lecture
       [data-trace]           un dessin SVG se trace au défilement
       .rangee-meta           les méta-labels de section
       .titre3 (hors tête)    les deux grands mots glissent l'un vers l'autre
       [data-cadre]           une photo s'ouvre depuis son centre
     ================================================================ */
  Ambre.mouvements = function () {
    if (!anime) return;
    tous('.rangee-meta').forEach(function (r) {
      gsap.from(r, { opacity: 0, y: 16, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: r, start: 'top 90%' } });
    });
    tous('[data-reveal]').forEach(function (el) {
      gsap.from(el, { y: 44, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
    });
    tous('[data-reveal-enfants]').forEach(function (el) {
      gsap.from(el.children, { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    tous('[data-parallax]').forEach(function (el) {
      var v = parseFloat(el.getAttribute('data-parallax')) || .15;
      gsap.fromTo(el, { yPercent: -v * 100 }, { yPercent: v * 100, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    tous('[data-mots]').forEach(function (el) {
      gsap.fromTo(Ambre.mots(el), { opacity: .12 }, { opacity: 1, ease: 'none', stagger: .1, scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 55%', scrub: .6 } });
    });
    tous('[data-trace]').forEach(function (svg) {
      var traits = tous('.trait path', svg);
      traits.forEach(function (p) { var l = p.getTotalLength(); p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });
      var tl = gsap.timeline({ scrollTrigger: { trigger: svg, start: 'top 85%', end: 'bottom 45%', scrub: .8 } });
      tl.to(traits, { strokeDashoffset: 0, ease: 'none', stagger: { each: .02, from: 'end' } })
        .from(tous('.hach', svg), { opacity: 0, ease: 'none', duration: .3 }, '-=.3');
    });
    tous('[data-cadre]').forEach(function (c) {
      var img = c.querySelector('img');
      var tl = gsap.timeline({ scrollTrigger: { trigger: c, start: 'top 92%', end: 'center 50%', scrub: .8 } });
      tl.fromTo(c, { clipPath: 'inset(8% 22% 8% 22%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none' }, 0);
      if (img) tl.fromTo(img, { scale: 1.3 }, { scale: 1, ease: 'none' }, 0);
    });
    tous('.titre3').forEach(function (titre) {
      if (titre.closest('[data-tete]') || titre.hasAttribute('data-fixe')) return;
      var mots = titre.querySelectorAll(':scope > .mot-g, :scope > .mot-d');
      var entre = titre.querySelector('.entre');
      var sig = titre.querySelector('.signature');
      var trace = null;
      if (sig) { sig.innerHTML = '<span class="trace">' + sig.innerHTML + '</span>'; trace = sig.firstChild; }
      var mm = gsap.matchMedia();
      mm.add('(min-width: 700px)', function () {
        var tl = gsap.timeline({ scrollTrigger: { trigger: titre, start: 'top 88%', end: 'top 35%', scrub: .8 } });
        if (mots[0]) tl.fromTo(mots[0], { x: '-10vw', opacity: .15 }, { x: 0, opacity: 1, ease: 'power2.out' }, 0);
        if (mots[1]) tl.fromTo(mots[1], { x: '10vw', opacity: .15 }, { x: 0, opacity: 1, ease: 'power2.out' }, 0);
        if (entre) tl.fromTo(entre, { opacity: 0, y: 24 }, { opacity: 1, y: 0, ease: 'power2.out' }, .25);
        if (trace) tl.fromTo(trace, { clipPath: 'inset(-40% 100% -40% -10%)' }, { clipPath: 'inset(-40% -15% -40% -10%)', ease: 'power1.inOut' }, .45);
      });
      mm.add('(max-width: 699px)', function () {
        gsap.from(titre.children, { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: titre, start: 'top 85%' } });
      });
    });
    /* Pied de page : le nom monte comme une enseigne qu'on allume. */
    var pn = document.querySelector('.pied__nom');
    if (pn) gsap.from(Ambre.lettres(pn), { yPercent: 80, opacity: 0, duration: 1.6, ease: 'expo.out', stagger: .035, scrollTrigger: { trigger: pn, start: 'top 98%' } });
    var ph = document.querySelector('.pied__haut');
    if (ph) gsap.from(ph.children, { y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: ph, start: 'top 88%' } });
    window.addEventListener('load', function () { ST.refresh(); });
  };

  /* ================================================================
     ONGLETS — [role=tablist] > [role=tab][aria-controls]
     ================================================================ */
  Ambre.onglets = function (liste, surChange) {
    var tabs = tous('[role="tab"]', liste);
    function choisir(tab, focus, calme) {
      tabs.forEach(function (t) {
        var oui = t === tab;
        t.setAttribute('aria-selected', String(oui));
        t.tabIndex = oui ? 0 : -1;
        var p = $(t.getAttribute('aria-controls'));
        if (p) p.hidden = !oui;
      });
      if (focus) tab.focus();
      if (surChange) surChange(tab);
      if (anime && !calme) {
        var p = $(tab.getAttribute('aria-controls'));
        if (p) gsap.fromTo(p.querySelectorAll('[data-ligne-onglet]'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'expo.out', stagger: .04 });
        ST.refresh();
      }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { choisir(t); });
      t.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
        if (j == null) return;
        e.preventDefault(); choisir(tabs[(j + tabs.length) % tabs.length], true);
      });
    });
    return { choisir: choisir, tabs: tabs };
  };

  /* ================================================================
     COPIER — <button data-copier="texte">
     ================================================================ */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copier]');
    if (!b) return;
    var txt = b.getAttribute('data-copier');
    var fait = function () {
      var avant = b.textContent; b.textContent = 'Copié'; b.classList.add('est-copie');
      setTimeout(function () { b.textContent = avant; b.classList.remove('est-copie'); }, 1600);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(fait, fait);
    else { var t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (er) {} t.remove(); fait(); }
  });

  /* Contrôles communs aux formulaires. */
  var estEmail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); };
  var estTel = function (v) { var c = v.replace(/[\s.\-()]/g, ''); return /^(\+?\d{10,15})$/.test(c); };
  function marquer(input, ok) {
    var c = input.closest('.champ2'); if (c) c.classList.toggle('est-invalide', !ok);
    input.setAttribute('aria-invalid', String(!ok));
  }

  /* ================================================================
     RÉSERVER
     01 couverts · 02 calendrier · 03 créneau · 04 coordonnées.
     Le carton, à côté, se remplit à mesure et porte le bouton.
     ================================================================ */
  (function () {
    var form = $('form-resa');
    if (!form) return;
    var grille = $('r-grille'), moisTxt = $('r-mois'), carton = $('carton');
    var iNom = $('r-nom'), iTel = $('r-tel'), iMail = $('r-email'), tNote = $('r-note');
    var erreur = $('r-erreur'), envoyer = $('r-envoyer'), groupe = $('r-groupe');
    var CLE = 'maison-ambre:reservations';
    var OCCASIONS = { '': '—', anniversaire: 'Un anniversaire', demande: 'Une demande', affaires: 'Un dîner d’affaires', comptoir: 'Comptoir face au feu' };
    var choix = { couverts: '2', date: null, service: null, heure: null };
    var moisVu = null; // « a-m »

    function creneaux(cle, service) {
      var s = SERVICES[service], p = paris(), out = [];
      if (!OUVERT[jourDe(cle)]) return out;
      var n = ecart(p.cle, cle);
      if (n < 0 || n > HORIZON) return out;
      for (var m = s.premiere; m <= s.derniere; m += 15) {
        if (n === 0 && m < p.min + DELAI_MIN) continue;
        out.push(m);
      }
      return out;
    }
    function reservable(cle) { return creneaux(cle, 'midi').length + creneaux(cle, 'soir').length > 0; }
    function premierJour() {
      var p = paris();
      for (var n = 0; n <= HORIZON; n++) { var c = decale(p.cle, n); if (reservable(c)) return c; }
      return null;
    }

    /* --- le calendrier --- */
    function dessinerMois() {
      var p = paris();
      var t = moisVu.split('-'), y = +t[0], m = +t[1];
      moisTxt.textContent = MOIS[m - 1].charAt(0).toUpperCase() + MOIS[m - 1].slice(1) + ' ' + y;
      var premier = y + '-' + String(m).padStart(2, '0') + '-01';
      var decalLundi = (jourDe(premier) + 6) % 7;
      var nbJours = new Date(Date.UTC(y, m, 0)).getUTCDate();
      var html = '';
      for (var i = 0; i < decalLundi; i++) html += '<span class="jour jour--vide" aria-hidden="true"></span>';
      for (var d = 1; d <= nbJours; d++) {
        var cle = y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
        var n = ecart(p.cle, cle), j = jourDe(cle);
        var etatJ = n < 0 ? 'passe' : !OUVERT[j] ? 'ferme' : n > HORIZON ? 'loin' : !reservable(cle) ? 'complet' : 'libre';
        var lib = dateLongue(cle) + (etatJ === 'ferme' ? ', fermé' : etatJ === 'passe' ? ', passé' : etatJ === 'loin' ? ', pas encore ouvert à la réservation' : etatJ === 'complet' ? ', plus de créneau' : '');
        html += '<label class="jour jour--' + etatJ + (n === 0 ? ' jour--auj' : '') + '">' +
          '<input type="radio" name="date" value="' + cle + '"' + (etatJ !== 'libre' ? ' disabled' : '') + (choix.date === cle ? ' checked' : '') + ' aria-label="' + lib + '">' +
          '<span>' + d + '</span></label>';
      }
      grille.innerHTML = html;
      var debut = p.cle.slice(0, 7), fin = decale(p.cle, HORIZON).slice(0, 7);
      form.querySelector('[data-mois="-1"]').disabled = moisVu <= debut;
      form.querySelector('[data-mois="1"]').disabled = moisVu >= fin;
    }
    form.querySelectorAll('[data-mois]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = moisVu.split('-'), d = new Date(Date.UTC(+t[0], +t[1] - 1 + +b.getAttribute('data-mois'), 1));
        moisVu = d.toISOString().slice(0, 7);
        dessinerMois();
        if (anime) gsap.from(grille.children, { opacity: 0, y: 8, duration: .5, ease: 'power2.out', stagger: .006 });
      });
    });

    /* --- les créneaux --- */
    function dessinerCreneaux() {
      ['midi', 'soir'].forEach(function (s) {
        var boite = $('r-' + s), liste = choix.date ? creneaux(choix.date, s) : [];
        boite.closest('.creneaux__service').classList.toggle('est-vide', !liste.length);
        boite.innerHTML = liste.length
          ? liste.map(function (m) {
              var v = s + ':' + m, oui = choix.service === s && choix.heure === m;
              return '<label class="pilule"><input type="radio" name="heure" value="' + v + '"' + (oui ? ' checked' : '') + '><span>' + hhmm(m, 'h') + '</span></label>';
            }).join('')
          : '<p class="creneaux__rien">' + (choix.date ? (OUVERT[jourDe(choix.date)] ? 'Plus de créneau ce jour-là.' : 'Fermé ce jour-là.') : 'Choisissez d’abord un jour.') + '</p>';
      });
    }
    function caleHeure() {
      /* garde l'heure choisie si elle existe encore, sinon 20 h 30, sinon la première */
      var soir = creneaux(choix.date, 'soir'), midi = creneaux(choix.date, 'midi');
      var liste = choix.service === 'midi' ? midi : soir;
      if (choix.heure != null && liste.indexOf(choix.heure) >= 0) return;
      if (soir.indexOf(20 * 60 + 30) >= 0) { choix.service = 'soir'; choix.heure = 20 * 60 + 30; }
      else if (soir.length) { choix.service = 'soir'; choix.heure = soir[0]; }
      else if (midi.length) { choix.service = 'midi'; choix.heure = midi.indexOf(12 * 60 + 30) >= 0 ? 12 * 60 + 30 : midi[0]; }
      else { choix.service = null; choix.heure = null; }
    }

    /* --- le carton --- */
    function lireOccasion() { var r = form.querySelector('input[name="occasion"]:checked'); return r ? r.value : ''; }
    function majCarton() {
      var g = choix.couverts === 'groupe';
      groupe.hidden = !g;
      envoyer.disabled = g;
      $('k-couverts').textContent = g ? 'plus de 8' : choix.couverts + ' personne' + (choix.couverts > 1 ? 's' : '');
      $('k-date').textContent = choix.date ? dateLongue(choix.date) : '—';
      $('k-heure').textContent = choix.heure != null ? SERVICES[choix.service].nom + ', ' + hhmm(choix.heure, 'h') : '—';
      $('k-nom').textContent = iNom.value.trim() || '—';
      $('k-occasion').textContent = OCCASIONS[lireOccasion()];
      var manque = g ? 'Au-delà de 8, nous composons le menu avec vous : appelez-nous.'
        : !choix.date ? 'Choisissez un jour dans le calendrier.'
        : choix.heure == null ? 'Choisissez une heure d’arrivée.'
        : !iNom.value.trim() ? 'Il reste vos coordonnées.'
        : choix.service === 'soir' ? 'Menu Braise ou Quai : comptez 2 h 30 à table.' : 'Déjeuner en 3 temps : comptez 1 h 45.';
      $('k-note').textContent = manque;
    }
    function maj() { dessinerCreneaux(); majCarton(); }

    /* --- écoute --- */
    form.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === 'couverts') choix.couverts = t.value;
      if (t.name === 'date') { choix.date = t.value; caleHeure(); dessinerCreneaux(); }
      if (t.name === 'heure') { var x = t.value.split(':'); choix.service = x[0]; choix.heure = +x[1]; }
      erreur.textContent = '';
      majCarton();
      if (t.name === 'date' && anime) gsap.from('.creneaux .pilule', { opacity: 0, y: 10, duration: .5, ease: 'power2.out', stagger: .02 });
    });
    [iNom, iTel, iMail].forEach(function (i) { i.addEventListener('input', function () { marquer(i, true); erreur.textContent = ''; majCarton(); }); });

    /* --- départ --- */
    function initialiser() {
      choix.date = premierJour();
      moisVu = (choix.date || paris().cle).slice(0, 7);
      caleHeure();
      dessinerMois(); maj();
      var c = form.querySelector('input[name="couverts"][value="' + choix.couverts + '"]'); if (c) c.checked = true;
    }
    initialiser();
    /* toutes les minutes : un créneau d'aujourd'hui a pu passer */
    setInterval(function () {
      if (form.contains(document.activeElement)) return;
      if (choix.date && !reservable(choix.date)) choix.date = premierJour();
      caleHeure(); dessinerMois(); maj();
    }, 60000);

    /* --- envoi --- */
    function ics(r) {
      var t = r.date.split('-');
      var debut = parisVersUTC(+t[0], +t[1], +t[2], r.heure);
      var fin = new Date(debut.getTime() + SERVICES[r.service].duree * 60000);
      var f = function (d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
      var lignes = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Maison Ambre//Reservation//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
        'BEGIN:VEVENT', 'UID:' + r.ref + '@maison-ambre.fr', 'DTSTAMP:' + f(new Date()),
        'DTSTART:' + f(debut), 'DTEND:' + f(fin),
        'SUMMARY:' + echappeIcs('Maison Ambre — ' + SERVICES[r.service].nom + ', ' + r.couverts + ' pers.'),
        'LOCATION:' + echappeIcs('Maison Ambre, Quai Maximin Licciardi, 34200 Sète'),
        'DESCRIPTION:' + echappeIcs('Demande ' + r.ref + ' au nom de ' + r.nom + '. Téléphone de la maison : 04 67 00 00 00.'),
        'BEGIN:VALARM', 'TRIGGER:-PT3H', 'ACTION:DISPLAY', 'DESCRIPTION:Maison Ambre', 'END:VALARM',
        'END:VEVENT', 'END:VCALENDAR'
      ];
      return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(lignes.join('\r\n'));
    }
    function echappeIcs(s) { return String(s).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n'); }
    /* Une heure murale de Paris → l'instant UTC correspondant (heure d'été comprise). */
    function parisVersUTC(y, m, d, minutes) {
      var essai = Date.UTC(y, m - 1, d, Math.floor(minutes / 60), minutes % 60);
      var p = paris(new Date(essai));
      var mur = Date.UTC(p.y, p.m - 1, p.d, Math.floor(p.min / 60), p.min % 60);
      return new Date(essai - (mur - essai));
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      erreur.textContent = '';
      if (!choix.date) { erreur.textContent = 'Choisissez un jour dans le calendrier.'; return; }
      if (choix.heure == null) { erreur.textContent = 'Choisissez une heure d’arrivée.'; return; }
      var d = { nom: iNom.value.trim(), telephone: iTel.value.trim(), email: iMail.value.trim() };
      var ok = { nom: d.nom.length >= 2, tel: estTel(d.telephone), mail: estEmail(d.email) };
      marquer(iNom, ok.nom); marquer(iTel, ok.tel); marquer(iMail, ok.mail);
      if (!ok.nom || !ok.tel || !ok.mail) {
        erreur.textContent = !ok.nom ? 'Il nous manque votre nom.' : !ok.tel ? 'Ce numéro de téléphone ne semble pas complet.' : 'Cette adresse email ne semble pas valide.';
        var champ = !ok.nom ? iNom : !ok.tel ? iTel : iMail;
        champ.scrollIntoView({ block: 'center', behavior: reduit ? 'auto' : 'smooth' });
        setTimeout(function () { champ.focus({ preventScroll: true }); }, reduit ? 0 : 500);
        return;
      }
      var r = {
        ref: 'MA-' + Date.now().toString(36).slice(-4).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase(),
        couverts: choix.couverts, date: choix.date, service: choix.service, heure: choix.heure,
        nom: d.nom, telephone: d.telephone, email: d.email, occasion: lireOccasion(), note: tNote.value.trim(),
        dateTexte: dateLongue(choix.date), creee: new Date().toISOString()
      };
      try {
        var tout = JSON.parse(localStorage.getItem(CLE) || '[]');
        tout.push(r); localStorage.setItem(CLE, JSON.stringify(tout.slice(-20)));
      } catch (err) { /* navigation privée : on continue */ }

      envoyer.disabled = true;
      var envoi = window.AMBRE_ENVOI
        ? fetch(window.AMBRE_ENVOI, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(r) })
            .then(function (res) { if (!res.ok) throw new Error(res.status); return true; })
        : Promise.resolve(false);
      envoi.then(function (transmise) { confirmer(r, transmise); })
        .catch(function () {
          envoyer.disabled = false;
          erreur.textContent = 'La demande n’est pas partie. Réessayez, ou appelez-nous au 04 67 00 00 00.';
        });
    });

    function confirmer(r, transmise) {
      var conf = $('confirmation'), avant = carton.querySelector('.carton__face--avant');
      $('c-ref').textContent = r.ref;
      $('c-nom').textContent = r.nom.split(' ')[0];
      var quand = r.dateTexte + ', au ' + SERVICES[r.service].nom + ', vers ' + hhmm(r.heure, 'h');
      $('c-quand').textContent = r.couverts + ' personne' + (r.couverts > 1 ? 's' : '') + ' · ' + quand;
      $('c-texte').textContent = transmise
        ? 'La maison vous confirme la table par SMS au ' + r.telephone + ', dans les deux heures.'
        : 'Démonstration : la demande reste dans votre navigateur. Envoyez-la par email pour qu’elle parvienne à la maison.';
      $('c-ics').href = ics(r);
      var corps = 'Bonjour,\n\nJe souhaite réserver une table :\n' +
        '— ' + r.couverts + ' personne(s)\n— ' + quand + '\n— au nom de ' + r.nom + '\n— téléphone : ' + r.telephone + '\n— email : ' + r.email +
        (r.occasion ? '\n— occasion : ' + OCCASIONS[r.occasion] : '') +
        (r.note ? '\n— précisions : ' + r.note : '') + '\n\nRéférence : ' + r.ref + '\n';
      $('c-mail').href = 'mailto:reservation@maison-ambre.fr?subject=' + encodeURIComponent('Réservation ' + r.ref + ' — ' + quand) + '&body=' + encodeURIComponent(corps);
      $('c-mail').textContent = transmise ? 'Écrire à la maison' : 'Envoyer par email';
      var montrer = function () {
        avant.hidden = true; conf.hidden = false; conf.focus({ preventScroll: true });
        carton.classList.add('est-confirme');
        var y = carton.getBoundingClientRect().top + window.scrollY - window.innerHeight * .12;
        if (Math.abs(carton.getBoundingClientRect().top) > window.innerHeight * .5) window.scrollTo({ top: y, behavior: reduit ? 'auto' : 'smooth' });
        if (ST) ST.refresh();
      };
      if (anime) {
        gsap.timeline()
          .to(carton, { rotateY: 90, transformPerspective: 1400, duration: .45, ease: 'power2.in' })
          .add(montrer)
          .fromTo(carton, { rotateY: -90 }, { rotateY: 0, duration: .7, ease: 'expo.out' })
          .from(conf.querySelector('.tampon'), { scale: 2.4, opacity: 0, rotate: -30, duration: .6, ease: 'back.out(2)' }, '-=.25');
      } else montrer();
    }

    $('c-nouvelle').addEventListener('click', function () {
      $('confirmation').hidden = true; carton.querySelector('.carton__face--avant').hidden = false;
      carton.classList.remove('est-confirme');
      envoyer.disabled = false; iNom.focus();
      if (ST) ST.refresh();
    });
  })();

  /* ================================================================
     ÉCRIRE — le formulaire de contact (?sujet=… le pré-choisit)
     ================================================================ */
  (function () {
    var form = $('form-contact');
    if (!form) return;
    var erreur = $('m-erreur'), ok = $('m-ok');
    var SUJETS = {
      groupe: 'Une table de groupe', privatisation: 'Privatiser le Salon', cadeau: 'Une carte cadeau',
      evenement: 'S’inscrire à un rendez-vous du Salon', presse: 'Presse', autre: 'Autre chose'
    };
    var q = new URLSearchParams(location.search);
    var pre = q.get('sujet');
    if (pre && SUJETS[pre]) { var r = form.querySelector('input[name="sujet"][value="' + pre + '"]'); if (r) r.checked = true; }
    var detail = q.get('detail');
    if (detail) $('m-message').value = detail.slice(0, 300) + '\n\n';

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      erreur.textContent = '';
      var s = form.querySelector('input[name="sujet"]:checked');
      var d = { sujet: s ? s.value : 'autre', nom: $('m-nom').value.trim(), email: $('m-email').value.trim(),
        telephone: $('m-tel').value.trim(), message: $('m-message').value.trim() };
      var v = { nom: d.nom.length >= 2, email: estEmail(d.email), tel: !d.telephone || estTel(d.telephone), message: d.message.length >= 10 };
      marquer($('m-nom'), v.nom); marquer($('m-email'), v.email); marquer($('m-tel'), v.tel); marquer($('m-message'), v.message);
      if (!v.nom || !v.email || !v.tel || !v.message) {
        erreur.textContent = !v.nom ? 'Il nous manque votre nom.' : !v.email ? 'Cette adresse email ne semble pas valide.' : !v.tel ? 'Ce numéro de téléphone ne semble pas complet.' : 'Votre message est un peu court (10 caractères au moins).';
        return;
      }
      var sujet = SUJETS[d.sujet] + ' — ' + d.nom;
      var corps = d.message + '\n\n— ' + d.nom + '\n' + d.email + (d.telephone ? '\n' + d.telephone : '');
      var bouton = form.querySelector('button[type="submit"]');
      bouton.disabled = true;
      var envoi = window.AMBRE_CONTACT
        ? fetch(window.AMBRE_CONTACT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
            .then(function (res) { if (!res.ok) throw new Error(res.status); return true; })
        : Promise.resolve(false);
      envoi.then(function (transmis) {
        var mail = 'mailto:reservation@maison-ambre.fr?subject=' + encodeURIComponent(sujet) + '&body=' + encodeURIComponent(corps);
        $('m-mail').href = mail;
        $('m-ok-texte').textContent = transmis
          ? 'Message reçu. Nous répondons sous 48 heures, du mercredi au dimanche.'
          : 'Votre email est prêt : il s’ouvre dans votre messagerie. S’il ne s’ouvre pas, utilisez le bouton ci-dessous.';
        $('m-mail').hidden = transmis;
        form.hidden = true; ok.hidden = false; ok.focus({ preventScroll: true });
        if (!transmis) location.href = mail;
        if (anime) gsap.from(ok.children, { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08 });
        if (ST) ST.refresh();
      }).catch(function () {
        bouton.disabled = false;
        erreur.textContent = 'Le message n’est pas parti. Réessayez, ou écrivez-nous directement à reservation@maison-ambre.fr.';
      });
    });
    $('m-nouveau').addEventListener('click', function () {
      ok.hidden = true; form.hidden = false; form.reset(); form.querySelector('button[type="submit"]').disabled = false;
      if (ST) ST.refresh();
    });
  })();
})();
