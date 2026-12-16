/* Le formulaire : cinq champs, dont deux facultatifs. Les photos
   gardées partent avec la demande. Contre les robots : un champ piège
   invisible et un délai minimal avant l'envoi (vérifiés aussi côté
   serveur, dans api/matheis.js). */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const telephone = (v) => v.replace(/[^\d+]/g, '').replace(/^\+/, '').length >= 9 && /^[\d\s.+()-]+$/.test(v);

export function creerFormulaire(form) {
  if (!form) return;
  const debut = Date.now();
  const erreur = form.querySelector('.formulaire__erreur');
  const merci = form.parentElement.querySelector('.formulaire__merci');
  const bouton = form.querySelector('button[type="submit"]');

  const champs = {
    prenom: form.elements.prenom,
    contact: form.elements.contact,
    type: form.elements.type,
  };
  const verifier = () => {
    const pb = [];
    const v = (el) => el.value.trim();
    const marquer = (el, ok) => { el.setAttribute('aria-invalid', ok ? 'false' : 'true'); if (!ok) pb.push(el); };
    marquer(champs.prenom, v(champs.prenom).length > 0);
    marquer(champs.contact, EMAIL.test(v(champs.contact)) || telephone(v(champs.contact)));
    marquer(champs.type, v(champs.type).length > 0);
    return pb;
  };
  Object.values(champs).forEach((el) => el.addEventListener('change', () => { if (el.getAttribute('aria-invalid') === 'true') verifier(); }));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    erreur.textContent = '';
    const pb = verifier();
    if (pb.length) {
      const noms = { prenom: 'votre prénom', contact: 'un téléphone ou un email valide', type: 'le type d\'événement' };
      erreur.textContent = `Il manque ${pb.map((el) => noms[el.name]).join(', ')}.`;
      pb[0].focus();
      return;
    }
    const donnees = Object.fromEntries(new FormData(form).entries());
    donnees.delai = Date.now() - debut;
    donnees.page = location.pathname;
    bouton.disabled = true;
    bouton.textContent = 'Envoi…';
    try {
      const r = await fetch(form.getAttribute('action'), {
        method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(donnees),
      });
      const rep = await r.json().catch(() => ({}));
      if (!r.ok || !rep.ok) throw new Error(rep.erreur || 'envoi');
      form.hidden = true;
      const choisies = form.parentElement.querySelector('.choisies');
      if (choisies) choisies.hidden = true;
      merci.hidden = false;
      merci.focus();
    } catch (err) {
      erreur.textContent = err.message && err.message !== 'envoi' && err.message !== 'Failed to fetch'
        ? err.message
        : 'L\'envoi n\'a pas abouti. Réessayez dans un instant, ou appelez directement.';
      bouton.disabled = false;
      bouton.textContent = 'Vérifier ma date';
    }
  });
}
