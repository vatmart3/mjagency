import { useEffect, useState } from 'react'
import { useTypewriter } from '../hooks/useTypewriter'

const MESSAGE = 'Bienvenue. Le bon goût finit toujours par nous trouver. Alors, qu\'est-ce qu\'on construit ?'
const EMAIL = 'hello@mainframe.co'
const ACTIONS = ['Proposer une idée', 'Travailler avec nous', 'Juste dire bonjour', 'Voir notre méthode']

const pillBase =
  'inline-flex items-center justify-center rounded-full text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] whitespace-nowrap transition-colors duration-200'

function CopyIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <rect x="3.5" y="3.5" width="8" height="8" rx="1.25" stroke="currentColor" />
      <path
        d="M8.5 1.5V1.75C8.5 1.06 7.94.5 7.25.5H1.75C1.06.5.5 1.06.5 1.75v5.5C.5 7.94 1.06 8.5 1.75 8.5H2"
        stroke="currentColor"
      />
    </svg>
  )
}

export default function Hero() {
  const { displayed, done } = useTypewriter(MESSAGE)
  const [showActions, setShowActions] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setShowActions(true), 400)
    return () => clearTimeout(t)
  }, [])

  const copyEmail = () => {
    navigator.clipboard.writeText(EMAIL).catch(() => {})
  }

  return (
    <main className="relative z-[1] flex h-screen flex-col justify-end overflow-hidden px-5 pb-12 text-white sm:px-8 md:justify-center md:px-10 md:pb-0">
      <div className="relative z-10 max-w-xl">
        <div
          className="pointer-events-none mb-5 select-none sm:mb-6"
          style={{
            fontSize: 'clamp(18px, 4vw, 26px)',
            lineHeight: 1.3,
            fontWeight: 400,
            color: '#fff',
            filter: 'blur(4px)',
          }}
        >
          Bonjour, voici A.R.I.A,
          <br />
          l&apos;Agent de Réponse Interactive Adaptative de Mainframe
        </div>

        <h1 className="sr-only">Mainframe, agence créative</h1>

        <p
          className="mb-5 text-white sm:mb-6"
          aria-label={MESSAGE}
          style={{
            fontSize: 'clamp(18px, 4vw, 26px)',
            lineHeight: 1.35,
            fontWeight: 400,
            minHeight: '54px',
          }}
        >
          <span aria-hidden="true">{displayed}</span>
          {!done && (
            <span
              aria-hidden="true"
              className="cursor-blink ml-[2px] inline-block h-[1.1em] w-[2px] bg-white align-middle"
            />
          )}
        </p>

        <div
          className="flex flex-wrap gap-y-1"
          style={{
            opacity: showActions ? 1 : 0,
            transform: showActions ? 'translateY(0)' : 'translateY(8px)',
            transition: 'opacity 0.4s ease, transform 0.4s ease',
          }}
        >
          {ACTIONS.map((label) => (
            <button
              key={label}
              type="button"
              className={`${pillBase} border border-black/10 bg-white text-black hover:bg-black hover:text-white`}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={copyEmail}
            aria-label={`Copier ${EMAIL} dans le presse-papiers`}
            className={`${pillBase} gap-2 border border-white bg-transparent text-white hover:bg-white hover:text-black sm:gap-3`}
          >
            <span>
              Nous écrire : <span className="underline underline-offset-1">{EMAIL}</span>
            </span>
            <CopyIcon />
          </button>
        </div>
      </div>
    </main>
  )
}
