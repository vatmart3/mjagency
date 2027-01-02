import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { IconLeft, IconRight } from '../components/Icons'
import { Sheet } from '../components/Sheet'
import { cycleWeekFor, cycleWeekLabel } from '../lib/cycle'
import { db, saveCycleStart, saveDayChoice, saveSession } from '../lib/db'
import { addDays, dayLong, dayShort, longDate, mondayOf, shortDate, weekDays, weekLabel } from '../lib/dates'
import { formatDuration } from '../lib/format'
import { go, useArchive, useCycleStart, useDayPlan, useProgram, useSessions, useToday } from '../lib/hooks'
import { planFor, REPOS } from '../lib/plan'
import { sortSessions } from '../lib/progression'
import { countDone, createSession, hasActivity } from '../lib/session'
import type { Session } from '../lib/types'

function WeekNoteField({ weekStart }: { weekStart: string }) {
  const stored = useLiveQuery(async () => (await db.weekNotes.get(weekStart))?.text ?? '', [weekStart])
  const [text, setText] = useState<string | null>(null)
  if (stored === undefined) return null
  return (
    <label className="field">
      <span className="field-label">Note de la semaine</span>
      <textarea
        className="note"
        rows={3}
        placeholder="Comment s'est passée la semaine ?"
        value={text ?? stored}
        onChange={(e) => {
          setText(e.target.value)
          void db.weekNotes.put({ weekStart, text: e.target.value })
        }}
      />
    </label>
  )
}

