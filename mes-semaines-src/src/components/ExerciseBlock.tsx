import { useState } from 'react'
import { shortDate } from '../lib/dates'
import { formatKg, formatNumber } from '../lib/format'
import { repRange } from '../lib/program'
import { doneSets, suggestionFor, type Advice, type Best, type Occurrence } from '../lib/progression'
import type { SessionExercise, SetEntry } from '../lib/types'
import { IconCheck } from './Icons'
import { Stepper } from './Stepper'

interface Props {
  ex: SessionExercise
  index: number
  expanded: boolean
  last: Occurrence | null
  advice: Advice | null
  record: Best | null
  onToggle: () => void
  onRename: () => void
  onChange: (fn: (ex: SessionExercise) => void) => void
  /** Série validée : `complete` si c'était la dernière à faire */
  onValidated: (complete: boolean) => void
}

function lastSummary(o: Occurrence): string {
  const done = doneSets(o.exercise)
  const sameWeight = done.every((s) => s.weight === done[0].weight)
  const body = sameWeight
    ? `${formatKg(done[0].weight)} × ${done.map((s) => s.reps).join(', ')}`
    : done.map((s) => `${formatNumber(s.weight)} × ${s.reps}`).join(' · ')
  return `${body} — ${shortDate(o.session.date)}`
}

export function adviceText(a: Advice): string {
  if (a.kind === 'up') return `Monte à ${formatKg(a.weight)}`
  if (a.kind === 'keep') return `Garde ${formatKg(a.weight)}, vise plus de reps`
  return `Semaine légère : garde ${formatKg(a.weight)}`
}

