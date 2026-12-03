/* =========================================================
   MJ AGENCY — Interactions
   ========================================================= */
(() => {
  'use strict';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------------- Scroll reveal ---------------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.reveal, .rs').forEach(el => io.observe(el));

  /* ---------------- Les chiffres ----------------
     Ils étaient à zéro dans le HTML et montaient en JavaScript à
     l'apparition. Deux défauts : un visiteur sans JavaScript, et tout
     moteur de recherche qui lit la page, y voyaient « 0 sites livrés » ;
     et un compteur qui défile est le réflexe le plus reconnaissable d'un
     site fait à la chaîne. Les valeurs sont maintenant écrites dans le
     HTML, et c'est l'apparition en fondu du bloc qui les amène. */

  /* ---------------- La barre au défilement ----------------
     Deux comportements sur le même écouteur : elle s'efface quand on
     descend, et elle passe en vert dès qu'on a quitté le haut de la
     page. Le vert n'arrive pas tout de suite — en haut, la barre doit
     se fondre dans le hero ; dès qu'un contenu passe dessous, elle doit
     au contraire s'en détacher.

     Un seul écouteur, passif, et rien d'autre qu'une classe : pas de
     mesure de mise en page dans le défilement, donc pas de saccade. */
  const nav = document.querySelector('.nav');
  let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (nav && !nav.classList.contains('open')) {
      const cache = (y > lastY && y > 400);
      nav.style.transform = cache ? 'translateY(-120%)' : 'translateY(0)';
      nav.classList.toggle('nav--descendu', y > 60);
      /* Un méga-menu laissé ouvert pendant que la barre s'efface se
         retrouve à flotter tout seul en haut de l'écran, rattaché à
         rien. On le referme avec elle. */
      if (cache) {
        nav.querySelectorAll('.nav__sous-b[aria-expanded="true"]')
           .forEach(b => b.setAttribute('aria-expanded', 'false'));
      }
    }
    lastY = y;
  }, { passive: true });

  /* ---------------- Le bandeau d'annonce ----------------
     Il arrive masqué et c'est le script qui l'ouvre, après avoir vérifié
     qu'on ne l'a pas déjà fermé. L'inverse — le peindre puis le retirer —
     ferait sauter toute la page d'un cran au chargement.

     Sa hauteur réelle est écrite dans --bandeau-h : la barre de
     navigation et le hero s'en servent pour se décaler. Mesurée plutôt
     que devinée, parce qu'elle change avec la largeur de l'écran. */
  (function bandeauAnnonce() {
    const b = document.getElementById('annonce');
    if (!b) return;
    const CLE = 'mj-annonce-fermee';

    let ferme = false;
    try { ferme = localStorage.getItem(CLE) === '1'; } catch (e) { /* navigation privée */ }
    if (ferme) return;

    b.hidden = false;

    const mesurer = () => {
      document.documentElement.style.setProperty('--bandeau-h', b.offsetHeight + 'px');
    };
    mesurer();
    addEventListener('resize', mesurer, { passive: true });

    const fermer = b.querySelector('.promo__x, .annonce__x');
    if (fermer) fermer.addEventListener('click', () => {
      b.hidden = true;
      document.documentElement.style.setProperty('--bandeau-h', '0px');
      try { localStorage.setItem(CLE, '1'); } catch (e) { /* tant pis */ }
    });

    /* ---- Le compte à rebours de l'offre ----

       La date de fin vient de l'attribut data-fin, lui-même écrit
       depuis OFFRE.fin dans contenu/chrome.js : une seule source.

       Deux règles tenues ici :

       — passé la date, on ne montre PAS « 00j 00h 00min ». La barre
         entière se referme et les badges de remise disparaissent de la
         page. Un compte à rebours à zéro annonce au visiteur que
         l'offre est finie ET que personne ne s'occupe du site ;

       — si la date est absente ou illisible, le compte à rebours reste
         caché et le reste de la barre s'affiche normalement. Une
         mauvaise valeur ne doit pas emporter l'annonce avec elle.

       Rafraîchi à la minute, pas à la seconde : des secondes qui
       défilent sur une offre qui dure un mois font gadget, et c'est un
       réveil par seconde pour rien sur la batterie. */
    (function compteARebours() {
      const cd = b.querySelector('[data-compte]');
      const brut = b.getAttribute('data-fin');
      if (!cd || !brut) return;

      const fin = Date.parse(brut);
      if (!Number.isFinite(fin)) return;

      const champs = {
        j: cd.querySelector('[data-cd-j]'),
        h: cd.querySelector('[data-cd-h]'),
        m: cd.querySelector('[data-cd-m]')
      };
      if (!champs.j || !champs.h || !champs.m) return;

      const expirer = () => {
        b.hidden = true;
        document.documentElement.style.setProperty('--bandeau-h', '0px');
        document.querySelectorAll('[data-remise]').forEach(e => e.remove());
      };

      const battre = () => {
        const reste = fin - Date.now();
        if (reste <= 0) { expirer(); return false; }
        const min = Math.floor(reste / 60000);
        champs.j.textContent = Math.floor(min / 1440);
        champs.h.textContent = Math.floor(min % 1440 / 60);
        champs.m.textContent = min % 60;
        return true;
      };

      /* Le compte à rebours du premier écran. Il lit la MÊME date que
         la barre du haut — celle-ci — plutôt que d'en recevoir une
         copie : deux sources, c'est deux dates différentes le jour où
         l'une change. Il n'existe que sur l'accueil ; ailleurs, seule
         la barre le porte. */
      const heros = document.querySelector('[data-compte-hero]');
      function battreHero(reste) {
        if (!heros) return;
        if (reste <= 0) { heros.hidden = true; return; }
        const min = Math.floor(reste / 60000);
        const j = Math.floor(min / 1440);
        const h = Math.floor(min % 1440 / 60);
        const m = min % 60;
        heros.innerHTML =
          '<b>' + j + '</b><span>j</span>' +
          '<b>' + h + '</b><span>h</span>' +
          '<b>' + m + '</b><span>min</span>' +
          '<span>restants</span>';
        heros.hidden = false;
      }

      if (!battre()) return;
      cd.hidden = false;
      mesurer();
      battreHero(fin - Date.now());
      const t = setInterval(() => {
        battreHero(fin - Date.now());
        if (!battre()) clearInterval(t);
      }, 60000);
    })();
  })();

  /* ---------------- Mobile menu ---------------- */
  const burger = document.querySelector('.nav__burger');
  const menu = document.querySelector('.mobile-menu');
  if (burger && menu) {
    burger.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      nav.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
      document.body.style.overflow = open ? 'hidden' : '';
    });
  }

  /* ---------------- Portfolio filters ---------------- */
  const filterBtns = document.querySelectorAll('.filters .tag');
  if (filterBtns.length) {
    filterBtns.forEach(btn => btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.getAttribute('data-filter');
      document.querySelectorAll('.grid-cards .card').forEach(card => {
        const show = f === 'all' || (card.getAttribute('data-cat') || '').includes(f);
        card.style.display = show ? '' : 'none';
      });
    }));
  }

  /* ---------------- Booking calendar ---------------- */
  (function calendar() {
    const cal = document.querySelector('[data-calendar]');
    if (!cal) return;

    const monthEl = cal.querySelector('.cal__month');
    const grid = cal.querySelector('.cal__grid');
    const slotsBox = document.querySelector('[data-slots]');
    const slotGrid = slotsBox ? slotsBox.querySelector('.slots__grid') : null;
    const sumDate = document.querySelector('[data-sum-date]');
    const sumTime = document.querySelector('[data-sum-time]');
    const fDate = document.querySelector('input[name="date"]');
    const fTime = document.querySelector('input[name="time"]');

    const DOW = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    const MONTHS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
                    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    const SLOTS = ['09:00', '10:30', '13:00', '14:30', '16:00', '17:30'];

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const view = new Date(today.getFullYear(), today.getMonth(), 1);
    let selected = null;

    function render() {
      monthEl.textContent = MONTHS[view.getMonth()] + ' ' + view.getFullYear();
      grid.innerHTML = '';

      DOW.forEach(d => {
        const el = document.createElement('div');
        el.className = 'cal__dow'; el.textContent = d;
        grid.appendChild(el);
      });

      let first = new Date(view.getFullYear(), view.getMonth(), 1).getDay();
      first = (first === 0) ? 6 : first - 1;              // semaine commençant lundi
      for (let i = 0; i < first; i++) {
        const el = document.createElement('div');
        el.className = 'cal__day empty';
        grid.appendChild(el);
      }

      const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      for (let d = 1; d <= days; d++) {
        const date = new Date(view.getFullYear(), view.getMonth(), d);
        const dow = date.getDay();
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'cal__day';
        cell.textContent = d;

        if (date < today || dow === 0 || dow === 6) {
          cell.classList.add('disabled');
          cell.disabled = true;
        } else {
          cell.classList.add('avail');
          cell.setAttribute('data-cursor', 'Choisir');
        }
        if (selected && date.getTime() === selected.getTime()) cell.classList.add('selected');

        cell.addEventListener('click', () => { selected = date; render(); buildSlots(date); });
        grid.appendChild(cell);
      }
    }

    function buildSlots(date) {
      if (!slotGrid) return;
      slotsBox.hidden = false;
      slotGrid.innerHTML = '';

      const label = date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
      if (sumDate) sumDate.textContent = label.charAt(0).toUpperCase() + label.slice(1);
      if (sumTime) sumTime.textContent = '—';
      if (fDate) fDate.value = date.toISOString().slice(0, 10);
      if (fTime) fTime.value = '';

      SLOTS.forEach((s, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'slot'; b.textContent = s;
        b.setAttribute('data-cursor', 'Réserver');
        if ((date.getDate() + i) % 5 === 0) { b.classList.add('disabled'); b.disabled = true; }
        b.addEventListener('click', () => {
          slotGrid.querySelectorAll('.slot').forEach(x => x.classList.remove('selected'));
          b.classList.add('selected');
          if (sumTime) sumTime.textContent = s;
          if (fTime) fTime.value = s;
        });
        slotGrid.appendChild(b);
      });
    }

    cal.querySelector('[data-prev]').addEventListener('click', () => {
      const min = new Date(today.getFullYear(), today.getMonth(), 1);
      if (view > min) { view.setMonth(view.getMonth() - 1); render(); }
    });
    cal.querySelector('[data-next]').addEventListener('click', () => {
      view.setMonth(view.getMonth() + 1); render();
    });

    render();
  })();

  /* =========================================================
     FORMULAIRE DE RÉSERVATION

     La demande part vers /api/contact — une fonction serverless du
     projet, qui la relaie à Resend. Aucune clé ne transite ici : c'est
     tout l'intérêt par rapport à un service appelé depuis le navigateur,
     où la clé est lisible dans le code source de la page.

     Cette route n'existe que sur le site déployé. Ouvert en fichier
     local, ou dans un aperçu qui bloque les requêtes sortantes, l'appel
     échoue — le repli propose alors d'écrire directement.
     ========================================================= */
  const POINT_ENVOI    = '/api/contact';
  const DESTINATAIRE   = 'mjagency.officiel@gmail.com';   // boîte qui reçoit, et repli mailto

  document.querySelectorAll('form[data-demo]').forEach(form => {

    /* Les pages services, villes et tarifs arrivent ici avec ?offre= ou
       ?ville= : le visiteur a déjà dit ce qui l'intéresse, lui redemander
       serait lui faire répéter. On ne sélectionne que si la valeur existe
       vraiment dans la liste, sinon le champ reste vide. */
    (function preremplir() {
      let q;
      try { q = new URLSearchParams(location.search); } catch (e) { return; }
      [['offre', 'offre'], ['ville', 'ville']].forEach(([param, champ]) => {
        const v = q.get(param);
        if (!v) return;
        const sel = form.querySelector(`select[name="${champ}"]`);
        if (!sel) return;
        const trouve = [...sel.options].find(o => o.value === v || o.textContent.trim() === v);
        if (trouve) sel.value = trouve.value || trouve.textContent.trim();
      });

      /* ?profil= vient du questionnaire de l'accueil. Il n'a pas de
         champ à lui — en créer un pour quatre mots serait un champ de
         plus à remplir. Il ouvre donc le message, et seulement s'il
         est vide : on n'écrase jamais ce que quelqu'un a déjà tapé. */
      const profils = {
        commerce:     'Je tiens un commerce de proximité.',
        artisan:      'Je suis artisan du bâtiment.',
        restaurant:   'Je tiens un restaurant ou un café.',
        independant:  'Je suis indépendant / en profession libérale.',
        autre:        ''
      };
      const p = q.get('profil');
      const phrase = p && Object.prototype.hasOwnProperty.call(profils, p) ? profils[p] : '';
      if (!phrase) return;
      const zone = form.querySelector('textarea[name="message"]');
      if (!zone || zone.value.trim()) return;
      const offre = q.get('offre');
      zone.value = phrase + (offre ? ' Le questionnaire m\u2019a orienté vers la formule ' + offre + '.' : '');
    })();

    const msg = form.querySelector('.form-msg');
    const btn = form.querySelector('button[type="submit"]');
    const btnTexte = btn ? btn.innerHTML : '';

    function afficher(texte, etat, html) {
      if (!msg) return;
      msg.classList.add('show');
      msg.classList.toggle('form-msg--erreur', etat === 'erreur');
      if (html) msg.innerHTML = html; else msg.textContent = texte;
    }

    function champs() {
      const val = n => (form.querySelector(`[name="${n}"]`) || {}).value || '';
      const date = document.querySelector('[data-sum-date]');
      const time = document.querySelector('[data-sum-time]');
      return {
        nom: val('name'), email: val('email'), societe: val('company'),
        telephone: val('telephone'), offre: val('offre'), ville: val('ville'),
        delai: val('delai'), budget: val('budget'), message: val('message'),
        date: date ? date.textContent : '', heure: time ? time.textContent : ''
      };
    }

    function corpsTexte(c) {
      return [
        `Nom : ${c.nom}`,
        `Email : ${c.email}`,
        c.telephone ? `Téléphone : ${c.telephone}` : null,
        c.societe ? `Société : ${c.societe}` : null,
        c.offre ? `Offre : ${c.offre}` : null,
        c.ville ? `Commune : ${c.ville}` : null,
        c.budget ? `Budget : ${c.budget}` : null,
        c.delai ? `Délai souhaité : ${c.delai}` : null,
        `Rendez-vous souhaité : ${c.date} à ${c.heure}`,
        '',
        'Projet :',
        c.message || '(non renseigné)'
      ].filter(Boolean).join('\n');
    }

    form.addEventListener('submit', async e => {
      e.preventDefault();

      // Piège à robots : rempli, c'est un automate.
      const piege = form.querySelector('[name="site"]');
      if (piege && piege.value) return;

      const c = champs();
      if (!c.heure || c.heure === '—') {
        afficher('Choisissez une date et un créneau avant de confirmer.', 'erreur');
        return;
      }

      const sujet = `Demande de rendez-vous — ${c.nom} (${c.date} ${c.heure})`;

      if (btn) { btn.disabled = true; btn.textContent = 'Envoi…'; }
      afficher('Envoi en cours…', 'info');

      try {
        const rep = await fetch(POINT_ENVOI, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            nom: c.nom, email: c.email, societe: c.societe,
            telephone: c.telephone, offre: c.offre, ville: c.ville, delai: c.delai,
            budget: c.budget, message: c.message,
            date: c.date, heure: c.heure,
            site: (piege && piege.value) || ''   // le piège est vérifié aussi côté serveur
          })
        });
        const data = await rep.json().catch(() => ({}));
        if (!rep.ok || !data.ok) {
          // Une réponse sans JSON exploitable veut presque toujours dire que
          // la route n'a pas été déployée : on le nomme, plutôt que de laisser
          // toutes les pannes se ressembler.
          const err = new Error(data.error || `HTTP ${rep.status}`);
          err.code = data.code || (rep.status === 404 ? 'ROUTE-ABSENTE' : 'HTTP-' + rep.status);
          throw err;
        }

        afficher(`Merci ${c.nom} — votre demande pour le ${c.date} à ${c.heure} est bien partie. Nous confirmons par email sous 24 h.`, 'ok');
        form.reset();
      } catch (err) {
        // On ne prétend jamais que c'est envoyé : on donne une porte de sortie,
        // avec la demande déjà rédigée pour que rien ne soit à ressaisir. Le
        // code sert à nommer la panne sans avoir à ouvrir les journaux.
        const lien = `mailto:${DESTINATAIRE}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corpsTexte(c))}`;
        const code = err.code || 'RESEAU';
        afficher(null, 'erreur',
          `L'envoi a échoué. <a href="${lien}">Envoyez-la depuis votre messagerie</a> ` +
          `— tout est déjà rempli — ou appelez le <a href="tel:+33611718368">06 11 71 83 68</a>. ` +
          `<small class="form-msg__ref">réf. ${code}</small>`);
        console.warn('Formulaire :', code, err);
      } finally {
        if (btn) { btn.disabled = false; btn.innerHTML = btnTexte; }
      }
    });
  });

  /* ----------------------------------------------------------------
     Demande d'accès à l'espace projet

     Le formulaire de rendez-vous exige un créneau choisi dans le
     calendrier ; celui-ci n'en a pas. Il lui faut donc son propre
     gestionnaire, et non une rustine dans l'autre.

     Il poste le même point d'entrée avec type:'acces'. En cas de panne,
     la même porte de sortie : un mailto déjà rédigé, pour que personne
     n'ait à ressaisir son SIRET.
     ---------------------------------------------------------------- */
  document.querySelectorAll('form[data-acces]').forEach(form => {
    const msg = form.querySelector('.form-msg');
    const btn = form.querySelector('button[type="submit"]');
    const btnTexte = btn ? btn.innerHTML : '';
    const val = n => ((form.querySelector('[name="' + n + '"]') || {}).value || '').trim();

    const dire = (texte, etat, html) => {
      if (!msg) return;
      msg.classList.add('show');
      msg.classList.toggle('form-msg--erreur', etat === 'erreur');
      if (html) msg.innerHTML = html; else msg.textContent = texte;
    };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const piege = form.querySelector('[name="site"]');
      if (piege && piege.value) return;

      const c = {
        nom: val('name'), societe: val('company'),
        siret: val('siret').replace(/[^0-9]/g, ''),
        email: val('email'), telephone: val('telephone'), message: val('message')
      };

      if (!c.nom)    { dire('Indiquez votre nom.', 'erreur'); return; }
      if (!c.societe){ dire('Indiquez le nom de votre entreprise.', 'erreur'); return; }
      if (c.siret.length !== 14) {
        dire('Le SIRET compte 14 chiffres — celui-ci en a ' + c.siret.length + '.', 'erreur');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email)) {
        dire('Vérifiez votre adresse email.', 'erreur'); return;
      }

      const sujet = 'Acces espace projet — ' + c.societe;
      const corps = [
        'Nom : ' + c.nom,
        'Société : ' + c.societe,
        'SIRET : ' + c.siret,
        'Email : ' + c.email,
        c.telephone ? 'Téléphone : ' + c.telephone : null,
        '', 'Message :', c.message || '(aucun)'
      ].filter(Boolean).join('\n');

      if (btn) { btn.disabled = true; btn.textContent = 'Envoi…'; }
      dire('Envoi en cours…', 'info');

      try {
        const rep = await fetch(POINT_ENVOI, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(Object.assign({ type: 'acces', site: '' }, c))
        });
        const data = await rep.json().catch(() => ({}));
        if (!rep.ok || !data.ok) {
          const err = new Error(data.error || 'HTTP ' + rep.status);
          err.code = data.code || (rep.status === 404 ? 'ROUTE-ABSENTE' : 'HTTP-' + rep.status);
          throw err;
        }
        dire('Demande reçue. Nous vérifions le SIRET et vous envoyons vos accès par email sous 24 h ouvrées.', 'ok');
        form.reset();
      } catch (err) {
        const lien = 'mailto:' + DESTINATAIRE
          + '?subject=' + encodeURIComponent(sujet)
          + '&body=' + encodeURIComponent(corps);
        const code = err.code || 'RESEAU';
        dire(null, 'erreur',
          "L'envoi a échoué. <a href=\"" + lien + "\">Envoyez-la depuis votre messagerie</a> "
          + '— tout est déjà rempli — ou appelez le <a href="tel:+33611718368">06 11 71 83 68</a>. '
          + '<small class="form-msg__ref">réf. ' + code + '</small>');
        console.warn('Accès espace projet :', code, err);
      } finally {
        if (btn) { btn.disabled = false; btn.innerHTML = btnTexte; }
      }
    });
  });

  /* ---------------- Hero intro ---------------- */
  function revealHero(scope) {
    (scope || document).querySelectorAll('.hero__title .line > span').forEach((el, i) => {
      el.style.transition = 'transform .95s var(--ease)';
      el.style.transitionDelay = (i * 0.09) + 's';
      requestAnimationFrame(() => { el.style.transform = 'translateY(0)'; });
    });
  }

  function closeMenu() {
    if (!menu || !menu.classList.contains('open')) return;
    menu.classList.remove('open');
    nav.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  /* ---------------- Navigation ----------------
     Two modes from one file: when several .page blocks are present
     (the single-file build) we swap them in place; otherwise we do a
     normal page load.                                              */
  const pageEls = document.querySelectorAll('.page');
  const isRouter = pageEls.length > 1;

  // Navigation nette, sans rideau : la charte demande des interactions
  // discrètes, et un effet de transition sur chaque clic n'en est pas une.
  function wipe(then) { then(); }

  if (isRouter) {
    const pages = {};
    pageEls.forEach(p => { pages[p.id.replace('page-', '')] = p; });
    let current = document.querySelector('.page.active').id.replace('page-', '');

    document.addEventListener('click', e => {
      const link = e.target.closest('[data-go]');
      if (!link) return;
      e.preventDefault();
      closeMenu();
      const name = link.getAttribute('data-go');
      if (name === current || !pages[name]) return;

      wipe(() => {
        pages[current].classList.remove('active');
        pages[name].classList.add('active');
        current = name;
        scrollTo(0, 0);
        document.querySelectorAll('.nav__links a[data-go]').forEach(a =>
          a.classList.toggle('active', a.getAttribute('data-go') === name));
        const page = pages[name];
        page.querySelectorAll('.reveal, .rs').forEach(el => { el.classList.remove('in'); io.observe(el); });
        revealHero(page);
      });
    });
  } else {
    document.querySelectorAll('a[href]').forEach(a => {
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http') ||
          href.startsWith('mailto') || href.startsWith('tel') || a.target === '_blank') return;
      a.addEventListener('click', e => {
        /* Un lien marqué data-devis n'emmène nulle part : il ouvre la
           fenêtre de devis, et son href n'est qu'un secours pour qui
           navigue sans JavaScript. Sans cette ligne, la transition
           ci-dessous prenait le clic la première — elle est attachée au
           lien lui-même, donc elle passe avant l'écouteur délégué posé
           sur le document — et emmenait le visiteur sur la page contact
           pendant que la fenêtre attendait son tour. */
        if (a.hasAttribute('data-devis')) return;
        if (reduced) return;
        e.preventDefault();
        wipe(() => { location.href = href; });
      });
    });
  }

  function boot() {
    const scope = isRouter ? document.querySelector('.page.active') : document;
    revealHero(scope);
  }

  /* =========================================================
     PARALLAXE DES VISUELS

     Les maquettes des cartes glissent légèrement pendant que la carte
     traverse l'écran. C'est la seule chose qui donne de la profondeur au
     téléphone, où il n'y a ni curseur à suivre ni survol : la page répond
     au geste au lieu de se contenter d'apparaître une fois.

     Volontairement discret — une dizaine de pixels. Sur un site, tout
     faire bouger revient à ne rien mettre en avant.

     La boucle ne tourne que lorsqu'un visuel est effectivement à l'écran,
     et jamais si le visiteur a demandé moins d'animations.
     ========================================================= */
  (function parallaxe() {
    if (reduced) return;

    /* Le navigateur sait-il lier une animation au défilement ? Alors il
       le fait seul, en CSS (voir « PARALLAXE DES VISUELS » dans
       style.css), et ce repli n'a aucune raison de tourner. */
    if (window.CSS && CSS.supports && CSS.supports('animation-timeline', 'view()')) return;

    const cibles = [...document.querySelectorAll(
      '.feature__viz--nav .nave, .feature__viz--board .board,'
      + '.card--large .fid, .membre__photo img, .coherence'
    )];
    if (!cibles.length) return;

    /* La version précédente appelait getBoundingClientRect() sur chaque
       visuel à chaque image : le navigateur devait donc recalculer la
       mise en page soixante fois par seconde, pour une information qui ne
       change qu'au redimensionnement. On mesure une fois, on range le
       centre de l'élément en coordonnées du document, et le décalage se
       déduit ensuite du seul scrollY. */
    const centres = new Map();
    function mesurer() {
      const y = scrollY;
      cibles.forEach(el => {
        const r = el.getBoundingClientRect();
        centres.set(el, r.top + y + r.height / 2);
      });
    }

    const vus = new Set();
    const io = new IntersectionObserver(entrees => {
      entrees.forEach(e => e.isIntersecting ? vus.add(e.target) : vus.delete(e.target));
      if (vus.size) mesurer();
      relancer();
    }, { rootMargin: '10% 0px' });
    cibles.forEach(c => io.observe(c));

    let recalc = null;
    addEventListener('resize', () => {
      clearTimeout(recalc);
      recalc = setTimeout(mesurer, 150);
    }, { passive: true });

    let enCours = false, dernier = -1;
    function relancer() {
      if (enCours || !vus.size) return;
      enCours = true;
      requestAnimationFrame(image);
    }
    function image() {
      if (!vus.size) { enCours = false; return; }
      const y = scrollY;
      /* Rien n'a bougé : on ne touche à aucun style. Sans ce garde-fou,
         la boucle réécrivait les mêmes transforms à l'arrêt. */
      if (y !== dernier) {
        dernier = y;
        const h = innerHeight, mi = y + h / 2;
        vus.forEach(el => {
          const porteur = el.closest('.reveal, .arrive');
          if (porteur && !porteur.classList.contains('in') && !porteur.classList.contains('vu')) return;
          const c = centres.get(el);
          if (c === undefined) return;
          const p = Math.max(-1, Math.min(1, (c - mi) / h * 2));
          el.style.transform = `translate3d(0, ${(p * 16).toFixed(2)}px, 0)`;
        });
      }
      requestAnimationFrame(image);
    }
  })();


  /* =========================================================
     RÉVÉLATION DES TITRES

     Le découpage se fait ici plutôt que dans les dix fichiers HTML : un
     seul endroit à maintenir, et les titres restent du texte simple dans
     la source — lisible par un robot d'indexation comme par un lecteur
     d'écran.

     On découpe sur les <br> déjà présents dans les titres : chaque ligne
     obtient son masque et son léger retard. Pas de mesure des lignes
     réelles, donc rien ne se casse au changement de largeur.
     ========================================================= */
  /* =========================================================
     OCTOBRE ROSE

     Posé par le script et non dans le HTML, pour deux raisons : la ligne
     n'a de sens qu'en octobre — écrite en dur, elle resterait au mois de
     mars — et elle se met ainsi sur toutes les pages sans toucher aux dix
     fichiers.

     Rien n'est affirmé qui ne soit vrai : on dit soutenir, on ne dit pas
     reverser. Un pourcentage annoncé est un engagement, pas un visuel.
     ========================================================= */
  (function octobreRose() {
    // À VÉRIFIER avant la mise en ligne, et à remplacer par le lien de
    // l'association que vous choisissez de mettre en avant.
    const LIEN = 'https://www.cancerdusein.org/';

    const d = new Date();
    if (d.getMonth() !== 9) return;              // 9 = octobre
    const CLE = 'mj-octobre-' + d.getFullYear(); // le bandeau revient chaque année

    let vu = null;
    try { vu = localStorage.getItem(CLE); } catch { /* navigation privée */ }

    const RUBAN = `
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor"
           stroke-width="3" stroke-linecap="round" aria-hidden="true">
        <path d="M21 30c-3-6-5-8.9-5-11 0-4-5-4.6-5-9.3A5 5 0 0 1 16 5"/>
        <path d="M11 30c3-6 5-8.9 5-11 0-4 5-4.6 5-9.3A5 5 0 0 0 16 5"/>
      </svg>`;

    /* La mention du pied de page, elle, ne se ferme pas : c'est elle qui
       porte le soutien une fois le bandeau écarté. */
    const pied = document.querySelector('.footer__bottom');
    if (pied) {
      const l = document.createElement('div');
      l.className = 'oct-pied';
      l.innerHTML = RUBAN +
        '<span>Octobre Rose — <a href="' + LIEN + '" target="_blank" rel="noopener">soutenir la recherche</a></span>';
      pied.appendChild(l);
    }

    document.documentElement.setAttribute('data-octobre', '');
    if (vu) return;                              // bandeau déjà écarté cette année

    const b = document.createElement('div');
    b.className = 'oct';
    b.setAttribute('role', 'region');
    b.setAttribute('aria-label', 'Octobre Rose');
    b.innerHTML = RUBAN.replace('<svg ', '<svg class="oct__ruban" ') +
      '<p class="oct__txt">Octobre Rose — nous soutenons la lutte contre le cancer du sein. ' +
      '<a href="' + LIEN + '" target="_blank" rel="noopener">En savoir plus</a></p>' +
      '<button type="button" class="oct__fermer" aria-label="Masquer le bandeau Octobre Rose">\u2715</button>';
    document.body.insertBefore(b, document.body.firstChild);

    /* La hauteur est mesurée, pas devinée : la phrase passe sur deux lignes
       sous 620 px, et une valeur en dur ferait passer le titre du hero sous
       la barre de navigation. */
    // Hauteur exacte, pas arrondie : arrondie au pixel supérieur, la barre
    // descendait un pixel trop bas et laissait voir la page par-dessous.
    const poser = () => document.documentElement.style
      .setProperty('--bandeau-h', b.getBoundingClientRect().height.toFixed(2) + 'px');
    poser();
    let t = null;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(poser, 150); }, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(poser);

    b.querySelector('.oct__fermer').addEventListener('click', () => {
      b.remove();
      document.documentElement.style.setProperty('--bandeau-h', '0px');
      try { localStorage.setItem(CLE, '1'); } catch {}
    });
  })();

  /* ---------------- Bandeau d'avis ----------------
     On duplique la liste pour que le raccord soit invisible, et on mesure
     la largeur réelle d'un exemplaire plus une gouttière : c'est de cette
     distance exacte que la piste doit glisser. Un pourcentage serait faux
     d'une demi-gouttière et le raccord sauterait à chaque tour.

     La durée se déduit de la distance, pas l'inverse : ajouter un avis
     allonge le bandeau sans accélérer la lecture. */
  (function ruban() {
    const boite = document.querySelector('[data-ruban]');
    if (!boite) return;
    const defile = boite.querySelector('.ruban__defile');
    const piste  = boite.querySelector('.ruban__piste');
    if (!defile || !piste || !piste.children.length) return;

    const VITESSE = 55;                      // pixels par seconde

    if (reduced) {
      // Pas de duplication : on lirait deux fois les mêmes avis, et le
      // doublon serait annoncé aux lecteurs d'écran.
      defile.style.animation = 'none';
      return;
    }

    const copie = piste.cloneNode(true);
    copie.setAttribute('aria-hidden', 'true');
    // Le doublon n'est là que pour l'œil : il ne doit pas être atteignable
    // au clavier, sinon la tabulation traverse deux fois les mêmes liens.
    copie.querySelectorAll('a, button').forEach(n => n.setAttribute('tabindex', '-1'));
    defile.appendChild(copie);

    function mesurer() {
      const gouttiere = parseFloat(getComputedStyle(defile).columnGap) || 0;
      const d = piste.getBoundingClientRect().width + gouttiere;
      if (!d) return;
      defile.style.setProperty('--decalage', d.toFixed(2) + 'px');
      defile.style.setProperty('--duree', (d / VITESSE).toFixed(2) + 's');
    }
    mesurer();

    // Les largeurs bougent au redimensionnement et quand la police système
    // remplace celle du rendu initial : on remesure dans les deux cas.
    let t = null;
    addEventListener('resize', () => { clearTimeout(t); t = setTimeout(mesurer, 150); }, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(mesurer);
  })();

  (function revelerTitres() {
    // Les intertitres des pages légales restent des intertitres.
    const titres = [...document.querySelectorAll('.h2')]
      .filter(h => !h.closest('.legal'));

    titres.forEach(h => {
      if (h.dataset.masque) return;
      const lignes = h.innerHTML.split(/<br\s*\/?>/i).map(t => t.trim()).filter(Boolean);
      h.innerHTML = lignes
        .map(t => `<span class="masque"><span>${t}</span></span>`)
        .join('');
      h.dataset.masque = '1';
    });

    /* Un titre n'est pas toujours dans un conteneur observé (.reveal) :
       on l'observe alors pour lui-même, sinon il resterait masqué. */
    const orphelins = titres.filter(h => !h.closest('.reveal, .rs'));
    const io = new IntersectionObserver(entrees => entrees.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.querySelectorAll('.masque').forEach(m => m.classList.add('vu'));
      io.unobserve(e.target);
    }), { threshold: 0.2 });
    orphelins.forEach(h => io.observe(h));

    /* Le titre du hero se découvre au chargement, pas au défilement : il
       est déjà à l'écran. Un souffle de retard laisse la page se poser. */
    const hero = document.querySelector('.hero__title');
    if (hero) {
      if (reduced) hero.classList.add('vu');
      else requestAnimationFrame(() => setTimeout(() => hero.classList.add('vu'), 120));
    }
  })();


  /* =========================================================
     ARRIVÉE À L'UNITÉ

     Les listes longues étaient révélées d'un bloc : sur téléphone, la
     moitié de leurs éléments s'animait hors écran et le visiteur ne voyait
     jamais rien arriver. Chacun est désormais observé pour lui-même.

     Le décalage vient de la position réelle dans la liste, pas d'un
     compteur global : deux éléments qui entrent ensemble se suivent, un
     élément isolé n'attend pas.
     ========================================================= */
  (function arriveesUnitaires() {
    const SELECTEURS = [
      '.work-item', '.faq__item', '.step', '.stat',
      '.membre', '.cap', '.coh', '.grid-cards .card',
    ].join(', ');

    const elements = [...document.querySelectorAll(SELECTEURS)]
      // Un élément déjà pris en charge par un conteneur .rs garderait deux
      // animations concurrentes.
      .filter(e => !e.parentElement.classList.contains('rs'));

    if (!elements.length || reduced) return;
    elements.forEach(e => e.classList.add('arrive'));

    const io = new IntersectionObserver(entrees => {
      entrees.filter(e => e.isIntersecting).forEach(e => {
        const freres = [...e.target.parentElement.children];
        const rang = freres.indexOf(e.target);
        e.target.style.transitionDelay = Math.min(rang % 4, 3) * 0.07 + 's';
        e.target.classList.add('vu');
        io.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    elements.forEach(e => io.observe(e));
  })();

  /* =========================================================
     CONSENTEMENT ET AUDIT OFFERT

     Deux fenêtres, et un ordre : le bandeau d'abord, la proposition
     d'audit ensuite. Les afficher ensemble, c'est deux couches par-dessus
     la page dès l'arrivée — personne ne lit ni l'une ni l'autre.

     Ce que le site garde dans le navigateur, et rien d'autre :
       mj-cookies  oui | non — le choix fait dans le bandeau
       mj-audit    1 — la fenêtre d'audit a été vue, elle ne revient pas

     En cas de refus, le second n'est jamais écrit : la fenêtre d'audit ne
     s'ouvre pas du tout. C'est la seule façon honnête de tenir un refus
     sans avoir à mémoriser quelque chose pour s'en souvenir.
     ========================================================= */
  (function consentement() {
    const CLE_C = 'mj-cookies';
    const CLE_A = 'mj-audit';

    const lire = c => { try { return localStorage.getItem(c); } catch { return null; } };
    const ecrire = (c, v) => { try { localStorage.setItem(c, v); } catch { /* navigation privée */ } };

    const noeud = (balise, classe, html) => {
      const n = document.createElement(balise);
      if (classe) n.className = classe;
      if (html) n.innerHTML = html;
      return n;
    };

    /* Le cookie est dessiné, pas écrit en emoji : un emoji change de dessin
       à chaque système et n'a pas la couleur de la marque. Une pépite reprend
       le bleu du logo — c'est ce qui le rattache au studio. */
    const COOKIE = `
      <svg class="bandeau__cookie" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="13" fill="#F3E3C6" stroke="#D8B887" stroke-width="1.4"/>
        <circle cx="11.4" cy="11.8" r="2.1" fill="#7A4A21"/>
        <circle cx="20.3" cy="11.1" r="1.6" fill="#7A4A21"/>
        <circle cx="17.1" cy="18.6" r="2.3" fill="var(--blue)"/>
        <circle cx="10.9" cy="20.8" r="1.5" fill="#7A4A21"/>
        <circle cx="23"   cy="18.2" r="1.3" fill="#7A4A21"/>
      </svg>`;

    /* ---------------- Le bandeau ---------------- */
    function bandeau(apres) {
      // Second argument : le visiteur vient-il de répondre, ou avait-il déjà
      // répondu lors d'une visite précédente ? Le délai d'ouverture en dépend.
      if (lire(CLE_C)) { apres(lire(CLE_C), false); return; }

      const b = noeud('div', 'bandeau', `
        <div class="bandeau__tete">
          ${COOKIE}
          <span class="bandeau__marque"><i></i> MJ&nbsp;Agency <em>· Cookies</em></span>
        </div>
        <p class="bandeau__t">Aucune publicité, aucun traceur. Nous gardons seulement
        en mémoire votre choix et, si vous acceptez, le fait de vous avoir déjà proposé
        notre audit offert. <a href="confidentialite.html">Politique de confidentialité</a></p>
        <div class="bandeau__actions">
          <button type="button" class="bandeau__btn bandeau__btn--non">Refuser</button>
          <button type="button" class="bandeau__btn bandeau__btn--ok">Accepter</button>
        </div>`);
      b.setAttribute('role', 'region');
      b.setAttribute('aria-label', 'Cookies');
      document.body.appendChild(b);

      b.classList.add('montre');
      requestAnimationFrame(() => b.classList.add('vu'));

      const repondre = v => {
        ecrire(CLE_C, v);
        b.classList.remove('vu');
        setTimeout(() => b.remove(), reduced ? 0 : 400);
        apres(v, true);
      };
      b.querySelector('.bandeau__btn--ok').addEventListener('click', () => repondre('oui'));
      b.querySelector('.bandeau__btn--non').addEventListener('click', () => repondre('non'));
    }

    /* ---------------- La fenêtre d'audit ---------------- */
    /* `force` vaut vrai quand le visiteur a CLIQUÉ sur « Audit gratuit ».
       La mémoire du « déjà vu » n'a alors plus à s'appliquer : elle sert
       à ne pas imposer deux fois la même fenêtre, pas à refuser une
       demande explicite. La page légale, elle, reste protégée dans tous
       les cas — on n'y colle pas une offre par-dessus. */
    function audit(force) {
      if (document.querySelector('.legal')) return;
      if (!force && lire(CLE_A)) return;

      const p = noeud('div', 'pop', `
        <div class="pop__boite" role="dialog" aria-modal="true" aria-labelledby="pop-t">
          <button type="button" class="pop__fermer" aria-label="Fermer">✕</button>
          <span class="pop__marque"><i></i> MJ&nbsp;Agency <em>· Offert</em></span>
          <h2 class="pop__t" id="pop-t">Votre site relu en 5&nbsp;points. Offert.</h2>
          <p class="pop__d">Laissez-nous son adresse. Nous le passons en revue et
          vous envoyons nos observations sous 48&nbsp;h. Sans engagement, et sans suite
          commerciale si vous n'en voulez pas.</p>
          <ol class="pop__pts">
            <li><b>1</b> La vitesse de chargement, sur téléphone comme sur ordinateur</li>
            <li><b>2</b> Le rendu et le confort de lecture sur mobile</li>
            <li><b>3</b> Le référencement local, ce que Google comprend de vous</li>
            <li><b>4</b> La clarté de l'offre dès le premier écran</li>
            <li><b>5</b> Ce qui retient vos visiteurs de vous contacter</li>
          </ol>
          <form class="pop__form" novalidate>
            <div class="field">
              <input type="email" id="pop-email" name="email" placeholder=" " autocomplete="email" required>
              <label for="pop-email">Votre email</label>
            </div>
            <div class="field">
              <input type="text" id="pop-lien" name="lien" placeholder=" " inputmode="url" autocomplete="url" required>
              <label for="pop-lien">L'adresse de votre site</label>
            </div>
            <input type="text" name="site" tabindex="-1" autocomplete="off" aria-hidden="true"
                   style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">
            <div class="form-msg" role="status"></div>
            <button type="submit" class="btn btn--glow">Recevoir mon audit <span class="arw" aria-hidden="true">↗</span></button>
            <p class="pop__note">Votre email et l'adresse de votre site ne servent qu'à
            réaliser et vous envoyer cet audit. Aucune inscription à une liste de diffusion.
            <a href="confidentialite.html">Politique de confidentialité</a></p>
          </form>
        </div>`);
      document.body.appendChild(p);

      const boite = p.querySelector('.pop__boite');
      const form  = p.querySelector('form');
      const msg   = p.querySelector('.form-msg');
      const btn   = p.querySelector('button[type="submit"]');
      const btnHtml = btn.innerHTML;
      let ouverte = false;
      let avant = null;

      function ouvrir() {
        avant = document.activeElement;
        p.classList.add('montre');
        requestAnimationFrame(() => p.classList.add('vu'));
        document.body.style.overflow = 'hidden';
        ouverte = true;
        p.querySelector('#pop-email').focus({ preventScroll: true });
      }

      function fermer() {
        if (!ouverte) return;
        ouverte = false;
        ecrire(CLE_A, '1');            // vue une fois, elle ne revient plus
        p.classList.remove('vu');
        document.body.style.overflow = '';
        setTimeout(() => p.remove(), reduced ? 0 : 350);
        if (avant && avant.focus) avant.focus({ preventScroll: true });
      }

      p.querySelector('.pop__fermer').addEventListener('click', fermer);
      p.addEventListener('click', e => { if (e.target === p) fermer(); });

      // Échap ferme, et Tab reste enfermé dans la fenêtre : sans cela le
      // focus part derrière le voile, sur une page qu'on ne peut plus voir.
      p.addEventListener('keydown', e => {
        if (e.key === 'Escape') { fermer(); return; }
        if (e.key !== 'Tab') return;
        const f = [...boite.querySelectorAll('button, input:not([tabindex="-1"]), a[href]')]
          .filter(n => n.offsetParent !== null);
        if (!f.length) return;
        const premier = f[0], dernier = f[f.length - 1];
        if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier.focus(); }
        else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
      });

      function dire(texte, erreur, html) {
        msg.classList.add('show');
        msg.classList.toggle('form-msg--erreur', Boolean(erreur));
        if (html) msg.innerHTML = html; else msg.textContent = texte;
      }

      /* « monsite.fr » est une réponse parfaitement normale à « l'adresse de
         votre site ». On complète le schéma nous-mêmes plutôt que de renvoyer
         le visiteur à sa copie pour un détail de syntaxe. */
      function normalise(v) {
        const t = v.trim().replace(/\s+/g, '');
        if (!t) return '';
        const avecSchema = /^https?:\/\//i.test(t) ? t : 'https://' + t;
        try {
          const u = new URL(avecSchema);
          if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(u.hostname)) return '';
          return u.href;
        } catch { return ''; }
      }

      form.addEventListener('submit', async e => {
        e.preventDefault();
        if (form.querySelector('[name="site"]').value) return;   // automate

        const email = form.querySelector('[name="email"]').value.trim();
        const champLien = form.querySelector('[name="lien"]');
        const lien = normalise(champLien.value);

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
          dire('Vérifiez votre adresse email.', true);
          form.querySelector('[name="email"]').focus();
          return;
        }
        if (!lien) {
          dire("Indiquez l'adresse de votre site, par exemple monsite.fr.", true);
          champLien.focus();
          return;
        }
        champLien.value = lien;

        btn.disabled = true;
        btn.textContent = 'Envoi…';
        dire('Envoi en cours…', false);

        try {
          const rep = await fetch(POINT_ENVOI, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ type: 'audit', email, lien, site: '' })
          });
          const data = await rep.json().catch(() => ({}));
          if (!rep.ok || !data.ok) {
            const err = new Error(data.error || `HTTP ${rep.status}`);
            err.code = data.code || (rep.status === 404 ? 'ROUTE-ABSENTE' : 'HTTP-' + rep.status);
            throw err;
          }
          ecrire(CLE_A, '1');
          form.innerHTML = '<p class="pop__d" role="status">C\'est noté&nbsp;! Nous regardons ' +
            'votre site et vous écrivons sous 48&nbsp;h à cette adresse.</p>';
          setTimeout(fermer, 3600);
        } catch (err) {
          const corps = `Bonjour,\n\nJe souhaite l'audit offert en 5 points.\n\n` +
            `Email : ${email}\nSite : ${lien}\n`;
          const mailto = `mailto:${DESTINATAIRE}?subject=${encodeURIComponent('Audit offert — ' + lien)}` +
            `&body=${encodeURIComponent(corps)}`;
          dire(null, true,
            `L'envoi a échoué. <a href="${mailto}">Envoyez-le depuis votre messagerie</a> ` +
            `— tout est déjà rempli. <small class="form-msg__ref">réf. ${err.code || 'RESEAU'}</small>`);
          console.warn('Audit :', err.code || 'RESEAU', err);
        } finally {
          btn.disabled = false;
          btn.innerHTML = btnHtml;
        }
      });

      return ouvrir;
    }

    /* ---------------- La fenêtre de devis ----------------

       LA PORTE UNIQUE.

       L'accueil proposait trois actions sous deux vocabulaires : « audit
       gratuit », qui ouvrait une fenêtre ; « demander un devis », qui
       changeait de page ; « profiter de l'offre », qui en changeait
       aussi. Un visiteur décidé devait choisir entre trois portes, et
       deux sur trois l'éloignaient de l'endroit où il s'était décidé.

       Il n'y en a plus qu'une, et elle s'ouvre sur place : cette
       fenêtre. Tous les boutons d'action du site y mènent, avec les
       mêmes mots.

       TROIS CHAMPS, PAS UN DE PLUS. Le nom, de quoi répondre, et de
       quoi rappeler — le téléphone est facultatif mais c'est lui que
       les commerçants laissent le plus volontiers. La formule est
       cochée d'avance quand on vient d'une carte de prix : on ne
       redemande pas ce que le visiteur vient de dire en cliquant.

       L'audit garde sa propre fenêtre, ouverte par sa propre section
       (la barre où l'on tape l'adresse de son site). C'est une autre
       demande, pour un autre public : ceux qui ont déjà un site. */
    const FORMULES = ['Essentiel', 'Vitrine', 'Boutique', 'Abonnement'];

    function devis(formule, sujet) {
      /* Une seule fenêtre à la fois : un double clic n'en empile pas deux. */
      if (document.querySelector('.pop--devis')) return null;

      /* Le numéro n'est pas réécrit ici : on le lit dans la page, où il
         figure déjà. Un numéro recopié dans un script est un numéro
         qu'on oublie de changer le jour où il change. */
      const lienTel = document.querySelector('a[href^="tel:"]');
      const telHref = lienTel ? lienTel.getAttribute('href') : '';
      const telAff  = lienTel ? (lienTel.textContent.match(/[\d ][\d .]{8,}/) || [''])[0].trim() : '';

      const choix = FORMULES.concat('Je ne sais pas encore').map((n, i) => `
              <label class="dev__c"><input type="radio" name="offre" value="${n}"${
                (formule ? n === formule : i === FORMULES.length) ? ' checked' : ''}><span>${n}</span></label>`).join('');

      const p = noeud('div', 'pop pop--devis', `
        <div class="pop__boite" role="dialog" aria-modal="true" aria-labelledby="dev-t">
          <button type="button" class="pop__fermer" aria-label="Fermer">✕</button>
          <span class="pop__marque"><i></i> MJ&nbsp;Agency <em>· Devis gratuit</em></span>
          <h2 class="pop__t" id="dev-t">Votre devis, écrit et gratuit.</h2>
          <p class="pop__d">Laissez-nous de quoi vous joindre. Vous avez une réponse sous
          24&nbsp;h, et un prix ferme avant de commencer.</p>
          <form class="pop__form" novalidate>
            <div class="field">
              <input type="text" id="dev-nom" name="nom" placeholder=" " autocomplete="name" required>
              <label for="dev-nom">Votre nom</label>
            </div>
            <div class="field">
              <input type="tel" id="dev-tel" name="telephone" placeholder=" " autocomplete="tel" inputmode="tel">
              <label for="dev-tel">Votre téléphone, si vous préférez un appel</label>
            </div>
            <div class="field">
              <input type="email" id="dev-email" name="email" placeholder=" " autocomplete="email" required>
              <label for="dev-email">Votre email</label>
            </div>
            <fieldset class="dev__f">
              <legend>Ce qui vous intéresse</legend>
              <div class="dev__l">${choix}
              </div>
            </fieldset>
            <input type="text" name="site" tabindex="-1" autocomplete="off" aria-hidden="true"
                   style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">
            <div class="form-msg" role="status"></div>
            <button type="submit" class="btn btn--glow">Recevoir mon devis</button>
            <p class="pop__note">Vos coordonnées ne servent qu'à vous répondre. Aucune
            inscription à une liste de diffusion.
            <a href="/confidentialite">Politique de confidentialité</a></p>
          </form>
        </div>`);
      document.body.appendChild(p);

      const boite = p.querySelector('.pop__boite');
      const form  = p.querySelector('form');
      const msg   = p.querySelector('.form-msg');
      const btn   = p.querySelector('button[type="submit"]');
      const btnHtml = btn.innerHTML;
      let ouverte = false;
      let avant = null;

      function ouvrir() {
        avant = document.activeElement;
        p.classList.add('montre');
        requestAnimationFrame(() => p.classList.add('vu'));
        document.body.style.overflow = 'hidden';
        ouverte = true;
        p.querySelector('#dev-nom').focus({ preventScroll: true });
        document.addEventListener('keydown', echapPartout);
      }
      /* ÉCHAP DOIT FERMER MÊME QUAND LE FOCUS EST SORTI DE LA BOÎTE.

         L'écouteur de la boîte ne suffit pas. Pendant l'envoi le bouton
         est désactivé, et un bouton désactivé perd le focus : il part
         sur <body>. Si l'envoi échoue, le visiteur se retrouve devant
         un message d'erreur, appuie sur Échap — et rien ne se passe,
         parce que la touche n'est plus frappée DANS la fenêtre. Relevé
         par le test de parcours, sur le cas d'échec précisément.

         On écoute donc aussi le document, le temps que la fenêtre est
         ouverte, et le bouton reprend le focus après une erreur. */
      function echapPartout(e) { if (e.key === 'Escape') fermer(); }
      function fermer() {
        if (!ouverte) return;
        ouverte = false;
        document.removeEventListener('keydown', echapPartout);
        p.classList.remove('vu');
        document.body.style.overflow = '';
        setTimeout(() => p.remove(), reduced ? 0 : 350);
        if (avant && avant.focus) avant.focus({ preventScroll: true });
      }

      p.querySelector('.pop__fermer').addEventListener('click', fermer);
      p.addEventListener('click', e => { if (e.target === p) fermer(); });
      p.addEventListener('keydown', e => {
        if (e.key !== 'Tab') return;
        const f = [...boite.querySelectorAll('button, input:not([tabindex="-1"]), a[href]')]
          .filter(n => n.offsetParent !== null);
        if (!f.length) return;
        const premier = f[0], dernier = f[f.length - 1];
        if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier.focus(); }
        else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
      });

      function dire(texte, erreur, html) {
        msg.classList.add('show');
        msg.classList.toggle('form-msg--erreur', Boolean(erreur));
        if (html) msg.innerHTML = html; else msg.textContent = texte;
      }

      form.addEventListener('submit', async e => {
        e.preventDefault();
        if (form.querySelector('[name="site"]').value) return;   // automate

        const nom   = form.querySelector('[name="nom"]').value.trim();
        const email = form.querySelector('[name="email"]').value.trim();
        const telephone = form.querySelector('[name="telephone"]').value.trim();
        const coche = form.querySelector('[name="offre"]:checked');
        const offre = coche ? coche.value : '';

        if (!nom) { dire('Indiquez votre nom.', true); form.querySelector('[name="nom"]').focus(); return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
          dire('Vérifiez votre adresse email.', true);
          form.querySelector('[name="email"]').focus();
          return;
        }

        btn.disabled = true;
        btn.textContent = 'Envoi…';
        dire('Envoi en cours…', false);

        try {
          const rep = await fetch(POINT_ENVOI, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            /* Le message dit d'où la demande est partie : la page, et
               le sujet du bouton s'il en portait un (une commune, un
               service, un outil). C'est ce qui évite de rappeler
               quelqu'un en lui demandant de quoi il voulait parler. */
            body: JSON.stringify({ type: 'devis', nom, email, telephone, offre, site: '',
              message: ['Page : ' + location.pathname, sujet ? 'À propos de : ' + sujet : '']
                .filter(Boolean).join('\n') })
          });
          const data = await rep.json().catch(() => ({}));
          if (!rep.ok || !data.ok) {
            const err = new Error(data.error || `HTTP ${rep.status}`);
            err.code = data.code || (rep.status === 404 ? 'ROUTE-ABSENTE' : 'HTTP-' + rep.status);
            throw err;
          }
          form.innerHTML = '<p class="pop__d" role="status">C\'est noté. Nous vous répondons ' +
            'sous 24&nbsp;h' + (telephone ? ', par téléphone ou par écrit.' : ', à cette adresse.') + '</p>';
          setTimeout(fermer, 3600);
        } catch (err) {
          /* L'ENVOI PEUT ÉCHOUER, ET LE VISITEUR NE DOIT PAS REPARTIR LES
             MAINS VIDES. Il vient de se décider : on lui donne deux
             façons de finir quand même, le téléphone d'abord parce que
             c'est la plus courte, puis sa messagerie, déjà remplie. */
          const corps = `Bonjour,\n\nJe souhaite un devis.\n\nNom : ${nom}\n` +
            (telephone ? `Téléphone : ${telephone}\n` : '') + `Email : ${email}\n` +
            (offre ? `Formule : ${offre}\n` : '');
          const mailto = `mailto:${DESTINATAIRE}?subject=${encodeURIComponent('Demande de devis — ' + nom)}` +
            `&body=${encodeURIComponent(corps)}`;
          dire(null, true,
            `L'envoi a échoué. ` +
            (telHref ? `Appelez-nous au <a href="${telHref}">${telAff || 'téléphone'}</a>, ou ` : '') +
            `<a href="${mailto}">${telHref ? 'envoyez' : 'Envoyez'}-le depuis votre messagerie</a>, ` +
            `tout est déjà rempli. <small class="form-msg__ref">réf. ${err.code || 'RESEAU'}</small>`);
          console.warn('Devis :', err.code || 'RESEAU', err);
        } finally {
          btn.disabled = false;
          btn.innerHTML = btnHtml;
          /* Après une erreur le formulaire est toujours là : on rend le
             focus au bouton, d'où il est parti. Après un succès le
             formulaire a été remplacé et le bouton n'est plus dans la
             page — contains() évite de focaliser un nœud détaché. */
          if (ouverte && p.contains(btn)) btn.focus({ preventScroll: true });
        }
      });

      return ouvrir;
    }

    /* Tout élément marqué data-devis ouvre la fenêtre. Si l'attribut
       porte un nom de formule (data-devis="Vitrine"), elle est cochée
       d'avance. Les cartes de prix gardent leur lien vers la page
       contact : sans JavaScript, le bouton mène toujours quelque part. */
    document.addEventListener('click', ev => {
      const b = ev.target.closest('[data-devis]');
      if (!b) return;
      const f = b.getAttribute('data-devis');
      const ouvrir = devis(FORMULES.includes(f) ? f : '', b.getAttribute('data-sujet') || '');
      if (!ouvrir) return;
      ev.preventDefault();
      ouvrir();
    });

    /* Le bandeau répond, puis la fenêtre s'ouvre — tout de suite si le
       visiteur vient de cliquer « Accepter », après un temps de lecture s'il
       avait déjà répondu lors d'une visite précédente. */
    bandeau((choix, vientDeRepondre) => {
      if (choix !== 'oui') return;
      const ouvrir = audit();
      if (!ouvrir) return;
      // 900 ms laisse le bandeau finir de s'effacer (400 ms) avant que la
      // fenêtre n'arrive ; 4,5 s laissent le temps de commencer à lire.
      setTimeout(ouvrir, vientDeRepondre ? 900 : 4500);
    });

    /* Tout élément marqué data-audit ouvre la même fenêtre : le bouton de
       la barre, celui du bandeau d'annonce, ceux semés dans la page et
       celui du menu mobile. Un seul écouteur délégué sur le document,
       plutôt qu'un par bouton — les boutons de l'accueil n'existent pas
       encore au moment où ce script s'exécute. */
    document.addEventListener('click', ev => {
      const b = ev.target.closest('[data-audit]');
      if (!b) return;
      ev.preventDefault();
      const ouvrir = audit(true);
      if (ouvrir) ouvrir();
    });

    /* La barre d'audit du premier écran ouvre la même fenêtre, mais en
       y recopiant ce qui vient d'être tapé : sans ça on demanderait
       deux fois la même adresse, à dix secondes d'intervalle. Le focus
       part alors sur l'email, le seul champ qui reste à remplir. */
    document.addEventListener('submit', ev => {
      const f = ev.target.closest('form[data-audit-bar]');
      if (!f) return;
      ev.preventDefault();
      const saisie = (f.querySelector('.rech__q') || {}).value || '';
      const ouvrir = audit(true);
      if (!ouvrir) return;
      ouvrir();
      const lien = document.getElementById('pop-lien');
      if (lien && saisie.trim()) {
        lien.value = saisie.trim();
        const email = document.getElementById('pop-email');
        if (email) email.focus({ preventScroll: true });
      }
    });
  })();

  /* =========================================================
     LES PAQUETS DE CARTES

     Trois cartes par paquet ; data-pos dit où chacune se trouve :
     0 devant, 1 à droite, 2 à gauche. Un battement ne fait que changer
     ces trois chiffres — tout le mouvement est dans la feuille de
     style, en transform. Le script ne touche à aucune dimension.

     Le sens : devant → gauche, droite → devant, gauche → droite. Celle
     qui traverse de gauche à droite le fait derrière les deux autres.

     QUAND ÇA NE BOUGE PAS
     — si le visiteur a demandé moins de mouvement : jamais. Le paquet
       reste posé, l'étiquette de la première carte affichée ;
     — hors de l'écran : un minuteur qui tourne pour une section qu'on
       ne regarde pas use la batterie pour rien ;
     — quand l'onglet est en arrière-plan ;
     — sous la souris ou sous le focus clavier : on ne retire pas une
       étiquette à quelqu'un qui est en train de la lire ou de la viser ;
     — quand le bouton de pause est enfoncé, et alors définitivement.
     ========================================================= */
  (function paquets() {
    const tous = document.querySelectorAll('[data-paquet]');
    if (!tous.length) return;
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const SUIVANT = { 0: '2', 1: '0', 2: '1' };

    tous.forEach(p => {
      const cartes = [...p.querySelectorAll('.paq__i')];
      const liens  = [...p.querySelectorAll('.paq__a')];
      const pause  = p.querySelector('.paq__p');
      if (cartes.length !== 3) return;

      function battre() {
        cartes.forEach(c => { c.dataset.pos = SUIVANT[c.dataset.pos]; });
        const devant = cartes.findIndex(c => c.dataset.pos === '0');
        liens.forEach((l, i) => l.classList.toggle('on', i === devant));
      }

      /* Toucher une carte du fond l'amène devant : deux battements au
         plus. Ça marche aussi sans animation automatique. */
      cartes.forEach(c => c.addEventListener('click', () => {
        let garde = 0;
        while (c.dataset.pos !== '0' && garde++ < 2) battre();
      }));

      if (calme) return;

      let visible = false, retenu = false, arrete = false, minuteur = 0;
      function regler() {
        clearInterval(minuteur); minuteur = 0;
        if (visible && !retenu && !arrete && !document.hidden) minuteur = setInterval(battre, 3000);
      }

      if ('IntersectionObserver' in window) {
        new IntersectionObserver(es => { visible = es[0].isIntersecting; regler(); },
          { threshold: .35 }).observe(p);
      } else { visible = true; regler(); }

      p.addEventListener('pointerenter', () => { retenu = true; regler(); });
      p.addEventListener('pointerleave', () => { retenu = false; regler(); });
      p.addEventListener('focusin',  () => { retenu = true; regler(); });
      p.addEventListener('focusout', () => { retenu = false; regler(); });
      document.addEventListener('visibilitychange', regler);

      if (pause) {
        pause.hidden = false;
        pause.addEventListener('click', () => {
          arrete = !arrete;
          pause.setAttribute('aria-pressed', String(arrete));
          pause.setAttribute('aria-label', arrete
            ? 'Relancer le défilement des cartes'
            : 'Mettre en pause le défilement des cartes');
          regler();
        });
      }
    });
  })();

  /* =========================================================
     L'INVITE QUI SE TAPE TOUTE SEULE

     Trois formulations se succèdent dans le champ vide de la barre
     d'audit. Elle sert à montrer qu'on accepte aussi bien une adresse
     qu'un nom de commerce — ou rien.

     Elle s'arrête définitivement dès que le visiteur touche le champ :
     une invite qui bouge pendant qu'on écrit est une gêne, pas un
     ornement. Et sous `prefers-reduced-motion`, elle ne démarre jamais :
     le premier texte reste posé, qui est déjà écrit dans le HTML.
     ========================================================= */
  (function inviteTapee() {
    const champ = document.querySelector('.rech__q[data-tape]');
    if (!champ) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const textes = champ.dataset.tape.split('|').filter(Boolean);
    if (textes.length < 2) return;

    const barre = champ.closest('.rech');
    let i = 0, j = 0, efface = false, mort = false, minuteur = 0;

    function stop() {
      if (mort) return;
      mort = true;
      clearTimeout(minuteur);
      champ.placeholder = textes[0];
      if (barre) barre.classList.remove('rech--tape');
    }
    champ.addEventListener('focus', stop, { once: true });
    champ.addEventListener('input', stop, { once: true });

    function pas() {
      if (mort) return;
      const t = textes[i];
      j += efface ? -1 : 1;
      champ.placeholder = t.slice(0, j) + (j < t.length ? '|' : '');
      let attente = efface ? 26 : 52;
      if (!efface && j === t.length) { attente = 1900; efface = true; }
      else if (efface && j === 0)    { efface = false; i = (i + 1) % textes.length; attente = 320; }
      minuteur = setTimeout(pas, attente);
    }

    /* Elle ne commence qu'une fois la barre à l'écran : animer un champ
       que personne ne regarde coûte du calcul pour rien. */
    const oeil = new IntersectionObserver(es => {
      es.forEach(e => {
        if (!e.isIntersecting || mort) return;
        oeil.disconnect();
        if (barre) barre.classList.add('rech--tape');
        champ.placeholder = '';
        j = 0; minuteur = setTimeout(pas, 420);
      });
    }, { threshold: .6 });
    oeil.observe(champ);
  })();

  /* =========================================================
     LA BARRE D'APPEL COLLANTE

     Elle n'arrive qu'après le premier écran. Posée tout de suite, elle
     recouvrirait le bouton du hero avec exactement le même appel — on
     demanderait deux fois la même chose au même moment.

     Un IntersectionObserver sur le hero plutôt qu'un écouteur de
     défilement : le navigateur fait le calcul, pas nous.
     ========================================================= */
  (function barreCollante() {
    const barre = document.getElementById('barre-m');
    if (!barre) return;
    const hero = document.querySelector('.hero') || document.querySelector('main section');
    barre.hidden = false;
    if (!hero) { barre.classList.add('is-la'); return; }

    new IntersectionObserver(([e]) => {
      barre.classList.toggle('is-la', !e.isIntersecting);
    }, { rootMargin: '-40% 0px 0px 0px' }).observe(hero);
  })();

  /* =========================================================
     LES FLÈCHES DU CARROUSEL

     Le glissement, l'arrêt sur chaque carte et le clavier sont déjà
     assurés par le navigateur : overflow-x, scroll-snap et tabindex
     sur la liste. Ce script n'ajoute que les deux flèches, et les
     désactive aux extrémités — une flèche qui ne fait rien se clique
     deux fois avant qu'on comprenne qu'on est au bout.
     ========================================================= */
  (function carrousel() {
    const piste = document.querySelector('.carrou__p');
    if (!piste) return;
    const fleches = [...document.querySelectorAll('[data-carrou]')];
    if (!fleches.length) return;

    const pas = () => {
      const c = piste.firstElementChild;
      return c ? c.getBoundingClientRect().width + 24 : 300;
    };

    fleches.forEach(f => f.addEventListener('click', () => {
      piste.scrollBy({ left: pas() * Number(f.dataset.carrou), behavior: 'smooth' });
    }));

    function bornes() {
      const max = piste.scrollWidth - piste.clientWidth;
      fleches[0].disabled = piste.scrollLeft < 8;
      fleches[1].disabled = piste.scrollLeft > max - 8;
    }
    bornes();
    piste.addEventListener('scroll', bornes, { passive: true });
    addEventListener('resize', bornes, { passive: true });
  })();

  /* =========================================================
     LES ONGLETS PAR MÉTIER

     Le motif ARIA complet, parce qu'il coûte vingt lignes et qu'il
     change tout au clavier : une seule tabulation entre dans le groupe,
     les flèches passent d'un onglet à l'autre, Début et Fin vont aux
     extrémités. Sans ça, il faut quatre tabulations pour traverser, et
     rien ne dit qu'on est dans un groupe.

     Les panneaux sont masqués par l'attribut hidden, pas par une classe :
     un lecteur d'écran ne lit pas ce qui est hidden, alors qu'il lit
     volontiers ce qui n'est caché qu'en CSS.
     ========================================================= */
  (function onglets() {
    const groupe = document.querySelector('.onglets__b');
    if (!groupe) return;
    const bs = [...groupe.querySelectorAll('[role="tab"]')];
    if (!bs.length) return;

    function montrer(b) {
      bs.forEach(x => {
        const on = x === b;
        x.setAttribute('aria-selected', on ? 'true' : 'false');
        x.classList.toggle('is-on', on);
        x.tabIndex = on ? 0 : -1;
        const p = document.getElementById(x.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
    }

    /* Les photos des panneaux masqués portent loading="lazy" ET sont
       dans un élément [hidden] : le navigateur ne les demande donc
       jamais tant qu'on n'a pas changé d'onglet. Au premier clic, on
       voyait un cadre vide le temps du téléchargement.

       Dès que la page est calme, on les passe en chargement immédiat.
       Elles arrivent pendant qu'on lit le premier panneau, et le
       changement d'onglet est instantané. requestIdleCallback plutôt
       qu'un setTimeout : on attend que le navigateur n'ait plus rien
       d'urgent, pas un délai deviné. */
    const precharger = () => {
      document.querySelectorAll('.onglets__p[hidden] img[loading="lazy"]')
        .forEach(img => { img.loading = 'eager'; });
    };
    if ('requestIdleCallback' in window) requestIdleCallback(precharger, { timeout: 2500 });
    else setTimeout(precharger, 1200);

    bs.forEach((b, i) => {
      b.addEventListener('click', () => montrer(b));
      b.addEventListener('keydown', ev => {
        const k = ev.key;
        let j = null;
        if (k === 'ArrowRight') j = (i + 1) % bs.length;
        else if (k === 'ArrowLeft') j = (i - 1 + bs.length) % bs.length;
        else if (k === 'Home') j = 0;
        else if (k === 'End') j = bs.length - 1;
        if (j === null) return;
        ev.preventDefault();
        montrer(bs[j]);
        bs[j].focus();
      });
    });
  })();

  /* =========================================================
     L'INCLINAISON DE LA PILE DU HERO

     Deux variables CSS écrites dans une boucle d'affichage, rien de
     plus : pas de mesure de mise en page, donc pas de saccade. Au
     repos, ou si l'on refuse les animations, la pile garde l'angle
     défini dans la feuille de style — la composition reste juste.
     ========================================================= */
  (function pileHero() {
    const scene = document.querySelector('.hero__viz');
    const pile = scene && scene.querySelector('.pile');
    if (!pile) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let brut = null;
    const cible = { x: 0, y: 0 };
    let x = 0, y = 0;

    addEventListener('pointermove', e => {
      const b = scene.getBoundingClientRect();
      cible.x = ((e.clientX - b.left) / b.width - 0.5) * 2;
      cible.y = ((e.clientY - b.top) / b.height - 0.5) * 2;
      if (!brut) brut = requestAnimationFrame(peindre);
    }, { passive: true });

    function peindre() {
      x += (cible.x - x) * 0.08;
      y += (cible.y - y) * 0.08;
      pile.style.setProperty('--ry', (-9 + x * 5).toFixed(2) + 'deg');
      pile.style.setProperty('--rx', (3 - y * 3).toFixed(2) + 'deg');
      brut = (Math.abs(cible.x - x) > 0.002 || Math.abs(cible.y - y) > 0.002)
        ? requestAnimationFrame(peindre) : null;
    }
  })();

  /* =========================================================
     S5 · LE SÉLECTEUR DE MODE DE PAIEMENT

     Un vrai sélecteur d'onglets, pas deux boutons côte à côte :
     role="tablist", flèches gauche/droite, Début et Fin, et un seul
     onglet dans l'ordre de tabulation à la fois. C'est ce que les
     lecteurs d'écran attendent d'un groupe marqué tablist — sans ça,
     le balisage annonce un comportement que la page n'a pas.

     Écrit pour fonctionner avec n'importe quel nombre d'onglets : la
     page des tarifs en aura d'autres.
     ========================================================= */
  (function onglets() {
    document.querySelectorAll('[role="tablist"]').forEach(liste => {
      const bs = [...liste.querySelectorAll('[role="tab"]')];
      if (bs.length < 2) return;

      function montre(b) {
        bs.forEach(x => {
          const choisi = x === b;
          x.classList.toggle('est-actif', choisi);
          x.setAttribute('aria-selected', choisi ? 'true' : 'false');
          if (choisi) x.removeAttribute('tabindex'); else x.setAttribute('tabindex', '-1');
          const pan = document.getElementById(x.getAttribute('aria-controls'));
          if (pan) pan.hidden = !choisi;
        });
      }

      bs.forEach(b => b.addEventListener('click', () => montre(b)));

      liste.addEventListener('keydown', ev => {
        const i = bs.indexOf(document.activeElement);
        if (i === -1) return;
        let j = -1;
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') j = (i + 1) % bs.length;
        else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') j = (i - 1 + bs.length) % bs.length;
        else if (ev.key === 'Home') j = 0;
        else if (ev.key === 'End') j = bs.length - 1;
        if (j === -1) return;
        ev.preventDefault();
        montre(bs[j]);
        bs[j].focus();
      });
    });
  })();

  /* =========================================================
     S6 · LE QUESTIONNAIRE

     Quatre questions, une formule recommandée. Tout le contenu est
     déjà dans la page : ce script ne fait que montrer, cacher et
     décider. Rien n'est construit ici, donc rien ne peut diverger des
     prix de contenu/offres.js.

     LA RÈGLE DE RECOMMANDATION, écrite une fois :
       vendre en ligne              → Boutique
       plusieurs prestations/villes → Vitrine
       faire revenir les clients    → Vitrine
       être trouvé                  → Essentiel, sauf si le site
                                      existant est à refaire entièrement,
                                      auquel cas Vitrine
     Le mode de paiement n'change pas la formule : il ajoute une ligne.

     Le piège d'accessibilité de ce genre de fenêtre est toujours le
     même — le focus reste derrière le voile. Ici il entre dans la
     fenêtre à l'ouverture, Tab y tourne en rond, Échap ferme, et le
     focus revient sur le bouton d'origine.
     ========================================================= */
  (function questionnaire() {
    const pop = document.getElementById('quiz');
    if (!pop) return;

    const boite   = pop.querySelector('.quiz__boite');
    const form    = pop.querySelector('.quiz__f');
    const etapes  = [...pop.querySelectorAll('.quiz__e')];
    const jauge   = pop.querySelector('.quiz__jauge');
    const barre   = pop.querySelector('.quiz__barre');
    const numero  = pop.querySelector('[data-no]');
    const res     = pop.querySelector('.quiz__res');
    const prec    = pop.querySelector('.quiz__prec');
    const rec     = pop.querySelector('.quiz__rec');
    const fermerB = pop.querySelector('.pop__fermer');
    const reduit  = matchMedia('(prefers-reduced-motion: reduce)').matches;

    let i = 0, rep = {}, avant = null;

    function montre(n) {
      i = Math.max(0, Math.min(n, etapes.length - 1));
      etapes.forEach((e, k) => { e.hidden = k !== i; });
      form.hidden = false;
      res.hidden = true;
      barre.hidden = false;
      numero.parentElement.hidden = false;
      jauge.style.width = Math.round((i + 1) / etapes.length * 100) + '%';
      barre.setAttribute('aria-valuenow', String(i + 1));
      numero.textContent = String(i + 1);
      prec.hidden = i === 0;
      const b = etapes[i].querySelector('.quiz__ch');
      if (b) b.focus({ preventScroll: true });
    }

    function conclut() {
      let cle = 'essentiel';
      if (rep.but === 'vendre') cle = 'boutique';
      else if (rep.but === 'presenter' || rep.but === 'fideliser') cle = 'vitrine';
      else if (rep.site === 'refonte') cle = 'vitrine';

      form.hidden = true;
      prec.hidden = true;
      barre.hidden = true;
      numero.parentElement.hidden = true;   /* « 4 sur 4 » n'a plus de sens */
      jauge.style.width = '100%';
      res.hidden = false;
      res.querySelectorAll('.quiz__r').forEach(r => {
        const ok = r.dataset.offre === cle;
        r.hidden = !ok;
        const m = r.querySelector('[data-mensuel]');
        if (m) m.hidden = rep.paiement !== 'mensuel';
      });
      /* L'activité choisie part avec le lien du devis : le formulaire
         de contact arrive pré-rempli, et personne ne retape ce qu'il
         vient de répondre. */
      const lien = res.querySelector('.quiz__r:not([hidden]) .quiz__rb');
      if (lien && rep.activite) {
        const u = new URL(lien.getAttribute('href'), location.origin);
        u.searchParams.set('profil', rep.activite);
        lien.setAttribute('href', u.pathname + u.search);
      }
      const t = res.querySelector('.quiz__r:not([hidden]) .quiz__rn');
      if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
    }

    form.addEventListener('click', ev => {
      const b = ev.target.closest('.quiz__ch');
      if (!b) return;
      rep[b.dataset.cle] = b.dataset.val;
      etapes[i].querySelectorAll('.quiz__ch').forEach(x => x.classList.remove('est-pris'));
      b.classList.add('est-pris');
      if (i === etapes.length - 1) setTimeout(conclut, reduit ? 0 : 180);
      else setTimeout(() => montre(i + 1), reduit ? 0 : 180);
    });

    prec.addEventListener('click', () => montre(i - 1));
    rec.addEventListener('click', () => { rep = {};
      pop.querySelectorAll('.quiz__ch').forEach(x => x.classList.remove('est-pris'));
      montre(0); });

    function ouvrir(src) {
      avant = src || document.activeElement;
      rep = {};
      pop.querySelectorAll('.quiz__ch').forEach(x => x.classList.remove('est-pris'));
      pop.hidden = false;
      pop.classList.add('montre');
      requestAnimationFrame(() => pop.classList.add('vu'));
      document.body.style.overflow = 'hidden';
      montre(0);
    }
    function fermer() {
      if (pop.hidden) return;
      pop.classList.remove('vu');
      document.body.style.overflow = '';
      setTimeout(() => { pop.classList.remove('montre'); pop.hidden = true; }, reduit ? 0 : 320);
      if (avant && avant.focus) avant.focus({ preventScroll: true });
    }

    fermerB.addEventListener('click', fermer);
    pop.addEventListener('click', e => { if (e.target === pop) fermer(); });
    pop.addEventListener('keydown', e => {
      if (e.key === 'Escape') { fermer(); return; }
      if (e.key !== 'Tab') return;
      const f = [...boite.querySelectorAll('button, a[href], [tabindex="-1"].quiz__rn')]
        .filter(n => n.offsetParent !== null);
      if (!f.length) return;
      const premier = f[0], dernier = f[f.length - 1];
      if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier.focus(); }
      else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
    });

    document.addEventListener('click', ev => {
      const b = ev.target.closest('[data-quiz]');
      if (!b) return;
      ev.preventDefault();
      ouvrir(b);
    });
  })();

  /* =========================================================
     S8 · LE SUIVI DE LECTURE DE LA BARRE COLLANTE

     Quelle des trois ancres est « en cours » ? Un IntersectionObserver
     et non un écouteur de défilement : le navigateur fait le calcul
     hors du fil principal, et un écouteur de scroll sur une page de
     cette longueur se paie en saccades sur téléphone.

     rootMargin découpe une bande horizontale au tiers haut de l'écran.
     C'est là qu'on lit. Sans cette bande, le bloc « en cours » serait
     celui qui touche le bas de l'écran, c'est-à-dire celui qu'on n'a
     pas encore lu.

     Quand deux blocs sont dans la bande — ils sont hauts, ça arrive en
     défilant vite — on garde le plus haut des deux : c'est celui dont
     on vient, et l'œil ne saute pas d'une étiquette à l'autre.
     ========================================================= */
  (function suiviLecture() {
    const liens = [...document.querySelectorAll('.caz__a[data-spy]')];
    if (!liens.length || !('IntersectionObserver' in window)) return;

    const cibles = liens
      .map(a => ({ a, el: document.querySelector(a.getAttribute('href')) }))
      .filter(c => c.el);
    if (!cibles.length) return;

    const vus = new Set();

    function marque() {
      let gagnant = null;
      for (const c of cibles) {
        if (!vus.has(c.el)) continue;
        if (!gagnant || c.el.getBoundingClientRect().top < gagnant.el.getBoundingClientRect().top) gagnant = c;
      }
      cibles.forEach(c => {
        if (gagnant && c === gagnant) c.a.setAttribute('aria-current', 'true');
        else c.a.removeAttribute('aria-current');
      });
    }

    const oeil = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) vus.add(e.target); else vus.delete(e.target); });
      marque();
    }, { rootMargin: '-18% 0px -62% 0px' });

    cibles.forEach(c => oeil.observe(c.el));
  })();

  /* =========================================================
     S10 · L'ASSISTANT

     La pilule « Assistant » existait dans l'en-tête depuis le début de
     ce chantier et ne faisait RIEN : aucun écouteur, et un
     aria-controls="assistant" qui pointait vers un élément absent.
     Un bouton visible qui ne répond pas est pire qu'un bouton en
     moins, et l'aria cassé envoyait les lecteurs d'écran nulle part.

     Le panneau est déjà écrit dans la page (contenu/chrome.js) : ce
     script ne fait que l'ouvrir, le fermer et déplier les réponses.

     Ce n'est pas une modale : aria-modal="false", on peut continuer à
     lire la page derrière, et le défilement n'est pas bloqué. C'est
     voulu — les réponses renvoient vers des pages du site, et
     enfermer le visiteur serait le contraire de ce qu'on cherche.
     ========================================================= */
  (function assistant() {
    const pan = document.getElementById('assistant');
    if (!pan) return;
    const pilules = [...document.querySelectorAll('[data-assistant]')];
    const fermerB = pan.querySelector('.assist__x');
    const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let avant = null;

    function ouvert() { return !pan.hidden; }

    function ouvrir(src) {
      avant = src || document.activeElement;
      pan.hidden = false;
      requestAnimationFrame(() => pan.classList.add('vu'));
      pilules.forEach(p => p.setAttribute('aria-expanded', 'true'));
      const b = pan.querySelector('.asq');
      if (b) b.focus({ preventScroll: true });
    }

    function fermer(rendreFocus) {
      if (!ouvert()) return;
      pan.classList.remove('vu');
      pilules.forEach(p => p.setAttribute('aria-expanded', 'false'));
      setTimeout(() => { pan.hidden = true; }, reduit ? 0 : 260);
      if (rendreFocus && avant && avant.focus) avant.focus({ preventScroll: true });
    }

    pilules.forEach(p => p.addEventListener('click', ev => {
      ev.preventDefault();
      if (ouvert()) fermer(true); else ouvrir(p);
    }));
    fermerB.addEventListener('click', () => fermer(true));

    /* Échap ferme, et un clic ailleurs aussi — mais pas un clic DANS
       le panneau ni sur la pilule qui vient de l'ouvrir. */
    document.addEventListener('keydown', e => { if (e.key === 'Escape') fermer(true); });
    document.addEventListener('click', e => {
      if (!ouvert()) return;
      if (pan.contains(e.target) || e.target.closest('[data-assistant]')) return;
      fermer(false);
    });

    /* Les cinq réponses : un accordéon, une seule ouverte à la fois.
       aria-expanded sur le bouton, hidden sur la réponse — les deux,
       pas l'un ou l'autre : le premier annonce l'état, le second le
       produit. */
    pan.querySelectorAll('.asq').forEach(b => {
      b.addEventListener('click', () => {
        const r = document.getElementById(b.getAttribute('aria-controls'));
        const ouvre = r.hidden;
        pan.querySelectorAll('.asq').forEach(x => {
          x.setAttribute('aria-expanded', 'false');
          const y = document.getElementById(x.getAttribute('aria-controls'));
          if (y) y.hidden = true;
        });
        if (ouvre) { b.setAttribute('aria-expanded', 'true'); r.hidden = false; }
      });
    });

    /* La pilule flottante. Elle n'apparaît qu'une fois le premier écran
       dépassé : posée dessus, elle recouvrirait les deux boutons qui
       portent déjà l'appel. Sur téléphone elle n'existe pas du tout —
       la barre d'appel du bas occupe déjà ce coin, et deux objets
       flottants l'un sur l'autre, c'est un seul objet cassé. */
    const flot = document.querySelector('.assist-f');
    if (flot) {
      /* Chaque sélecteur est essayé À SON TOUR, et non en une seule
         liste. querySelector('.a, .b, main') ne renvoie pas « le
         premier sélecteur qui trouve » mais « le premier élément de la
         page qui correspond à l'un d'eux » : <main> vient avant le
         premier écran dans le document, c'est donc lui qui gagnait.
         Résultat mesuré : on observait une balise qui occupe toute la
         page, donc toujours à l'écran, et la pilule n'apparaissait
         jamais. */
      let repere = null;
      for (const sel of ['.hero-nuit', '.hero-bloc', '.hero', 'main']) {
        repere = document.querySelector(sel);
        if (repere) break;
      }
      if (repere && repere.tagName !== 'MAIN' && 'IntersectionObserver' in window) {
        /* L'observateur est gardé dans une variable : un observateur
           sans référence vivante a déjà été ramassé par le moteur sur
           certains navigateurs, et l'effet est un bug qui n'arrive que
           chez les autres. */
        const oeilF = new IntersectionObserver(es => {
          es.forEach(e => flot.classList.toggle('est-la', !e.isIntersecting));
        }, { threshold: 0 });
        oeilF.observe(repere);
        flot._oeil = oeilF;
      } else {
        /* Pas de premier écran repérable (une page légale, par
           exemple) : la pilule est là tout de suite. */
        flot.classList.add('est-la');
      }
    }
  })();

  /* =========================================================
     S10 · LES CINQ BARRES

     Une seule ouverte à la fois, et une rotation automatique toutes
     les 5 secondes — la charte en demande 4, c'est trop court pour
     lire trois lignes et un lien avant que ça ne change.

     La rotation s'arrête définitivement au premier clic : quelqu'un
     qui a choisi sa question ne veut pas qu'on la lui retire. Elle se
     met aussi en pause au survol, au focus clavier et dès que la
     section quitte l'écran — animer ce que personne ne regarde est du
     calcul jeté. Et sous prefers-reduced-motion, elle ne démarre
     jamais : les barres restent des boutons, rien de plus.
     ========================================================= */
  (function barresAssistant() {
    const liste = document.querySelector('.abl');
    if (!liste) return;
    const bs = [...liste.querySelectorAll('.ab')];
    if (bs.length < 2) return;

    function ouvre(b) {
      bs.forEach(x => {
        const o = x === b;
        x.classList.toggle('est-ouverte', o);
        const btn = x.querySelector('.ab__b');
        if (btn) btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      });
    }
    bs.forEach(b => {
      const btn = b.querySelector('.ab__b');
      if (btn) btn.addEventListener('click', () => { ouvre(b); stop(); });
    });

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let t = 0, i = 0, mort = false, vue = false, suspendu = false;
    function tic() {
      if (mort) return;
      if (vue && !suspendu) { i = (i + 1) % bs.length; ouvre(bs[i]); }
      t = setTimeout(tic, 5000);
    }
    function stop() { mort = true; clearTimeout(t); }

    liste.addEventListener('mouseenter', () => { suspendu = true; });
    liste.addEventListener('mouseleave', () => { suspendu = false; });
    liste.addEventListener('focusin',  () => { suspendu = true; });
    liste.addEventListener('focusout', () => { suspendu = false; });

    if ('IntersectionObserver' in window) {
      const oeil = new IntersectionObserver(es => {
        es.forEach(e => { vue = e.isIntersecting; });
      }, { threshold: .3 });
      oeil.observe(liste);
      liste._oeil = oeil;
    } else {
      vue = true;
    }
    t = setTimeout(tic, 5000);
  })();

  /* =========================================================
     LE PANIER

     Tout tient dans localStorage, sous une seule clé. Il n'y a ni
     compte, ni session, ni serveur qui garde quoi que ce soit : le
     panier appartient au navigateur qui l'a composé, et il disparaît
     avec lui. C'est dit sur la page du panier.

     Le montant n'est JAMAIS lu depuis le stockage pour être affiché
     tel quel comme une vérité : chaque ligne porte son prix, le total
     est recalculé à chaque affichage, et le serveur ne reçoit que du
     texte qu'il relit. Un panier bricolé dans la console ne peut donc
     obtenir qu'un devis bizarre, pas une remise.

     Tous les accès au stockage sont enveloppés : en navigation privée,
     avec les cookies bloqués ou le quota plein, lire ou écrire LÈVE
     une exception. Sans try/catch, la pastille du panier ferait
     tomber tout le script de la page — y compris le menu.
     ========================================================= */
  const PANIER = (function panier() {
    const CLE = 'mj-panier';

    function lire() {
      try {
        const v = JSON.parse(localStorage.getItem(CLE) || '[]');
        return Array.isArray(v) ? v.filter(l => l && l.nom && typeof l.prix === 'number') : [];
      } catch (e) { return []; }
    }
    function ecrire(l) {
      try { localStorage.setItem(CLE, JSON.stringify(l)); } catch (e) { /* tant pis */ }
      pastille();
      document.dispatchEvent(new CustomEvent('panier:change'));
    }
    const euros = n => n.toLocaleString('fr-FR') + ' €';

    function total(l) {
      const u = l.filter(x => !x.unite).reduce((a, x) => a + x.prix * (x.qte || 1), 0);
      const m = l.filter(x => x.unite).reduce((a, x) => a + x.prix * (x.qte || 1), 0);
      return { unique: u, mensuel: m };
    }

    function ajouter(ligne) {
      const l = lire();
      /* Une prestation déjà au panier n'y entre pas deux fois : elle
         compte une fois de plus. Sauf la carte cadeau, dont deux
         exemplaires ne sont pas le même objet — montants et
         destinataires différents. */
      const i = ligne.cle === 'cadeau' ? -1 : l.findIndex(x => x.cle === ligne.cle);
      if (i >= 0) l[i].qte = (l[i].qte || 1) + 1;
      else l.push(Object.assign({ qte: 1 }, ligne));
      ecrire(l);
    }
    function retirer(idx) { const l = lire(); l.splice(idx, 1); ecrire(l); }
    function quantite(idx, q) {
      const l = lire();
      if (!l[idx]) return;
      l[idx].qte = Math.max(1, Math.min(20, q));
      ecrire(l);
    }

    /* La pastille de l'en-tête. Elle n'existe que s'il y a quelque
       chose dedans : un panier vide n'a pas à être annoncé. */
    function pastille() {
      const n = lire().reduce((a, x) => a + (x.qte || 1), 0);
      document.querySelectorAll('[data-panier-nb]').forEach(e => {
        e.textContent = n ? String(n) : '';
        e.hidden = !n;
      });
      document.querySelectorAll('.nav__pan').forEach(a => {
        a.setAttribute('aria-label', n
          ? `Votre panier — ${n} ${n > 1 ? 'articles' : 'article'}`
          : 'Votre panier, vide');
      });
    }

    pastille();
    /* Un autre onglet qui modifie le panier doit mettre celui-ci à
       jour : sinon on ajoute deux fois la même chose sans le voir. */
    addEventListener('storage', e => { if (e.key === CLE) { pastille();
      document.dispatchEvent(new CustomEvent('panier:change')); } });

    return { lire, ajouter, retirer, quantite, total, euros, ecrire };
  })();

  /* ---------- Les boutons « Ajouter au panier » de la boutique ---------- */
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-ajout]');
    if (!b) return;
    ev.preventDefault();
    PANIER.ajouter({
      cle: b.dataset.ajout, nom: b.dataset.nom,
      prix: Number(b.dataset.prix), unite: b.dataset.unite || ''
    });
    /* Confirmation sur le bouton lui-même. Une fenêtre qui s'ouvre
       pour dire « ajouté » oblige à la fermer pour continuer ses
       courses ; le bouton, lui, est déjà sous le doigt. */
    const avant = b.textContent;
    b.textContent = 'Ajouté ✓';
    b.classList.add('est-ajoute');
    setTimeout(() => { b.textContent = avant; b.classList.remove('est-ajoute'); }, 1600);
  });

  /* ---------- La page du panier ---------- */
  (function pagePanier() {
    const liste = document.querySelector('[data-panier-liste]');
    if (!liste) return;
    const vide  = document.querySelector('[data-panier-vide]');
    const recap = document.querySelector('[data-panier-recap]');
    const tot   = document.querySelector('[data-panier-total]');
    const mens  = document.querySelector('[data-panier-mensuel]');
    const form  = document.querySelector('[data-panier-form]');

    function rendre() {
      const l = PANIER.lire();
      liste.innerHTML = '';
      vide.hidden = l.length > 0;
      recap.hidden = l.length === 0;

      l.forEach((x, i) => {
        const li = document.createElement('li');
        li.className = 'pni';
        li.innerHTML = `
          <div class="pni__x">
            <p class="pni__t"></p>
            <p class="pni__d"></p>
          </div>
          <div class="pni__q">
            <button type="button" class="pni__b" data-moins aria-label="Retirer un exemplaire">&#8722;</button>
            <span class="pni__n"></span>
            <button type="button" class="pni__b" data-plus aria-label="Ajouter un exemplaire">+</button>
          </div>
          <p class="pni__p"></p>
          <button type="button" class="pni__x2" data-sup aria-label="Retirer du panier">&#10005;</button>`;
        /* textContent et non innerHTML pour tout ce qui vient du
           stockage : une ligne fabriquée à la main dans la console ne
           doit pas pouvoir écrire de balise dans la page. */
        li.querySelector('.pni__t').textContent = x.nom;
        li.querySelector('.pni__d').textContent =
          x.detail || (x.unite ? 'Abonnement mensuel, résiliable' : 'Prestation ponctuelle');
        li.querySelector('.pni__n').textContent = String(x.qte || 1);
        li.querySelector('.pni__p').textContent =
          PANIER.euros(x.prix * (x.qte || 1)) + (x.unite || '');
        li.querySelector('[data-moins]').addEventListener('click', () => PANIER.quantite(i, (x.qte || 1) - 1));
        li.querySelector('[data-plus]').addEventListener('click',  () => PANIER.quantite(i, (x.qte || 1) + 1));
        li.querySelector('[data-sup]').addEventListener('click',   () => PANIER.retirer(i));
        if (x.cle === 'cadeau') {
          li.querySelector('.pni__q').remove();   // une carte cadeau ne se multiplie pas
        }
        liste.appendChild(li);
      });

      const t = PANIER.total(l);
      tot.textContent = PANIER.euros(t.unique);
      mens.hidden = t.mensuel === 0;
      if (t.mensuel) mens.textContent = 'Puis ' + PANIER.euros(t.mensuel) + ' par mois.';
    }

    rendre();
    document.addEventListener('panier:change', rendre);

    /* L'envoi. Le panier part en texte, relu côté serveur : le montant
       affiché ici n'engage personne, c'est le devis qui fait foi — et
       c'est écrit sur la page. */
    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      const l = PANIER.lire();
      if (!l.length) return;
      const msg = form.querySelector('.form-msg');
      const btn = form.querySelector('button[type="submit"]');
      const avant = btn.innerHTML;
      const t = PANIER.total(l);
      const texte = l.map(x =>
        `- ${x.nom}${x.qte > 1 ? ` × ${x.qte}` : ''} : ${PANIER.euros(x.prix * (x.qte || 1))}${x.unite || ''}` +
        (x.detail ? `\n  (${x.detail})` : '')
      ).join('\n') + `\n\nTotal affiché : ${PANIER.euros(t.unique)}` +
        (t.mensuel ? ` puis ${PANIER.euros(t.mensuel)} par mois` : '');

      const d = new FormData(form);
      btn.disabled = true; btn.textContent = 'Envoi…';
      if (msg) { msg.classList.remove('form-msg--erreur'); msg.textContent = ''; }
      try {
        const r = await fetch('/api/contact', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'panier', panier: texte,
            nom: d.get('nom'), email: d.get('email'), telephone: d.get('telephone'),
            societe: d.get('societe'), message: d.get('message'), site: d.get('site')
          })
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.ok) throw new Error(j.error || 'Envoi impossible');
        form.hidden = true;
        if (msg) {
          msg.hidden = false;
          msg.classList.add('show');
          msg.textContent = 'Reçu. Nous vous envoyons un devis ferme sous 24 h ouvrées. ' +
                            'Votre panier reste là si vous voulez le modifier.';
        }
      } catch (e) {
        btn.disabled = false; btn.innerHTML = avant;
        if (msg) {
          msg.classList.add('show', 'form-msg--erreur');
          msg.textContent = 'L’envoi n’a pas abouti. Appelez-nous au 06 11 71 83 68, ' +
                            'ou écrivez à mjagency.officiel@gmail.com.';
        }
      }
    });
  })();

  /* ---------- La carte cadeau ---------- */
  (function carteCadeau() {
    const form = document.querySelector('form[data-cadeau]');
    if (!form) return;
    const champ = form.querySelector('#cc-montant');
    const apMontant = document.querySelector('[data-cc-montant]');
    const apPour = document.querySelector('[data-cc-pour]');
    const apMot  = document.querySelector('[data-cc-mot]');
    const msg = form.querySelector('.form-msg');

    function majAperçu() {
      const v = Number(champ.value);
      apMontant.textContent = v > 0 ? v.toLocaleString('fr-FR') + ' €' : '—';
      const d = (form.querySelector('#cc-dest').value || '').trim();
      apPour.textContent = d ? 'Pour ' + d : 'Pour quelqu’un';
      apMot.textContent = (form.querySelector('#cc-mot').value || '').trim();
      form.querySelectorAll('.cc__mb').forEach(b =>
        b.classList.toggle('est-pris', Number(b.dataset.montant) === v));
    }
    form.addEventListener('input', majAperçu);
    form.querySelectorAll('.cc__mb').forEach(b => b.addEventListener('click', () => {
      champ.value = b.dataset.montant;
      majAperçu();
    }));
    majAperçu();

    form.addEventListener('submit', ev => {
      ev.preventDefault();
      const v = Number(champ.value);
      const dest = (form.querySelector('#cc-dest').value || '').trim();
      if (!(v >= 20 && v <= 5000)) {
        msg.classList.add('show', 'form-msg--erreur');
        msg.textContent = 'Choisissez un montant entre 20 et 5 000 €.';
        champ.focus();
        return;
      }
      if (!dest) {
        msg.classList.add('show', 'form-msg--erreur');
        msg.textContent = 'Indiquez à qui la carte est destinée.';
        form.querySelector('#cc-dest').focus();
        return;
      }
      const de = (form.querySelector('#cc-de').value || '').trim();
      const mot = (form.querySelector('#cc-mot').value || '').trim();
      PANIER.ajouter({
        cle: 'cadeau', nom: 'Carte cadeau', prix: v, unite: '',
        detail: 'Pour ' + dest + (de ? ', de la part de ' + de : '') + (mot ? ' — « ' + mot + ' »' : '')
      });
      msg.classList.remove('form-msg--erreur');
      msg.classList.add('show');
      msg.innerHTML = 'Carte ajoutée au panier. <a href="/panier">Voir le panier →</a>';
    });
  })();

  if (document.readyState === 'complete') boot();
  else addEventListener('load', boot);
})();
