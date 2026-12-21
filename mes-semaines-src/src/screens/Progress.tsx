import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'
import { LineChart } from '../components/LineChart'
import { Stepper } from '../components/Stepper'
import { db } from '../lib/db'
import { longDate, mondayOf, shortDate } from '../lib/dates'
import { formatKg, formatNumber, parseNumber } from '../lib/format'
import { useProgram, useSessions, useToday } from '../lib/hooks'
import { exerciseKey } from '../lib/program'
import { doneSets, exerciseHistory, recordFor } from '../lib/progression'
import type { Measurement } from '../lib/types'

type Tab = 'exercices' | 'poids' | 'mensurations'

export function Progress() {
  const [tab, setTab] = useState<Tab>('exercices')
  return (
    <div className="screen">
      <h1 className="screen-title">Progrès</h1>
      <div className="segmented" role="tablist">
        {(
          [
            ['exercices', 'Exercices'],
            ['poids', 'Poids du corps'],
            ['mensurations', 'Mensurations'],
          ] as const
        ).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'is-active' : ''} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'exercices' && <Exercises />}
      {tab === 'poids' && <BodyWeightTab />}
      {tab === 'mensurations' && <Measurements />}
    </div>
  )
}

function Exercises() {
  const program = useProgram()
  const sessions = useSessions()
  const names = useMemo(() => {
    const map = new Map<string, string>()
    for (const t of program ?? []) for (const e of t.exercises) if (!map.has(exerciseKey(e.name))) map.set(exerciseKey(e.name), e.name)
    for (const s of sessions ?? []) for (const e of s.exercises) if (!map.has(exerciseKey(e.name))) map.set(exerciseKey(e.name), e.name)
    return [...map.entries()]
  }, [program, sessions])
  const [picked, setPicked] = useState<string | null>(null)

  if (!program || !sessions) return <div className="loading" />
  const withHistory = names.find(([k]) => exerciseHistory(sessions, k).length > 0)?.[0]
  const key = picked ?? withHistory ?? names[0]?.[0] ?? ''
  const history = exerciseHistory(sessions, key)
  const record = recordFor(sessions, key)

  return (
    <div className="tab-body">
      <label className="field">
        <span className="field-label">Exercice</span>
        <select className="input" value={key} onChange={(e) => setPicked(e.target.value)}>
          {names.map(([k, name]) => (
            <option key={k} value={k}>
              {name}
            </option>
          ))}
        </select>
      </label>

      <div className="record">
        <span className="field-label">Record</span>
        {record ? (
          <p>
            <b className="record-value">{formatKg(record.weight)}</b> × {record.reps} <span className="muted">· {longDate(record.date)}</span>
          </p>
        ) : (
          <p className="muted">Pas encore de record.</p>
        )}
      </div>

      <h2 className="block-title">Meilleur poids par séance</h2>
      <LineChart unit="kg" points={history.map((h) => ({ date: h.session.date, value: h.best }))} />

      <h2 className="block-title">Historique</h2>
      {history.length === 0 ? (
        <p className="empty">Pas encore de séance pour cet exercice.</p>
      ) : (
        <ul className="history">
          {[...history].reverse().map((h) => (
            <li key={`${h.session.id}-${h.exercise.name}`}>
              <div className="history-head">
                <b>{shortDate(h.session.date)}</b>
                <span className="muted">
                  {h.session.templateName} · {h.session.date.slice(0, 4)}
                </span>
              </div>
              <p className="history-sets">
                {doneSets(h.exercise)
                  .map((s) => `${formatNumber(s.weight)} × ${s.reps}`)
                  .join('  ·  ')}
              </p>
              {h.exercise.note && <p className="muted small">{h.exercise.note}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function BodyWeightTab() {
  const today = useToday()
  const entries = useLiveQuery(() => db.bodyweights.orderBy('date').toArray())
  const [value, setValue] = useState<number | null>(null)
  if (!entries) return <div className="loading" />
  const last = entries[entries.length - 1]
  const todays = entries.find((e) => e.date === today)

  const weeks = new Map<string, number[]>()
  for (const e of entries) {
    const m = mondayOf(e.date)
    weeks.set(m, [...(weeks.get(m) ?? []), e.kg])
  }
  const averages = [...weeks.entries()].map(([monday, list]) => ({
    date: monday,
    value: Math.round((list.reduce((a, b) => a + b, 0) / list.length) * 10) / 10,
    count: list.length,
  }))

  const save = () => {
    const kg = value ?? last?.kg
    if (kg == null || kg <= 0) return
    void db.bodyweights.put({ date: today, kg })
    setValue(null)
  }

  return (
    <div className="tab-body">
      <div className="quick-weight">
        <Stepper label="Poids du jour (kg)" decimal value={value} suggestion={last?.kg ?? null} step={0.1} fallback={70} onChange={setValue} />
        <button type="button" className="btn btn-primary" onClick={save}>
          Enregistrer
        </button>
      </div>
      <p className="muted small">{todays ? `Aujourd'hui : ${formatKg(todays.kg)}` : "Pas encore de pesée aujourd'hui."}</p>

      <h2 className="block-title">Moyenne par semaine</h2>
      <LineChart unit="kg" points={averages} dots={entries.map((e) => ({ date: e.date, value: e.kg }))} />
      {averages.length > 0 && (
        <table className="table">
          <tbody>
            {[...averages].reverse().map((a) => (
              <tr key={a.date}>
                <td>Semaine du {shortDate(a.date)}</td>
                <td className="num">
                  <b>{formatKg(a.value)}</b> <span className="muted">({a.count})</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {entries.length > 0 && (
        <>
          <h2 className="block-title">Pesées</h2>
          <ul className="entries">
            {[...entries].reverse().slice(0, 30).map((e) => (
              <li key={e.date}>
                <span>{longDate(e.date)}</span>
                <b>{formatKg(e.kg)}</b>
                <button type="button" className="btn btn-quiet btn-small" onClick={() => void db.bodyweights.delete(e.date)}>
                  Supprimer
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

const PARTS: { key: keyof Omit<Measurement, 'date'>; label: string }[] = [
  { key: 'arm', label: 'Bras' },
  { key: 'chest', label: 'Poitrine' },
  { key: 'thigh', label: 'Cuisse' },
  { key: 'waist', label: 'Taille' },
]

function Measurements() {
  const today = useToday()
  const rows = useLiveQuery(() => db.measurements.orderBy('date').reverse().toArray())
  const [form, setForm] = useState<Record<string, string>>({})
  if (!rows) return <div className="loading" />

  const save = () => {
    const m: Measurement = { date: today }
    for (const p of PARTS) {
      const n = parseNumber(form[p.key] ?? '')
      if (n != null && n > 0) m[p.key] = n
    }
    if (PARTS.every((p) => m[p.key] == null)) return
    const same = rows.find((r) => r.date === today)
    void db.measurements.put({ ...same, ...m })
    setForm({})
  }

  return (
    <div className="tab-body">
      <p className="muted small">Facultatif. En centimètres, pour aujourd'hui.</p>
      <div className="measure-form">
        {PARTS.map((p) => (
          <label key={p.key} className="field">
            <span className="field-label">{p.label}</span>
            <input
              className="input input-num"
              type="text"
              inputMode="decimal"
              placeholder={formatNumber(rows[0]?.[p.key]) || 'cm'}
              value={form[p.key] ?? ''}
              onChange={(e) => setForm({ ...form, [p.key]: e.target.value.replace(/[^\d.,]/g, '') })}
            />
          </label>
        ))}
      </div>
      <button type="button" className="btn btn-primary btn-wide" onClick={save}>
        Enregistrer
      </button>

      {rows.length > 0 && (
        <table className="table table-measures">
          <thead>
            <tr>
              <th>Date</th>
              {PARTS.map((p) => (
                <th key={p.key} className="num">
                  {p.label}
                </th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.date}>
                <td>{shortDate(r.date)}</td>
                {PARTS.map((p) => (
                  <td key={p.key} className="num">
                    {r[p.key] != null ? formatNumber(r[p.key]) : '–'}
                  </td>
                ))}
                <td>
                  <button type="button" className="icon-btn icon-btn-small" aria-label={`Supprimer le ${longDate(r.date)}`} onClick={() => void db.measurements.delete(r.date)}>
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
