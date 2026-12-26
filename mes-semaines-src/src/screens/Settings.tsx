import { useEffect, useRef, useState } from 'react'
import { IconDown, IconUp } from '../components/Icons'
import { Confirm } from '../components/Sheet'
import { db, exportAll, importAll, parseBackup, saveProgram, type Backup } from '../lib/db'
import { todayISO, weekdayName } from '../lib/dates'
import { formatNumber, parseNumber, plural } from '../lib/format'
import { useProgram } from '../lib/hooks'
import { REPOS, setRestWeekday, setTemplateDay } from '../lib/plan'
import { DEFAULT_STEP, repRange } from '../lib/program'
import { newId } from '../lib/session'
import type { ProgramExercise, Template } from '../lib/types'

function NumField({
  label,
  value,
  min,
  decimal,
  onCommit,
}: {
  label: string
  value: number
  min: number
  decimal?: boolean
  onCommit: (n: number) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <input
        className="input input-num"
        type="text"
        inputMode={decimal ? 'decimal' : 'numeric'}
        value={draft ?? formatNumber(value)}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => {
          setDraft(e.target.value)
          const n = parseNumber(e.target.value)
          if (n != null && n >= min) onCommit(decimal ? n : Math.round(n))
        }}
        onBlur={() => setDraft(null)}
      />
    </label>
  )
}

function ExerciseEditor({
  ex,
  onChange,
  onDelete,
}: {
  ex: ProgramExercise
  onChange: (patch: Partial<ProgramExercise>) => void
  onDelete: () => void
}) {
  return (
    <div className="prog-editor">
      <label className="field">
        <span className="field-label">Nom</span>
        <input className="input" value={ex.name} onChange={(e) => onChange({ name: e.target.value })} onBlur={() => !ex.name.trim() && onChange({ name: 'Exercice' })} />
      </label>
      <label className="field">
        <span className="field-label">Muscle visé</span>
        <input className="input" value={ex.muscle} onChange={(e) => onChange({ muscle: e.target.value })} />
      </label>
      <div className="prog-grid">
        <NumField label="Séries" value={ex.sets} min={1} onCommit={(n) => onChange({ sets: n })} />
        <NumField label="Reps min" value={ex.repMin} min={1} onCommit={(n) => onChange({ repMin: n, repMax: Math.max(n, ex.repMax) })} />
        <NumField label="Reps max" value={ex.repMax} min={1} onCommit={(n) => onChange({ repMax: n })} />
        <NumField label="Repos (s)" value={ex.rest} min={0} onCommit={(n) => onChange({ rest: n })} />
        <NumField label="Palier (kg)" value={ex.step} min={0.25} decimal onCommit={(n) => onChange({ step: n })} />
      </div>
      {ex.repMax < ex.repMin && <p className="set-missing">Les reps max doivent être au moins égales aux reps min.</p>}
      <button type="button" className="btn btn-quiet btn-danger-text" onClick={onDelete}>
        Supprimer l’exercice
      </button>
    </div>
  )
}

