import { useLiveQuery } from 'dexie-react-hooks'
import { IconLeft } from '../components/Icons'
import { SessionView } from '../components/SessionView'
import { useEffect } from 'react'
import { db, deleteIfUntouched } from '../lib/db'
import { go, useSessions } from '../lib/hooks'

/** Ouvrir ou corriger une séance passée. */
export function SessionScreen({ id, from }: { id: string; from?: string }) {
  const sessions = useSessions()
  const session = useLiveQuery(async () => (await db.sessions.get(id)) ?? null, [id])
  // Une séance ajoutée depuis Semaine puis laissée vide ne reste pas en base.
  useEffect(() => () => void deleteIfUntouched(id), [id])
  if (session === undefined || !sessions) return <div className="loading" />
  const back = (
    <button
      type="button"
      className="back-btn"
      onClick={() =>
        from === 'suivi'
          ? go(session ? `/suivi/${session.date.slice(0, 7)}` : '/suivi')
          : go(session ? `/semaine/${session.weekStart}` : '/semaine')
      }
    >
      <IconLeft />
      {from === 'suivi' ? 'Suivi' : 'Semaine'}
    </button>
  )
  if (!session) {
    return (
      <div className="screen">
        {back}
        <p className="empty">Cette séance n’existe plus.</p>
      </div>
    )
  }
  return (
    <div className="screen">
      <SessionView key={session.id} initial={session} sessions={sessions} top={back} />
    </div>
  )
}
