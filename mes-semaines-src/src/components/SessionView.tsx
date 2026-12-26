import { useMemo, useRef, useState, type ReactNode } from 'react'
import { cycleWeekLabel, plannedSetsFor } from '../lib/cycle'
import { renameExerciseEverywhere, saveSession, updateProgram } from '../lib/db'
import { dayLong, shortDate } from '../lib/dates'
import { formatDuration, formatKg, plural } from '../lib/format'
import { exerciseKey } from '../lib/program'
import { adviceFor, lastOccurrence, recordFor, recordsBroken, type BrokenRecord } from '../lib/progression'
import { useProgram } from '../lib/hooks'
import { countDone, newId } from '../lib/session'
import { startRest, stopRest } from '../lib/timer'
import type { ProgramExercise, Session, SessionExercise } from '../lib/types'
import { ExerciseBlock } from './ExerciseBlock'
import { AddExerciseSheet, knownExercises, RenameSheet } from './ExerciseSheets'
import { Sheet } from './Sheet'

interface Props {
  initial: Session
  sessions: Session[]
  /** Zone au-dessus du titre (retour, changement de séance…) */
  top?: ReactNode
  /** Le contenu peut-il encore changer de séance ? */
  onChangeTemplate?: () => void
}

function firstOpen(s: Session): number {
  const i = s.exercises.findIndex((e) => !e.skipped && e.sets.some((x) => !x.done))
  return i
}

