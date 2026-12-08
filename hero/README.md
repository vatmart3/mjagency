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
