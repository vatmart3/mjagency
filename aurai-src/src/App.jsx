import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'

const VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260618_174853_aac61aa2-0f3f-4cf1-bc78-7f657dd11164.mp4'

const FEATURES = ['Thérapie intelligente', 'Soin en temps réel', 'Suivi de vos résultats']
const NAV_LINKS = ['Notre histoire', 'Bienfaits', 'Contact']

function Logo({ className = '' }) {
  return (
    <svg viewBox="0 0 256 256" fill="currentColor" className={className} aria-hidden="true">
      <path d="M 228 0 C 172.772 0 128 44.772 128 100 L 128 0 L 0 0 L 0 28 C 0 83.228 44.772 128 100 128 L 0 128 L 0 256 L 28 256 C 83.228 256 128 211.228 128 156 L 128 256 L 256 256 L 256 228 C 256 172.772 211.228 128 156 128 L 256 128 L 256 0 Z" />
    </svg>
  )
}

function Pill({ children, className = '' }) {
  return (
    <span
      className={`bg-black/30 backdrop-blur-md text-white rounded-full border border-white/10 ${className}`}
    >
      {children}
    </span>
  )
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [email, setEmail] = useState('')
  const videoRef = useRef(null)

  // React does not write the `muted` attribute to the DOM, which some
  // browsers (notably Safari) need before they allow autoplay.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = true
    video.play().catch(() => {})
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const handleSubmit = (e) => {
    e.preventDefault()
    alert(`Merci ! Nous vous écrirons à ${email}.`)
    setEmail('')
  }

  return (
    <section className="relative h-dvh w-full overflow-hidden bg-black font-inter">
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover object-[80%_center] md:object-right lg:object-center"
        src={VIDEO_URL}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
      />

      <div className="absolute inset-0 z-10 flex flex-col px-4 sm:px-10 lg:px-12 py-4 sm:py-8">
        {/* Navigation */}
        <nav className="flex items-center justify-between">
          <div className="flex items-center bg-black/20 backdrop-blur-md rounded-2xl border border-white/10 px-4 py-2.5 sm:px-6 sm:py-4">
            <a href="#" className="flex items-center gap-2 sm:gap-3 text-white">
              <Logo className="w-5 h-5 sm:w-7 sm:h-7" />
              <span className="font-askan text-white text-base sm:text-xl tracking-wide">Aurai</span>
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="ml-4 sm:ml-32 md:ml-64 lg:ml-96 text-white"
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              {menuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
            </button>
          </div>

          <a
            href="#join"
            className="hidden sm:block bg-white text-gray-900 font-medium text-sm px-6 py-3 rounded-full transition-colors hover:bg-white/90"
          >
            Rejoindre la liste
          </a>
        </nav>

        {/* Mobile menu */}
        {menuOpen && (
          <div
            id="mobile-menu"
            className="sm:hidden absolute top-[4.5rem] left-4 right-4 bg-black/30 backdrop-blur-xl rounded-2xl p-5 border border-white/10"
          >
            <ul className="flex flex-col gap-4">
              {NAV_LINKS.map((link) => (
                <li key={link}>
                  <a href="#" onClick={() => setMenuOpen(false)} className="text-white text-base">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href="#join"
              onClick={() => setMenuOpen(false)}
              className="mt-5 block w-full text-center bg-white text-gray-900 font-medium text-sm px-6 py-3 rounded-full"
            >
              Rejoindre la liste
            </a>
          </div>
        )}

        {/* Pushes content to the bottom on mobile */}
        <div className="flex-1 sm:hidden" />

        {/* Main content */}
        <div className="flex flex-col sm:flex-1 sm:flex-row sm:items-end pb-4 sm:pb-12 lg:pb-16 sm:mt-auto">
          <div className="flex flex-1 flex-col gap-4 sm:gap-6">
            <h1 className="font-askan text-white text-[2rem] sm:text-[3.5rem] md:text-[4.5rem] lg:text-[5.5rem] leading-[1.05] tracking-tight max-w-[700px]">
              Votre calme est toujours en vous.
            </h1>

            <p className="text-white/70 text-xs sm:text-base md:text-lg max-w-[520px] leading-relaxed">
              Aurai est votre compagnon bien-être, disponible à tout moment. Conçu par des thérapeutes reconnus, il
              vous apporte soin et clarté au moment où vous en avez besoin.
            </p>

            <form
              id="join"
              onSubmit={handleSubmit}
              className="relative w-full max-w-[460px] bg-black/30 backdrop-blur-md rounded-full border border-white/10"
            >
              <label htmlFor="email" className="sr-only">
                Adresse e-mail
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Votre adresse e-mail"
                autoComplete="email"
                className="w-full bg-transparent text-white placeholder:text-white/50 px-4 sm:px-6 pr-36 sm:pr-48 py-3 sm:py-4 text-sm rounded-full outline-none"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-white text-gray-900 text-xs sm:text-sm font-medium px-3 sm:px-6 py-2 sm:py-3 rounded-full transition-colors hover:bg-white/90"
              >
                Rejoindre la liste
              </button>
            </form>

            {/* Feature pills — mobile */}
            <div className="flex sm:hidden flex-wrap gap-2 mt-2">
              {FEATURES.map((label) => (
                <Pill key={label} className="text-xs px-3 py-1.5">
                  {label}
                </Pill>
              ))}
            </div>
          </div>

          {/* Feature pills — desktop */}
          <div className="hidden sm:flex flex-col items-end gap-2 self-end">
            {FEATURES.map((label) => (
              <Pill key={label} className="text-xs sm:text-sm px-4 py-2">
                {label}
              </Pill>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
