import { useState } from 'react'
import { formatNumber, parseNumber } from '../lib/format'
import { IconMinus, IconPlus } from './Icons'

interface Props {
  label: string
  unit?: string
  value: number | null
  suggestion: number | null
  step: number
  /** Point de départ des boutons quand rien n'est saisi ni proposé */
  fallback: number
  decimal?: boolean
  onChange: (v: number | null) => void
}

function round(n: number) {
  return Math.round(n * 100) / 100
}

/** Gros boutons − et + autour d'un champ numérique (virgule ou point). */
export function Stepper({ label, unit, value, suggestion, step, fallback, decimal, onChange }: Props) {
  const [draft, setDraft] = useState<string | null>(null)
  const shown = value ?? suggestion
  const bump = (dir: 1 | -1) => {
    const from = shown ?? fallback
    const next = shown == null && dir === 1 && fallback > 0 ? fallback : round(Math.max(0, from + dir * step))
    setDraft(null)
    onChange(next)
  }
  return (
    <div className="stepper">
      <span className="stepper-label">{label}</span>
      <div className="stepper-row">
        <button type="button" className="stepper-btn" onClick={() => bump(-1)} aria-label={`${label} moins ${formatNumber(step)}`}>
          <IconMinus />
        </button>
        <input
          className={`stepper-input${value == null && suggestion != null ? ' is-suggested' : ''}`}
          type="text"
          inputMode={decimal ? 'decimal' : 'numeric'}
          enterKeyHint="done"
          autoComplete="off"
          aria-label={unit ? `${label} (${unit})` : label}
          placeholder="–"
          value={draft ?? formatNumber(shown)}
          onFocus={(e) => {
            setDraft(formatNumber(shown))
            const el = e.currentTarget
            requestAnimationFrame(() => document.activeElement === el && el.select())
          }}
          onChange={(e) => {
            const text = decimal ? e.target.value.replace(/[^\d.,]/g, '') : e.target.value.replace(/\D/g, '')
            setDraft(text)
            if (text.trim() === '') onChange(null)
            else {
              const n = parseNumber(text)
              if (n != null) onChange(round(n))
            }
          }}
          onBlur={() => setDraft(null)}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
        <button type="button" className="stepper-btn" onClick={() => bump(1)} aria-label={`${label} plus ${formatNumber(step)}`}>
          <IconPlus />
        </button>
      </div>
    </div>
  )
}