export function Week({ monday: param }: { monday?: string }) {
  const program = useProgram()
  const cycleStart = useCycleStart()
  const sessions = useSessions()
  const today = useToday()
  const dayPlan = useDayPlan()
  const archive = useArchive()
  const [editingStart, setEditingStart] = useState(false)
  const [dayOpen, setDayOpen] = useState<string | null>(null)
  const monday = param ? mondayOf(param) : mondayOf(today)

  if (!program || !cycleStart || !sessions || !dayPlan || !archive) return <div className="loading" />

  const days = weekDays(monday)
  const inWeek = sortSessions(sessions.filter((s) => s.weekStart === monday && hasActivity(s)))
  const doneCount = inWeek.filter((s) => s.status === 'terminee').length
  const cycleWeek = cycleWeekFor(monday, cycleStart)
  const isCurrent = monday === mondayOf(today)

  const perMuscle = new Map<string, number>()
  for (const s of inWeek) {
    for (const ex of s.exercises) {
      const n = ex.sets.filter((x) => x.done).length
      if (n > 0) perMuscle.set(ex.muscle, (perMuscle.get(ex.muscle) ?? 0) + n)
    }
  }
  const muscles = [...perMuscle.entries()].sort((a, b) => b[1] - a[1])

  const status = (s: Session) =>
    s.status === 'terminee'
      ? `Faite${s.startedAt && s.endedAt ? ` · ${formatDuration(s.endedAt - s.startedAt)}` : ''} · ${countDone(s)} séries`
      : `En cours · ${countDone(s)} séries`

  return (
    <div className="screen">
      <div className="week-nav">
        <button type="button" className="icon-btn" aria-label="Semaine précédente" onClick={() => go(`/semaine/${addDays(monday, -7)}`)}>
          <IconLeft />
        </button>
        <div className="week-nav-title">
          <p className="eyebrow">{isCurrent ? 'Cette semaine' : longDate(monday).slice(-4)}</p>
          <h1 className="week-title">{weekLabel(monday)}</h1>
        </div>
        <button type="button" className="icon-btn" aria-label="Semaine suivante" onClick={() => go(`/semaine/${addDays(monday, 7)}`)}>
          <IconRight />
        </button>
      </div>

      <div className="cycle">
        <p className="cycle-num">
          Semaine <b>{cycleWeek}</b> sur 6
        </p>
        <p className="muted">{cycleWeekLabel(cycleWeek)}</p>
        {editingStart ? (
          <label className="field cycle-edit">
            <span className="field-label">Début du cycle (ramené au lundi)</span>
            <input
              className="input"
              type="date"
              value={cycleStart}
              onChange={(e) => e.target.value && void saveCycleStart(e.target.value)}
            />
            <button type="button" className="btn" onClick={() => setEditingStart(false)}>
              OK
            </button>
          </label>
        ) : (
          <button type="button" className="link-btn" onClick={() => setEditingStart(true)}>
            Cycle commencé le {longDate(cycleStart)} · modifier
          </button>
        )}
      </div>

      <ul className="days">
        {days.map((day) => {
          const own = inWeek.filter((s) => s.date === day)
          const isToday = day === today
          if (own.length > 0) {
            return own.map((s) => (
              <li key={s.id}>
                <button type="button" className={`day${isToday ? ' is-today' : ''}`} onClick={() => go(`/seance/${s.id}`)}>
                  <span className="day-date">
                    <span>{dayShort(day)}</span>
                    <b>{Number(day.slice(8))}</b>
                  </span>
                  <span className="day-main">
                    <span className="day-name">{s.templateName}</span>
                    <span className={`day-status ${s.status === 'terminee' ? 'is-done' : 'is-running'}`}>{status(s)}</span>
                  </span>
                </button>
              </li>
            ))
          }
          const planned = planFor(program, day, dayPlan, archive)
          const movedTo = planned && inWeek.find((s) => s.templateId === planned.id)
          let label = 'Repos'
          if (planned) {
            if (movedTo) label = `Faite ${dayLong(movedTo.date)}`
            else if (day < today) label = 'Non faite'
            else if (isToday) label = "Aujourd'hui"
            else label = 'À faire'
          }
          return (
            <li key={day}>
              <button
                type="button"
                className={`day is-empty${isToday ? ' is-today' : ''}`}
                onClick={() => (movedTo ? go(`/seance/${movedTo.id}`) : setDayOpen(day))}
              >
                <span className="day-date">
                  <span>{dayShort(day)}</span>
                  <b>{Number(day.slice(8))}</b>
                </span>
                <span className="day-main">
                  <span className="day-name">{planned?.name ?? 'Repos'}</span>
                  {planned && <span className="day-status">{label}</span>}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <section className="block">
        <h2 className="block-title">Résumé</h2>
        <p className="big-stat">
          <b>{doneCount}</b>
          <span>/{days.filter((d) => planFor(program, d, dayPlan, archive)).length} séances faites</span>
        </p>
        {muscles.length > 0 ? (
          <table className="table">
            <thead>
              <tr>
                <th>Muscle</th>
                <th className="num">Séries</th>
              </tr>
            </thead>
            <tbody>
              {muscles.map(([m, n]) => (
                <tr key={m}>
                  <td>{m}</td>
                  <td className="num">{n}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="empty">Aucune série cette semaine{monday > mondayOf(today) ? ' pour l’instant' : ''}.</p>
        )}
        <WeekNoteField key={monday} weekStart={monday} />
      </section>
      <p className="muted small">Touche un jour pour ouvrir sa séance et la corriger, en ajouter une, ou le mettre en repos.</p>
      {dayOpen && (
        <Sheet title={`${dayLong(dayOpen)} ${shortDate(dayOpen)}`} onClose={() => setDayOpen(null)}>
          <ul className="picker">
            {program.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  className={`picker-item${planFor(program, dayOpen, dayPlan, archive)?.id === t.id ? ' is-current' : ''}`}
                  onClick={() => {
                    const day = dayOpen
                    setDayOpen(null)
                    void saveDayChoice(day, t.id)
                    if (day === today) go('/')
                    else if (day < today) {
                      const s = createSession(t, day, cycleWeekFor(day, cycleStart))
                      void saveSession(s).then(() => go(`/seance/${s.id}`))
                    }
                  }}
                >
                  <b>{t.name}</b>
                  <span>{dayOpen <= today ? 'saisir' : 'prévoir'}</span>
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                className={`picker-item${!planFor(program, dayOpen, dayPlan, archive) ? ' is-current' : ''}`}
                onClick={() => {
                  void saveDayChoice(dayOpen, REPOS)
                  setDayOpen(null)
                }}
              >
                <b>Repos</b>
                <span>ce jour-là</span>
              </button>
            </li>
          </ul>
          {dayPlan[dayOpen] && (
            <button
              type="button"
              className="btn btn-quiet btn-wide"
              onClick={() => {
                void saveDayChoice(dayOpen, null)
                setDayOpen(null)
              }}
            >
              Revenir à la semaine type
            </button>
          )}
        </Sheet>
      )}
    </div>
  )
}
