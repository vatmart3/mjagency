import { useMemo, useState } from 'react'
import { Sheet } from '../components/Sheet'
import { SessionView } from '../components/SessionView'
import { cycleWeekFor } from '../lib/cycle'
import { deleteSession } from '../lib/db'
import { dayLong, isoWeekday, longDate, weekdayName } from '../lib/dates'
import { useCycleStart, useProgram, useSessions, useToday } from '../lib/hooks'
import { templateForWeekday } from '../lib/program'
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
  const [chosen, setChosen] = useState<string | null>(null)
  const [picking, setPicking] = useState(false)

  const existing = useMemo<Session | null>(() => {
    if (!sessions) return null
    const sorted = sortSessions(sessions)
    const running = sorted
      .filter((s) => s.status === 'en-cours' && s.startedAt && Date.now() - s.startedAt < STILL_RUNNING_MS && hasActivity(s))
      .pop()
    if (running) return running
    return sorted.filter((s) => s.date === today).pop() ?? null
  }, [sessions, today])

  const template: Template | undefined = useMemo(() => {
    if (!program) return undefined
    if (chosen) return program.find((t) => t.id === chosen)
    return templateForWeekday(program, isoWeekday(today))
  }, [program, chosen, today])

  const cycleWeek = cycleStart ? cycleWeekFor(today, cycleStart) : 1
  const draft = useMemo(
    () => (template ? createSession(template, today, cycleWeek) : null),
    [template, today, cycleWeek],
  )

  if (!program || !sessions || !cycleStart) return <div className="loading" />

  const session = existing ?? draft

  const pick = (t: Template) => {
    if (existing && !hasActivity(existing)) void deleteSession(existing.id)
    setChosen(t.id)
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
              onClick={() => pick(t)}
            >
              <b>{t.name}</b>
              <span>{weekdayName(t.day)}</span>
            </button>
          </li>
        ))}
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
        <p className="lead">Pas de séance prévue le dimanche. Si tu as décalé un jour, choisis la séance à faire.</p>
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
