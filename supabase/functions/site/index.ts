/* =========================================================
   MJ AGENCY — Les trois routes serveur du site

     POST /site/contact   une demande (devis, message, panier, audit,
                          accès espace projet). Elle est d'abord rangée
                          dans la base, puis envoyée par email. Si
                          l'email échoue, la demande n'est pas perdue :
                          elle reste visible dans le tableau de bord.
     POST /site/mesure    une page vue ou un clic. Mesure d'audience
                          sans cookie, sans adresse IP, sans identifiant
                          qui survive à l'onglet : exemptée de
                          consentement au sens de la CNIL.
     POST /site/stats     les chiffres du tableau de bord, contre le
                          code d'accès.

   Ce code tourne chez Supabase (Paris). Les secrets — la clé Resend
   notamment — sont dans les secrets du projet, jamais ici :
     RESEND_API_KEY   obligatoire pour l'email
     MAIL_FROM        facultatif, « MJ Agency <contact@…> » une fois le
                      domaine vérifié chez Resend
     MAIL_TO          facultatif, destinataire si différent
   ========================================================= */
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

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

  /* 1. On range la demande. C'est ce qui garantit qu'elle n'est jamais
        perdue, même si l'email ne part pas. */
  const { data: ligne, error: errBase } = await base.from('site_demandes').insert({
    type, nom: c.nom || null, prenom: c.prenom || null, email: c.email,
    telephone: c.telephone || null, societe: c.societe || null, offre: c.offre || null,
    ville: c.ville || null, lien: c.lien || null, siret: c.siret || null,
    message: messageRange || null, panier: c.panier || null, page: c.page || null,
  }).select('id').single();
  if (errBase) console.error('Base', errBase.message);

  /* 2. On envoie l'email. */
  const sujet = uneLigne(
    type === 'audit' ? `Audit offert — ${c.lien.replace(/^https?:\/\//, '').replace(/\/$/, '')}`
    : type === 'acces' ? `Accès espace projet — ${c.societe || c.nom}`
    : type === 'panier' ? `Commande à chiffrer — ${c.societe || c.nom}`
    : type === 'devis' ? `Demande de devis — ${c.nom}${c.offre ? ` (${c.offre})` : ''}`
    : type === 'message' ? `Message depuis le site — ${[c.prenom, c.nom].filter(Boolean).join(' ')}`
    : `Demande depuis le site — ${c.nom}`,
  );
  const lignes = (
    type === 'audit' ? [['Email', c.email], ['Site à auditer', c.lien]]
    : type === 'acces' ? [['Nom', c.nom], ['Société', c.societe], ['SIRET', c.siret], ['Email', c.email], ['Téléphone', c.telephone]]
    : type === 'panier' ? [['Nom', c.nom], ['Société', c.societe], ['Email', c.email], ['Téléphone', c.telephone], ['Commune', c.ville]]
    : type === 'devis' ? [['Nom', c.nom], ['Téléphone', c.telephone], ['Email', c.email], ['Formule', c.offre], ['Site actuel', c.lien]]
    : [['Prénom', c.prenom], ['Nom', c.nom], ['Email', c.email], ['Téléphone', c.telephone], ['Société', c.societe]]
  ).concat([['Page', c.page]]).filter(([, v]) => v);
  const blocLabel = type === 'panier' ? 'Panier' : type === 'audit' || type === 'devis' ? 'À faire' : 'Message';
  const blocTexte = type === 'panier' ? c.panier + (c.message ? '\n\nMessage :\n' + c.message : '')
    : type === 'audit' ? 'Relire le site : vitesse, rendu sur téléphone, référencement local, clarté de l\'offre, freins à la prise de contact.\nRéponse annoncée au visiteur : sous 48 h.'
    : type === 'devis' ? (c.telephone ? 'Rappeler ou répondre par écrit.' : 'Répondre par écrit (pas de téléphone laissé).') +
        '\nRéponse annoncée au visiteur : sous 24 h.' + (messageRange ? '\n\nMessage :\n' + messageRange : '')
    : (messageRange || '(aucun message)');
  const texte = [...lignes.map(([k, v]) => `${k} : ${v}`), '', blocLabel + ' :', blocTexte].join('\n');
  const html = `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:15px;line-height:1.6;color:#1D1D1F">
  <h2 style="font-size:19px;margin:0 0 16px">${echappe(sujet)}</h2>
  <table style="border-collapse:collapse">${lignes.map(([k, v]) =>
    `<tr><td style="padding:4px 16px 4px 0;color:#6E6E73">${k}</td><td style="padding:4px 0"><b>${echappe(v)}</b></td></tr>`).join('')}</table>
  <p style="margin:20px 0 4px;color:#6E6E73">${echappe(blocLabel)}</p>
  <p style="margin:0;white-space:pre-wrap">${echappe(blocTexte)}</p>
</div>`;

  let envoye = false, erreur = '';
  const cle = Deno.env.get('RESEND_API_KEY');
  if (!cle) erreur = 'CLE-ABSENTE';
  else {
    try {
      const rep = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: Deno.env.get('MAIL_FROM') || EXPEDITEUR_PAR_DEFAUT,
          to: [Deno.env.get('MAIL_TO') || DESTINATAIRE_PAR_DEFAUT],
          reply_to: c.email, subject: sujet, text: texte, html,
        }),
        signal: AbortSignal.timeout(8000),
      });
      envoye = rep.ok;
      if (!rep.ok) {
        erreur = rep.status === 401 || rep.status === 403 ? 'CLE-REFUSEE'
          : rep.status === 422 ? 'EXPEDITEUR' : rep.status === 429 ? 'QUOTA' : 'RESEND-' + rep.status;
        console.error('Resend', rep.status, (await rep.text().catch(() => '')).slice(0, 300));
      }
    } catch (e) {
      erreur = 'RESEND-INJOIGNABLE';
      console.error('Resend injoignable', String(e));
    }
  }

  if (ligne) {
    await base.from('site_demandes').update({ mail_envoye: envoye, mail_erreur: erreur || null }).eq('id', ligne.id);
  }

  /* La demande compte comme reçue si elle est rangée OU partie par email.
     Ni l'un ni l'autre : on le dit, et le site propose d'écrire directement. */
  if (ligne || envoye) return json(req, { ok: true });
  return json(req, { ok: false, error: "L'envoi a échoué", code: erreur || 'BASE' }, 502);
}

