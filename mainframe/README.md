# Mainframe — hero landing page

Standalone React + TypeScript + Vite + Tailwind CSS page, separate from the
MJ Agency static site in the repo root (excluded from its checks and from
the Vercel deploy via `.vercelignore`).

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + production build into dist/
```

- `src/components/BackgroundVideo.tsx` — fixed full-screen video, scrubbed by horizontal mouse movement (one seek in flight at a time).
- `src/components/Navbar.tsx` — logo, desktop links + CTA, mobile hamburger and overlay.
- `src/components/Hero.tsx` — blurred intro label, typewriter line, action pills, copy-email pill.
- `src/hooks/useTypewriter.ts` — `useTypewriter(text, speed = 38, startDelay = 600)` → `{ displayed, done }`.
