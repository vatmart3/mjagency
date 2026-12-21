# Mes semaines

Carnet de musculation pour téléphone : séance du jour, semaine, progrès, réglages.
Vite + React + TypeScript, données dans le téléphone (IndexedDB via Dexie), PWA hors connexion.
Aucun compte, aucun serveur.

## Commandes

```bash
npm install
npm run dev      # développement, http://localhost:5173
npm test         # règle de progression, cycle de 6 semaines, calcul des semaines
npm run build    # vérification TypeScript + version de production dans dist/
npm run build:site  # version servie par le site sous /mes-semaines (dossier ../mes-semaines)
npm run icons    # régénère les icônes (Playwright)
```

## Où est quoi

- `src/lib/progression.ts` : conseil « Monte à / Garde », dernière fois, records
- `src/lib/cycle.ts` : semaine du cycle et nombre de séries prévues
- `src/lib/dates.ts` : semaines du lundi au dimanche, sans décalage au changement d'heure
- `src/lib/program.ts` : programme prérempli
- `src/lib/db.ts` : base locale, enregistrement à chaque saisie, export et import JSON
- `src/lib/timer.ts` : minuteur de repos basé sur l'heure de fin

Une séance garde une copie de ses exercices : modifier le programme ne touche jamais l'historique.

## Déploiement

En ligne sur le site, à l'adresse `/mes-semaines`. Après une modification :

```bash
npm run build:site
```

puis commit du dossier `../mes-semaines` : le site le déploie avec le reste.

Variante : projet Vercel séparé avec **Root Directory = `mes-semaines-src`**
(`npm run build`, réglages dans `vercel.json`).
