import { useState } from 'react'
import { IconLeft, IconRight } from '../components/Icons'
import { Sheet } from '../components/Sheet'
import { addMonths, dayLong, dayShort, monthGrid, monthLabel, monthOf, shortDate } from '../lib/dates'
import { plural } from '../lib/format'
import { go, useSessions, useToday } from '../lib/hooks'
import { sortSessions } from '../lib/progression'
import { countDone, hasActivity } from '../lib/session'
import type { Session } from '../lib/types'

const HEADS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

/** Suivi : toutes les fois où je suis allé à la salle, mois par mois. */
export function Tracking({ month: param }: { month?: string }) {
  const sessions = useSessions()
  const today = useToday()
  const [picked, setPicked] = useState<string | null>(null)
  const month = param && /^\d{4}-\d{2}$/.test(param) ? param : monthOf(today)

  if (!sessions) return <div className="loading" />

  const active = sortSessions(sessions.filter(hasActivity))
  const byDay = new Map<string, Session[]>()
  for (const s of active) byDay.set(s.date, [...(byDay.get(s.date) ?? []), s])

  const inMonth = active.filter((s) => monthOf(s.date) === month)
  const daysInMonth = new Set(inMonth.map((s) => s.date)).size
  const year = month.slice(0, 4)
  const daysInYear = new Set(active.filter((s) => s.date.startsWith(year)).map((s) => s.date)).size
  const open = (s: Session) => go(`/seance/${s.id}/suivi`)

  return (
    <div className="screen">
      <div className="week-nav">
        <button type="button" className="icon-btn" aria-label="Mois précédent" onClick={() => go(`/suivi/${addMonths(month, -1)}`)}>
          <IconLeft />
        </button>
        <div className="week-nav-title">
          <p className="eyebrow">Suivi</p>
          <h1 className="week-title">{monthLabel(month)}</h1>
        </div>
        <button type="button" className="icon-btn" aria-label="Mois suivant" onClick={() => go(`/suivi/${addMonths(month, 1)}`)}>
          <IconRight />
        </button>
      </div>

      <p className="big-stat track-stat">
        <b>{daysInMonth}</b>
        <span>{daysInMonth > 1 ? 'jours' : 'jour'} à la salle ce mois-ci</span>
      </p>
      <p className="muted">
        {plural(daysInYear, 'jour')} en {year}
      </p>

      <div className="cal" role="grid" aria-label={`Calendrier de ${monthLabel(month)}`}>
        {HEADS.map((h, i) => (
          <span key={i} className="cal-head" aria-hidden="true">
            {h}
          </span>
        ))}
        {monthGrid(month).map((day) => {
          const list = byDay.get(day) ?? []
          const outside = monthOf(day) !== month
          const done = list.some((s) => s.status === 'terminee')
          const cls = [
            'cal-day',
            outside && 'is-outside',
            list.length > 0 && (done ? 'is-gym' : 'is-running'),
            day === today && 'is-today',
          ]
            .filter(Boolean)
            .join(' ')
          const n = Number(day.slice(8))
          if (list.length === 0) {
            return (
              <span key={day} className={cls} role="gridcell">
                {n}
              </span>
            )
          }
          return (
            <button
              key={day}
              type="button"
              role="gridcell"
              className={cls}
              aria-label={`${dayLong(day)} ${shortDate(day)} : ${list.map((s) => s.templateName).join(', ')}`}
              onClick={() => (list.length === 1 ? open(list[0]) : setPicked(day))}
            >
              {n}
              {list.length > 1 && <i className="cal-more">{list.length}</i>}
            </button>
          )
        })}
      </div>
      <p className="cal-legend muted small">
        <span className="cal-key is-gym" /> séance faite <span className="cal-key is-running" /> pas terminée
      </p>

      <section className="block">
        <h2 className="block-title">Séances du mois</h2>
        {inMonth.length === 0 ? (
          <p className="empty">Aucune séance en {monthLabel(month)}.</p>
        ) : (
          <ul className="days">
            {[...inMonth].reverse().map((s) => (
              <li key={s.id}>
                <button type="button" className="day" onClick={() => open(s)}>
                  <span className="day-date">
                    <span>{dayShort(s.date)}</span>
                    <b>{Number(s.date.slice(8))}</b>
                  </span>
                  <span className="day-main">
                    <span className="day-name">{s.templateName}</span>
                    <span className={`day-status ${s.status === 'terminee' ? 'is-done' : 'is-running'}`}>
                      {s.status === 'terminee' ? 'Faite' : 'Pas terminée'} · {plural(countDone(s), 'série')}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {picked && (
        <Sheet title={`${dayLong(picked)} ${shortDate(picked)}`} onClose={() => setPicked(null)}>
          <ul className="picker">
            {(byDay.get(picked) ?? []).map((s) => (
              <li key={s.id}>
                <button type="button" className="picker-item" onClick={() => open(s)}>
                  <b>{s.templateName}</b>
                  <span>{plural(countDone(s), 'série')}</span>
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
    </div>
  )
}
