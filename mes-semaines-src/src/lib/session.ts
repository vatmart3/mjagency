import { plannedSetsFor } from './cycle'
import { mondayOf } from './dates'
import type { Session, SessionExercise, Template } from './types'

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function exercisesFromTemplate(t: Template, cycleWeek: number): SessionExercise[] {
  return t.exercises.map((e) => {
    const planned = plannedSetsFor(e.sets, cycleWeek)
    return {
      name: e.name,
      muscle: e.muscle,
      repMin: e.repMin,
      repMax: e.repMax,
      rest: e.rest,
      step: e.step,
      plannedSets: planned,
      skipped: false,
      note: '',
      sets: Array.from({ length: planned }, () => ({ weight: null, reps: null, done: false })),
    }
  })
}

export function createSession(t: Template, date: string, cycleWeek: number, id = newId()): Session {
  return {
    id,
    templateId: t.id,
    templateName: t.name,
    date,
    weekStart: mondayOf(date),
    cycleWeek,
    startedAt: null,
    endedAt: null,
    status: 'en-cours',
    note: '',
    exercises: exercisesFromTemplate(t, cycleWeek),
  }
}

export function countDone(s: Session): number {
  return s.exercises.reduce((n, e) => n + e.sets.filter((x) => x.done).length, 0)
}

export function hasActivity(s: Session): boolean {
  return countDone(s) > 0
}
