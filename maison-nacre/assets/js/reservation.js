/* ==========================================================================
   Prise de rendez-vous — Maison Nacre
   Parcours en 3 étapes (prestation, créneau, coordonnées) puis confirmation.
   Les créneaux sont calculés depuis les horaires et les rendez-vous déjà pris :
   une cliente à la fois, donc deux rendez-vous ne se chevauchent jamais.

   Le stockage est interchangeable (voir creerStockage) :
   · « en-ligne » : la base de l'artifact claude.ai (rendez-vous partagés)
   · « api »      : un service de réservation du vrai site (NACRE.api)
   · « demo »     : ce navigateur seulement, pour essayer le parcours
   ========================================================================== */
import { PRESTATIONS, OPTIONS, HORAIRES, REGLES } from './prestations.js';
import { TEINTES, teinte as trouverTeinte } from './teintes.js';

/* ---------- Outils ---------- */
const echapper = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const deux = (n) => String(n).padStart(2, '0');
const cleJour = (d) => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
const depuisCle = (k) => { const [a, m, j] = k.split('-').map(Number); return new Date(a, m - 1, j); };
const heure = (min) => `${Math.floor(min / 60)}h${deux(min % 60)}`;
const duree = (min) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ' ' + deux(min % 60) : ''}`);
const euros = (v) => `${Number.isInteger(v) ? v : v.toFixed(2).replace('.', ',')} €`;
const fmtJour = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const fmtJourCourt = new Intl.DateTimeFormat('fr-FR', { weekday: 'short' });
const fmtMois = new Intl.DateTimeFormat('fr-FR', { month: 'short' });
const chevauche = (a, b) => a.debut < b.fin && b.debut < a.fin;
const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms));
const nouvelId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/* ==========================================================================
   Stockage
   ========================================================================== */
async function creerStockage(config) {
  // 1. Dans claude.ai : la base partagée de l'artifact
  if (window.claude?.use) {
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (db) return stockageEnLigne(db, user);
    } catch (e) { /* on passe au suivant */ }
  }
  // 2. Sur le vrai site, si un service de réservation est branché
  if (config.api) return stockageApi(config.api);
  // 3. Sinon : démonstration, dans ce navigateur
  return stockageDemo();
}

function stockageEnLigne(db, user) {
  return {
    mode: 'en-ligne',
    async peutEcrire() { const v = await user?.can?.('data.write'); return v ?? true; },
    ecouter(cb, erreur) {
      return db.collection('occupation').onSnapshot(
        (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
        (e) => erreur?.(e),
      );
    },
    async reserver(rdv) {
      const uid = await user?.id();
      if (!uid) throw { code: 'interdit' };
      // un verrou court par jour : deux clientes ne prennent pas le même créneau
      const verrou = db.doc(`verrous/${rdv.jour}`);
      let bail = await verrou.acquire({ holder: uid, ttlMs: 10000 });
      if (!bail.acquired) { await attendre(1500); bail = await verrou.acquire({ holder: uid, ttlMs: 10000 }); }
      if (!bail.acquired) throw { code: 'occupe' };
      const jour = await db.collection('occupation').where('jour', '==', rdv.jour).get();
      if (jour.docs.some((d) => chevauche(d.data(), rdv))) throw { code: 'pris' };
      const id = nouvelId();
      try {
        await db.doc(`occupation/${id}`).set({ jour: rdv.jour, debut: rdv.debut, fin: rdv.fin });
        const ref = db.doc(`reservations/${uid}`);
        const avant = await ref.get();
        const liste = avant.exists ? [...(avant.data().rdv || [])] : [];
        liste.push({ ...rdv, id, creeLe: new Date().toISOString() });
        await ref.set({ rdv: liste });
      } catch (e) {
        throw { code: e?.code === 'invalid_argument' ? 'interdit' : (e?.code || 'erreur') };
      }
      return id;
    },
    async estAtelier() { return !!((await user?.isOwner?.()) || (await user?.canEdit?.())); },
    ecouterReservations(cb) {
      return db.collection('reservations').onSnapshot((s) => cb(s.docs.flatMap((d) => (d.data().rdv || []).map((r) => ({ ...r, cliente: d.id })))));
    },
    async annuler(r) {
      await db.doc(`occupation/${r.id}`).delete();
      const ref = db.doc(`reservations/${r.cliente}`);
      const s = await ref.get();
      if (s.exists) await ref.set({ rdv: (s.data().rdv || []).filter((x) => x.id !== r.id) });
    },
  };
}

function stockageApi(base) {
  let minuterie;
  return {
    mode: 'api',
    async peutEcrire() { return true; },
    ecouter(cb, erreur) {
      const charger = () => fetch(`${base}/creneaux`).then((r) => r.json()).then(cb).catch((e) => erreur?.(e));
      charger();
      minuterie = setInterval(charger, 60000);
      return () => clearInterval(minuterie);
    },
    async reserver(rdv) {
      const r = await fetch(`${base}/reservations`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rdv) });
      if (r.status === 409) throw { code: 'pris' };
      if (!r.ok) throw { code: 'erreur' };
      return (await r.json()).id;
    },
    async estAtelier() { return false; },
  };
}

function stockageDemo() {
  const CLE = 'nacre:rdv-demo';
  const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || []; } catch (e) { return []; } };
  const ecrire = (l) => { try { localStorage.setItem(CLE, JSON.stringify(l)); } catch (e) { /* navigation privée */ } };
  const abonnes = new Set();
  return {
    mode: 'demo',
    async peutEcrire() { return true; },
    ecouter(cb) { abonnes.add(cb); cb(lire()); return () => abonnes.delete(cb); },
    async reserver(rdv) {
      const l = lire();
      if (l.some((x) => x.jour === rdv.jour && chevauche(x, rdv))) throw { code: 'pris' };
      const id = nouvelId();
      l.push({ id, jour: rdv.jour, debut: rdv.debut, fin: rdv.fin });
      ecrire(l);
      abonnes.forEach((cb) => cb(lire()));
      return id;
    },
    async estAtelier() { return false; },
  };
}

/* ==========================================================================
   Créneaux
   ========================================================================== */
function creneauxDuJour(date, dureeTotale, occupes, maintenant = new Date()) {
  const h = HORAIRES[date.getDay()];
  if (!h) return null; // fermé
  const [ouverture, fermeture] = h;
  const cle = cleJour(date);
  const pris = occupes.filter((o) => o.jour === cle);
  const memeJour = cle === cleJour(maintenant);
  const plusTot = maintenant.getHours() * 60 + maintenant.getMinutes() + REGLES.delaiHeures * 60;
  const res = [];
  for (let t = ouverture; t + dureeTotale <= fermeture; t += REGLES.pas) {
    if (memeJour && t < plusTot) continue;
    if (pris.some((o) => chevauche(o, { debut: t, fin: t + dureeTotale }))) continue;
    res.push(t);
  }
  return res;
}

/* ==========================================================================
   Le parcours
   ========================================================================== */
export async function monterReservation(racine, { gsap = window.gsap, reduit = false, config = {}, teinte = null } = {}) {
  const $ = (s) => racine.querySelector(s);
  const $$ = (s) => [...racine.querySelectorAll(s)];
  const anime = !reduit && gsap;

  const params = new URLSearchParams(location.search);
  const teinteDepart = teinte || params.get('teinte') || (() => { try { return localStorage.getItem('nacre:teinte'); } catch (e) { return null; } })();
  const etat = {
    etape: 1,
    panier: [],                         // ids de prestations
    french: false, nailArt: 0,
    teinte: trouverTeinte(teinteDepart) ? teinteDepart : '',
    jour: null, debut: null,
    premiere: false,
    occupes: [],
    debutFenetre: 0,                    // index du premier jour affiché
  };
  const pre = PRESTATIONS.find((p) => p.id === params.get('prestation'));
  if (pre) etat.panier.push(pre.id);

  /* ---------- Totaux ---------- */
  const optionPossible = (o) => etat.panier.some((id) => OPTIONS[o].pour.includes(id));
  function lignes() {
    const l = etat.panier.map((id) => { const p = PRESTATIONS.find((x) => x.id === id); return { nom: p.nom, duree: p.duree, prix: p.prix }; });
    if (etat.french && optionPossible('french')) l.push({ nom: OPTIONS.french.nom, duree: OPTIONS.french.duree, prix: OPTIONS.french.prix });
    if (etat.nailArt && optionPossible('nailArt')) {
      const o = OPTIONS.nailArt.parOngle;
      l.push({ nom: `${OPTIONS.nailArt.nom} × ${etat.nailArt}`, duree: o.duree * etat.nailArt, prix: o.prix * etat.nailArt });
    }
    return l;
  }
  const dureeTotale = () => lignes().reduce((s, x) => s + x.duree, 0);
  const sousTotal = () => lignes().reduce((s, x) => s + x.prix, 0);
  const remise = () => (etat.premiere ? Math.round(sousTotal() * REGLES.remiseBienvenue * 100) / 100 : 0);
  const total = () => sousTotal() - remise();

  /* ---------- Squelette ---------- */
  const groupes = [...new Set(PRESTATIONS.map((p) => p.groupe))];
  racine.innerHTML = `
    <header class="resa__tete">
      <p class="mono resa__sur">Prendre rendez-vous</p>
      <h1 class="resa__titre">Votre moment<br>à l'atelier.</h1>
      <p class="resa__infos mono"><span>Maison Nacre — Centre-ville, Sète</span><span>Mar — Sam · 9h30 – 19h</span><span>★ ${echapper(config.note || '4,9')}/5 sur Google</span></p>
    </header>

    <div class="resa__progression" aria-hidden="true">
      <ol class="resa__etapes mono">
        <li data-n="1"><span>01</span>Prestation</li>
        <li data-n="2"><span>02</span>Créneau</li>
        <li data-n="3"><span>03</span>Coordonnées</li>
      </ol>
      <div class="resa__barre"><i></i></div>
    </div>

    <p class="resa__mode mono" hidden></p>

    <div class="resa__grille">
      <div class="resa__panneaux">

        <section class="resa__panneau" data-etape="1" aria-labelledby="resa-t1">
          <h2 class="resa__h2" id="resa-t1" tabindex="-1">Choisissez votre prestation</h2>
          ${groupes.map((g) => `
            <h3 class="resa__groupe mono">${echapper(g)}</h3>
            <ul class="resa__liste">
              ${PRESTATIONS.filter((p) => p.groupe === g).map((p) => `
                <li class="resa__presta">
                  <div class="resa__presta-txt">
                    <p class="resa__presta-nom">${echapper(p.nom)}</p>
                    <p class="resa__presta-detail mono">${duree(p.duree)} · ${echapper(p.detail)}</p>
                  </div>
                  <p class="resa__presta-prix">${euros(p.prix)}</p>
                  <button type="button" class="resa__choisir" data-presta="${p.id}" aria-pressed="false">Choisir</button>
                </li>`).join('')}
            </ul>`).join('')}

          <div class="resa__options" hidden>
            <h3 class="resa__groupe mono">Options</h3>
            <label class="resa__option">
              <input type="checkbox" data-option="french">
              <span><b>${OPTIONS.french.nom}</b><span class="mono">+${duree(OPTIONS.french.duree)}</span></span>
              <span class="resa__option-prix">+${euros(OPTIONS.french.prix)}</span>
            </label>
            <div class="resa__option">
              <span><b>${OPTIONS.nailArt.nom}</b><span class="mono">${euros(OPTIONS.nailArt.parOngle.prix)} et ${OPTIONS.nailArt.parOngle.duree} min par ongle</span></span>
              <span class="resa__compteur">
                <button type="button" data-ongles="-1" aria-label="Un ongle de moins">−</button>
                <output class="resa__ongles" aria-live="polite">0</output>
                <button type="button" data-ongles="1" aria-label="Un ongle de plus">+</button>
              </span>
            </div>
          </div>

          <div class="resa__teintes-bloc">
            <h3 class="resa__groupe mono">Votre teinte <span>(facultatif)</span></h3>
            <div class="resa__teintes" role="radiogroup" aria-label="Votre teinte">
              <button type="button" class="couleur" role="radio" data-teinte="" aria-checked="false"><span class="couleur__nom">Je choisirai sur place</span></button>
              ${TEINTES.map((t) => `<button type="button" class="couleur" role="radio" data-teinte="${t.cle}" aria-checked="false"><span class="couleur__pastille${t.paillettes ? ' couleur__pastille--paillettes' : ''}" style="--c:${t.flacon}"></span><span class="couleur__nom">${echapper(t.nom)}</span></button>`).join('')}
            </div>
          </div>

          <div class="resa__actions">
            <button type="button" class="bouton bouton--vernis resa__suivant" data-aller="2" disabled><span class="bouton__txt">Choisir un créneau</span><span class="bouton__fleche" aria-hidden="true">→</span></button>
          </div>
        </section>

        <section class="resa__panneau" data-etape="2" aria-labelledby="resa-t2" hidden>
          <h2 class="resa__h2" id="resa-t2" tabindex="-1">Choisissez votre créneau</h2>
          <p class="resa__aide">Durée du rendez-vous : <b class="resa__duree"></b>. Une seule cliente à la fois : ce créneau est entièrement pour vous.</p>
          <div class="resa__jours-tete">
            <button type="button" class="resa__fleche" data-semaine="-1" aria-label="Jours précédents">←</button>
            <p class="resa__mois mono" aria-live="polite"></p>
            <button type="button" class="resa__fleche" data-semaine="1" aria-label="Jours suivants">→</button>
          </div>
          <div class="resa__jours" role="listbox" aria-label="Jour du rendez-vous"></div>
          <div class="resa__heures" aria-live="polite"></div>
          <p class="resa__etat mono" hidden></p>
          <div class="resa__actions">
            <button type="button" class="lien-fleche resa__retour" data-aller="1">← Modifier la prestation</button>
            <button type="button" class="bouton bouton--vernis resa__suivant" data-aller="3" disabled><span class="bouton__txt">Continuer</span><span class="bouton__fleche" aria-hidden="true">→</span></button>
          </div>
        </section>

        <section class="resa__panneau" data-etape="3" aria-labelledby="resa-t3" hidden>
          <h2 class="resa__h2" id="resa-t3" tabindex="-1">Vos coordonnées</h2>
          <form class="resa__form" novalidate>
            <div class="resa__champs">
              <label class="champ"><span>Prénom *</span><input name="prenom" autocomplete="given-name" required></label>
              <label class="champ"><span>Nom *</span><input name="nom" autocomplete="family-name" required></label>
              <label class="champ"><span>Téléphone *</span><input name="tel" type="tel" autocomplete="tel" inputmode="tel" required placeholder="06 12 34 56 78"></label>
              <label class="champ"><span>E-mail</span><input name="email" type="email" autocomplete="email" placeholder="pour recevoir le récapitulatif"></label>
              <label class="champ champ--large"><span>Un mot pour l'atelier</span><textarea name="note" rows="3" placeholder="Une inspiration, une allergie, un événement…"></textarea></label>
            </div>
            <label class="resa__case"><input type="checkbox" name="premiere"><span>C'est ma première visite chez Maison Nacre <b class="mono">−10 % avec le code ${echapper(config.code || 'NACRE10')}</b></span></label>
            <label class="resa__case"><input type="checkbox" name="accord" required><span>J'accepte que Maison Nacre conserve ces informations pour gérer mon rendez-vous (voir la <a href="confidentialite.html">politique de confidentialité</a>). *</span></label>
            <p class="resa__erreur" role="alert" hidden></p>
            <div class="resa__actions">
              <button type="button" class="lien-fleche resa__retour" data-aller="2">← Changer de créneau</button>
              <button type="submit" class="bouton bouton--vernis resa__confirmer"><span class="bouton__txt">Confirmer le rendez-vous</span><span class="bouton__fleche" aria-hidden="true">→</span></button>
            </div>
          </form>
        </section>

        <section class="resa__panneau resa__merci" data-etape="4" aria-labelledby="resa-t4" hidden>
          <svg class="resa__sceau" viewBox="0 0 120 160" aria-hidden="true">
            <path class="resa__sceau-ongle" d="M60 6 C 88 34 106 70 106 104 C 106 134 86 154 60 154 C 34 154 14 134 14 104 C 14 70 32 34 60 6 Z"/>
            <path class="resa__sceau-coche" d="M38 98 L54 114 L84 78" pathLength="1"/>
          </svg>
          <h2 class="resa__h2" id="resa-t4" tabindex="-1"></h2>
          <dl class="resa__resume"></dl>
          <div class="resa__actions resa__actions--merci">
            <button type="button" class="bouton bouton--vernis resa__agenda"><span class="bouton__txt">Ajouter à mon agenda</span></button>
            <a class="bouton bouton--contour resa__wa" target="_blank" rel="noopener"><span class="bouton__txt">Prévenir l'atelier sur WhatsApp</span></a>
            <a class="lien-fleche resa__accueil" href="index.html">Retour à l'accueil <span aria-hidden="true">→</span></a>
          </div>
        </section>
      </div>

      <aside class="resa__recap" aria-label="Récapitulatif">
        <p class="mono resa__recap-titre">Votre rendez-vous</p>
        <ul class="resa__recap-lignes"></ul>
        <p class="resa__recap-vide">Aucune prestation choisie.</p>
        <dl class="resa__recap-infos"></dl>
        <p class="resa__recap-total"><span>Total</span><b></b></p>
        <p class="resa__recap-note mono">Règlement sur place. Annulation gratuite jusqu'à 24 h avant.</p>
      </aside>
    </div>

    <div class="resa__collant">
      <span class="resa__collant-total"></span>
      <button type="button" class="bouton bouton--vernis resa__collant-btn"><span class="bouton__txt">Continuer</span></button>
    </div>

    <section class="resa__atelier" hidden aria-labelledby="resa-atelier">
      <h2 class="resa__h2" id="resa-atelier">Espace atelier <span class="mono">— visible par vous seule</span></h2>
      <div class="resa__atelier-liste"></div>
    </section>`;

  /* ---------- Rendu du récapitulatif ---------- */
  function rendreRecap() {
    const l = lignes();
    const ul = $('.resa__recap-lignes');
    ul.replaceChildren(...l.map((x) => {
      const li = document.createElement('li');
      const n = document.createElement('span'); n.textContent = x.nom;
      const p = document.createElement('b'); p.textContent = euros(x.prix);
      li.append(n, p);
      return li;
    }));
    $('.resa__recap-vide').hidden = l.length > 0;
    const infos = [];
    if (l.length) infos.push(['Durée', duree(dureeTotale())]);
    const t = trouverTeinte(etat.teinte);
    if (t) infos.push(['Teinte', t.nom]);
    if (etat.jour && etat.debut != null) infos.push(['Le', `${fmtJour.format(depuisCle(etat.jour))} à ${heure(etat.debut)}`]);
    if (remise()) infos.push(['Bienvenue', `−${euros(remise())}`]);
    $('.resa__recap-infos').replaceChildren(...infos.flatMap(([k, v]) => { const dt = document.createElement('dt'); dt.textContent = k; const dd = document.createElement('dd'); dd.textContent = v; return [dt, dd]; }));
    $('.resa__recap-total b').textContent = l.length ? euros(total()) : '—';
    $('.resa__collant-total').textContent = l.length ? `${euros(total())} · ${duree(dureeTotale())}` : 'Choisissez une prestation';
    $('.resa__duree').textContent = duree(dureeTotale());
    $('.resa__suivant[data-aller="2"]').disabled = !l.length;
    $('.resa__suivant[data-aller="3"]').disabled = etat.debut == null;
    majCollant();
  }

  /* ---------- Étape 1 ---------- */
  function rendreEtape1() {
    $$('.resa__choisir').forEach((b) => {
      const on = etat.panier.includes(b.dataset.presta);
      b.setAttribute('aria-pressed', String(on));
      b.textContent = on ? 'Choisie ✓' : 'Choisir';
      b.closest('.resa__presta').classList.toggle('est-choisie', on);
    });
    const opts = optionPossible('french') || optionPossible('nailArt');
    $('.resa__options').hidden = !opts;
    $('[data-option="french"]').checked = etat.french;
    $('.resa__ongles').textContent = etat.nailArt;
    $$('.resa__teintes .couleur').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.teinte === etat.teinte)));
    rendreRecap();
  }
  racine.addEventListener('click', (e) => {
    const b = e.target.closest('[data-presta]');
    if (b) {
      const id = b.dataset.presta;
      etat.panier = etat.panier.includes(id) ? etat.panier.filter((x) => x !== id) : [...etat.panier, id];
      etat.debut = null; // la durée change : le créneau est à revoir
      rendreEtape1();
      if (anime && etat.panier.includes(id)) gsap.fromTo(b, { scale: .92 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.5)' });
      return;
    }
    const o = e.target.closest('[data-ongles]');
    if (o) {
      etat.nailArt = Math.max(0, Math.min(OPTIONS.nailArt.parOngle.max, etat.nailArt + Number(o.dataset.ongles)));
      etat.debut = null;
      rendreEtape1();
      return;
    }
    const t = e.target.closest('.resa__teintes .couleur');
    if (t) { etat.teinte = t.dataset.teinte; rendreEtape1(); return; }
    const a = e.target.closest('[data-aller]');
    if (a && !a.disabled) { allerA(Number(a.dataset.aller)); return; }
    const j = e.target.closest('[data-jour]');
    if (j && !j.disabled) { etat.jour = j.dataset.jour; etat.debut = null; rendreEtape2(); return; }
    const h = e.target.closest('[data-debut]');
    if (h) { etat.debut = Number(h.dataset.debut); rendreEtape2(); rendreRecap(); return; }
    const s = e.target.closest('[data-semaine]');
    if (s) { etat.debutFenetre = Math.max(0, Math.min(REGLES.joursOuverts - 7, etat.debutFenetre + 7 * Number(s.dataset.semaine))); rendreEtape2(); return; }
    const p = e.target.closest('[data-proposer]');
    if (p) { etat.jour = p.dataset.proposer; etat.debut = Number(p.dataset.debutPropose); rendreEtape2(); rendreRecap(); }
  });
  $('[data-option="french"]').addEventListener('change', (e) => { etat.french = e.target.checked; etat.debut = null; rendreEtape1(); });

  /* ---------- Étape 2 ---------- */
  const aujourdhui = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const jourN = (n) => { const d = aujourdhui(); d.setDate(d.getDate() + n); return d; };

  function prochainLibre() {
    for (let n = 0; n < REGLES.joursOuverts; n++) {
      const d = jourN(n);
      const c = creneauxDuJour(d, dureeTotale(), etat.occupes);
      if (c && c.length) return { jour: cleJour(d), debut: c[0] };
    }
    return null;
  }

  function rendreEtape2() {
    const dt = dureeTotale();
    const jours = [];
    for (let n = etat.debutFenetre; n < Math.min(REGLES.joursOuverts, etat.debutFenetre + 14); n++) jours.push(jourN(n));
    $('.resa__mois').textContent = `${fmtJour.format(jours[0]).replace(/^\w+ /, '')} — ${fmtJour.format(jours[jours.length - 1]).replace(/^\w+ /, '')}`;
    $('[data-semaine="-1"]').disabled = etat.debutFenetre === 0;
    $('[data-semaine="1"]').disabled = etat.debutFenetre + 14 >= REGLES.joursOuverts;

    const conteneur = $('.resa__jours');
    conteneur.replaceChildren(...jours.map((d) => {
      const c = creneauxDuJour(d, dt, etat.occupes);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'resa__jour';
      b.dataset.jour = cleJour(d);
      b.setAttribute('role', 'option');
      const ferme = c === null, complet = c && !c.length;
      b.disabled = ferme || complet;
      b.setAttribute('aria-selected', String(etat.jour === b.dataset.jour));
      b.innerHTML = `<span class="mono">${echapper(fmtJourCourt.format(d).replace('.', ''))}</span><b>${d.getDate()}</b><span class="mono">${echapper(fmtMois.format(d).replace('.', ''))}</span><small class="mono">${ferme ? 'Fermé' : complet ? 'Complet' : `${c.length} créneau${c.length > 1 ? 'x' : ''}`}</small>`;
      return b;
    }));

    // premier jour ouvert avec des créneaux, si rien n'est choisi
    if (!etat.jour) {
      const libre = jours.find((d) => { const c = creneauxDuJour(d, dt, etat.occupes); return c && c.length; });
      if (libre) { etat.jour = cleJour(libre); return rendreEtape2(); }
    }

    const heures = $('.resa__heures');
    if (!etat.jour) { heures.replaceChildren(); return; }
    const d = depuisCle(etat.jour);
    const c = creneauxDuJour(d, dt, etat.occupes) || [];
    if (etat.debut != null && !c.includes(etat.debut)) etat.debut = null; // pris entre-temps
    if (!c.length) {
      const p = prochainLibre();
      heures.innerHTML = `<p class="resa__vide">Plus de créneau ce jour-là.${p ? ` <button type="button" class="lien-fleche" data-proposer="${p.jour}" data-debut-propose="${p.debut}">Prochain créneau libre : ${echapper(fmtJour.format(depuisCle(p.jour)))} à ${heure(p.debut)} →</button>` : ''}</p>`;
    } else {
      const moments = [['Matin', (t) => t < 720], ['Après-midi', (t) => t >= 720 && t < 1020], ['Fin de journée', (t) => t >= 1020]];
      heures.innerHTML = `<p class="resa__jour-choisi">${echapper(fmtJour.format(d))}</p>` + moments.map(([nom, f]) => {
        const l = c.filter(f);
        if (!l.length) return '';
        return `<div class="resa__moment"><p class="mono">${nom}</p><div class="resa__creneaux">${l.map((t) => `<button type="button" class="resa__creneau" data-debut="${t}" aria-pressed="${t === etat.debut}">${heure(t)}</button>`).join('')}</div></div>`;
      }).join('');
    }
    $('.resa__suivant[data-aller="3"]').disabled = etat.debut == null;
    majCollant();
  }

  /* ---------- Navigation entre étapes ---------- */
  function allerA(n) {
    if (n === 2 && !etat.panier.length) return;
    if (n === 3 && etat.debut == null) return;
    const avant = $(`.resa__panneau[data-etape="${etat.etape}"]`);
    const apres = $(`.resa__panneau[data-etape="${n}"]`);
    etat.etape = n;
    if (n === 2) rendreEtape2();
    $$('.resa__etapes li').forEach((li) => {
      li.classList.toggle('est-faite', Number(li.dataset.n) < n);
      li.classList.toggle('est-active', Number(li.dataset.n) === n);
    });
    const barre = $('.resa__barre i');
    const prog = Math.min(1, (n - 1) / 2 + (n === 4 ? 0 : .02));
    if (anime) gsap.to(barre, { scaleX: n === 4 ? 1 : prog, duration: .9, ease: 'expo.out' }); else barre.style.transform = `scaleX(${n === 4 ? 1 : prog})`;
    const montrer = () => {
      avant.hidden = true;
      apres.hidden = false;
      racine.closest('.calque-resa')?.scrollTo({ top: 0 });
      if (racine.closest('.calque-resa') == null) scrollTo({ top: racine.getBoundingClientRect().top + scrollY - 90 });
      $('.resa__h2', apres)?.focus({ preventScroll: true });
      if (anime) gsap.fromTo(apres, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .7, ease: 'expo.out' });
    };
    if (anime && avant !== apres) gsap.to(avant, { autoAlpha: 0, y: -16, duration: .25, ease: 'power2.in', onComplete: () => { gsap.set(avant, { clearProps: 'all' }); montrer(); } });
    else montrer();
    racine.classList.toggle('est-finie', n === 4);
    majCollant();
  }
  function majCollant() {
    const btn = $('.resa__collant-btn');
    const libelle = { 1: 'Choisir un créneau', 2: 'Continuer', 3: 'Confirmer' }[etat.etape];
    $('.resa__collant').hidden = etat.etape === 4;
    if (!libelle) return;
    $('.bouton__txt', btn).textContent = libelle;
    btn.disabled = (etat.etape === 1 && !etat.panier.length) || (etat.etape === 2 && etat.debut == null);
  }
  $('.resa__collant-btn').addEventListener('click', () => {
    if (etat.etape === 3) $('.resa__form').requestSubmit(); else allerA(etat.etape + 1);
  });

  /* ---------- Étape 3 : confirmation ---------- */
  const form = $('.resa__form');
  form.premiere.addEventListener('change', () => { etat.premiere = form.premiere.checked; rendreRecap(); });
  form.addEventListener('input', () => { $('.resa__erreur').hidden = true; });
  const stockageP = creerStockage(config);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('.resa__erreur');
    const v = Object.fromEntries(new FormData(form));
    const tel = (v.tel || '').replace(/[\s.-]/g, '');
    let message = '';
    if (!v.prenom?.trim() || !v.nom?.trim()) message = 'Indiquez votre prénom et votre nom.';
    else if (!/^(\+33|0)[1-9]\d{8}$/.test(tel)) message = 'Ce numéro de téléphone ne semble pas complet (10 chiffres).';
    else if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) message = 'Cette adresse e-mail ne semble pas valide.';
    else if (!form.accord.checked) message = 'Merci d’accepter la conservation de vos informations pour gérer le rendez-vous.';
    err.hidden = !message;
    err.textContent = message;
    if (message) return;

    const btn = $('.resa__confirmer');
    btn.disabled = true;
    $('.bouton__txt', btn).textContent = 'Réservation…';
    const rdv = {
      jour: etat.jour, debut: etat.debut, fin: etat.debut + dureeTotale(),
      prestations: lignes().map((x) => x.nom), total: total(), remise: remise(),
      teinte: trouverTeinte(etat.teinte)?.nom || '',
      prenom: v.prenom.trim(), nom: v.nom.trim(), tel, email: (v.email || '').trim(), note: (v.note || '').trim().slice(0, 500),
      premiere: etat.premiere,
    };
    try {
      const stockage = await stockageP;
      await stockage.reserver(rdv);
      try { if (etat.teinte) localStorage.setItem('nacre:teinte', etat.teinte); } catch (x) { /* */ }
      afficherMerci(rdv);
    } catch (x) {
      const textes = {
        pris: 'Ce créneau vient d’être réservé par une autre cliente. Choisissez-en un autre, il est déjà retiré de la liste.',
        occupe: 'Une autre réservation est en cours sur ce jour. Réessayez dans quelques secondes.',
        interdit: 'Cette page de démonstration n’enregistre pas les réservations avec votre niveau d’accès.',
      };
      err.textContent = textes[x?.code] || 'La réservation n’a pas pu être enregistrée. Réessayez, ou appelez l’atelier.';
      err.hidden = false;
      if (x?.code === 'pris') { etat.debut = null; setTimeout(() => allerA(2), 1800); }
    } finally {
      btn.disabled = false;
      $('.bouton__txt', btn).textContent = 'Confirmer le rendez-vous';
    }
  });

  /* ---------- Merci ---------- */
  function afficherMerci(rdv) {
    const d = depuisCle(rdv.jour);
    const quand = `${fmtJour.format(d)} à ${heure(rdv.debut)}`;
    $('#resa-t4').textContent = `C'est réservé, ${rdv.prenom}.`;
    const lignesResume = [
      ['Quand', quand],
      ['Durée', duree(rdv.fin - rdv.debut)],
      ['Prestation', rdv.prestations.join(' + ')],
      ...(rdv.teinte ? [['Teinte', rdv.teinte]] : []),
      ['Total', `${euros(rdv.total)}${rdv.remise ? ` (dont −${euros(rdv.remise)} de bienvenue)` : ''}`],
      ['Où', 'Maison Nacre — Centre-ville, 34200 Sète'],
    ];
    $('.resa__resume').replaceChildren(...lignesResume.flatMap(([k, val]) => { const dt = document.createElement('dt'); dt.className = 'mono'; dt.textContent = k; const dd = document.createElement('dd'); dd.textContent = val; return [dt, dd]; }));
    const couleur = TEINTES.find((t) => t.nom === rdv.teinte)?.flacon || '#6E1F2B';
    $('.resa__sceau-ongle').style.fill = couleur;
    const texteWa = `Bonjour Maison Nacre, je viens de réserver : ${rdv.prestations.join(' + ')} le ${quand}, au nom de ${rdv.prenom} ${rdv.nom}.`;
    $('.resa__wa').href = `https://wa.me/${config.whatsapp || '33600000000'}?text=${encodeURIComponent(texteWa)}`;
    $('.resa__agenda').onclick = () => telechargerIcs(rdv, config);
    allerA(4);
    if (anime) {
      gsap.timeline({ delay: .35 })
        .fromTo('.resa__sceau', { scale: .4, rotate: -18, autoAlpha: 0 }, { scale: 1, rotate: 0, autoAlpha: 1, duration: 1.1, ease: 'elastic.out(1,.55)' })
        .fromTo('.resa__sceau-coche', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .6, ease: 'power2.inOut' }, '-=.5')
        .from('.resa__resume > *', { autoAlpha: 0, y: 12, stagger: .04, duration: .5 }, '-=.3');
    } else $('.resa__sceau-coche').style.strokeDashoffset = 0;
  }

  /* ---------- Mode de stockage, espace atelier ---------- */
  const stockage = await stockageP;
  const mode = $('.resa__mode');
  if (stockage.mode === 'demo') {
    mode.hidden = false;
    mode.textContent = 'Mode démonstration : les rendez-vous sont gardés dans ce navigateur seulement.';
  } else if (stockage.mode === 'en-ligne' && (await stockage.peutEcrire()) === false) {
    mode.hidden = false;
    mode.textContent = 'Page de démonstration : avec votre niveau d’accès, vous pouvez parcourir les créneaux mais pas réserver.';
  }
  let attente = setTimeout(() => { $('.resa__etat').hidden = false; $('.resa__etat').textContent = 'Les disponibilités mettent du temps à arriver… elles s’afficheront dès que possible.'; }, 10000);
  stockage.ecouter((liste) => {
    clearTimeout(attente);
    $('.resa__etat').hidden = true;
    etat.occupes = (liste || []).map((o) => ({ jour: o.jour, debut: Number(o.debut), fin: Number(o.fin) }));
    if (etat.etape === 2) rendreEtape2();
  }, () => { clearTimeout(attente); $('.resa__etat').hidden = false; $('.resa__etat').textContent = 'Les disponibilités ne peuvent pas être chargées pour le moment. Appelez l’atelier au 06 00 00 00 00.'; });

  if (await stockage.estAtelier?.()) {
    const zone = $('.resa__atelier');
    zone.hidden = false;
    stockage.ecouterReservations((rdvs) => rendreAtelier(zone, rdvs, stockage));
  }

  rendreEtape1();
  allerA(1);
  return { etat };
}

