# Mainframe — hero landing page

Source (React + TypeScript + Vite + Tailwind CSS) of the Mainframe demo.
The built page lives in `../mainframe/` and is served at `/mainframe` on the
MJ Agency site; `/mainframe-src` itself redirects there (see `vercel.json`).

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + production build into dist/
npm run build:site  # rebuild ../mainframe/ for the site (video from media/)
```

- `src/components/BackgroundVideo.tsx` — fixed full-screen video, scrubbed by horizontal mouse movement (one seek in flight at a time).
- `src/components/Navbar.tsx` — logo, desktop links + CTA, mobile hamburger and overlay.
- `src/components/Hero.tsx` — blurred intro label, typewriter line, action pills, copy-email pill.
- `src/hooks/useTypewriter.ts` — `useTypewriter(text, speed = 38, startDelay = 600)` → `{ displayed, done }`.

`media/hero.mp4` is the H.264 re-encode of the original HEVC video (every frame a keyframe, so scrubbing seeks instantly). `npm run dev` still streams the original from CloudFront.