export function SessionView({ initial, sessions, top, onChangeTemplate }: Props) {
  const ref = useRef(initial)
  const [s, setS] = useState(initial)
  const [open, setOpen] = useState<number>(() => (initial.status === 'terminee' ? -1 : firstOpen(initial)))
  const [renaming, setRenaming] = useState<number | null>(null)
  const [adding, setAdding] = useState(false)
  const program = useProgram()
  const known = useMemo(() => knownExercises(program ?? []), [program])
  const [summary, setSummary] = useState<{ duration: number; sets: number; records: BrokenRecord[] } | null>(null)

  const update = (fn: (draft: Session) => void) => {
    const next = structuredClone(ref.current)
    if (next.startedAt == null) next.startedAt = Date.now()
    fn(next)
    ref.current = next
    setS(next)
    void saveSession(next)
  }

  const others = useMemo(() => sessions.filter((x) => x.id !== s.id), [sessions, s.id])
  const context = useMemo(
    () =>
      s.exercises.map((ex) => {
        const key = exerciseKey(ex.name)
        return {
          last: lastOccurrence(others, s, key),
          advice: adviceFor(others, s, key),
          record: recordFor(others, key, s),
        }
      }),
    // Le contexte ne dépend que de l'historique et de l'identité de la séance.
    [others, s.id, s.templateId, s.date, s.cycleWeek, s.exercises.map((e) => e.name).join('|')],
  )

  const done = countDone(s)
  const total = s.exercises.reduce((n, e) => n + (e.skipped ? 0 : e.sets.length), 0)
  const canSwitch = onChangeTemplate && done === 0

  const finish = () => {
    const endedAt = Date.now()
    update((d) => {
      d.status = 'terminee'
      d.endedAt = endedAt
    })
    stopRest()
    setOpen(-1)
    const final = ref.current
    setSummary({
      duration: endedAt - (final.startedAt ?? endedAt),
      sets: countDone(final),
      records: recordsBroken([...others, final], final),
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const rename = (i: number, name: string, everywhere: boolean) => {
    const old = ref.current.exercises[i].name
    setRenaming(null)
    if (name === old) return
    update((d) => void (d.exercises[i].name = name))
    if (everywhere) void renameExerciseEverywhere(old, name, ref.current.id)
  }

  const addExercise = (ex: Omit<ProgramExercise, 'id'>, toProgram: boolean) => {
    setAdding(false)
    const index = ref.current.exercises.length
    update((d) => {
      const planned = plannedSetsFor(ex.sets, d.cycleWeek)
      d.exercises.push({
        name: ex.name,
        muscle: ex.muscle,
        repMin: ex.repMin,
        repMax: ex.repMax,
        rest: ex.rest,
        step: ex.step,
        plannedSets: planned,
        skipped: false,
        note: '',
        sets: Array.from({ length: planned }, () => ({ weight: null, reps: null, done: false })),
      })
    })
    if (toProgram) {
      const templateId = ref.current.templateId
      void updateProgram((p) => {
        p.find((t) => t.id === templateId)?.exercises.push({ ...ex, id: newId() })
        return p
      })
    }
    setOpen(index)
  }

  const finished = s.status === 'terminee'
  const records = finished ? recordsBroken([...others, s], s) : []

  return (
    <div className="session">
      {top}
      <header className="session-head">
        <p className="eyebrow">
          {dayLong(s.date)} {shortDate(s.date)} · semaine {s.cycleWeek} du cycle
        </p>
        <div className="session-title-row">
          <h1 className="session-title">{s.templateName}</h1>
          {canSwitch && (
            <button type="button" className="btn btn-quiet" onClick={onChangeTemplate}>
              Changer
            </button>
          )}
        </div>
        <p className="session-sub">
          <span>
            <b>{done}</b>/{total} séries
          </span>
          <span>{cycleWeekLabel(s.cycleWeek)}</span>
        </p>
        {finished && (
          <p className="session-done">
            Terminée
            {s.startedAt && s.endedAt ? ` · ${formatDuration(s.endedAt - s.startedAt)}` : ''} · {plural(done, 'série')}
            {records.length > 0 && ` · ${plural(records.length, 'record')}`}
          </p>
        )}
      </header>

      <div className="exercises">
        {s.exercises.map((ex, i) => (
          <ExerciseBlock
            key={`${s.id}-${i}`}
            ex={ex}
            index={i}
            expanded={open === i}
            last={context[i]?.last ?? null}
            advice={context[i]?.advice ?? null}
            record={context[i]?.record ?? null}
            onToggle={() => setOpen((o) => (o === i ? -1 : i))}
            onRename={() => setRenaming(i)}
            onChange={(fn: (e: SessionExercise) => void) => update((d) => fn(d.exercises[i]))}
            onValidated={(complete) => {
              startRest(ex.rest, ex.name)
              if (complete) {
                const next = ref.current.exercises.findIndex(
                  (e, j) => j > i && !e.skipped && e.sets.some((x) => !x.done),
                )
                const any = next >= 0 ? next : firstOpen(ref.current)
                window.setTimeout(() => setOpen(any), 450)
              }
            }}
          />
        ))}
      </div>

      <button type="button" className="btn btn-wide add-exercise" onClick={() => setAdding(true)}>
        + Ajouter un exercice
      </button>

      <div className="session-end">
        <label className="field">
          <span className="field-label">Note de séance</span>
          <textarea
            className="note"
            rows={2}
            placeholder="Forme, sommeil, salle bondée…"
            value={s.note}
            onChange={(e) => update((d) => void (d.note = e.target.value))}
          />
        </label>
        {finished ? (
          <button
            type="button"
            className="btn btn-wide"
            onClick={() =>
              update((d) => {
                d.status = 'en-cours'
                d.endedAt = null
              })
            }
          >
            Reprendre la séance
          </button>
        ) : (
          <button type="button" className="btn btn-primary btn-wide" onClick={finish} disabled={done === 0}>
            Terminer la séance
          </button>
        )}
      </div>

      {renaming != null && s.exercises[renaming] && (
        <RenameSheet
          name={s.exercises[renaming].name}
          onClose={() => setRenaming(null)}
          onSave={(name, everywhere) => rename(renaming, name, everywhere)}
        />
      )}
      {adding && (
        <AddExerciseSheet known={known} templateName={s.templateName} onClose={() => setAdding(false)} onSave={addExercise} />
      )}

      {summary && (
        <Sheet title="Séance terminée" onClose={() => setSummary(null)}>
          <dl className="summary">
            <div>
              <dt>Durée</dt>
              <dd>{formatDuration(summary.duration)}</dd>
            </div>
            <div>
              <dt>Séries faites</dt>
              <dd>{summary.sets}</dd>
            </div>
            <div>
              <dt>Records battus</dt>
              <dd>{summary.records.length}</dd>
            </div>
          </dl>
          {summary.records.length > 0 && (
            <ul className="summary-records">
              {summary.records.map((r) => (
                <li key={r.name}>
                  <span>{r.name}</span>
                  <b>{formatKg(r.weight)}</b>
                  <span className="muted">avant {formatKg(r.previous)}</span>
                </li>
              ))}
            </ul>
          )}
          <button type="button" className="btn btn-primary btn-wide" onClick={() => setSummary(null)}>
            Fermer
          </button>
        </Sheet>
      )}
    </div>
  )
}
