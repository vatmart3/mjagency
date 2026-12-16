# Hero Asme

Page d'accroche unique : vidéo de fond plein écran en boucle, éléments en verre liquide, ambiance sombre et cinématographique.
Vite + React 18 + TypeScript, Tailwind CSS 3, lucide-react.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # vérification des types + build de production dans dist/
```

- `src/App.tsx` : la mise en page et la boucle de fondu de la vidéo (requestAnimationFrame)
- `src/index.css` : l'import d'Instrument Serif et la classe `.liquid-glass`

La vidéo vient du CDN par défaut. Pour en servir une autre (un fichier local par exemple),
définir `VITE_VIDEO_SRC` au moment du build : `VITE_VIDEO_SRC=./hero.mp4 npm run build`.

## Version servie sur mjagency.eu/asme

`npm run build:site` construit la page dans `../asme/` (chemins en `/asme/`) avec la vidéo
`media/hero.mp4` : la même vidéo que le CDN, recompressée (4,4 Mo au lieu de 20 Mo, sans son).
Relancer cette commande après chaque modification, puis committer `asme/`.
