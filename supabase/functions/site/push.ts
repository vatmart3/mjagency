/* =========================================================
   MJ AGENCY — Notifications Web Push, sans bibliothèque

   Ce qui fait sonner le téléphone quand une demande arrive. Le
   navigateur du téléphone (Safari, Chrome…) s'est abonné depuis le
   tableau de bord ; on lui envoie ici un message chiffré pour lui seul.

   Deux normes, écrites avec la cryptographie standard (WebCrypto) :
     RFC 8291 — chiffrement du message (aes128gcm), que seul l'appareil
                abonné sait lire : le service de push d'Apple ou de
                Google le transporte sans pouvoir l'ouvrir ;
     RFC 8292 — VAPID : la signature qui prouve que le message vient
                bien de ce site.

   La clé privée VAPID vit dans la table site_reglages, jamais ici.
   ========================================================= */

const te = new TextEncoder();

export function b64u(octets: Uint8Array): string {
  let s = '';
  for (const o of octets) s += String.fromCharCode(o);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function deB64u(texte: string): Uint8Array {
  const b = texte.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((texte.length + 3) % 4);
  const s = atob(b);
  const o = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i);
  return o;
}

function joindre(...morceaux: Uint8Array[]): Uint8Array {
  const n = morceaux.reduce((t, m) => t + m.length, 0);
  const o = new Uint8Array(n);
  let p = 0;
  for (const m of morceaux) { o.set(m, p); p += m.length; }
  return o;
}

async function hmac(cle: Uint8Array, donnees: Uint8Array): Promise<Uint8Array> {
  const k = await crypto.subtle.importKey('raw', cle, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, donnees));
}

/* RFC 8291 : le corps chiffré d'un message, pour un abonnement donné. */
export async function chiffrer(message: Uint8Array, p256dh: string, auth: string): Promise<Uint8Array> {
  const uaPublic = deB64u(p256dh);          // clé publique de l'appareil (65 octets)
  const secretAuth = deB64u(auth);          // secret partagé (16 octets)

  const paire = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']) as CryptoKeyPair;
  const asPublic = new Uint8Array(await crypto.subtle.exportKey('raw', paire.publicKey));
  const cleUa = await crypto.subtle.importKey('raw', uaPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const secretEcdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: cleUa }, paire.privateKey, 256));

  const prkCle = await hmac(secretAuth, secretEcdh);
  const infoCle = joindre(te.encode('WebPush: info\0'), uaPublic, asPublic);
  const ikm = (await hmac(prkCle, joindre(infoCle, new Uint8Array([1])))).slice(0, 32);

  const sel = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(sel, ikm);
  const cek = (await hmac(prk, te.encode('Content-Encoding: aes128gcm\0\x01'))).slice(0, 16);
  const nonce = (await hmac(prk, te.encode('Content-Encoding: nonce\0\x01'))).slice(0, 12);

  const clair = joindre(message, new Uint8Array([2]));   // 0x02 : dernier (et seul) bloc
  const k = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const chiffre = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, k, clair));

  const rs = new Uint8Array([0, 0, 16, 0]);               // taille de bloc : 4096
  return joindre(sel, rs, new Uint8Array([asPublic.length]), asPublic, chiffre);
}

/* RFC 8292 : l'en-tête d'autorisation VAPID pour un service de push. */
export async function vapid(point: string, jwkPrive: JsonWebKey, clePublique: string, contact: string): Promise<string> {
  const aud = new URL(point).origin;
  const entete = b64u(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const corps = b64u(te.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: contact })));
  const k = await crypto.subtle.importKey('jwk', jwkPrive, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, k, te.encode(entete + '.' + corps)));
  return `vapid t=${entete}.${corps}.${b64u(sig)}, k=${clePublique}`;
}

export type Abonnement = { endpoint: string; p256dh: string; auth: string };

/* Envoie un message à un abonnement. Renvoie le statut HTTP du service
   de push : 201 = remis ; 404 ou 410 = abonnement mort, à oublier. */
export async function pousser(ab: Abonnement, donnees: unknown, jwkPrive: JsonWebKey, clePublique: string, contact: string): Promise<number> {
  const corps = await chiffrer(te.encode(JSON.stringify(donnees)), ab.p256dh, ab.auth);
  const r = await fetch(ab.endpoint, {
    method: 'POST',
    headers: {
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      TTL: '86400',
      Urgency: 'high',
      Authorization: await vapid(ab.endpoint, jwkPrive, clePublique, contact),
    },
    body: corps,
    signal: AbortSignal.timeout(8000),
  });
  return r.status;
}