/* Espace atelier : les rendez-vous à venir, du plus proche au plus lointain */
function rendreAtelier(zone, rdvs, stockage) {
  const liste = zone.querySelector('.resa__atelier-liste');
  const aVenir = rdvs.filter((r) => r.jour >= cleJour(new Date())).sort((a, b) => (a.jour + deux(a.debut)).localeCompare(b.jour + deux(b.debut)) || a.debut - b.debut);
  if (!aVenir.length) { liste.innerHTML = '<p class="resa__vide">Aucun rendez-vous à venir.</p>'; return; }
  liste.replaceChildren(...aVenir.map((r) => {
    const art = document.createElement('article');
    art.className = 'resa__rdv';
    const quand = document.createElement('p'); quand.className = 'mono';
    quand.textContent = `${fmtJour.format(depuisCle(r.jour))} · ${heure(r.debut)} – ${heure(r.fin)}`;
    const qui = document.createElement('p'); qui.className = 'resa__rdv-qui';
    qui.textContent = `${r.prenom} ${r.nom}`;
    const quoi = document.createElement('p');
    quoi.textContent = `${(r.prestations || []).join(' + ')}${r.teinte ? ` · ${r.teinte}` : ''} · ${euros(Number(r.total) || 0)}${r.premiere ? ' · première visite' : ''}`;
    const contact = document.createElement('p'); contact.className = 'mono';
    const tel = document.createElement('a'); tel.href = `tel:${String(r.tel).replace(/[^+\d]/g, '')}`; tel.textContent = r.tel;
    contact.append(tel);
    if (r.email) { contact.append(' · '); const m = document.createElement('a'); m.href = `mailto:${r.email}`; m.textContent = r.email; contact.append(m); }
    art.append(quand, qui, quoi, contact);
    if (r.note) { const n = document.createElement('p'); n.className = 'resa__rdv-note'; n.textContent = `« ${r.note} »`; art.append(n); }
    const annuler = document.createElement('button');
    annuler.type = 'button'; annuler.className = 'lien-fleche'; annuler.textContent = 'Annuler ce rendez-vous';
    annuler.addEventListener('click', async () => {
      if (!confirm(`Annuler le rendez-vous de ${r.prenom} ${r.nom} ? Le créneau redevient libre.`)) return;
      annuler.disabled = true;
      try { await stockage.annuler(r); } catch (e) { annuler.disabled = false; alert('L’annulation n’a pas pu être enregistrée.'); }
    });
    art.append(annuler);
    return art;
  }));
}

