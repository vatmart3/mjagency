/* =========================================================
   MAISON AMBRE — Le script commun à toutes les pages

     Horaires   l'état en direct (heure de Paris), partout où la
                page l'affiche : coin du haut, pied de page, bar.
     Grain      le bruit de film, calculé une fois, qui bouge en CSS.
     Rideau     le menu plein écran (Échap pour fermer).
     Curseur    un rond de laiton, seulement avec une souris.
     Braises    des étincelles qui montent, sur un <canvas>.
     Réserver   le formulaire en phrase : dates et heures réelles,
                contrôles, récapitulatif, fichier agenda (.ics).

   RÉGLAGE — où partent les réservations
   ------------------------------------
   Sans réglage, une demande est gardée dans le navigateur
   (localStorage) et peut être envoyée par email depuis l'écran de
   confirmation. Pour la poster vers un serveur, définir avant ce
   script :  <script>window.AMBRE_ENVOI = 'https://…/reservations';</script>
   La demande y part en JSON (POST). Voir le README du dossier.
   ========================================================= */
(function () {
  'use strict';

  var Ambre = window.Ambre = window.Ambre || {};
  var reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  Ambre.reduit = reduit;

  /* ================================================================
     HORAIRES
     Mercredi → dimanche. Cuisine 12h–14h et 19h–23h30.
     Le Salon (bar, à l'étage) de 18h à 1h, les mêmes soirs.
     ================================================================ */
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var OUVERT = { 0: true, 3: true, 4: true, 5: true, 6: true };       // getDay()
  var SERVICES = {
    midi: { debut: 12 * 60, fin: 14 * 60, premiere: 12 * 60, derniere: 13 * 60 + 15, duree: 105, nom: 'déjeuner' },
    soir: { debut: 19 * 60, fin: 23 * 60 + 30, premiere: 19 * 60, derniere: 21 * 60 + 45, duree: 150, nom: 'dîner' }
  };
  var BAR = { debut: 18 * 60, fin: 25 * 60 };                           // 25h = 1h le lendemain
  var DELAI_MIN = 60;                                                   // réserver au moins 1 h avant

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
  /* Le jour qui suit (ou précède) une date « y-m-d », sans fuseau. */
  function decale(cle, n) {
    var t = cle.split('-');
    var dt = new Date(Date.UTC(+t[0], +t[1] - 1, +t[2] + n));
    return dt.toISOString().slice(0, 10);
  }
  function jourDe(cle) { var t = cle.split('-'); return new Date(Date.UTC(+t[0], +t[1] - 1, +t[2])).getUTCDay(); }
  function hhmm(min, sep) {
    var h = Math.floor(min / 60) % 24, m = min % 60;
    return sep === 'h' ? h + ' h' + (m ? ' ' + String(m).padStart(2, '0') : '')
                       : String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }
  function hCourt(min) { var h = Math.floor(min / 60) % 24, m = min % 60; return h + 'h' + (m ? String(m).padStart(2, '0') : ''); }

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
    return { p: p, service: service, bar: bar, ouvertAuj: ouvertAuj, prochaine: prochaine(p) };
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

  function phrasesEtat(e) {
    if (e.service === 'midi') return { ouvert: true, l1: 'Ouvert — service du midi', l2: 'Cuisine jusqu’à 14h' };
    if (e.service === 'soir') return { ouvert: true, l1: 'Ouvert — service du soir', l2: 'Cuisine jusqu’à 23h30 · Salon jusqu’à 1h' };
    if (e.bar && e.p.min >= BAR.debut && e.p.min < SERVICES.soir.debut) return { ouvert: true, l1: 'Le Salon est ouvert', l2: 'Cuisine à 19h' };
    if (e.bar) return { ouvert: true, l1: 'Le Salon est ouvert', l2: 'Jusqu’à 1h · cuisine fermée' };
    return { ouvert: false, l1: 'Fermé en ce moment', l2: e.prochaine ? 'Réouverture ' + e.prochaine.texte : '' };
  }

  function afficherEtat() {
    var e = etat(), t = phrasesEtat(e);
    var haut = document.getElementById('etat');
    if (haut) {
      haut.innerHTML = '<span class="pastille ' + (t.ouvert ? 'pastille--ouvert' : 'pastille--ferme') + '"></span>' +
        t.l1 + '<br>' + t.l2;
    }
    var bar = document.getElementById('etat-bar');
    if (bar) bar.textContent = e.bar ? 'Le Salon est ouvert · jusqu’à 1h' : 'Bar & lounge · 18h — 1h';
    var pied = document.getElementById('pied-etat');
    if (pied) pied.textContent = t.ouvert ? t.l1 + '. ' + t.l2 + '.' : t.l1 + '. ' + t.l2 + '.';
    var tb = document.querySelector('#horaires tbody');
    if (tb && !tb.dataset.fait) {
      tb.dataset.fait = '1';
      var ordre = [1, 2, 3, 4, 5, 6, 0];
      tb.innerHTML = ordre.map(function (j) {
        var cap = JOURS[j].charAt(0).toUpperCase() + JOURS[j].slice(1);
        var h = OUVERT[j] ? '12h–14h · 19h–23h30' : '<span class="ferme">fermé</span>';
        return '<tr data-jour="' + j + '"><th scope="row">' + cap + '</th><td>' + h + '</td></tr>';
      }).join('');
    }
    if (tb) {
      Array.prototype.forEach.call(tb.rows, function (r) { r.classList.toggle('est-aujourdhui', +r.dataset.jour === e.p.jour); });
    }
  }
  Ambre.horaires = { paris: paris, etat: etat, SERVICES: SERVICES, OUVERT: OUVERT };
  afficherEtat();
  setInterval(afficherEtat, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) afficherEtat(); });

  /* ================================================================
     GRAIN DE FILM — une tuile de bruit, déplacée en CSS (steps).
     ================================================================ */
  (function () {
    var el = document.getElementById('grain');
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
     LE VOILE DES COINS — dès que la Hero est passée.
     ================================================================ */
  (function () {
    var coins = document.getElementById('coins');
    if (!coins) return;
    var maj = function () { coins.classList.toggle('est-voile', window.scrollY > window.innerHeight * .7); };
    window.addEventListener('scroll', maj, { passive: true }); maj();
  })();

  /* ================================================================
     RIDEAU — le menu plein écran
     ================================================================ */
  (function () {
    var bouton = document.getElementById('bouton-menu');
    var rideau = document.getElementById('rideau');
    if (!bouton || !rideau) return;
    var fond = document.getElementById('rideau-fond');
    var etatTxt = document.getElementById('menu-etat');
    var liens = rideau.querySelectorAll('.rideau__liste a');
    var ouvert = false, dernierFocus = null;

    function basculer(force) {
      ouvert = typeof force === 'boolean' ? force : !ouvert;
      bouton.setAttribute('aria-expanded', String(ouvert));
      rideau.setAttribute('aria-hidden', String(!ouvert));
      etatTxt.textContent = ouvert ? '(fermer)' : '(06)';
      document.documentElement.style.overflow = ouvert ? 'hidden' : '';
      var g = window.gsap;
      if (ouvert) {
        dernierFocus = document.activeElement;
        rideau.classList.add('est-ouvert');
        if (g && !reduit) {
          g.killTweensOf([rideau, liens]);
          g.fromTo(rideau, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut' });
          g.fromTo(liens, { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: .06, delay: .35 });
        } else { rideau.style.clipPath = 'none'; }
        setTimeout(function () { liens[0] && liens[0].focus({ preventScroll: true }); }, 400);
      } else {
        var fin = function () { rideau.classList.remove('est-ouvert'); };
        if (g && !reduit) {
          g.killTweensOf([rideau, liens]);
          g.to(rideau, { clipPath: 'inset(0% 0% 100% 0%)', duration: .8, ease: 'expo.inOut', onComplete: fin });
        } else { rideau.style.clipPath = ''; fin(); }
        if (dernierFocus) dernierFocus.focus({ preventScroll: true });
      }
    }
    bouton.addEventListener('click', function () { basculer(); });
    document.addEventListener('keydown', function (e) {
      if (!ouvert) return;
      if (e.key === 'Escape') basculer(false);
      if (e.key === 'Tab') { /* le focus reste dans le rideau */
        var f = [bouton].concat(Array.prototype.slice.call(rideau.querySelectorAll('a')));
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
      a.addEventListener('click', function () { if (a.getAttribute('href').charAt(0) === '#') basculer(false); });
    });
    Ambre.fermerMenu = function () { if (ouvert) basculer(false); };
  })();

  /* ================================================================
     CURSEUR — seulement avec une vraie souris.
     ================================================================ */
  (function () {
    var c = document.getElementById('curseur');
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
      var cible = e.target.closest('a, button, select, input, textarea, [tabindex]');
      var lab = e.target.closest('[data-curseur]');
      c.classList.toggle('est-lien', !!cible);
      c.classList.toggle('a-texte', !!lab);
      if (lab) texte.textContent = lab.getAttribute('data-curseur');
    });
    document.addEventListener('pointerleave', function () { mx = my = -100; });
  })();

  /* ================================================================
     BRAISES — étincelles qui montent, sur un canvas.
     Elles s'arrêtent quand le canvas sort de l'écran.
     ================================================================ */
  Ambre.braises = function (canvas, options) {
    if (!canvas || reduit) return;
    var o = options || {};
    var densite = o.densite || 40;
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, parts = [], actif = false, raf = 0, t0 = 0;
    function taille() {
      var r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = Math.max(1, W * dpr); canvas.height = Math.max(1, H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function nouvelle(debut) {
      return {
        x: Math.random() * W,
        y: debut ? Math.random() * H : H + Math.random() * 40,
        r: .6 + Math.random() * (o.grosses ? 2.4 : 1.6),
        vy: .25 + Math.random() * (o.vitesse || .9),
        vx: (Math.random() - .5) * .3,
        ph: Math.random() * Math.PI * 2,
        vie: 0, duree: 240 + Math.random() * 420,
        teinte: 22 + Math.random() * 22
      };
    }
    function init() { taille(); parts = []; for (var i = 0; i < densite; i++) parts.push(nouvelle(true)); }
    function frame(t) {
      if (!actif) return;
      var dt = Math.min(2, (t - (t0 || t)) / 16.67); t0 = t;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.vie += dt;
        p.y -= p.vy * dt;
        p.x += (p.vx + Math.sin(p.vie * .03 + p.ph) * .35) * dt;
        var k = p.vie / p.duree;
        if (k >= 1 || p.y < -10) { parts[i] = nouvelle(false); continue; }
        var a = Math.sin(Math.PI * k) * (.55 + .45 * Math.sin(p.vie * .2 + p.ph));
        var rr = p.r * 6;
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr);
        g.addColorStop(0, 'hsla(' + (p.teinte + 12) + ',100%,82%,' + a + ')');
        g.addColorStop(.18, 'hsla(' + p.teinte + ',95%,58%,' + a * .55 + ')');
        g.addColorStop(1, 'hsla(' + p.teinte + ',90%,40%,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    }
    init();
    window.addEventListener('resize', function () { taille(); });
    new IntersectionObserver(function (es) {
      var vis = es[0].isIntersecting;
      if (vis && !actif) { actif = true; t0 = 0; raf = requestAnimationFrame(frame); }
      if (!vis) { actif = false; cancelAnimationFrame(raf); }
    }).observe(canvas);
  };

  /* ================================================================
     RÉSERVER — le formulaire écrit comme une phrase
     ================================================================ */
  (function () {
    var form = document.getElementById('form-resa');
    if (!form) return;
    var $ = function (id) { return document.getElementById(id); };
    var sDate = $('r-date'), sService = $('r-service'), sHeure = $('r-heure'), sCouv = $('r-couverts');
    var iNom = $('r-nom'), iTel = $('r-tel'), iMail = $('r-email'), sOcc = $('r-occasion'), tNote = $('r-note');
    var erreur = $('r-erreur'), resume = $('r-resume'), envoyer = $('r-envoyer'), groupe = $('r-groupe');
    var CLE = 'maison-ambre:reservations';

    /* Les créneaux encore réservables d'une date et d'un service. */
    function creneaux(cle, service) {
      var s = SERVICES[service], p = paris(), out = [];
      if (!OUVERT[jourDe(cle)]) return out;
      for (var m = s.premiere; m <= s.derniere; m += 15) {
        if (cle === p.cle && m < p.min + DELAI_MIN) continue;
        out.push(m);
      }
      return out;
    }
    function libelleDate(cle, n) {
      var t = cle.split('-'), j = jourDe(cle);
      if (n === 0) return 'aujourd’hui';
      if (n === 1) return 'demain, ' + JOURS[j] + ' ' + (+t[2]);
      return 'le ' + JOURS[j] + ' ' + (+t[2]) + ' ' + MOIS[+t[1] - 1];
    }
    function remplirDates() {
      var p = paris(), html = '', premier = null;
      for (var n = 0; n < 75; n++) {
        var cle = decale(p.cle, n);
        if (!OUVERT[jourDe(cle)]) continue;
        if (!creneaux(cle, 'midi').length && !creneaux(cle, 'soir').length) continue;
        if (!premier) premier = cle;
        html += '<option value="' + cle + '">' + libelleDate(cle, n) + '</option>';
      }
      var avant = sDate.value;
      sDate.innerHTML = html;
      if (avant && sDate.querySelector('option[value="' + avant + '"]')) sDate.value = avant;
    }
    function remplirHeures() {
      var cle = sDate.value;
      var midi = creneaux(cle, 'midi'), soir = creneaux(cle, 'soir');
      sService.options[0].disabled = !midi.length;
      sService.options[1].disabled = !soir.length;
      if (sService.value === 'midi' && !midi.length) sService.value = 'soir';
      if (sService.value === 'soir' && !soir.length) sService.value = 'midi';
      var liste = sService.value === 'midi' ? midi : soir;
      var avant = +sHeure.value;
      var defaut = sService.value === 'soir' ? 20 * 60 + 30 : 12 * 60 + 30;
      sHeure.innerHTML = liste.map(function (m) { return '<option value="' + m + '">' + hhmm(m, 'h') + '</option>'; }).join('');
      var choix = liste.indexOf(avant) >= 0 ? avant : (liste.indexOf(defaut) >= 0 ? defaut : liste[0]);
      if (choix != null) sHeure.value = String(choix);
    }

    /* Les listes prennent la largeur de leur texte, comme des mots. */
    var mesure = document.createElement('span');
    mesure.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;left:-9999px;top:0';
    document.body.appendChild(mesure);
    function ajuster(sel) {
      var cs = getComputedStyle(sel);
      mesure.style.font = cs.font; mesure.style.letterSpacing = cs.letterSpacing;
      var o = sel.options[sel.selectedIndex];
      mesure.textContent = o ? o.text : '';
      sel.style.width = (mesure.getBoundingClientRect().width + parseFloat(cs.paddingRight) + parseFloat(cs.paddingLeft) + 2) + 'px';
    }
    function ajusterTout() { [sCouv, sDate, sService, sHeure, sOcc].forEach(ajuster); }

    function donnees() {
      var t = sDate.value.split('-');
      return {
        couverts: sCouv.value, date: sDate.value, service: sService.value, heure: +sHeure.value,
        nom: iNom.value.trim(), telephone: iTel.value.trim(), email: iMail.value.trim(),
        occasion: sOcc.value, note: tNote.value.trim(),
        dateTexte: JOURS[jourDe(sDate.value)] + ' ' + (+t[2]) + ' ' + MOIS[+t[1] - 1]
      };
    }
    function majResume() {
      var g = sCouv.value === 'groupe';
      groupe.hidden = !g;
      envoyer.disabled = g;
      if (g) { resume.textContent = ''; return; }
      var d = donnees();
      var menu = d.service === 'soir' ? 'Menu Braise ou Quai · comptez 2 h 30 à table' : 'Déjeuner en 3 temps · comptez 1 h 45';
      resume.textContent = d.dateTexte + ' · ' + SERVICES[d.service].nom + ' · ' + hhmm(d.heure, 'h') + ' · ' + d.couverts + ' couvert' + (d.couverts > 1 ? 's' : '') + ' — ' + menu;
    }
    function maj() { remplirHeures(); ajusterTout(); majResume(); }

    remplirDates(); maj();
    [sCouv, sDate, sService, sHeure, sOcc].forEach(function (s) { s.addEventListener('change', maj); });
    window.addEventListener('resize', ajusterTout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajusterTout);
    /* À l'ouverture d'une liste, on recalcule : l'heure a pu passer. */
    setInterval(function () { if (document.activeElement !== sDate && document.activeElement !== sHeure) { remplirDates(); maj(); } }, 60000);

    var estEmail = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); };
    var estTel = function (v) { var c = v.replace(/[\s.\-()]/g, ''); return /^(\+?\d{10,15})$/.test(c); };
    function marquer(input, ok) { input.closest('.champ').classList.toggle('est-invalide', !ok); input.setAttribute('aria-invalid', String(!ok)); }
    [iNom, iTel, iMail].forEach(function (i) { i.addEventListener('input', function () { i.closest('.champ').classList.remove('est-invalide'); erreur.textContent = ''; }); });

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
        'BEGIN:VALARM', 'TRIGGER:-PT3H', 'ACTION:DISPLAY', 'DESCRIPTION:Maison Ambre ce soir', 'END:VALARM',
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
      var d = donnees();
      var ok = { nom: d.nom.length >= 2, tel: estTel(d.telephone), mail: estEmail(d.email) };
      marquer(iNom, ok.nom); marquer(iTel, ok.tel); marquer(iMail, ok.mail);
      if (!sHeure.value) { erreur.textContent = 'Plus aucun créneau ce jour-là : choisissez une autre date.'; return; }
      if (!ok.nom || !ok.tel || !ok.mail) {
        erreur.textContent = !ok.nom ? 'Il nous manque votre nom.' : !ok.tel ? 'Ce numéro de téléphone ne semble pas complet.' : 'Cette adresse email ne semble pas valide.';
        (!ok.nom ? iNom : !ok.tel ? iTel : iMail).focus();
        return;
      }
      var r = Object.assign({}, d, {
        ref: 'MA-' + Date.now().toString(36).slice(-4).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase(),
        creee: new Date().toISOString()
      });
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
      var conf = $('confirmation');
      $('c-ref').textContent = r.ref;
      $('c-nom').textContent = r.nom.split(' ')[0];
      var quand = r.dateTexte + ', au ' + SERVICES[r.service].nom + ', vers ' + hhmm(r.heure, 'h');
      $('c-texte').textContent = 'Votre demande pour ' + r.couverts + ' personne' + (r.couverts > 1 ? 's' : '') + ', ' + quand +
        ', est enregistrée. ' + (transmise
          ? 'La maison vous la confirme par SMS au ' + r.telephone + ' dans les deux heures.'
          : 'Démonstration : la demande reste dans votre navigateur. Envoyez-la par email pour qu’elle parvienne à la maison.');
      $('c-ics').href = ics(r);
      var corps = 'Bonjour,\n\nJe souhaite réserver une table :\n' +
        '— ' + r.couverts + ' personne(s)\n— ' + quand + '\n— au nom de ' + r.nom + '\n— téléphone : ' + r.telephone + '\n— email : ' + r.email +
        (r.occasion ? '\n— occasion : ' + sOcc.options[sOcc.selectedIndex].text : '') +
        (r.note ? '\n— précisions : ' + r.note : '') + '\n\nRéférence : ' + r.ref + '\n';
      $('c-mail').href = 'mailto:reservation@maison-ambre.fr?subject=' + encodeURIComponent('Réservation ' + r.ref + ' — ' + quand) + '&body=' + encodeURIComponent(corps);
      $('c-mail').firstChild.textContent = transmise ? 'Écrire à la maison' : 'Envoyer la demande par email ';
      var g = window.gsap;
      var montrer = function () {
        form.hidden = true; conf.hidden = false; conf.focus({ preventScroll: true });
        window.scrollTo({ top: conf.getBoundingClientRect().top + window.scrollY - window.innerHeight * .22, behavior: reduit ? 'auto' : 'smooth' });
        if (g && !reduit) g.from(conf.children, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .08 });
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      };
      if (g && !reduit) g.to(form, { opacity: 0, y: -30, duration: .5, ease: 'power2.in', onComplete: function () { g.set(form, { clearProps: 'all' }); montrer(); } });
      else montrer();
    }

    $('c-nouvelle').addEventListener('click', function () {
      $('confirmation').hidden = true; form.hidden = false; envoyer.disabled = false;
      remplirDates(); maj(); iNom.focus();
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  })();
})();