export function ExerciseBlock({ ex, index, expanded, last, advice, record, onToggle, onRename, onChange, onValidated }: Props) {
  const firstPending = ex.sets.findIndex((s) => !s.done)
  const [editing, setEditing] = useState<number | null>(null)
  const [flash, setFlash] = useState<{ i: number; record: boolean } | null>(null)
  const [noteOpen, setNoteOpen] = useState(ex.note !== '')
  const [missing, setMissing] = useState(false)
  const active = editing ?? (firstPending >= 0 ? firstPending : null)
  const doneCount = ex.sets.filter((s) => s.done).length
  const complete = ex.sets.length > 0 && doneCount === ex.sets.length

  const lastEx = last?.exercise ?? null
  const setValue = (i: number, patch: Partial<SetEntry>) =>
    onChange((e) => {
      Object.assign(e.sets[i], patch)
    })

  const validate = (i: number) => {
    const s = ex.sets[i]
    const sug = suggestionFor(ex, i, lastEx)
    const weight = s.weight ?? sug.weight
    const reps = s.reps ?? sug.reps
    if (weight == null || reps == null) {
      setMissing(true)
      return
    }
    setMissing(false)
    const wasDone = s.done
    const willComplete = ex.sets.every((x, j) => j === i || x.done)
    onChange((e) => {
      e.sets[i] = { weight, reps, done: true, doneAt: wasDone ? e.sets[i].doneAt : Date.now() }
    })
    setEditing(null)
    setFlash({ i, record: !wasDone && record != null && weight > record.weight && reps > 0 })
    window.setTimeout(() => setFlash((f) => (f?.i === i ? null : f)), 1600)
    if (!wasDone) onValidated(willComplete)
  }

  const removeSet = (i: number) => {
    onChange((e) => {
      e.sets.splice(i, 1)
    })
    setEditing(null)
  }

  return (
    <section className={`exercise${expanded ? ' is-open' : ''}${ex.skipped ? ' is-skipped' : ''}${complete ? ' is-complete' : ''}`}>
      <button type="button" className="exercise-head" onClick={onToggle} aria-expanded={expanded}>
        <span className="exercise-num">{index + 1}</span>
        <span className="exercise-title">
          <span className="exercise-name">{ex.name}</span>
          <span className="exercise-meta">
            {ex.muscle} · {ex.plannedSets} × {repRange(ex.repMin, ex.repMax)}
          </span>
        </span>
        <span className="exercise-count">
          {ex.skipped ? 'Passé' : complete ? <IconCheck /> : `${doneCount}/${ex.sets.length}`}
        </span>
      </button>

      {expanded && (
        <div className="exercise-body">
          <div className="exercise-info">
            <p>
              <span className="info-label">Dernière fois</span> {last ? lastSummary(last) : 'première fois'}
            </p>
            {advice && !ex.skipped && <p className={`advice advice-${advice.kind}`}>{adviceText(advice)}</p>}
          </div>

          {!ex.skipped && (
            <ol className="sets">
              {ex.sets.map((s, i) => {
                const isActive = i === active
                const fl = flash?.i === i ? flash : null
                if (isActive) {
                  const sug = suggestionFor(ex, i, lastEx)
                  return (
                    <li key={i} className="set set-active">
                      <div className="set-active-head">
                        <span>Série {i + 1}</span>
                        <span className="muted">
                          {repRange(ex.repMin, ex.repMax)} reps · repos {ex.rest} s
                        </span>
                      </div>
                      <div className="set-steppers">
                        <Stepper
                          label="kg"
                          unit="kilos"
                          decimal
                          value={s.weight}
                          suggestion={sug.weight}
                          step={ex.step}
                          fallback={0}
                          onChange={(v) => setValue(i, { weight: v })}
                        />
                        <Stepper
                          label="reps"
                          value={s.reps}
                          suggestion={sug.reps}
                          step={1}
                          fallback={ex.repMin}
                          onChange={(v) => setValue(i, { reps: v })}
                        />
                      </div>
                      {missing && <p className="set-missing">Indique le poids et les reps.</p>}
                      <div className="set-active-actions">
                        {s.done && (
                          <button type="button" className="btn btn-quiet" onClick={() => removeSet(i)}>
                            Supprimer
                          </button>
                        )}
                        <button type="button" className="btn btn-primary btn-validate" onClick={() => validate(i)}>
                          <IconCheck />
                          {s.done ? 'Enregistrer' : `Valider la série ${i + 1}`}
                        </button>
                      </div>
                    </li>
                  )
                }
                return (
                  <li key={i} className={`set${s.done ? ' set-done' : ' set-pending'}${fl ? ' set-flash' : ''}`}>
                    <button type="button" className="set-line" onClick={() => setEditing(i)}>
                      <span className="set-num">{i + 1}</span>
                      {s.done ? (
                        <span className="set-values">
                          <b>{formatNumber(s.weight)}</b> kg × <b>{s.reps}</b>
                        </span>
                      ) : (
                        <span className="set-values muted">à faire</span>
                      )}
                      {fl?.record && <span className="record-badge">Record</span>}
                      {s.done && (
                        <span className="set-check">
                          <IconCheck />
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ol>
          )}

          {noteOpen && (
            <textarea
              className="note"
              placeholder="Note sur cet exercice"
              value={ex.note}
              rows={2}
              onChange={(e) => onChange((x) => void (x.note = e.target.value))}
            />
          )}

          <div className="exercise-actions">
            {!ex.skipped && (
              <button
                type="button"
                className="btn btn-quiet"
                onClick={() => {
                  onChange((e) => void e.sets.push({ weight: null, reps: null, done: false }))
                  setEditing(null)
                }}
              >
                + Série
              </button>
            )}
            {!ex.skipped && active != null && !ex.sets[active].done && ex.sets.length > 0 && (
              <button type="button" className="btn btn-quiet" onClick={() => removeSet(active)}>
                − Série
              </button>
            )}
            <button type="button" className="btn btn-quiet" onClick={() => setNoteOpen((o) => !o)}>
              Note
            </button>
            <button type="button" className="btn btn-quiet" onClick={onRename}>
              Renommer
            </button>
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => onChange((e) => void (e.skipped = !e.skipped))}
            >
              {ex.skipped ? 'Reprendre' : 'Passer'}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
