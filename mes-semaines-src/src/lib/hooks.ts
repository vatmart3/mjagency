import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { db } from './db'
import { todayISO } from './dates'
import type { ArchivedProgram, DayPlan } from './plan'
import { defaultProgram } from './program'
import type { Session, Template } from './types'

export function useProgram(): Template[] | undefined {
  return useLiveQuery(async () => {
    const row = await db.meta.get('program')
    return (row?.value as Template[] | undefined) ?? defaultProgram()
  })
}

export function useCycleStart(): string | undefined {
  return useLiveQuery(async () => (await db.meta.get('cycleStart'))?.value as string | undefined)
}

export function useDayPlan(): DayPlan | undefined {
  return useLiveQuery(async () => ((await db.meta.get('dayPlan'))?.value as DayPlan | undefined) ?? {})
}

export function useArchive(): ArchivedProgram[] | undefined {
  return useLiveQuery(async () => ((await db.meta.get('programArchive'))?.value as ArchivedProgram[] | undefined) ?? [])
}

export function useSessions(): Session[] | undefined {
  return useLiveQuery(() => db.sessions.toArray())
}

/** Date du jour, remise à jour au retour sur l'appli et à minuit. */
export function useToday(): string {
  const [today, setToday] = useState(todayISO)
  useEffect(() => {
    const check = () => setToday(todayISO())
    const id = window.setInterval(check, 60_000)
    document.addEventListener('visibilitychange', check)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
  return today
}

/* ---------- Navigation par ancre : #/semaine, #/seance/<id>… ---------- */

function readHash(): string {
  return window.location.hash.replace(/^#/, '') || '/'
}

function subscribeHash(cb: () => void) {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

export function useRoute(): string {
  return useSyncExternalStore(subscribeHash, readHash)
}

export function go(path: string) {
  window.location.hash = path
}
