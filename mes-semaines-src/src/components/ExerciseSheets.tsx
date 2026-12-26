import { useState } from 'react'
import { parseNumber } from '../lib/format'
import { DEFAULT_STEP, exerciseKey } from '../lib/program'
import type { ProgramExercise } from '../lib/types'
import { Sheet } from './Sheet'

export function RenameSheet({
  name,
  onSave,
  onClose,
}: {
  name: string
  onSave: (name: string, everywhere: boolean) => void
  onClose: () => void
}) {
  const [value, setValue] = useState(name)
  const [everywhere, setEverywhere] = useState(true)
  const clean = value.trim().replace(/\s+/g, ' ')
  return (
    <Sheet title="Renommer l’exercice" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (clean) onSave(clean, everywhere)
        }}
      >
        <label className="field">
          <span className="field-label">Nom</span>
          <input className="input" value={value} autoFocus enterKeyHint="done" onChange={(e) => setValue(e.target.value)} />
        </label>
        <label className="check">
          <input type="checkbox" checked={everywhere} onChange={(e) => setEverywhere(e.target.checked)} />
          <span>
            Aussi dans le programme et les séances passées
            <small>L’historique et les conseils suivent le nouveau nom.</small>
          </span>
        </label>
        <div className="sheet-actions">
          <button type="button" className="btn" onClick={onClose}>
            Annuler
          </button>
          <button type="submit" className="btn btn-primary" disabled={!clean}>
            Renommer
          </button>
        </div>
      </form>
    </Sheet>
  )
}

type Draft = { name: string; muscle: string; sets: string; repMin: string; repMax: string; rest: string }

const EMPTY: Draft = { name: '', muscle: '', sets: '3', repMin: '10', repMax: '12', rest: '90' }

function draftFrom(e: ProgramExercise): Draft {
  return { name: e.name, muscle: e.muscle, sets: `${e.sets}`, repMin: `${e.repMin}`, repMax: `${e.repMax}`, rest: `${e.rest}` }
}

export function AddExerciseSheet({
  known,
  templateName,
  onSave,
  onClose,
}: {
  /** Exercices déjà connus : choisir un nom reprend ses réglages */
  known: ProgramExercise[]
  templateName: string
  onSave: (ex: Omit<ProgramExercise, 'id'>, toProgram: boolean) => void
  onClose: () => void
}) {
  const [d, setD] = useState<Draft>(EMPTY)
  const [toProgram, setToProgram] = useState(true)
  const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }))

  const num = (v: string, min: number) => {
    const n = parseNumber(v)
    return n != null && n >= min ? Math.round(n) : null
  }
  const sets = num(d.sets, 1)
  const repMin = num(d.repMin, 1)
  const repMax = num(d.repMax, 1)
  const rest = num(d.rest, 0)
  const name = d.name.trim().replace(/\s+/g, ' ')
  const valid = name !== '' && sets != null && repMin != null && repMax != null && rest != null && repMax >= repMin

  const field = (key: keyof Draft, label: string) => (
    <label className="field">
      <span className="field-label">{label}</span>
      <input
        className="input input-num"
        type="text"
        inputMode="numeric"
        value={d[key]}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => set({ [key]: e.target.value })}
      />
    </label>
  )

  return (
    <Sheet title="Ajouter un exercice" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!valid) return
          const same = known.find((k) => exerciseKey(k.name) === exerciseKey(name))
          onSave({ name, muscle: d.muscle.trim(), sets, repMin, repMax, rest, step: same?.step ?? DEFAULT_STEP }, toProgram)
        }}
      >
        <label className="field">
          <span className="field-label">Nom</span>
          <input
            className="input"
            list="exercices-connus"
            value={d.name}
            autoFocus
            placeholder="Ex. : Dips"
            onChange={(e) => {
              const v = e.target.value
              const same = known.find((k) => exerciseKey(k.name) === exerciseKey(v))
              setD(same ? { ...draftFrom(same), name: v } : (x) => ({ ...x, name: v }))
            }}
          />
          <datalist id="exercices-connus">
            {known.map((k) => (
              <option key={k.id} value={k.name} />
            ))}
          </datalist>
        </label>
        <label className="field">
          <span className="field-label">Muscle visé</span>
          <input className="input" value={d.muscle} onChange={(e) => set({ muscle: e.target.value })} />
        </label>
        <div className="prog-grid">
          {field('sets', 'Séries')}
          {field('repMin', 'Reps min')}
          {field('repMax', 'Reps max')}
        </div>
        <div className="prog-grid">{field('rest', 'Repos (s)')}</div>
        {repMin != null && repMax != null && repMax < repMin && (
          <p className="set-missing">Les reps max doivent être au moins égales aux reps min.</p>
        )}
        <label className="check">
          <input type="checkbox" checked={toProgram} onChange={(e) => setToProgram(e.target.checked)} />
          <span>
            Ajouter aussi au programme {templateName}
            <small>Sinon, seulement pour cette séance.</small>
          </span>
        </label>
        <div className="sheet-actions">
          <button type="button" className="btn" onClick={onClose}>
            Annuler
          </button>
          <button type="submit" className="btn btn-primary" disabled={!valid}>
            Ajouter
          </button>
        </div>
      </form>
    </Sheet>
  )
}

/** Exercices du programme, une fois chacun (même nom = même exercice). */
export function knownExercises(program: { exercises: ProgramExercise[] }[]): ProgramExercise[] {
  const seen = new Map<string, ProgramExercise>()
  for (const t of program) for (const e of t.exercises) if (!seen.has(exerciseKey(e.name))) seen.set(exerciseKey(e.name), e)
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name, 'fr'))
}
