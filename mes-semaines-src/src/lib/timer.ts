import { useSyncExternalStore } from 'react'

/*
 * Minuteur de repos. On garde l'heure de fin, pas un compte à rebours :
 * si l'écran se verrouille ou si l'appli est rechargée, le temps restant
 * reste juste.
 */

export interface RestTimer {
  endAt: number
  total: number
  label: string
}

const KEY = 'mes-semaines:repos'
let state: RestTimer | null = load()
const listeners = new Set<() => void>()

function load(): RestTimer | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const t = JSON.parse(raw) as RestTimer
    // Un minuteur fini depuis longtemps n'a plus de sens.
    return Date.now() - t.endAt > 60_000 ? null : t
  } catch {
    return null
  }
}

function set(next: RestTimer | null) {
  state = next
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next))
    else localStorage.removeItem(KEY)
  } catch {
    /* stockage plein ou privé : le minuteur marche quand même */
  }
  listeners.forEach((l) => l())
}

export function startRest(seconds: number, label: string) {
  set({ endAt: Date.now() + seconds * 1000, total: seconds, label })
}

export function addRest(seconds: number) {
  if (!state) return
  const base = Math.max(state.endAt, Date.now())
  set({ ...state, endAt: base + seconds * 1000, total: state.total + seconds })
}

export function stopRest() {
  set(null)
}

export function useRestTimer(): RestTimer | null {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
  )
}
