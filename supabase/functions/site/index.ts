/* =========================================================
   MJ AGENCY — Les routes serveur du site

     POST /site/contact   une demande (devis, message, panier, audit,
                          accès espace projet). Elle est rangée dans la
                          base et se lit dans le tableau de bord (/stats,
                          onglet Demandes) ; une alerte part sur les
                          téléphones abonnés. Plus d'email à l'agence :
                          seulement si la base est injoignable, en secours,
                          pour qu'aucune demande ne se perde.
     POST /site/mesure    une page vue ou un clic. Mesure d'audience
                          sans cookie, sans adresse IP, sans identifiant
                          qui survive à l'onglet : exemptée de
                          consentement au sens de la CNIL.
     POST /site/stats     les chiffres du tableau de bord, contre le
                          code d'accès.
     POST /site/direct    qui est sur le site en ce moment, et les
                          derniers événements (même code).
     POST /site/demandes      la boîte des demandes (filtre, recherche)
     POST /site/demande       une demande en entier, marquée comme lue
     POST /site/demande-maj   changer son statut ou sa note interne
                              (ces trois-là contre le code, comme /stats)
     POST /site/rapport   le résumé de la semaine, envoyé le lundi par
                          la tâche planifiée de la base (secret en base).

   Réglages lus dans la table site_reglages (modifiables sans redéployer) :
     mail_from        expéditeur une fois le domaine vérifié chez Resend ;
                      tant qu'il est vide, pas d'accusé de réception
     mail_to          destinataire, si différent de la boîte de l'agence
     vapid_public     clé publique des notifications (Web Push)
     vapid_prive      clé privée correspondante (JWK)
     rapport_secret   secret attendu par /site/rapport

   Les appareils abonnés aux alertes sont dans site_abonnements
   (POST /site/abonner, /site/desabonner, /site/essai — avec le code).

   Ce code tourne chez Supabase (Paris). Les secrets — la clé Resend
   notamment — sont dans les secrets du projet, jamais ici :
     RESEND_API_KEY   obligatoire pour l'email
     MAIL_FROM        facultatif, « MJ Agency <contact@…> » une fois le
                      domaine vérifié chez Resend
     MAIL_TO          facultatif, destinataire si différent
   ========================================================= */
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import { pousser } from './push.ts';

const ORIGINES = new Set([
  'https://www.mjagency.eu',
  'https://mjagency.eu',
  'https://mjagency-omega.vercel.app',
  'http://127.0.0.1:8100',
  'http://localhost:8100',
]);

const DESTINATAIRE_PAR_DEFAUT = 'mjagency.officiel@gmail.com';
const EXPEDITEUR_PAR_DEFAUT = 'MJ Agency <onboarding@resend.dev>';

const MAX = { nom: 120, email: 160, societe: 160, message: 4000, lien: 300,
              telephone: 40, offre: 80, ville: 80, siret: 20, panier: 4000, page: 200 };

const base = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  { auth: { persistSession: false } },
);

