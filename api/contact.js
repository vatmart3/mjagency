/* =========================================================
   MJ AGENCY — Réception du formulaire de contact

   Fonction serverless Vercel : le navigateur poste ici, et c'est
   ce code — pas le visiteur — qui parle à Resend. La clé d'API vit
   dans les variables d'environnement du projet, jamais dans la page.
   C'est toute la différence avec un service côté client, où la clé
   est lisible dans le code source par n'importe qui.

   Variables à définir dans Vercel (Settings → Environment Variables) :
     RESEND_API_KEY  — obligatoire, générée sur resend.com/api-keys
     MAIL_FROM       — expéditeur, ex. « MJ Agency <mjagency.officiel@gmail.com> »
                       Tant que le domaine n'est pas vérifié chez Resend,
                       laisser vide : on retombe sur onboarding@resend.dev,
                       qui ne sait écrire qu'au titulaire du compte.
     MAIL_TO         — destinataire, si différent de la valeur par défaut
   ========================================================= */

const DESTINATAIRE_PAR_DEFAUT = 'mjagency.officiel@gmail.com';
const EXPEDITEUR_PAR_DEFAUT   = 'MJ Agency <onboarding@resend.dev>';

/* Bornes volontairement larges : elles n'existent que pour empêcher
   qu'un automate ne pousse mégaoctet sur mégaoctet dans la boîte. */
const MAX = { nom: 120, email: 160, societe: 160, budget: 60, message: 4000, lien: 300,
              telephone: 40, offre: 80, ville: 80, delai: 60, siret: 20 };

const coupe = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
const estEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

/* Une valeur qui finit dans un en-tête ne doit pas pouvoir en ouvrir
   un second : on retire les retours à la ligne. */
const uneLigne = v => v.replace(/[\r\n]+/g, ' ');

const echappe = v => String(v)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/* ---------------------------------------------------------------------
   Alerte immédiate — WhatsApp ou SMS

   Facultative, et surtout : elle ne conditionne jamais la réponse. Si le
   service d'alerte tombe, l'email est déjà parti et la demande n'est pas
   perdue — on ne fait pas échouer un formulaire à cause d'une notification.

   Par défaut le message ne contient que le prénom et le créneau. Les
   coordonnées du prospect restent dans l'email, qui passe par un
   prestataire en règle. Faire transiter des données personnelles par un
   service gratuit de notification est un choix qui vous engage : il faut
   le poser sciemment, avec ALERTE_DETAIL=complet.

   Variables :
     ALERTE_CANAL   callmebot | twilio | free-mobile   (absente = pas d'alerte)
     ALERTE_TEL     numéro destinataire, format +33…
     ALERTE_DETAIL  minimal (défaut) | complet
   --------------------------------------------------------------------- */
