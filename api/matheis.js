/* =========================================================
   Mathéïs Farrieux — envoi du formulaire de contact
   (page /matheis-farrieux)

   Reçoit la demande, l'examine contre les robots (champ piège, délai
   minimal) et la relaie par email via Resend au photographe.

   Variables d'environnement (Vercel → Settings → Environment Variables) :
     RESEND_API_KEY    obligatoire, la clé re_… (déjà utilisée par l'agence)
     MATHEIS_MAIL_TO   obligatoire, l'adresse de Mathéïs : [ADRESSE EMAIL]
     MATHEIS_MAIL_FROM facultatif, ex. « Site Mathéïs <photo@…> » une fois
                       le domaine vérifié chez Resend
   Sans elles, la fonction répond 503 : la page affiche un message
   d'erreur au lieu de faire semblant d'avoir envoyé.
   ========================================================= */

const MAX = { prenom: 80, contact: 160, type: 60, date: 20, lieu: 120, photos: 600 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const estTelephone = (v) => /^[\d\s.+()-]+$/.test(v) && v.replace(/\D/g, '').length >= 9;
const coupe = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
const echap = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function lireCorps(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  return new Promise((ok) => {
    let d = '';
    req.on('data', (c) => { d += c; if (d.length > 20000) req.destroy(); });
    req.on('end', () => { try { ok(JSON.parse(d || '{}')); } catch (e) { ok({}); } });
  });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, erreur: 'Méthode non autorisée' });
    return;
  }
  const b = await lireCorps(req);

  // Robots : champ piège rempli, ou formulaire envoyé en moins de 3 s.
  // On répond « ok » sans rien envoyer.
  if (coupe(b.site, 100) || Number(b.delai) < 3000) {
    res.status(200).json({ ok: true });
    return;
  }

  const d = {
    prenom: coupe(b.prenom, MAX.prenom),
    contact: coupe(b.contact, MAX.contact),
    type: coupe(b.type, MAX.type),
    date: coupe(b.date, MAX.date),
    lieu: coupe(b.lieu, MAX.lieu),
    photos: coupe(b.photos, MAX.photos),
  };
  if (!d.prenom) return res.status(400).json({ ok: false, erreur: 'Il manque votre prénom.' });
  if (!EMAIL.test(d.contact) && !estTelephone(d.contact)) return res.status(400).json({ ok: false, erreur: 'Indiquez un téléphone ou un email valide.' });
  if (!d.type) return res.status(400).json({ ok: false, erreur: 'Choisissez un type d\'événement.' });

  const cle = process.env.RESEND_API_KEY;
  const a = process.env.MATHEIS_MAIL_TO;
  if (!cle || !a) {
    console.error('matheis : RESEND_API_KEY ou MATHEIS_MAIL_TO manquant');
    return res.status(503).json({ ok: false, erreur: 'L\'envoi n\'est pas encore branché. Appelez directement, ou réessayez plus tard.' });
  }

  const lignes = [
    ['Prénom', d.prenom], ['Contact', d.contact], ['Événement', d.type],
    ['Date', d.date || 'non précisée'], ['Lieu', d.lieu || 'non précisé'],
    ['Photos gardées', d.photos || 'aucune'],
  ];
  const texte = lignes.map(([k, v]) => `${k} : ${v}`).join('\n');
  const htmlMail = `<h2 style="font-family:Arial,sans-serif">Nouvelle demande depuis le site</h2><table style="font-family:Arial,sans-serif;font-size:16px">${lignes.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#555">${k}</td><td style="padding:4px 0"><b>${echap(v)}</b></td></tr>`).join('')}</table>`;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.MATHEIS_MAIL_FROM || 'Site Mathéïs Farrieux <onboarding@resend.dev>',
        to: [a],
        reply_to: EMAIL.test(d.contact) ? d.contact : undefined,
        subject: `Demande : ${d.type}${d.date ? ` le ${d.date}` : ''} (${d.prenom})`,
        text: texte,
        html: htmlMail,
      }),
    });
    if (!r.ok) throw new Error(`Resend ${r.status}`);
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error('matheis :', e.message);
    res.status(502).json({ ok: false, erreur: 'L\'envoi n\'a pas abouti. Réessayez dans un instant, ou appelez directement.' });
  }
};