function ProgramEditor({ program }: { program: Template[] }) {
  const [local, setLocal] = useState(program)
  const [openTemplate, setOpenTemplate] = useState<string | null>(null)
  const [openEx, setOpenEx] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<{ t: string; ex: ProgramExercise } | null>(null)

  const commit = (fn: (draft: Template[]) => void) => {
    const next = structuredClone(local)
    fn(next)
    setLocal(next)
    void saveProgram(next)
  }
  const replace = (next: Template[]) => {
    setLocal(next)
    void saveProgram(next)
  }
  const patchEx = (tid: string, eid: string, patch: Partial<ProgramExercise>) =>
    commit((d) => {
      const ex = d.find((t) => t.id === tid)?.exercises.find((e) => e.id === eid)
      if (ex) Object.assign(ex, patch)
    })
  const move = (tid: string, i: number, dir: -1 | 1) =>
    commit((d) => {
      const list = d.find((t) => t.id === tid)!.exercises
      const j = i + dir
      if (j < 0 || j >= list.length) return
      ;[list[i], list[j]] = [list[j], list[i]]
    })

  return (
    <>
      <section className="block">
        <h2 className="block-title">Semaine type</h2>
        <p className="muted small">La séance de chaque jour, et tes jours de repos. Pour un seul jour, touche-le dans Semaine.</p>
        <ul className="week-plan">
          {[1, 2, 3, 4, 5, 6, 7].map((day) => {
            const current = local.find((t) => t.day === day)
            return (
              <li key={day}>
                <span className="eyebrow">{weekdayName(day)}</span>
                <select
                  className="input"
                  aria-label={`Séance du ${weekdayName(day)}`}
                  value={current?.id ?? REPOS}
                  onChange={(e) =>
                    replace(e.target.value === REPOS ? setRestWeekday(local, day) : setTemplateDay(local, e.target.value, day))
                  }
                >
                  <option value={REPOS}>Repos</option>
                  {local.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </li>
            )
          })}
        </ul>
      </section>
      <section className="block">
        <h2 className="block-title">Programme</h2>
        <p className="muted small">Les changements valent pour les prochaines séances. Les séances déjà enregistrées ne bougent pas.</p>
        <ul className="prog">
          {local.map((t) => (
            <li key={t.id} className={`prog-template${openTemplate === t.id ? ' is-open' : ''}`}>
              <button type="button" className="prog-template-head" onClick={() => setOpenTemplate(openTemplate === t.id ? null : t.id)} aria-expanded={openTemplate === t.id}>
                <b>{t.name}</b>
                <span className="muted">
                  {weekdayName(t.day)} · {plural(t.exercises.length, 'exercice')}
                </span>
              </button>
              {openTemplate === t.id && (
                <>
                  <ol className="prog-list">
                    {t.exercises.map((ex, i) => (
                      <li key={ex.id} className="prog-ex">
                        <div className="prog-ex-row">
                          <button type="button" className="prog-ex-head" onClick={() => setOpenEx(openEx === ex.id ? null : ex.id)} aria-expanded={openEx === ex.id}>
                            <span className="prog-ex-name">
                              {i + 1}. {ex.name}
                            </span>
                            <span className="muted small">
                              {ex.sets} × {repRange(ex.repMin, ex.repMax)} · {ex.rest} s · {formatNumber(ex.step)} kg
                            </span>
                          </button>
                          <button type="button" className="icon-btn" aria-label="Monter" disabled={i === 0} onClick={() => move(t.id, i, -1)}>
                            <IconUp />
                          </button>
                          <button type="button" className="icon-btn" aria-label="Descendre" disabled={i === t.exercises.length - 1} onClick={() => move(t.id, i, 1)}>
                            <IconDown />
                          </button>
                        </div>
                        {openEx === ex.id && (
                          <ExerciseEditor ex={ex} onChange={(p) => patchEx(t.id, ex.id, p)} onDelete={() => setToDelete({ t: t.id, ex })} />
                        )}
                      </li>
                    ))}
                  </ol>
                  <button
                    type="button"
                    className="btn btn-wide"
                    onClick={() => {
                      const ex: ProgramExercise = {
                        id: newId(),
                        name: 'Nouvel exercice',
                        muscle: '',
                        sets: 3,
                        repMin: 10,
                        repMax: 12,
                        rest: 90,
                        step: DEFAULT_STEP,
                      }
                      commit((d) => void d.find((x) => x.id === t.id)!.exercises.push(ex))
                      setOpenEx(ex.id)
                    }}
                  >
                    + Ajouter un exercice
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
        {toDelete && (
          <Confirm
            title="Supprimer l’exercice ?"
            message={`« ${toDelete.ex.name} » sera retiré du programme. Ses séances passées restent dans l’historique.`}
            confirmLabel="Supprimer"
            danger
            onCancel={() => setToDelete(null)}
            onConfirm={() => {
              commit((d) => {
                const t = d.find((x) => x.id === toDelete.t)!
                t.exercises = t.exercises.filter((e) => e.id !== toDelete.ex.id)
              })
              setToDelete(null)
            }}
          />
        )}
      </section>
    </>
  )
}

async function shareOrDownload(name: string, text: string) {
  const file = new File([text], name, { type: 'application/json' })
  const coarse = window.matchMedia?.('(pointer: coarse)').matches
  if (coarse && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name })
      return
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
    }
  }
  const url = URL.createObjectURL(file)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

function Backups({ onImported }: { onImported: () => Promise<void> }) {
  const input = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<Backup | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [persisted, setPersisted] = useState<boolean | null>(null)

  useEffect(() => {
    navigator.storage?.persisted?.().then(setPersisted, () => setPersisted(null))
  }, [])

  return (
    <section className="block">
      <h2 className="block-title">Données</h2>
      <p className="muted small">
        Tout reste sur ce téléphone.{' '}
        {persisted === true ? 'Stockage protégé contre l’effacement automatique.' : persisted === false ? 'Le navigateur peut effacer les données s’il manque de place : exporte de temps en temps.' : ''}
      </p>
      <button
        type="button"
        className="btn btn-wide"
        onClick={async () => {
          const data = await exportAll()
          await shareOrDownload(`mes-semaines-${todayISO()}.json`, JSON.stringify(data, null, 1))
          setMessage(`Export prêt : ${plural(data.data.sessions.length, 'séance')}.`)
        }}
      >
        Exporter en JSON
      </button>
      <button type="button" className="btn btn-wide" onClick={() => input.current?.click()}>
        Importer un fichier JSON
      </button>
      <input
        ref={input}
        type="file"
        accept="application/json,.json"
        hidden
        data-testid="import-file"
        onChange={async (e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (!f) return
          try {
            setPending(parseBackup(await f.text()))
            setMessage(null)
          } catch (err) {
            setMessage((err as Error).message)
          }
        }}
      />
      {message && (
        <p className="message" role="status">
          {message}
        </p>
      )}
      {pending && (
        <Confirm
          title="Remplacer les données ?"
          message={
            <>
              <p>
                Le fichier contient {plural(pending.data.sessions.length, 'séance')}, {plural(pending.data.bodyweights.length, 'pesée')} et{' '}
                {plural(pending.data.measurements.length, 'mensuration')}.
              </p>
              <p>Toutes les données actuelles de l’appli seront écrasées. C’est définitif.</p>
            </>
          }
          confirmLabel="Remplacer"
          danger
          onCancel={() => setPending(null)}
          onConfirm={async () => {
            const b = pending
            setPending(null)
            try {
              await importAll(b)
              await onImported()
              setMessage(`Import terminé : ${plural(b.data.sessions.length, 'séance')}.`)
            } catch (err) {
              setMessage(`Import impossible : ${(err as Error).message}`)
            }
          }}
        />
      )}
    </section>
  )
}

export function Settings() {
  const program = useProgram()
  // Après un import, l'éditeur repart du programme qui vient d'être écrit.
  const [imported, setImported] = useState<{ n: number; program: Template[] } | null>(null)
  const current = imported?.program ?? program
  return (
    <div className="screen">
      <h1 className="screen-title">Réglages</h1>
      {current ? <ProgramEditor key={imported?.n ?? 0} program={current} /> : <div className="loading" />}
      <Backups
        onImported={async () => {
          const row = await db.meta.get('program')
          setImported((i) => ({ n: (i?.n ?? 0) + 1, program: row?.value as Template[] }))
        }}
      />
    </div>
  )
}