async function alerter(c) {
  const canal = String(process.env.ALERTE_CANAL || '').trim().toLowerCase();
  if (!canal || canal === 'off') return;

  const tel = String(process.env.ALERTE_TEL || '').trim();
  const complet = String(process.env.ALERTE_DETAIL || '').toLowerCase() === 'complet';

  const texte = [
    // La demande d'audit porte un lien et pas de créneau : l'alerte doit dire
    // laquelle des deux arrive, sinon les deux se ressemblent sur l'écran.
    c.lien ? `Audit demandé — ${c.nom}` : `Nouvelle demande — ${c.nom}`,
    c.lien ? `Site : ${c.lien}` : null,
    c.date ? `Créneau : ${c.date} ${c.heure}` : null,
    complet ? `Email : ${c.email}` : null,
    complet && c.societe ? `Société : ${c.societe}` : null,
    complet && c.telephone ? `Téléphone : ${c.telephone}` : null,
    complet && c.offre ? `Offre : ${c.offre}` : null,
    complet && c.ville ? `Commune : ${c.ville}` : null,
    complet && c.budget ? `Budget : ${c.budget}` : null,
    complet && c.delai ? `Délai souhaité : ${c.delai}` : null,
    complet && c.message ? `\n${c.message.slice(0, 500)}` : null,
    complet ? null : 'Détails dans votre boîte mail.'
  ].filter(Boolean).join('\n');

  // Une notification ne doit pas faire patienter le visiteur : au-delà de
  // cinq secondes, on abandonne et on laisse l'email faire son travail.
  const signal = AbortSignal.timeout(5000);

  if (canal === 'callmebot') {
    const u = new URL('https://api.callmebot.com/whatsapp.php');
    u.searchParams.set('phone', tel);
    u.searchParams.set('text', texte);
    u.searchParams.set('apikey', String(process.env.CALLMEBOT_APIKEY || ''));
    return fetch(u, { signal });
  }

  if (canal === 'twilio') {
    const sid = String(process.env.TWILIO_SID || '');
    const corps = new URLSearchParams({
      To: String(process.env.ALERTE_TEL_TWILIO || tel),
      From: String(process.env.TWILIO_FROM || ''),
      Body: texte
    });
    return fetch(`https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: 'Basic ' + Buffer.from(`${sid}:${process.env.TWILIO_TOKEN || ''}`).toString('base64'),
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: corps,
      signal
    });
  }

  if (canal === 'free-mobile') {
    const u = new URL('https://smsapi.free-mobile.fr/sendmsg');
    u.searchParams.set('user', String(process.env.FREE_USER || ''));
    u.searchParams.set('pass', String(process.env.FREE_PASS || ''));
    u.searchParams.set('msg', texte);
    return fetch(u, { signal });
  }

  console.warn('ALERTE_CANAL inconnu :', canal);
}

function lireCorps(req) {
  // Vercel décode déjà le JSON ; on gère quand même la chaîne brute,
  // pour ne pas dépendre d'un détail de la plateforme.
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch { return {}; }
}

module.exports = async (req, res) => {
  /* Ouvrir /api/contact dans un navigateur envoie un GET. Plutôt que de
     répondre sèchement, on en fait un point de contrôle : il dit si la
     fonction est bien déployée et si la clé est configurée — deux booléens,
     jamais la clé elle-même ni aucune adresse. C'est ce qui permet de
     distinguer « pas déployé » de « mal configuré » sans lire les journaux. */
  if (req.method === 'GET') {
    const canal = String(process.env.ALERTE_CANAL || '').trim().toLowerCase();

    // Ce dont chaque canal a besoin pour fonctionner. On ne dit jamais la
    // valeur, seulement si elle est là — ça suffit à voir ce qui manque.
    const requis = {
      'callmebot':   ['ALERTE_TEL', 'CALLMEBOT_APIKEY'],
      'twilio':      ['TWILIO_SID', 'TWILIO_TOKEN', 'TWILIO_FROM'],
      'free-mobile': ['FREE_USER', 'FREE_PASS']
    }[canal] || [];

    return res.status(200).json({
      ok: true,
      service: 'contact',
      deploye: true,
      cleConfiguree: Boolean(process.env.RESEND_API_KEY),
      expediteurPersonnalise: Boolean(process.env.MAIL_FROM),
      alerte: {
        canal: canal || '(aucun)',
        canalReconnu: canal === '' || requis.length > 0,
        variablesManquantes: requis.filter(v => !process.env[v]),
        detail: String(process.env.ALERTE_DETAIL || 'minimal').toLowerCase()
      }
    });
  }

  /* Envoi d'essai de l'alerte, sans passer par le formulaire ni écrire à
     personne. Protégé par un secret : sans ALERTE_TEST_CLE la route n'existe
     pas, sinon n'importe qui pourrait faire sonner le téléphone en boucle.
     C'est le seul endroit où la réponse du fournisseur est renvoyée telle
     quelle — c'est justement ce qu'on cherche à lire quand rien n'arrive. */
  if (req.method === 'POST' && req.query && req.query.test) {
    const attendu = String(process.env.ALERTE_TEST_CLE || '');
    if (!attendu || String(req.query.test) !== attendu) {
      return res.status(404).json({ ok: false, error: 'Introuvable' });
    }
    try {
      const r = await alerter({
        nom: 'Essai depuis le site', email: 'essai@mjagency.eu',
        societe: '', budget: '', message: 'Ceci est un test.',
        date: '', heure: ''
      });
      if (!r) return res.status(200).json({ ok: false, raison: 'ALERTE_CANAL absent ou inconnu' });
      const corps = await r.text().catch(() => '');
      return res.status(200).json({
        ok: r.ok, statutFournisseur: r.status, reponse: corps.slice(0, 400)
      });
    } catch (err) {
      return res.status(200).json({ ok: false, raison: String(err && err.message || err) });
    }
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ ok: false, error: 'Méthode non autorisée', code: 'METHODE' });
  }

  const b = lireCorps(req);

  // Piège à robots : le champ est invisible et hors du parcours clavier.
  // Rempli, c'est un automate — on répond « c'est parti » sans rien envoyer,
  // pour ne pas lui apprendre qu'il a été repéré.
  if (coupe(b.site, 50)) return res.status(200).json({ ok: true });

  // Quatre formulaires arrivent ici : la demande de rendez-vous, la
  // demande d'audit offert, la demande d'accès à l'espace projet, et la
  // commande du panier. Aucun n'a les mêmes champs obligatoires ni le
  // même objet d'email.
  const type  = coupe(b.type, 20);
  const audit = type === 'audit';
  const acces = type === 'acces';
  const panier = type === 'panier';
  /* Le cinquième type, et celui qui compte le plus : la demande de devis.

     Elle passait par le type par défaut, « rendez-vous », dont le
     courriel ne montre ni le téléphone ni la formule choisie — il a
     été écrit pour un formulaire qui demandait une date. Un commerçant
     qui laisse son numéro pour être rappelé arrivait donc dans la
     boîte sans son numéro. */
  const devis = type === 'devis';
  /* Le message libre de la page contact. Il a remplacé la prise de
     rendez-vous avec créneau : cinq champs, dont un prénom. */
  const message = type === 'message';

  const c = {
    nom:     coupe(b.nom, MAX.nom),
    prenom:  coupe(b.prenom, MAX.nom),
    email:   coupe(b.email, MAX.email),
    societe: coupe(b.societe, MAX.societe),
    telephone: coupe(b.telephone, MAX.telephone),
    offre:   coupe(b.offre, MAX.offre),
    ville:   coupe(b.ville, MAX.ville),
    delai:   coupe(b.delai, MAX.delai),
    budget:  coupe(b.budget, MAX.budget),
    message: coupe(b.message, MAX.message),
    date:    coupe(b.date, 40),
    heure:   coupe(b.heure, 20),
    lien:    coupe(b.lien, MAX.lien),
    /* Le SIRET arrive souvent copié depuis un document, avec des espaces
       ou des points. On ne garde que les chiffres avant de le vérifier :
       sinon un numéro parfaitement valide est refusé pour un espace. */
    siret:   coupe(b.siret, MAX.siret).replace(/[^0-9]/g, ''),
    /* Le panier arrive en texte déjà mis en forme par le navigateur.
       On ne lui fait AUCUNE confiance pour le montant : il est
       recalculé à l'affichage de l'email côté agence, à partir des
       lignes. Ce champ ne sert qu'à dire ce que le visiteur a vu. */
    panier:  coupe(b.panier, 4000)
  };

  if (!estEmail(c.email)) return res.status(400).json({ ok: false, error: 'Email invalide', code: 'EMAIL' });

  if (audit) {
    // Un lien cliquable dans l'email ne doit pas pouvoir être autre chose
    // qu'une adresse web : ni javascript:, ni data:, ni mailto:.
    let u = null;
    try { u = new URL(c.lien); } catch { /* invalide */ }
    if (!u || !/^https?:$/.test(u.protocol) || !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(u.hostname)) {
      return res.status(400).json({ ok: false, error: 'Adresse de site invalide', code: 'LIEN' });
    }
    c.lien = u.href;
    c.nom = c.nom || u.hostname;   // sert d'intitulé dans l'objet de l'email
  } else if (acces) {
    if (!c.nom) return res.status(400).json({ ok: false, error: 'Nom manquant', code: 'NOM' });
    /* 14 chiffres : 9 pour le SIREN, 5 pour le NIC de l'établissement.
       On vérifie la longueur, pas la clé de Luhn — un numéro mal recopié
       se voit à la lecture de l'email, et refuser un client pour un
       chiffre faux serait pire que de recevoir la demande. */
    if (c.siret.length !== 14) {
      return res.status(400).json({ ok: false, error: 'SIRET invalide', code: 'SIRET' });
    }
  } else if (message) {
    if (!c.nom) return res.status(400).json({ ok: false, error: 'Nom manquant', code: 'NOM' });
    if (!c.message) return res.status(400).json({ ok: false, error: 'Message vide', code: 'MESSAGE' });
  } else if (devis) {
    if (!c.nom) return res.status(400).json({ ok: false, error: 'Nom manquant', code: 'NOM' });
    /* Le site actuel est facultatif. S'il est donné, on le nettoie comme
       pour l'audit, mais on ne refuse jamais une demande de devis pour
       une adresse mal tapée : on la garde telle quelle, lisible dans le
       courriel. */
    if (c.lien) { try { c.lien = new URL(/^https?:\/\//i.test(c.lien) ? c.lien : 'https://' + c.lien).href; } catch { /* gardée telle quelle */ } }
  } else if (panier) {
    if (!c.nom) return res.status(400).json({ ok: false, error: 'Nom manquant', code: 'NOM' });
    if (!c.panier) return res.status(400).json({ ok: false, error: 'Panier vide', code: 'PANIER' });
  } else if (!c.nom) {
    return res.status(400).json({ ok: false, error: 'Nom manquant', code: 'NOM' });
  }

  const cle = process.env.RESEND_API_KEY;
  if (!cle) {
    console.error('RESEND_API_KEY absente : ajoutez-la dans Settings → Environment Variables, puis redéployez.');
    return res.status(500).json({ ok: false, error: 'Service indisponible', code: 'CLE-ABSENTE' });
  }

  const sujet = uneLigne(
    audit ? `Audit offert — ${c.lien.replace(/^https?:\/\//, '').replace(/\/$/, '')}`
  : acces ? `Accès espace projet — ${c.societe || c.nom}`
  : panier ? `Commande à chiffrer — ${c.societe || c.nom}`
  : devis ? `Demande de devis — ${c.nom}${c.offre ? ` (${c.offre})` : ''}`
  : message ? `Message depuis le site — ${[c.prenom, c.nom].filter(Boolean).join(' ')}`
  :         `Demande de rendez-vous — ${c.nom}${c.date ? ` (${c.date} ${c.heure})` : ''}`
  );

  const lignes = (
    audit ? [['Email', c.email], ['Site à auditer', c.lien]]
  : acces ? [['Nom', c.nom], ['Société', c.societe], ['SIRET', c.siret],
             ['Email', c.email], ['Téléphone', c.telephone]]
  : panier ? [['Nom', c.nom], ['Société', c.societe], ['Email', c.email],
              ['Téléphone', c.telephone], ['Commune', c.ville]]
  : devis ? [['Nom', c.nom], ['Téléphone', c.telephone], ['Email', c.email],
             ['Formule', c.offre], ['Site actuel', c.lien]]
  : message ? [['Prénom', c.prenom], ['Nom', c.nom], ['Email', c.email], ['Téléphone', c.telephone]]
  :         [['Nom', c.nom], ['Email', c.email], ['Société', c.societe],
             ['Budget', c.budget], ['Rendez-vous', c.date ? `${c.date} à ${c.heure}` : '']]
  ).filter(([, v]) => v);

  const titre = audit ? 'Demande d\'audit offert'
              : acces ? 'Demande d\'accès à l\'espace projet'
              : panier ? 'Commande composée sur le site — à chiffrer'
              : devis ? 'Demande de devis'
              : message ? 'Message depuis la page contact'
              : 'Nouvelle demande depuis le site';
  const blocLabel = audit ? 'À faire' : acces || message ? 'Message' : panier ? 'Panier' : devis ? 'À faire' : 'Projet';
  const blocTexte = panier
    ? c.panier + (c.message ? '\n\nMessage :\n' + c.message : '')
    : acces ? (c.message || '(aucun message)') : audit
    ? ['Relire le site en 5 points :',
       '  1. vitesse de chargement',
       '  2. rendu sur téléphone',
       '  3. référencement local',
       "  4. clarté de l'offre",
       '  5. freins à la prise de contact',
       '', 'Réponse annoncée au visiteur : sous 48 h.'].join('\n')
    : devis ? (c.telephone ? 'Rappeler ou répondre par écrit.' : 'Répondre par écrit (pas de téléphone laissé).') +
              '\nRéponse annoncée au visiteur : sous 24 h.' + (c.message ? '\n\nMessage :\n' + c.message : '')
    : (c.message || '(non renseigné)');

  const texte = [
    ...lignes.map(([k, v]) => `${k} : ${v}`),
    '', blocLabel + ' :', blocTexte
  ].join('\n');

  const html = `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;font-size:15px;line-height:1.6;color:#1D1D1F">
  <h2 style="font-size:19px;margin:0 0 16px">${echappe(titre)}</h2>
  <table style="border-collapse:collapse">${
    lignes.map(([k, v]) =>
      `<tr><td style="padding:4px 16px 4px 0;color:#86868B">${k}</td><td style="padding:4px 0"><b>${echappe(v)}</b></td></tr>`
    ).join('')
  }</table>
  <p style="margin:20px 0 4px;color:#86868B">${echappe(blocLabel)}</p>
  <p style="margin:0;white-space:pre-wrap">${echappe(blocTexte)}</p>
</div>`;

  try {
    const rep = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || EXPEDITEUR_PAR_DEFAUT,
        to: [process.env.MAIL_TO || DESTINATAIRE_PAR_DEFAUT],
        reply_to: c.email,          // « Répondre » écrit au prospect, pas à nous
        subject: sujet,
        text: texte,
        html
      })
    });

    if (!rep.ok) {
      // Le détail reste dans les journaux Vercel : il peut contenir des
      // informations sur la configuration du compte. Le visiteur ne reçoit
      // qu'un code, assez précis pour être rapporté, assez vague pour ne
      // rien révéler.
      console.error('Resend', rep.status, await rep.text().catch(() => ''));
      const code = rep.status === 401 || rep.status === 403 ? 'CLE-REFUSEE'
                 : rep.status === 422 ? 'EXPEDITEUR'
                 : rep.status === 429 ? 'QUOTA'
                 : 'RESEND-' + rep.status;
      return res.status(502).json({ ok: false, error: "L'envoi a échoué", code });
    }

    // L'email est parti : à partir d'ici, plus rien ne doit pouvoir faire
    // échouer la demande. L'alerte est tentée, ses ratés sont journalisés.
    try {
      const r = await alerter(c);
      if (r && !r.ok) console.error('Alerte refusée', r.status, await r.text().catch(() => ''));
    } catch (err) {
      console.error('Alerte non partie', err);
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Resend injoignable', err);
    return res.status(502).json({ ok: false, error: "L'envoi a échoué", code: 'RESEND-INJOIGNABLE' });
  }
};
