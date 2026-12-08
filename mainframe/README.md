# Mainframe — hero landing page

React + TypeScript + Vite + Tailwind CSS (v4). Standalone project, separate from the MJ Agency static site at the repo root (excluded from its Vercel deploy via `/.vercelignore`).

```bash
cd mainframe
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```

- `src/components/BackgroundVideo.tsx` — fixed full-screen video, scrubbed by horizontal mouse movement (one seek in flight at a time; `onSeeked` queues the next).
- `src/components/Navbar.tsx` — logo, desktop links + CTA, mobile hamburger and overlay.
- `src/components/Hero.tsx` — blurred intro label, typewriter line, action pills, copy-email pill.
- `src/hooks/useTypewriter.ts` — `useTypewriter(text, speed = 38, startDelay = 600)` → `{ displayed, done }`.
