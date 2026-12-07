/* =========================================================
   MJ AGENCY — La ville approximative du visiteur

   Vercel déduit, à chaque requête, le pays, la région et la ville
   de la connexion, et les transmet dans des en-têtes x-vercel-ip-*.
   Cette fonction ne fait que les relire et les renvoyer au navigateur,
   qui les joint à la mesure d'audience (voir main.js, « mesure »).

   Ce qui n'en sort jamais : l'adresse IP elle-même. Elle n'est ni
   lue ici, ni renvoyée, ni enregistrée nulle part. Les coordonnées
   sont celles du centre de la ville, arrondies au centième de degré
   (environ un kilomètre) : c'est la précision maximale admise par la
   CNIL pour une mesure d'audience exemptée de consentement.

   Aucune variable d'environnement n'est nécessaire.
   ========================================================= */

const lire = (h, n) => {
  const v = h[n];
  if (!v) return '';
  try { return decodeURIComponent(String(v)); } catch { return String(v); }
};

const coord = (v, max) => {
  const n = Number(v);
  return Number.isFinite(n) && Math.abs(n) <= max ? Math.round(n * 100) / 100 : null;
};

module.exports = (req, res) => {
  const h = req.headers || {};
  const pays = lire(h, 'x-vercel-ip-country').toUpperCase();
  const corps = {
    pays: /^[A-Z]{2}$/.test(pays) ? pays : '',
    region: lire(h, 'x-vercel-ip-country-region').slice(0, 16),
    ville: lire(h, 'x-vercel-ip-city').slice(0, 80),
    lat: coord(h['x-vercel-ip-latitude'], 90),
    lon: coord(h['x-vercel-ip-longitude'], 180)
  };
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.status(200).json(corps);
};