/* ---------------------------------------------------------------
   MESURE D'AUDIENCE
   --------------------------------------------------------------- */
const ACTIONS = /^[a-z0-9:_\-\/ .àâçéèêëîïôûùüÿ]{1,80}$/i;
async function mesure(req: Request) {
  const o = req.headers.get('origin') || '';
  if (!ORIGINES.has(o)) return new Response(null, { status: 204 });
  const b = await lire(req);
  const type = coupe(b.t, 8);
  if (!['vue', 'clic', 'envoi'].includes(type)) return new Response(null, { status: 204, headers: entetes(req) });
  let page = coupe(b.p, MAX.page);
  if (!page.startsWith('/')) page = '/';
  page = page.replace(/[?#].*$/, '') || '/';
  const session = coupe(b.s, 24).replace(/[^a-z0-9]/gi, '') || null;
  const source = coupe(b.r, 120).replace(/[^\w.\-: ]/g, '') || null;
  const appareil = ['mobile', 'tablette', 'ordinateur'].includes(String(b.d)) ? String(b.d) : null;
  const action = coupe(b.a, 80);
  await base.from('site_evenements').insert({
    type, page, session, source, appareil,
    action: action && ACTIONS.test(action) ? action : null,
  });
  /* La page de confidentialité promet 13 mois de conservation : environ
     une mesure sur deux cents fait le ménage, sans tâche planifiée. */
  if (Math.random() < 0.005) {
    const limite = new Date(Date.now() - 395 * 86400000).toISOString();
    await base.from('site_evenements').delete().lt('cree_le', limite);
  }
  return new Response(null, { status: 204, headers: entetes(req) });
}

/* ---------------------------------------------------------------
   TABLEAU DE BORD
   --------------------------------------------------------------- */
async function stats(req: Request) {
  const b = await lire(req);
  const code = coupe(b.code, 64);
  const jours = Math.max(1, Math.min(366, Number(b.jours) || 30));
  if (!code) return json(req, { ok: false, code: 'CODE' }, 401);
  const { data: bon, error } = await base.rpc('site_code_valide', { code });
  if (error) { console.error('Code', error.message); return json(req, { ok: false, code: 'BASE' }, 500); }
  if (!bon) {
    await new Promise(r => setTimeout(r, 800));   // freine les essais en série
    return json(req, { ok: false, code: 'CODE' }, 401);
  }
  const { data, error: e2 } = await base.rpc('site_stats', { jours });
  if (e2) { console.error('Stats', e2.message); return json(req, { ok: false, code: 'BASE' }, 500); }
  return json(req, { ok: true, stats: data });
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
  } catch (e) {
    console.error('Erreur', String(e));
    return json(req, { ok: false, code: 'SERVEUR' }, 500);
  }
  return json(req, { ok: false, code: 'ROUTE' }, 404);
});