const coupe = (v: unknown, n: number) => String(v == null ? '' : v).trim().slice(0, n);
const estEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const uneLigne = (v: string) => v.replace(/[\r\n]+/g, ' ');
const echappe = (v: string) => String(v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function entetes(req: Request): Record<string, string> {
  const o = req.headers.get('origin') || '';
  const h: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Vary': 'Origin',
  };
  if (ORIGINES.has(o)) {
    h['Access-Control-Allow-Origin'] = o;
    h['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'content-type, accept';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}

const json = (req: Request, corps: unknown, statut = 200) =>
  new Response(JSON.stringify(corps), { status: statut, headers: entetes(req) });

async function lire(req: Request): Promise<Record<string, unknown>> {
  /* Un corps de plus de 20 ko n'est jamais un formulaire de ce site. */
  const t = await req.text();
  if (t.length > 20000) return {};
  try { const o = JSON.parse(t || '{}'); return o && typeof o === 'object' ? o : {}; }
  catch { return {}; }
}

/* Les réglages, relus au plus une fois par minute. */
let reglagesCache: { t: number; v: Record<string, string> } | null = null;
async function reglages(): Promise<Record<string, string>> {
  if (reglagesCache && Date.now() - reglagesCache.t < 60000) return reglagesCache.v;
  const { data } = await base.from('site_reglages').select('cle, valeur')
    .in('cle', ['mail_from', 'mail_to', 'vapid_public', 'vapid_prive', 'rapport_secret']);
  const v: Record<string, string> = {};
  for (const l of data || []) if (l.valeur) v[l.cle] = String(l.valeur);
  reglagesCache = { t: Date.now(), v };
  return v;
}

/* L'alerte sur téléphone, par Web Push, vers chaque appareil abonné
   depuis le tableau de bord. Elle ne contient AUCUNE donnée du
   prospect : le type de demande et le lien du tableau de bord. Le
   détail se lit dans /stats, derrière le code. */
async function alerter(titre: string, texte: string, tag = 'mj', url = '/stats') {
  const R = await reglages();
  if (!R.vapid_public || !R.vapid_prive) return { envoyes: 0 };
  const { data: abos } = await base.from('site_abonnements').select('endpoint, p256dh, auth');
  let envoyes = 0;
  await Promise.all((abos || []).map(async ab => {
    try {
      const st = await pousser(ab, { titre, texte, tag, url }, JSON.parse(R.vapid_prive), R.vapid_public, 'https://www.mjagency.eu');
      if (st === 404 || st === 410) await base.from('site_abonnements').delete().eq('endpoint', ab.endpoint);
      else if (st >= 200 && st < 300) envoyes++;
      else console.error('push', st, new URL(ab.endpoint).host);
    } catch (e) { console.error('push injoignable', String(e)); }
  }));
  return { envoyes, abonnes: (abos || []).length };
}

async function envoyerMail(cle: string, corps: Record<string, unknown>) {
  const rep = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(corps),
    signal: AbortSignal.timeout(8000),
  });
  return rep;
}

const NOMS_TYPE: Record<string, string> = { devis: 'devis', message: 'message', panier: 'panier à chiffrer', audit: 'audit offert', acces: 'accès espace projet' };

/* ---------------------------------------------------------------
   CONTACT
   --------------------------------------------------------------- */
async function contact(req: Request) {
  const b = await lire(req);
  if (coupe(b.site, 50)) return json(req, { ok: true });   // piège à robots

  const type = coupe(b.type, 20) || 'message';
  const c = {
    nom: coupe(b.nom, MAX.nom), prenom: coupe(b.prenom, MAX.nom),
    email: coupe(b.email, MAX.email), societe: coupe(b.societe, MAX.societe),
    telephone: coupe(b.telephone, MAX.telephone), offre: coupe(b.offre, MAX.offre),
    ville: coupe(b.ville, MAX.ville), message: coupe(b.message, MAX.message),
    lien: coupe(b.lien, MAX.lien), siret: coupe(b.siret, MAX.siret).replace(/[^0-9]/g, ''),
    panier: coupe(b.panier, MAX.panier), page: coupe(b.page, MAX.page),
    date: coupe(b.date, 40), heure: coupe(b.heure, 20),
    session: coupe(b.session, 24).replace(/[^a-z0-9]/gi, ''),
  };

  if (!estEmail(c.email)) return json(req, { ok: false, error: 'Email invalide', code: 'EMAIL' }, 400);

  if (type === 'audit') {
    let u: URL | null = null;
    try { u = new URL(c.lien); } catch { /* invalide */ }
    if (!u || !/^https?:$/.test(u.protocol) || !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(u.hostname)) {
      return json(req, { ok: false, error: 'Adresse de site invalide', code: 'LIEN' }, 400);
    }
    c.lien = u.href.slice(0, MAX.lien);
    c.nom = c.nom || u.hostname.slice(0, MAX.nom);
  } else if (type === 'acces') {
    if (!c.nom) return json(req, { ok: false, error: 'Nom manquant', code: 'NOM' }, 400);
    if (c.siret.length !== 14) return json(req, { ok: false, error: 'SIRET invalide', code: 'SIRET' }, 400);
  } else if (type === 'message') {
    if (!c.nom) return json(req, { ok: false, error: 'Nom manquant', code: 'NOM' }, 400);
    if (!c.message) return json(req, { ok: false, error: 'Message vide', code: 'MESSAGE' }, 400);
  } else if (type === 'devis') {
    if (!c.nom) return json(req, { ok: false, error: 'Nom manquant', code: 'NOM' }, 400);
    if (c.lien) {
      try { c.lien = new URL(/^https?:\/\//i.test(c.lien) ? c.lien : 'https://' + c.lien).href.slice(0, MAX.lien); }
      catch { /* gardée telle quelle */ }
    }
  } else if (type === 'panier') {
    if (!c.nom) return json(req, { ok: false, error: 'Nom manquant', code: 'NOM' }, 400);
    if (!c.panier) return json(req, { ok: false, error: 'Panier vide', code: 'PANIER' }, 400);
  } else if (!c.nom) {
    return json(req, { ok: false, error: 'Nom manquant', code: 'NOM' }, 400);
  }

  /* Un créneau éventuel n'a pas de colonne : il rejoint le message. */
  const messageRange = [c.date ? `Créneau souhaité : ${c.date} ${c.heure}`.trim() : '', c.message]
    .filter(Boolean).join('\n\n').slice(0, MAX.message);

  /* 1. On range la demande. C'est là qu'on la lit : /stats, onglet
        Demandes. */
  const { data: ligne, error: errBase } = await base.from('site_demandes').insert({
    type, nom: c.nom || null, prenom: c.prenom || null, email: c.email,
    telephone: c.telephone || null, societe: c.societe || null, offre: c.offre || null,
    ville: c.ville || null, lien: c.lien || null, siret: c.siret || null,
    message: messageRange || null, panier: c.panier || null, page: c.page || null,
    session: c.session || null,
  }).select('id').single();
  if (errBase) console.error('Base', errBase.message);

  /* 2. L'alerte sur téléphone. Elle ne dit que le type de demande et
        ouvre la demande dans le tableau de bord (derrière le code). */
  const alerte = ligne
    ? alerter(`Nouvelle demande : ${NOMS_TYPE[type] || type}`, 'Touchez pour l’ouvrir dans le tableau de bord.', 'demande-' + ligne.id, '/stats#d-' + ligne.id)
    : Promise.resolve(null);

  const R = await reglages();
  const expediteur = Deno.env.get('MAIL_FROM') || R.mail_from || EXPEDITEUR_PAR_DEFAUT;
  const cle = Deno.env.get('RESEND_API_KEY');

  /* 3. Le secours : la base n'a pas pu ranger la demande. Seulement dans
        ce cas, on l'envoie par email à l'agence pour ne pas la perdre. */
  let secours = false;
  if (!ligne && cle) {
    const lignes = [['Type', NOMS_TYPE[type] || type], ['Prénom', c.prenom], ['Nom', c.nom], ['Email', c.email],
      ['Téléphone', c.telephone], ['Société', c.societe], ['Formule', c.offre], ['Commune', c.ville],
      ['Site', c.lien], ['SIRET', c.siret], ['Page', c.page]].filter(([, v]) => v);
    const texte = [...lignes.map(([k, v]) => `${k} : ${v}`), '', messageRange || '', c.panier ? 'Panier :\n' + c.panier : '']
      .filter(Boolean).join('\n');
    try {
      const rep = await envoyerMail(cle, {
        from: expediteur, to: [Deno.env.get('MAIL_TO') || R.mail_to || DESTINATAIRE_PAR_DEFAUT],
        reply_to: c.email, subject: uneLigne(`[Secours] Demande depuis le site — ${c.nom || c.email}`), text: texte,
        html: `<pre style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:15px;line-height:1.6;white-space:pre-wrap">${echappe(texte)}</pre>`,
      });
      secours = rep.ok;
      if (!rep.ok) console.error('Secours', rep.status);
    } catch (e) { console.error('Secours injoignable', String(e)); }
  }

  /* 4. L'accusé de réception au prospect. Il ne part que depuis un domaine
        vérifié : l'adresse d'essai de Resend ne sait écrire qu'au titulaire
        du compte. Les délais sont ceux que le site annonce déjà. */
  if (cle && expediteur !== EXPEDITEUR_PAR_DEFAUT && (ligne || secours)) {
    const qui = c.prenom || c.nom.split(' ')[0] || '';
    const delai = type === 'audit' ? 'Votre audit vous arrive sous 48 h.'
      : type === 'panier' ? 'Nous vous envoyons un devis ferme sous 24 h ouvrées.'
      : type === 'acces' ? 'Nous ouvrons votre accès et revenons vers vous par email.'
      : 'Nous vous répondons sous 24 h.';
    const lignesAccuse = [
      `Bonjour${qui ? ' ' + qui : ''},`, '',
      'Nous avons bien reçu votre demande, merci.', delai, '',
      'Si c’est urgent, appelez-nous au 06 47 57 13 70.', '',
      'Jérémy et Mathéïs', 'MJ Agency — 54 rue Marceau, 34200 Sète', 'https://www.mjagency.eu',
    ];
    try {
      const a = await envoyerMail(cle, {
        from: expediteur, to: [c.email],
        reply_to: Deno.env.get('MAIL_TO') || R.mail_to || DESTINATAIRE_PAR_DEFAUT,
        subject: 'Nous avons bien reçu votre demande — MJ Agency',
        text: lignesAccuse.join('\n'),
        html: `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:15px;line-height:1.6;color:#1D1D1F">${lignesAccuse.map(l => l ? `<p style="margin:0">${echappe(l)}</p>` : '<p style="margin:0">&nbsp;</p>').join('')}</div>`,
      });
      if (!a.ok) console.error('Accusé', a.status, (await a.text().catch(() => '')).slice(0, 200));
    } catch (e) { console.error('Accusé non parti', String(e)); }
  }
  await alerte;

  /* Reçue si elle est rangée (ou partie en secours). Sinon on le dit, et
     le site propose d'écrire directement. */
  if (ligne || secours) return json(req, { ok: true });
  return json(req, { ok: false, error: "L'envoi a échoué", code: 'BASE' }, 502);
}

/* ---------------------------------------------------------------
   MESURE D'AUDIENCE

   t = vue | clic     un événement compté
   t = ping           « toujours là » : l'onglet est visible (30 s)
   t = fin            l'onglet se ferme : on n'est plus « en ligne »

   La ville vient de /api/geo (Vercel) : jamais l'adresse IP.
   --------------------------------------------------------------- */
const ACTIONS = /^[a-z0-9:_\-\/ .àâçéèêëîïôûùüÿ]{1,80}$/i;
const VILLE = /^[\p{L}\p{M}0-9 .'’\-()]{1,80}$/u;
const nombre = (v: unknown, max: number) => {
  const n = Number(v);
  return v !== null && v !== '' && Number.isFinite(n) && Math.abs(n) <= max ? Math.round(n * 100) / 100 : null;
};

async function mesure(req: Request) {
  const o = req.headers.get('origin') || '';
  if (!ORIGINES.has(o)) return new Response(null, { status: 204 });
  const b = await lire(req);
  const type = coupe(b.t, 8);
  if (!['vue', 'clic', 'envoi', 'ping', 'fin'].includes(type)) return new Response(null, { status: 204, headers: entetes(req) });
  const session = coupe(b.s, 24).replace(/[^a-z0-9]/gi, '') || null;

  if (type === 'fin') {
    /* Pas d'effacement immédiat : « fin » arrive aussi quand on change de
       page. On vieillit la présence pour qu'elle sorte du direct dans 15 s,
       sauf si la page suivante la rafraîchit d'ici là. */
    if (session) await base.from('site_presence').update({ vu_le: new Date(Date.now() - 60000).toISOString() }).eq('session', session);
    return new Response(null, { status: 204, headers: entetes(req) });
  }

  let page = coupe(b.p, MAX.page);
  if (!page.startsWith('/')) page = '/';
  page = page.replace(/[?#].*$/, '') || '/';
  const source = coupe(b.r, 120).replace(/[^\w.\-: ]/g, '') || null;
  const appareil = ['mobile', 'tablette', 'ordinateur'].includes(String(b.d)) ? String(b.d) : null;
  const action = coupe(b.a, 80);
  const pays = /^[A-Z]{2}$/.test(String(b.pays || '')) ? String(b.pays) : null;
  const region = coupe(b.region, 16).replace(/[^A-Z0-9-]/gi, '') || null;
  const villeBrute = coupe(b.ville, 80);
  const ville = villeBrute && VILLE.test(villeBrute) ? villeBrute : null;
  const lat = nombre(b.lat, 90), lon = nombre(b.lon, 180);

  if (type !== 'ping') {
    await base.from('site_evenements').insert({
      type, page, session, source, appareil,
      action: action && ACTIONS.test(action) ? action : null,
      pays, region, ville, lat, lon,
    });
  }

  /* La présence : créée à la première vue, rafraîchie ensuite. L'heure
     d'arrivée ne bouge pas, pour pouvoir dire « depuis 4 min ». */
  if (session) {
    const maj = { page, vu_le: new Date().toISOString(), appareil, ...(pays ? { pays } : {}), ...(ville ? { ville, lat, lon } : {}), ...(source ? { source } : {}) };
    const { data: deja } = await base.from('site_presence').update(maj).eq('session', session).select('session');
    if (!deja || !deja.length) await base.from('site_presence').insert({ session, ...maj });
  }

  /* Le ménage, sans tâche planifiée : 13 mois pour les mesures (c'est ce
     que promet la page de confidentialité), un jour pour les présences. */
  if (Math.random() < 0.005) {
    await base.from('site_evenements').delete().lt('cree_le', new Date(Date.now() - 395 * 86400000).toISOString());
    await base.from('site_presence').delete().lt('vu_le', new Date(Date.now() - 86400000).toISOString());
  }
  return new Response(null, { status: 204, headers: entetes(req) });
}

/* ---------------------------------------------------------------
   TABLEAU DE BORD
   --------------------------------------------------------------- */
async function codeValide(req: Request, b: Record<string, unknown>): Promise<Response | null> {
  const code = coupe(b.code, 64);
  if (!code) return json(req, { ok: false, code: 'CODE' }, 401);
  const { data: bon, error } = await base.rpc('site_code_valide', { code });
  if (error) { console.error('Code', error.message); return json(req, { ok: false, code: 'BASE' }, 500); }
  if (!bon) {
    await new Promise(r => setTimeout(r, 800));   // freine les essais en série
    return json(req, { ok: false, code: 'CODE' }, 401);
  }
  return null;
}

/* Le direct : qui est là, ce qui vient de se passer. Appelé toutes les
   dix secondes par le tableau de bord, donc volontairement léger. */
async function direct(req: Request) {
  const b = await lire(req);
  const refus = await codeValide(req, b);
  if (refus) return refus;
  const { data, error } = await base.rpc('site_direct');
  if (error) { console.error('Direct', error.message); return json(req, { ok: false, code: 'BASE' }, 500); }
  return json(req, { ok: true, direct: data });
}

async function stats(req: Request) {
  const b = await lire(req);
  const jours = Math.max(1, Math.min(366, Number(b.jours) || 30));
  const refus = await codeValide(req, b);
  if (refus) return refus;
  const { data, error: e2 } = await base.rpc('site_stats', { jours });
  if (e2) { console.error('Stats', e2.message); return json(req, { ok: false, code: 'BASE' }, 500); }
  return json(req, { ok: true, stats: data });
}

/* ---------------------------------------------------------------
   LA BOÎTE DES DEMANDES (/stats, onglet Demandes)

   Statuts : nouveau → en_cours → traite, ou archive. « À traiter » =
   nouveau + en cours. Une demande est marquée lue à sa première
   ouverture. La note est interne : elle ne part jamais au prospect.
   --------------------------------------------------------------- */
const STATUTS = ['nouveau', 'en_cours', 'traite', 'archive'];
const CHAMPS_LISTE = 'id, cree_le, type, nom, prenom, email, telephone, societe, offre, ville, message, statut, lu_le';

async function demandes(req: Request) {
  const b = await lire(req);
  const refus = await codeValide(req, b);
  if (refus) return refus;
  const filtre = coupe(b.filtre, 20) || 'a_traiter';
  /* La recherche passe dans un filtre PostgREST : on n'y laisse que des
     lettres, chiffres, espaces et . @ + - ' */
  const q = coupe(b.q, 60).replace(/[^\p{L}\p{N} .@+'’-]/gu, ' ').replace(/\s+/g, ' ').trim();

  let r = base.from('site_demandes').select(CHAMPS_LISTE).order('cree_le', { ascending: false }).limit(300);
  if (filtre === 'a_traiter') r = r.in('statut', ['nouveau', 'en_cours']);
  else if (STATUTS.includes(filtre)) r = r.eq('statut', filtre);
  if (q) {
    const m = `%${q}%`;
    r = r.or(['nom', 'prenom', 'email', 'telephone', 'societe', 'offre', 'ville', 'message'].map(k => `${k}.ilike.${m}`).join(','));
  }
  const { data, error } = await r;
  if (error) { console.error('Demandes', error.message); return json(req, { ok: false, code: 'BASE' }, 500); }

  const { data: tous } = await base.from('site_demandes').select('statut, lu_le');
  const compte: Record<string, number> = { nouveau: 0, en_cours: 0, traite: 0, archive: 0, non_lues: 0, toutes: 0 };
  for (const x of tous || []) {
    compte[x.statut] = (compte[x.statut] || 0) + 1; compte.toutes++;
    if (!x.lu_le && x.statut !== 'archive') compte.non_lues++;
  }
  const liste = (data || []).map(d => ({ ...d, message: d.message ? String(d.message).slice(0, 180) : null }));
  return json(req, { ok: true, liste, compte });
}

async function demande(req: Request) {
  const b = await lire(req);
  const refus = await codeValide(req, b);
  if (refus) return refus;
  const id = Number(b.id);
  if (!Number.isInteger(id) || id <= 0) return json(req, { ok: false, code: 'ID' }, 400);
  const { data: d, error } = await base.from('site_demandes')
    .select('id, cree_le, type, nom, prenom, email, telephone, societe, offre, ville, lien, siret, message, panier, page, session, statut, note, lu_le, maj_le')
    .eq('id', id).maybeSingle();
  if (error) { console.error('Demande', error.message); return json(req, { ok: false, code: 'BASE' }, 500); }
  if (!d) return json(req, { ok: false, code: 'INTROUVABLE' }, 404);
  if (!d.lu_le) {
    d.lu_le = new Date().toISOString();
    await base.from('site_demandes').update({ lu_le: d.lu_le }).eq('id', id);
  }
  let parcours = null;
  if (d.session) {
    const { data: p } = await base.rpc('site_parcours', { p_session: d.session, p_avant: d.cree_le });
    parcours = p || null;
  }
  delete (d as Record<string, unknown>).session;
  return json(req, { ok: true, demande: d, parcours });
}

async function demandeMaj(req: Request) {
  const b = await lire(req);
  const refus = await codeValide(req, b);
  if (refus) return refus;
  const id = Number(b.id);
  if (!Number.isInteger(id) || id <= 0) return json(req, { ok: false, code: 'ID' }, 400);
  const maj: Record<string, unknown> = { maj_le: new Date().toISOString() };
  if (b.statut !== undefined) {
    const st = coupe(b.statut, 20);
    if (!STATUTS.includes(st)) return json(req, { ok: false, code: 'STATUT' }, 400);
    maj.statut = st;
  }
  if (b.note !== undefined) maj.note = coupe(b.note, 4000) || null;
  if (Object.keys(maj).length === 1) return json(req, { ok: false, code: 'RIEN' }, 400);
  const { data, error } = await base.from('site_demandes').update(maj).eq('id', id).select('id, statut, note, maj_le').maybeSingle();
  if (error) { console.error('Demande maj', error.message); return json(req, { ok: false, code: 'BASE' }, 500); }
  if (!data) return json(req, { ok: false, code: 'INTROUVABLE' }, 404);
  return json(req, { ok: true, demande: data });
}

/* ---------------------------------------------------------------
   LES APPAREILS QUI REÇOIVENT LES ALERTES
   --------------------------------------------------------------- */
const POINTS_PUSH = /^https:\/\/([a-z0-9-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com|wcqkvuhcyemubqjlchdg\.supabase\.co)\//;

async function abonner(req: Request) {
  const b = await lire(req);
  const refus = await codeValide(req, b);
  if (refus) return refus;
  const a = (b.abonnement || {}) as { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
  const endpoint = coupe(a.endpoint, 600), p256dh = coupe(a.keys?.p256dh, 200), auth = coupe(a.keys?.auth, 100);
  if (!POINTS_PUSH.test(endpoint) || !/^[\w-]{40,}$/.test(p256dh) || !/^[\w-]{10,}$/.test(auth)) return json(req, { ok: false, code: 'ABONNEMENT' }, 400);
  await base.from('site_abonnements').upsert({ endpoint, p256dh, auth, appareil: coupe(b.appareil, 80) || null });
  return json(req, { ok: true });
}

async function desabonner(req: Request) {
  const b = await lire(req);
  const refus = await codeValide(req, b);
  if (refus) return refus;
  await base.from('site_abonnements').delete().eq('endpoint', coupe(b.endpoint, 600));
  return json(req, { ok: true });
}

async function essai(req: Request) {
  const b = await lire(req);
  const refus = await codeValide(req, b);
  if (refus) return refus;
  const r = await alerter('Alerte d’essai', 'Les nouvelles demandes s’afficheront comme ceci.', 'essai');
  return json(req, { ok: true, ...r });
}

/* Un faux service de push, pour vérifier de bout en bout que le message
   part bien chiffré et signé. Il ne garde rien. */
function sonde(req: Request) {
  const enc = req.headers.get('content-encoding'), auth = req.headers.get('authorization') || '';
  const bon = enc === 'aes128gcm' && /^vapid t=[\w-]+\.[\w-]+\.[\w-]+, k=[\w-]{80,}$/.test(auth);
  return new Response(null, { status: bon ? 201 : 400 });
}

/* ---------------------------------------------------------------
   LE RÉSUMÉ DE LA SEMAINE
   Appelé le lundi matin par la tâche planifiée de la base, qui joint le
   secret rangé dans site_reglages. Par email si la clé Resend est là,
   et toujours en notification sur téléphone si l'alerte est réglée.
   --------------------------------------------------------------- */
async function rapport(req: Request) {
  const b = await lire(req);
  const R = await reglages();
  if (!R.rapport_secret || coupe(b.secret, 128) !== R.rapport_secret) return json(req, { ok: false, code: 'SECRET' }, 401);
  const { data: s, error } = await base.rpc('site_stats', { jours: 7 });
  if (error || !s) return json(req, { ok: false, code: 'BASE' }, 500);
  const t = s.totaux || {};
  const fr = (n: unknown) => Number(n || 0).toLocaleString('fr-FR');
  const top = (l: { page?: string; vues?: number; source?: string; visites?: number; ville?: string }[], k: string, v: string, n = 5) =>
    (l || []).slice(0, n).map(x => `  · ${(x as Record<string, unknown>)[k] === '/' ? 'Accueil' : (x as Record<string, unknown>)[k]} : ${fr((x as Record<string, unknown>)[v])}`).join('\n') || '  (rien cette semaine)';
  const texte = [
    'Votre site, les 7 derniers jours', '',
    `Visites : ${fr(t.visites)}`, `Pages vues : ${fr(t.vues)}`, `Demandes reçues : ${fr(t.demandes)}`,
    `Clics « devis » : ${fr(t.clics_devis)} · appels : ${fr(t.appels)} · emails : ${fr(t.emails)}`, '',
    'Pages les plus lues', top(s.pages, 'page', 'vues'), '',
    'D’où viennent les visiteurs', top(s.sources, 'source', 'visites'), '',
    'Villes', top(s.villes, 'ville', 'visites'), '',
    'Le détail : https://www.mjagency.eu/stats',
  ].join('\n');

  await alerter('Votre semaine sur mjagency.eu', `${fr(t.visites)} visites · ${fr(t.demandes)} demandes · ${fr(t.clics_devis)} clics « devis »`, 'semaine');

  const cle = Deno.env.get('RESEND_API_KEY');
  if (!cle) return json(req, { ok: true, email: false, code: 'CLE-ABSENTE' });
  const rep = await envoyerMail(cle, {
    from: Deno.env.get('MAIL_FROM') || R.mail_from || EXPEDITEUR_PAR_DEFAUT,
    to: [Deno.env.get('MAIL_TO') || R.mail_to || DESTINATAIRE_PAR_DEFAUT],
    subject: `Votre semaine : ${fr(t.visites)} visites, ${fr(t.demandes)} demandes`,
    text: texte,
    html: `<pre style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:15px;line-height:1.6;color:#1D1D1F;white-space:pre-wrap">${echappe(texte)}</pre>`,
  });
  return json(req, { ok: rep.ok, email: rep.ok });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: entetes(req) });
  const chemin = new URL(req.url).pathname.replace(/\/+$/, '');
  if (req.method === 'GET' && chemin.endsWith('/contact')) {
    return json(req, { ok: true, service: 'contact', cleConfiguree: Boolean(Deno.env.get('RESEND_API_KEY')) });
  }
  if (req.method !== 'POST') return json(req, { ok: false, code: 'METHODE' }, 405);
  try {
    if (chemin.endsWith('/contact')) return await contact(req);
    if (chemin.endsWith('/mesure')) return await mesure(req);
    if (chemin.endsWith('/stats')) return await stats(req);
    if (chemin.endsWith('/direct')) return await direct(req);
    if (chemin.endsWith('/demandes')) return await demandes(req);
    if (chemin.endsWith('/demande-maj')) return await demandeMaj(req);
    if (chemin.endsWith('/demande')) return await demande(req);
    if (chemin.endsWith('/rapport')) return await rapport(req);
    if (chemin.endsWith('/abonner')) return await abonner(req);
    if (chemin.endsWith('/desabonner')) return await desabonner(req);
    if (chemin.endsWith('/essai')) return await essai(req);
    if (chemin.endsWith('/sonde-push')) return sonde(req);
  } catch (e) {
    console.error('Erreur', String(e));
    return json(req, { ok: false, code: 'SERVEUR' }, 500);
  }
  return json(req, { ok: false, code: 'ROUTE' }, 404);
});
