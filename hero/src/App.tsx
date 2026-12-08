import { useCallback, useEffect, useRef } from 'react';
import { ArrowRight, Globe, Instagram, Twitter } from 'lucide-react';

const VIDEO_SRC =
  import.meta.env.VITE_VIDEO_SRC ??
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_115001_bcdaa3b4-03de-47e7-ad63-ae3e392c32d4.mp4';

const FADE_MS = 500;
const FADE_OUT_LEAD_S = 0.55;
const RESTART_DELAY_MS = 100;

export default function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const rafRef = useRef<number | null>(null);
  const fadingOutRef = useRef(false);
  const restartTimeoutRef = useRef<number | null>(null);

  const cancelFade = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  /** Animate the video's opacity from wherever it is now to `target` over FADE_MS. */
  const fadeTo = useCallback(
    (target: number) => {
      const video = videoRef.current;
      if (!video) return;

      cancelFade();

      const parsed = parseFloat(video.style.opacity);
      const from = Number.isNaN(parsed) ? 0 : parsed;
      const start = performance.now();

      const step = (now: number) => {
        const t = Math.min((now - start) / FADE_MS, 1);
        video.style.opacity = String(from + (target - from) * t);
        rafRef.current = t < 1 ? requestAnimationFrame(step) : null;
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [cancelFade],
  );

  const handleLoadedData = useCallback(() => {
    fadingOutRef.current = false;
    fadeTo(1);
  }, [fadeTo]);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video || fadingOutRef.current || !Number.isFinite(video.duration)) return;

    if (video.duration - video.currentTime <= FADE_OUT_LEAD_S) {
      fadingOutRef.current = true;
      fadeTo(0);
    }
  }, [fadeTo]);

  const handleEnded = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    cancelFade();
    video.style.opacity = '0';

    if (restartTimeoutRef.current !== null) clearTimeout(restartTimeoutRef.current);
    restartTimeoutRef.current = window.setTimeout(() => {
      restartTimeoutRef.current = null;
      video.currentTime = 0;
      fadingOutRef.current = false;
      video.play().catch(() => {});
      fadeTo(1);
    }, RESTART_DELAY_MS);
  }, [cancelFade, fadeTo]);

  useEffect(() => {
    // The video may have loaded before React attached its handler.
    const video = videoRef.current;
    if (video && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) handleLoadedData();

    return () => {
      cancelFade();
      if (restartTimeoutRef.current !== null) clearTimeout(restartTimeoutRef.current);
    };
  }, [cancelFade, handleLoadedData]);

  return (
    <div className="relative min-h-screen bg-black overflow-hidden flex flex-col">
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover translate-y-[17%]"
        src={VIDEO_SRC}
        style={{ opacity: 0 }}
        autoPlay
        muted
        playsInline
        preload="auto"
        onLoadedData={handleLoadedData}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      {/* Navigation */}
      <nav className="relative z-20 pl-6 pr-6 py-6">
        <div className="rounded-full px-3 sm:px-6 py-3 flex items-center justify-between max-w-5xl mx-auto">
          <div className="flex items-center gap-8">
            <a href="#" className="flex items-center gap-2 text-white">
              <Globe size={24} />
              <span className="font-semibold text-lg">Asme</span>
            </a>
            <div className="hidden md:flex items-center gap-8">
              {['Fonctionnalités', 'Tarifs', 'À propos'].map((label) => (
                <a
                  key={label}
                  href="#"
                  className="text-white/80 hover:text-white transition-colors text-sm font-medium"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button type="button" className="text-white text-sm font-medium whitespace-nowrap">
              S’inscrire
            </button>
            <button
              type="button"
              className="liquid-glass rounded-full px-4 sm:px-6 py-2 text-white text-sm font-medium"
            >
              Connexion
            </button>
          </div>
        </div>
      </nav>

      {/* Accroche */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-12 text-center -translate-y-[20%]">
        <h1
          className="text-5xl md:text-6xl lg:text-7xl text-white mb-8 tracking-tight whitespace-nowrap"
          style={{ fontFamily: "'Instrument Serif', serif" }}
        >
          Pensé pour les curieux
        </h1>

        <div className="max-w-xl w-full space-y-4">
          <form
            className="liquid-glass rounded-full pl-6 pr-2 py-2 flex items-center gap-3"
            onSubmit={(e) => e.preventDefault()}
          >
            <input
              type="email"
              placeholder="Votre adresse e-mail"
              aria-label="Adresse e-mail"
              className="flex-1 min-w-0 bg-transparent outline-none text-white placeholder:text-white/40 text-base"
            />
            <button
              type="submit"
              aria-label="S’abonner"
              className="bg-white rounded-full p-3 text-black shrink-0"
            >
              <ArrowRight size={20} />
            </button>
          </form>

          <p className="text-white text-sm leading-relaxed px-4">
            Restez au fait des dernières actualités et analyses. Abonnez-vous dès aujourd’hui à
            notre newsletter pour ne plus rien manquer.
          </p>

          <div className="flex justify-center">
            <button
              type="button"
              className="liquid-glass rounded-full px-8 py-3 text-white text-sm font-medium hover:bg-white/5 transition-colors"
            >
              Manifeste
            </button>
          </div>
        </div>
      </main>

      {/* Réseaux sociaux */}
      <footer className="relative z-10 flex justify-center gap-4 pb-12">
        {[
          { Icon: Instagram, label: 'Instagram' },
          { Icon: Twitter, label: 'Twitter' },
          { Icon: Globe, label: 'Site web' },
        ].map(({ Icon, label }) => (
          <a
            key={label}
            href="#"
            aria-label={label}
            className="liquid-glass rounded-full p-4 text-white/80 hover:text-white hover:bg-white/5 transition-all"
          >
            <Icon size={20} />
          </a>
        ))}
      </footer>
    </div>
  );
}
