/* =========================================================
   MJ AGENCY — Interactions
   ========================================================= */
(() => {
  'use strict';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------------- Scroll reveal ---------------- */
  /* Un bloc très haut (la liste du blog, 16 cartes sur une colonne)
     n'atteint jamais 12 % de visibilité : il restait invisible. On le
     révèle aussi dès qu'il occupe un cinquième de l'écran. */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting && (en.intersectionRatio >= 0.12 || en.intersectionRect.height >= innerHeight * 0.2)) {
        en.target.classList.add('in'); io.unobserve(en.target);
      }
    });
  }, { threshold: [0, 0.05, 0.12], rootMargin: '0px 0px -6% 0px' });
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

  /* =========================================================
     LES FORMULAIRES

     La demande part vers la fonction « site » hébergée chez Supabase
     (Paris). Elle range d'abord la demande dans la base — elle ne peut
     donc plus se perdre, même si l'email ne part pas — puis l'envoie
     par Resend. Aucune clé ne transite ici : elle vit dans les secrets
     du projet Supabase.

     Si l'appel échoue (hors ligne, aperçu qui bloque les requêtes
     sortantes), le repli propose d'écrire directement.
     ========================================================= */
  const FONCTIONS      = 'https://wcqkvuhcyemubqjlchdg.supabase.co/functions/v1/site';
  /* Le numéro de visite de la mesure d'audience (voir « mesure », plus
     bas), joint à la demande : le tableau de bord peut alors dire d'où
     venait la personne et quelles pages elle a lues avant d'écrire. */
  const sessionMesure = () => { try { return sessionStorage.getItem('mj-s') || ''; } catch (e) { return ''; } };
  const POINT_ENVOI    = FONCTIONS + '/contact';
  const DESTINATAIRE   = 'mjagency.officiel@gmail.com';   // boîte qui reçoit, et repli mailto

  /* LE FORMULAIRE DE CONTACT

     Il demandait de choisir une date dans un calendrier, puis un
     créneau, puis dix champs. Il en reste cinq : prénom, nom, email,
     téléphone, message. Le calendrier et son code sont partis avec.

     Écrire à quelqu'un ne devrait pas demander de prendre rendez-vous
     avec lui. Et la demande de devis, qui est l'action principale du
     site, a sa propre fenêtre, plus courte encore. */
  document.querySelectorAll('form[data-message]').forEach(form => {
    const msg = form.querySelector('.form-msg');
    const btn = form.querySelector('button[type="submit"]');
    const btnTexte = btn ? btn.innerHTML : '';
    const val = n => ((form.querySelector(`[name="${n}"]`) || {}).value || '').trim();

    function afficher(texte, etat, html) {
      if (!msg) return;
      msg.classList.add('show');
      msg.classList.toggle('form-msg--erreur', etat === 'erreur');
      if (html) msg.innerHTML = html; else msg.textContent = texte;
    }

    /* Les anciennes adresses /contact?offre=… et ?ville=… existent
       encore, comme secours des boutons de devis quand le script ne
       tourne pas. Si quelqu'un arrive ici avec, on ouvre son message
       par ce qu'il avait choisi — sans jamais écraser ce qu'il a tapé. */
    try {
      const q = new URLSearchParams(location.search);
      const zone = form.querySelector('textarea[name="message"]');
      const sujet = [q.get('offre'), q.get('ville')].filter(Boolean).join(', ');
      if (zone && !zone.value.trim() && sujet) zone.value = 'Au sujet de ' + sujet + '.\n';
    } catch (e) { /* adresse illisible : rien à préremplir */ }

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const piege = form.querySelector('[name="site"]');
      if (piege && piege.value) return;                     // automate

      const c = { prenom: val('prenom'), nom: val('nom'), email: val('email'),
                  telephone: val('telephone'), message: val('message') };

      for (const [champ, texte] of [['prenom', 'Indiquez votre prénom.'], ['nom', 'Indiquez votre nom.']]) {
        if (!c[champ]) { afficher(texte, 'erreur'); form.querySelector(`[name="${champ}"]`).focus(); return; }
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email)) {
        afficher('Vérifiez votre adresse email.', 'erreur'); form.querySelector('[name="email"]').focus(); return;
      }
      if (!c.message) { afficher('Écrivez votre message.', 'erreur'); form.querySelector('[name="message"]').focus(); return; }

      if (btn) { btn.disabled = true; btn.textContent = 'Envoi…'; }
      afficher('Envoi en cours…', 'info');

      try {
        const rep = await fetch(POINT_ENVOI, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ page: location.pathname, session: sessionMesure(), type: 'message', ...c, site: '' })
        });
        const data = await rep.json().catch(() => ({}));
        if (!rep.ok || !data.ok) {
          const err = new Error(data.error || `HTTP ${rep.status}`);
          err.code = data.code || (rep.status === 404 ? 'ROUTE-ABSENTE' : 'HTTP-' + rep.status);
          throw err;
        }
        afficher(`Merci ${c.prenom}, votre message est bien parti. Nous vous répondons sous 24 h.`, 'ok');
        form.reset();
      } catch (err) {
        /* On ne prétend jamais que c'est envoyé : on donne une porte de
           sortie, avec le message déjà rédigé pour que rien ne soit à
           ressaisir. Le numéro est lu dans la page, pas réécrit ici. */
        const corps = [`Prénom : ${c.prenom}`, `Nom : ${c.nom}`, `Email : ${c.email}`,
          c.telephone ? `Téléphone : ${c.telephone}` : null, '', c.message].filter(v => v !== null).join('\n');
        const lien = `mailto:${DESTINATAIRE}?subject=${encodeURIComponent('Message — ' + c.prenom + ' ' + c.nom)}` +
          `&body=${encodeURIComponent(corps)}`;
        const tel = document.querySelector('a[href^="tel:"]');
        const telAff = tel ? ((tel.textContent.match(/[\d ][\d .]{8,}/) || [''])[0].trim() || 'téléphone') : '';
        const code = err.code || 'RESEAU';
        afficher(null, 'erreur',
          `L'envoi a échoué. <a href="${lien}">Envoyez-le depuis votre messagerie</a>, tout est déjà rempli` +
          (tel ? `, ou appelez le <a href="${tel.getAttribute('href')}">${telAff}</a>` : '') +
          `. <small class="form-msg__ref">réf. ${code}</small>`);
        console.warn('Contact :', code, err);
      } finally {
        if (btn) { btn.disabled = false; btn.innerHTML = btnTexte; }
        if (msg && msg.classList.contains('form-msg--erreur') && btn) btn.focus({ preventScroll: true });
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
          body: JSON.stringify(Object.assign({ page: location.pathname, session: sessionMesure(), type: 'acces', site: '' }, c))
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
          + '— tout est déjà rempli — ou appelez le <a href="tel:+33647571370">06 47 57 13 70</a>. '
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
        /* Les six services du haut de /services ont leur propre
           transition (la photo devient celle de la page) ; au doigt,
           ils ouvrent la page directement. */
        if (a.closest('[data-sv]')) return;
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

  /* ---------------- Bandeaux défilants ----------------
     Le bandeau des réalisations, et tout autre [data-ruban] de la page.

     On duplique la liste pour que le raccord soit invisible, et on mesure
     la largeur réelle d'un exemplaire plus une gouttière : c'est de cette
     distance exacte que la piste doit glisser. Un pourcentage serait faux
     d'une demi-gouttière et le raccord sauterait à chaque tour.

     UN DOUBLON NE SUFFIT PAS TOUJOURS. Cinq vignettes font 2 300 px ; sur
     un écran de 2 560 px, la piste et son unique copie laissent un trou
     à droite en fin de tour. On ajoute donc autant de copies qu'il en
     faut pour couvrir la largeur de l'écran, et on recompte au
     redimensionnement.

     La durée se déduit de la distance, pas l'inverse : ajouter une
     vignette allonge le bandeau sans l'accélérer.

     Un contenu qui bouge tout seul plus de cinq secondes doit pouvoir
     être arrêté (WCAG 2.2.2). Le survol et le focus le font déjà, mais
     ni l'un ni l'autre n'existe au doigt : d'où le bouton
     [data-ruban-pause], cherché dans la section du bandeau. */
  (function rubans() {
    document.querySelectorAll('[data-ruban]').forEach(boite => {
      const defile = boite.querySelector('.ruban__defile');
      const piste  = boite.querySelector('.ruban__piste');
      if (!defile || !piste || !piste.children.length) return;

      const VITESSE = +boite.dataset.vitesse || 55;       // pixels par seconde
      const bouton = (boite.closest('section') || document).querySelector('[data-ruban-pause]');

      if (reduced) {
        // Pas de duplication : on lirait deux fois la même chose, et le
        // doublon serait annoncé aux lecteurs d'écran. Le bandeau devient
        // une rangée que l'on fait défiler soi-même, et le bouton de pause
        // n'a plus rien à arrêter.
        defile.style.animation = 'none';
        if (bouton) bouton.hidden = true;
        return;
      }

      function copier() {
        const copie = piste.cloneNode(true);
        copie.setAttribute('aria-hidden', 'true');
        // Le doublon n'est là que pour l'œil : il ne doit pas être atteignable
        // au clavier, sinon la tabulation traverse deux fois les mêmes liens.
        copie.querySelectorAll('a, button').forEach(n => n.setAttribute('tabindex', '-1'));
        copie.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
        defile.appendChild(copie);
      }

      function mesurer() {
        const gouttiere = parseFloat(getComputedStyle(defile).columnGap) || 0;
        const d = piste.getBoundingClientRect().width + gouttiere;
        if (!d) return;
        const voulues = Math.max(1, Math.ceil(innerWidth / d));
        while (defile.children.length - 1 < voulues) copier();
        defile.style.setProperty('--decalage', d.toFixed(2) + 'px');
        defile.style.setProperty('--duree', (d / VITESSE).toFixed(2) + 's');
      }
      mesurer();

      // Les largeurs bougent au redimensionnement et quand la police système
      // remplace celle du rendu initial : on remesure dans les deux cas.
      let t = null;
      addEventListener('resize', () => { clearTimeout(t); t = setTimeout(mesurer, 150); }, { passive: true });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(mesurer);

      if (bouton) {
        const libelle = bouton.querySelector('[data-ruban-libelle]') || bouton;
        bouton.addEventListener('click', () => {
          const arrete = boite.classList.toggle('est-arrete');
          bouton.setAttribute('aria-pressed', arrete ? 'true' : 'false');
          libelle.textContent = arrete ? 'Relancer le défilement' : 'Arrêter le défilement';
        });
      }
    });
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
            body: JSON.stringify({ page: location.pathname, session: sessionMesure(), type: 'audit', email, lien, site: '' })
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
            body: JSON.stringify({ page: location.pathname, session: sessionMesure(), type: 'devis', nom, email, telephone, offre, site: '',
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
     LES VIDÉOS DE « TROIS LEVIERS »

     Trois vidéos décoratives, muettes, en boucle. Elles ne tournent
     que lorsqu'elles sont réellement à l'écran : à 30 % visibles,
     lecture ; en dessous, pause. Une vidéo qui tourne hors de l'écran
     use la batterie et la bande passante pour personne.

     preload="none" : rien n'est téléchargé avant la première lecture,
     et l'affiche (.webp, 25 à 35 Ko) seulement à l'approche.

     Sous prefers-reduced-motion, aucune lecture : l'affiche reste, et
     la vidéo n'est jamais téléchargée.

     play() renvoie une promesse qui peut être rejetée (économie
     d'énergie sur iOS, onglet en arrière-plan) : on l'ignore, l'affiche
     reste affichée, et la page ne lève pas d'erreur.
     ========================================================= */
  (function videos() {
    const vs = [...document.querySelectorAll('video[data-fvid]')];
    if (!vs.length) return;

    /* L'affiche n'est pas dans le HTML : elle s'y trouvait, et ses trois
       images (82 Ko) se téléchargeaient avec le premier écran, dont
       elles retardaient l'affichage sur mobile. Elle est posée quand la
       section approche, à un écran de distance — y compris sous
       prefers-reduced-motion, où elle est tout ce qu'on voit. */
    const poser = v => { if (v.dataset.poster && !v.poster) v.poster = v.dataset.poster; };
    if ('IntersectionObserver' in window) {
      const proche = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { poser(e.target); proche.unobserve(e.target); }
      }), { rootMargin: '900px 0px' });
      vs.forEach(v => proche.observe(v));
    } else vs.forEach(poser);

    if (reduced || !('IntersectionObserver' in window)) return;

    const visibles = new Set();
    const jouer = v => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };

    const io = new IntersectionObserver(entrees => entrees.forEach(e => {
      const v = e.target;
      if (e.isIntersecting && e.intersectionRatio >= 0.3) {
        visibles.add(v);
        if (!document.hidden) jouer(v);
      } else {
        visibles.delete(v);
        v.pause();
      }
    }), { threshold: [0, 0.3] });
    vs.forEach(v => io.observe(v));

    /* Onglet en arrière-plan : tout s'arrête ; au retour, seules les
       vidéos encore visibles reprennent. */
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) vs.forEach(v => v.pause());
      else visibles.forEach(jouer);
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
        const avant = bs.find(x => x.getAttribute('aria-selected') === 'true');
        bs.forEach(x => {
          const choisi = x === b;
          x.classList.toggle('est-actif', choisi);
          x.setAttribute('aria-selected', choisi ? 'true' : 'false');
          if (choisi) x.removeAttribute('tabindex'); else x.setAttribute('tabindex', '-1');
          const pan = document.getElementById(x.getAttribute('aria-controls'));
          if (pan) pan.hidden = !choisi;
        });
        /* Prévient qui veut animer le changement (les tarifs). */
        if (avant !== b) liste.dispatchEvent(new CustomEvent('onglet', { detail: { de: bs.indexOf(avant), vers: bs.indexOf(b) } }));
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
     /tarifs · LE SÉLECTEUR DE FAMILLES

     Trois choses, posées sur le sélecteur d'onglets ci-dessus :
       — la pastille bleue glisse sous la famille choisie (transform,
         plus la taille de la pastille : un seul petit élément) ;
       — les lignes de la nouvelle famille arrivent du côté où l'on va,
         l'une après l'autre ;
       — « Voir le détail » déplie sur place ce que comprend une formule.
     Les anciennes adresses (/tarifs#abonnement…) ouvrent la bonne
     famille et déplient la bonne ligne.
     ========================================================= */
  (function tarifs() {
    const bloc = document.querySelector('[data-tf]');
    if (!bloc) return;
    const liste = bloc.querySelector('[role="tablist"]');
    const ind = bloc.querySelector('.tf__ind');
    const bs = [...liste.querySelectorAll('[role="tab"]')];
    bloc.classList.add('tf--js');

    function placer(instant) {
      const b = bs.find(x => x.getAttribute('aria-selected') === 'true') || bs[0];
      if (!ind || !b) return;
      if (instant) ind.style.transition = 'none';
      ind.style.width = b.offsetWidth + 'px';
      ind.style.height = b.offsetHeight + 'px';
      ind.style.transform = `translate(${b.offsetLeft}px,${b.offsetTop}px)`;
      if (instant) { void ind.offsetWidth; ind.style.transition = ''; }
    }
    placer(true);
    bloc.classList.add('tf--pret');
    window.addEventListener('resize', () => placer(true), { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => placer(true));

    liste.addEventListener('onglet', e => {
      placer(false);
      const pan = document.getElementById(bs[e.detail.vers].getAttribute('aria-controls'));
      if (!pan) return;
      pan.style.setProperty('--dx', (e.detail.vers > e.detail.de ? 24 : -24) + 'px');
      pan.classList.remove('tf__p--entre');
      void pan.offsetWidth;
      pan.classList.add('tf__p--entre');
    });

    function plier(btn, ouvrir) {
      const det = document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', ouvrir ? 'true' : 'false');
      btn.querySelector('.tf__al').textContent = ouvrir ? 'Masquer le détail' : 'Voir le détail';
      if (det) det.classList.toggle('est-ouvert', ouvrir);
      btn.closest('.tf__r').classList.toggle('est-ouvert', ouvrir);
    }
    bloc.querySelectorAll('.tf__a[aria-controls]').forEach(btn => {
      btn.hidden = false;
      btn.addEventListener('click', () => plier(btn, btn.getAttribute('aria-expanded') !== 'true'));
    });

    function suivre() {
      const id = decodeURIComponent(location.hash.slice(1));
      if (!id) return;
      const cible = document.getElementById(id);
      if (!cible || !bloc.contains(cible)) return;
      const pan = cible.closest('[role="tabpanel"]');
      if (pan && pan.hidden) {
        const b = bs.find(x => x.getAttribute('aria-controls') === pan.id);
        if (b) b.click();
      }
      const btn = cible.matches('.tf__r') && cible.querySelector('.tf__a[aria-controls]');
      if (btn) plier(btn, true);
      requestAnimationFrame(() => cible.scrollIntoView({ block: cible.matches('.tf__r') ? 'center' : 'start' }));
    }
    suivre();
    window.addEventListener('hashchange', suivre);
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
      /* L'entrée « Assistant » du menu mobile : le menu se referme
         d'abord, sinon le panneau s'ouvrirait derrière lui. */
      if (p.closest('.mobile-menu') && typeof closeMenu === 'function') closeMenu();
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
        const r = await fetch(POINT_ENVOI, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            page: location.pathname, session: sessionMesure(), type: 'panier', panier: texte,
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
          msg.textContent = 'L’envoi n’a pas abouti. Appelez-nous au 06 47 57 13 70, ' +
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

  /* ---------- Les étapes : onglets qui avancent seuls ----------
     Avance toutes les sept secondes tant que la section est à l'écran
     et que le visiteur n'y touche pas. Le premier clic, survol ou
     appui clavier rend la main pour de bon. */
  document.querySelectorAll('[data-mt]').forEach(bloc => {
    const onglets = [...bloc.querySelectorAll('[role="tab"]')];
    const panneaux = onglets.map(b => document.getElementById(b.getAttribute('aria-controls')));
    const DUREE = 7000;
    let actif = 0, minuteur = null, auto = !matchMedia('(prefers-reduced-motion: reduce)').matches, visible = false;
    function montrer(i, focus) {
      actif = (i + onglets.length) % onglets.length;
      onglets.forEach((b, k) => {
        const oui = k === actif;
        b.classList.toggle('est-actif', oui);
        b.setAttribute('aria-selected', String(oui));
        b.tabIndex = oui ? 0 : -1;
        panneaux[k].hidden = !oui;
      });
      if (focus) onglets[actif].focus();
      /* Sur téléphone les étapes forment une bande qui défile : on y
         amène l'étape active, sans faire bouger la page. */
      const bande = onglets[actif].parentElement;
      if (bande.scrollWidth > bande.clientWidth + 2) bande.scrollTo({ left: onglets[actif].offsetLeft - bande.offsetLeft - 8, behavior: 'smooth' });
      relancer();
    }
    function relancer() {
      clearTimeout(minuteur);
      bloc.classList.remove('mt--avance');
      if (!auto || !visible) return;
      void bloc.offsetWidth;                   /* redémarre l'animation de la barre */
      bloc.classList.add('mt--avance');
      minuteur = setTimeout(() => montrer(actif + 1), DUREE);
    }
    const reprendreLaMain = () => { if (auto) { auto = false; relancer(); } };
    bloc.style.setProperty('--mt-duree', DUREE / 1000 + 's');
    onglets.forEach((b, i) => {
      b.addEventListener('click', () => { reprendreLaMain(); montrer(i); });
      b.addEventListener('keydown', e => {
        const k = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
        if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); reprendreLaMain(); montrer(e.key === 'Home' ? 0 : onglets.length - 1, true); }
        else if (k) { e.preventDefault(); reprendreLaMain(); montrer(actif + k, true); }
      });
    });
    bloc.addEventListener('pointerenter', reprendreLaMain);
    bloc.addEventListener('focusin', reprendreLaMain);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(e => { visible = e[0].isIntersecting; relancer(); }, { threshold: 0.35 }).observe(bloc);
    }
  });

  /* ---------- Page Services : la photo du service survolé en fond ----------
     Souris seulement (survol fin). Deux calques <img> superposés : la
     nouvelle photo arrive sur le calque du dessus pendant que l'autre
     reste affichée dessous — un vrai fondu enchaîné, jamais de passage
     par le blanc. Les six photos sont préchargées (et décodées) dès que
     la section est à l'écran. Quitter la liste ramène le fond neutre.
     Tactile : rien de tout ça, le doigt ouvre la page.
     Clic sur un service dont la photo est affichée : View Transition
     vers la page (la photo devient celle du haut de page), ou à défaut
     un rideau qui reprend la photo, puis la navigation. */
  document.querySelectorAll('[data-sv]').forEach(sec => {
    const liens = [...sec.querySelectorAll('.sv__a')];
    const liste = sec.querySelector('.sv__l');
    const calques = [...sec.querySelectorAll('.sv__c')];
    if (!liste || !liens.length || calques.length < 2) return;
    const survol = matchMedia('(hover: hover) and (pointer: fine)');
    const reduit = matchMedia('(prefers-reduced-motion: reduce)');
    const duree = () => reduit.matches ? 150 : 450;
    const adresse = a => (innerWidth * (devicePixelRatio || 1) > 1000 ? a.dataset.photo : a.dataset.photoM);

    /* Préchargement : une fois la page chargée, pour ne pas retarder
       le premier affichage ; ou tout de suite si la souris arrive. */
    const gardees = [];
    let precharge = false;
    const precharger = () => {
      if (precharge || !survol.matches) return;
      precharge = true;
      liens.forEach(a => {
        const im = new Image();
        im.decoding = 'async';
        im.src = adresse(a);
        if (im.decode) im.decode().catch(() => {});
        gardees.push(im);
      });
    };
    const quandCharge = f => { if (document.readyState === 'complete') f(); else addEventListener('load', f, { once: true }); };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { io.disconnect(); quandCharge(precharger); } });
      io.observe(sec);
    } else quandCharge(precharger);
    sec.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') precharger(); });

    let haut = 0, courant = -1, efface = null;
    const montrer = i => {
      if (!survol.matches || i === courant) return;
      courant = i;
      const a = liens[i];
      liens.forEach((x, k) => x.classList.toggle('est-actif', k === i));
      liste.classList.add('a-un-actif');
      const neuf = calques[1 - haut], ancien = calques[haut];
      haut = 1 - haut;
      clearTimeout(efface);
      neuf.classList.add('prep'); neuf.classList.remove('est-vu');
      neuf.style.zIndex = '2'; ancien.style.zIndex = '1';
      neuf.alt = a.dataset.alt || '';
      neuf.src = adresse(a);
      const partir = () => {
        if (courant !== i || calques[haut] !== neuf) return;
        void neuf.offsetWidth;
        neuf.classList.remove('prep'); neuf.classList.add('est-vu');
        sec.classList.add('sv--image');
        /* L'ancienne photo, maintenant couverte, disparaît sans fondu. */
        efface = setTimeout(() => { if (calques[haut] === neuf) { ancien.classList.add('prep'); ancien.classList.remove('est-vu'); } }, duree() + 40);
      };
      (neuf.decode ? neuf.decode() : Promise.resolve()).then(partir, partir);
    };
    const neutre = () => {
      courant = -1;
      clearTimeout(efface);
      calques.forEach(c => { c.classList.remove('prep'); c.classList.remove('est-vu'); });
      sec.classList.remove('sv--image');
      liste.classList.remove('a-un-actif');
      liens.forEach(x => x.classList.remove('est-actif'));
    };
    liens.forEach((a, i) => {
      a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') montrer(i); });
      a.addEventListener('focus', () => { if (survol.matches) montrer(i); });
    });
    liste.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') neutre(); });
    liste.addEventListener('focusout', e => { if (!liste.contains(e.relatedTarget)) neutre(); });

    /* Le clic. Seulement si la photo de CE service est à l'écran :
       sinon (tactile, clavier sans photo, mouvement réduit), lien normal. */
    const vtNatif = 'CSSViewTransitionRule' in window && 'onpageswap' in window;
    liens.forEach((a, i) => a.addEventListener('click', e => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!survol.matches || reduit.matches || courant !== i || !sec.classList.contains('sv--image')) return;
      const dest = new URL(a.href, location.href).pathname.replace(/\.html$/, '');
      const calque = calques[haut];
      if (vtNatif) {
        try { sessionStorage.setItem('mj-vt', dest); } catch (x) { return; }
        calque.style.viewTransitionName = 'svc-photo';
        return;                                   // le navigateur fait la suite
      }
      e.preventDefault();
      try { sessionStorage.setItem('mj-rideau', dest); } catch (x) { /* pas grave */ }
      const rideau = document.createElement('div');
      rideau.className = 'sv-rideau';
      rideau.setAttribute('aria-hidden', 'true');
      const im = new Image();
      im.alt = ''; im.decoding = 'async'; im.src = calque.currentSrc || calque.src;
      rideau.append(im);
      document.body.append(rideau);
      let parti = false;
      const aller = () => { if (!parti) { parti = true; location.href = a.href; } };
      rideau.addEventListener('animationend', aller, { once: true });
      setTimeout(aller, 800);
    }));

    /* Retour arrière : la page revient du cache telle qu'on l'a quittée.
       On retire le rideau et le nom de transition, et on remet le fond
       neutre : rien ne bloque l'écran ni le défilement. */
    addEventListener('pageshow', () => {
      document.querySelectorAll('.sv-rideau').forEach(r => r.remove());
      calques.forEach(c => { c.style.viewTransitionName = ''; });
      neutre();
    });
  });

  /* ---------- Les guides : le panneau survolé s'ouvre ---------- */
  document.querySelectorAll('[data-gx]').forEach(liste => {
    const items = [...liste.children];
    const ouvrir = li => items.forEach(x => x.classList.toggle('est-ouvert', x === li));
    items.forEach(li => {
      li.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') ouvrir(li); });
      li.addEventListener('focusin', () => ouvrir(li));
    });
  });

  /* ---------- Les réalisations : les cartes qui s'empilent ----------
     Les cartes sont collantes (CSS). Ici, on mesure à quel point la
     suivante recouvre chacune, et on l'écrit dans --p (0 à 1) : la
     carte recouverte recule et s'assombrit. On ne calcule que pendant
     que la liste est à l'écran, une fois par image. */
  document.querySelectorAll('[data-pfs]').forEach(liste => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const items = [...liste.children];
    if (items.length < 2) return;
    const cartes = items.map(li => li.querySelector('.pfs__c'));
    let actif = false, attente = false;

    function calculer() {
      attente = false;
      for (let i = 0; i < items.length - 1; i++) {
        const haut = parseFloat(getComputedStyle(items[i]).top) || 0;
        const h = cartes[i].offsetHeight;
        const hautSuiv = parseFloat(getComputedStyle(items[i + 1]).top) || 0;
        const course = Math.max(1, h - (hautSuiv - haut));
        const y = items[i + 1].getBoundingClientRect().top;
        const p = Math.min(1, Math.max(0, (haut + h - y) / course));
        cartes[i].style.setProperty('--p', p.toFixed(3));
      }
    }
    const demander = () => { if (actif && !attente) { attente = true; requestAnimationFrame(calculer); } };

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(e => { actif = e[0].isIntersecting; if (actif) demander(); }).observe(liste);
    } else actif = true;
    window.addEventListener('scroll', demander, { passive: true });
    window.addEventListener('resize', demander, { passive: true });
    demander();
  });

  /* ---------- La mesure d'audience ----------
     Combien de visites, quelles pages, d'où viennent les visiteurs, et
     combien cliquent sur « devis », « appeler » ou « écrire ».

     Ce qui n'est PAS collecté : ni cookie, ni adresse IP, ni empreinte
     du navigateur. Le seul identifiant est un tirage au hasard gardé le
     temps de l'onglet (sessionStorage) : il sert à compter une visite
     une fois, pas à reconnaître quelqu'un d'un jour sur l'autre. C'est
     ce qui permet de se passer du bandeau de consentement (exemption
     CNIL de la mesure d'audience).

     Ne compte que sur mjagency.eu. Le tableau de bord propose de ne
     plus compter ses propres visites (mj-mesure = non). */
  (function mesure() {
    let regle = '';
    try { regle = localStorage.getItem('mj-mesure') || ''; } catch (e) { /* stockage bloqué */ }
    if (regle === 'non') return;
    if (!/(^|\.)mjagency\.eu$/.test(location.hostname) && regle !== 'test') return;
    if (navigator.webdriver && regle !== 'test') return;

    const POINT = FONCTIONS + '/mesure';
    let session = '';
    try {
      session = sessionStorage.getItem('mj-s') || '';
      if (!session) {
        session = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
        sessionStorage.setItem('mj-s', session);
      }
    } catch (e) { session = ''; }

    const l = innerWidth;
    const appareil = l < 768 ? 'mobile' : l < 1100 ? 'tablette' : 'ordinateur';

    /* La source : le paramètre utm_source s'il y en a un (une publication
       Instagram, une carte NFC…), sinon le site d'où l'on arrive. */
    let source = '';
    try {
      const q = new URLSearchParams(location.search);
      source = q.get('utm_source') || q.get('src') || '';
      if (!source && document.referrer) {
        const h = new URL(document.referrer).hostname.replace(/^www\./, '');
        if (!/(^|\.)mjagency\.eu$/.test(h)) source = h;
      }
    } catch (e) { /* referrer illisible */ }
    /* La source vaut pour toute la visite : sans cela, la deuxième page
       lue, arrivée depuis le site lui-même, compterait en « accès direct ». */
    try {
      const gardee = sessionStorage.getItem('mj-src');
      if (gardee !== null) source = gardee || source;
      else sessionStorage.setItem('mj-src', source);
    } catch (e) { /* stockage bloqué */ }

    /* La ville approximative, donnée par l'hébergeur (/api/geo) une fois
       par onglet. Jamais l'adresse IP : seulement pays, ville et le
       centre de la ville, arrondi au kilomètre. */
    let geo = null;
    try { geo = JSON.parse(sessionStorage.getItem('mj-g') || 'null'); } catch (e) { geo = null; }
    const geoPret = geo ? Promise.resolve(geo) : Promise.race([
      fetch('/api/geo', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null),
      new Promise(r => setTimeout(() => r(null), 1500))
    ]).then(g => {
      geo = g && typeof g === 'object' ? { pays: g.pays || '', region: g.region || '', ville: g.ville || '', lat: g.lat, lon: g.lon } : {};
      try { sessionStorage.setItem('mj-g', JSON.stringify(geo)); } catch (e) {}
      return geo;
    });

    function envoyer(t, action) {
      const corps = JSON.stringify(Object.assign({ t, p: location.pathname, s: session, r: source, d: appareil, a: action || '' }, geo || {}));
      /* text/plain : une requête « simple », sans aller-retour CORS préalable. */
      try {
        if (navigator.sendBeacon && navigator.sendBeacon(POINT, new Blob([corps], { type: 'text/plain' }))) return;
      } catch (e) { /* on retombe sur fetch */ }
      fetch(POINT, { method: 'POST', body: corps, keepalive: true, mode: 'no-cors', headers: { 'Content-Type': 'text/plain' } }).catch(() => {});
    }

    geoPret.then(() => envoyer('vue'));

    /* « Toujours là » : toutes les 30 secondes tant que l'onglet est au
       premier plan, pour que le tableau de bord sache qui est en ligne.
       Rien quand l'onglet est caché ; « fin » quand on le quitte. */
    let battement = null;
    const battre = () => {
      clearInterval(battement);
      if (document.visibilityState === 'visible') battement = setInterval(() => envoyer('ping'), 30000);
    };
    battre();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') { envoyer('ping'); battre(); }
      else clearInterval(battement);
    });
    addEventListener('pagehide', () => { clearInterval(battement); envoyer('fin'); });

    document.addEventListener('click', e => {
      const el = e.target.closest && e.target.closest('a, button');
      if (!el) return;
      const href = el.getAttribute('href') || '';
      const action = el.hasAttribute('data-devis') ? 'devis'
        : href.startsWith('tel:') ? 'appel'
        : href.startsWith('mailto:') ? 'email'
        : /instagram\.com|facebook\.com|linkedin\.com|tiktok\.com/.test(href) ? 'réseau social'
        : /^\/(contact|tarifs)(#|$)/.test(href) ? href.replace(/#.*$/, '').slice(1)
        : '';
      if (action) envoyer('clic', action);
    }, { capture: true, passive: true });
  })();
})();