/* Fichier .ics pour l'agenda du téléphone */
async function telechargerIcs(rdv, config) {
  const d = depuisCle(rdv.jour);
  const t = (min) => `${d.getFullYear()}${deux(d.getMonth() + 1)}${deux(d.getDate())}T${deux(Math.floor(min / 60))}${deux(min % 60)}00`;
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Maison Nacre//Reservation//FR', 'BEGIN:VEVENT',
    `UID:${nouvelId()}@maison-nacre.fr`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
    `DTSTART;TZID=Europe/Paris:${t(rdv.debut)}`, `DTEND;TZID=Europe/Paris:${t(rdv.fin)}`,
    `SUMMARY:Maison Nacre — ${rdv.prestations.join(' + ')}`,
    'LOCATION:Maison Nacre\\, Centre-ville\\, 34200 Sète',
    `DESCRIPTION:Rendez-vous au nom de ${rdv.prenom} ${rdv.nom}. Une question : ${config.telephone || '06 00 00 00 00'}`,
    'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Rendez-vous Maison Nacre', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const nom = `maison-nacre-${rdv.jour}.ics`;
  // dans claude.ai : la capacité « downloads » ; ailleurs, un lien classique
  const dl = window.claude?.use ? await window.claude.use('downloads').catch(() => null) : null;
  if (dl) { try { await dl.save({ filename: nom, data: new Blob([ics], { type: 'text/calendar' }) }); return; } catch (e) { /* refusé : on tente le lien */ } }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = nom;
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
