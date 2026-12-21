import { daysBetween, mondayOf } from './dates'

export const CYCLE_LENGTH = 6

/** Semaine du cycle (1 à 6) pour un jour donné. Le cycle recommence après la semaine 6. */
export function cycleWeekFor(date: string, cycleStart: string): number {
  const weeks = Math.floor(daysBetween(mondayOf(cycleStart), mondayOf(date)) / 7)
  return (((weeks % CYCLE_LENGTH) + CYCLE_LENGTH) % CYCLE_LENGTH) + 1
}

/** Séries prévues selon la semaine du cycle. */
export function plannedSetsFor(baseSets: number, cycleWeek: number): number {
  const base = Math.max(1, Math.round(baseSets))
  if (cycleWeek === 1) return Math.max(1, base - 1)
  if (cycleWeek === CYCLE_LENGTH) return Math.ceil(base / 2)
  return base
}

export function cycleWeekLabel(cycleWeek: number): string {
  if (cycleWeek === 1) return 'Reprise : 1 série de moins par exercice'
  if (cycleWeek === CYCLE_LENGTH) return 'Semaine légère : moitié des séries'
  return 'Programme complet'
}
