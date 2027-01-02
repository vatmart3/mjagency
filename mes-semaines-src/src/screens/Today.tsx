import { useMemo, useState } from 'react'
import { Sheet } from '../components/Sheet'
import { SessionView } from '../components/SessionView'
import { cycleWeekFor } from '../lib/cycle'
import { deleteSession, saveDayChoice } from '../lib/db'
import { dayLong, longDate, toISO, weekdayName } from '../lib/dates'
import { useArchive, useCycleStart, useDayPlan, useProgram, useSessions, useToday } from '../lib/hooks'
import { planFor, REPOS } from '../lib/plan'
import { sortSessions } from '../lib/progression'
import { createSession, hasActivity } from '../lib/session'
import type { Session, Template } from '../lib/types'

/** Une séance commencée il y a moins de 4 h reste affichée, même après minuit. */
const STILL_RUNNING_MS = 4 * 3_600_000

export function Today() {
  const program = useProgram()
  const cycleStart = useCycleStart()
  const sessions = useSessions()
  const today = useToday()
  const dayPlan = useDayPlan()
  const archive = useArchive()
  const [picking, setPicking] = useState(false)

  const existing = useMemo<Session | null>(() => {
    if (!sessions) return null
    const sorted = sortSessions(sessions)
    const running = sorted
      .filter(
        (s) =>
          s.status === 'en-cours' &&
          s.startedAt &&
          Date.now() - s.startedAt < STILL_RUNNING_MS &&
          // une séance rattrapée pour un jour passé n'est pas « en cours »
          toISO(new Date(s.startedAt)) === s.date &&
          hasActivity(s),
      )
      .pop()
    if (running) return running
    return sorted.filter((s) => s.date === today).pop() ?? null
  }, [sessions, today])

  const template: Template | undefined = useMemo(
    () => (program && dayPlan && archive ? planFor(program, today, dayPlan, archive) : undefined),
    [program, dayPlan, archive, today],
  )

  const cycleWeek = cycleStart ? cycleWeekFor(today, cycleStart) : 1
  const draft = useMemo(
    () => (template ? createSession(template, today, cycleWeek) : null),
    [template, today, cycleWeek],
  )

  if (!program || !sessions || !cycleStart || !dayPlan || !archive) return <div className="loading" />

  const session = existing ?? draft

  const pick = (choice: string) => {
    if (existing && !hasActivity(existing)) void deleteSession(existing.id)
    void saveDayChoice(today, choice)
    setPicking(false)
  }

  const picker = picking && (
    <Sheet title="Choisir la séance" onClose={() => setPicking(false)}>
      <ul className="picker">
        {program.map((t) => (
          <li key={t.id}>
            <button
              type="button"
              className={`picker-item${session?.templateId === t.id ? ' is-current' : ''}`}
              onClick={() => pick(t.id)}
            >
              <b>{t.name}</b>
              <span>{weekdayName(t.day)}</span>
            </button>
          </li>
        ))}
        <li>
          <button type="button" className={`picker-item${!session ? ' is-current' : ''}`} onClick={() => pick(REPOS)}>
            <b>Repos</b>
            <span>aujourd’hui</span>
          </button>
        </li>
      </ul>
    </Sheet>
  )

  if (!session) {
    return (
      <div className="screen">
        <p className="eyebrow">
          {dayLong(today)} {longDate(today)} · semaine {cycleWeek} du cycle
        </p>
        <h1 className="session-title">Repos</h1>
        <p className="lead">Pas de séance prévue aujourd’hui. Si tu as décalé un jour, choisis la séance à faire.</p>
        <button type="button" className="btn btn-primary btn-wide" onClick={() => setPicking(true)}>
          Choisir une séance
        </button>
        {picker}
      </div>
    )
  }

  return (
    <div className="screen">
      <SessionView
        key={session.id}
        initial={session}
        sessions={sessions}
        onChangeTemplate={() => setPicking(true)}
      />
      {picker}
    </div>
  )
}
