import { CYCLE_LENGTH } from './cycle'
import { exerciseKey } from './program'
import type { Session, SessionExercise, SetEntry } from './types'

export type DoneSet = SetEntry & { weight: number; reps: number }

export function doneSets(ex: SessionExercise): DoneSet[] {
  return ex.sets.filter((s): s is DoneSet => s.done && s.weight != null && s.reps != null)
}

/** Ordre chronologique : le jour, puis l'heure de début. */
function sortKey(s: Session): string {
  return `${s.date}|${String(s.startedAt ?? Number.MAX_SAFE_INTEGER).padStart(16, '0')}`
}

export function isBefore(a: Session, b: Session): boolean {
  return sortKey(a) < sortKey(b)
}

export function sortSessions(list: Session[]): Session[] {
  return [...list].sort((a, b) => (sortKey(a) < sortKey(b) ? -1 : sortKey(a) > sortKey(b) ? 1 : 0))
}

export interface Occurrence {
  session: Session
  exercise: SessionExercise
}

function findExercise(s: Session, key: string): SessionExercise | undefined {
  return s.exercises.find((e) => !e.skipped && exerciseKey(e.name) === key && doneSets(e).length > 0)
}

/**
 * Dernière fois que cet exercice a été fait, avant la séance en cours.
 * D'abord dans la même séance (Push A avec Push A). Si cette séance ne l'a
 * encore jamais eu (changement de programme), la dernière fois avec la même
 * fourchette de reps, puis la dernière fois tout court.
 */
export function lastOccurrence(
  sessions: Session[],
  current: Session,
  key: string,
  opts: { skipDeload?: boolean; sameRangeOnly?: boolean } = {},
): Occurrence | null {
  const mine = current.exercises.find((e) => exerciseKey(e.name) === key)
  const sameRange = (e: SessionExercise) => !!mine && e.repMin === mine.repMin && e.repMax === mine.repMax
  const tiers: (Occurrence | null)[] = [null, null, null]
  for (const s of sessions) {
    if (s.id === current.id || !isBefore(s, current)) continue
    if (opts.skipDeload && s.cycleWeek === CYCLE_LENGTH) continue
    const ex = findExercise(s, key)
    if (!ex) continue
    const tier = s.templateId === current.templateId ? 0 : sameRange(ex) ? 1 : 2
    const best = tiers[tier]
    if (!best || isBefore(best.session, s)) tiers[tier] = { session: s, exercise: ex }
  }
  if (tiers[0]) return tiers[0]
  // Une séance qui a déjà son propre historique ne va pas chercher ailleurs.
  if (sessions.some((s) => s.id !== current.id && s.templateId === current.templateId && isBefore(s, current) && findExercise(s, key)))
    return null
  return opts.sameRangeOnly ? tiers[1] : (tiers[1] ?? tiers[2])
}

export type Advice =
  | { kind: 'up'; weight: number }
  | { kind: 'keep'; weight: number }
  | { kind: 'hold'; weight: number }

export function topWeight(ex: SessionExercise): number | null {
  const done = doneSets(ex)
  if (done.length === 0) return null
  return Math.max(...done.map((s) => s.weight))
}

/** Toutes les séries prévues au haut de la fourchette, avec le même poids ? */
export function reachedTop(ex: SessionExercise): boolean {
  const done = doneSets(ex)
  if (ex.plannedSets < 1 || done.length < ex.plannedSets) return false
  const planned = done.slice(0, ex.plannedSets)
  const w = planned[0].weight
  return planned.every((s) => s.weight === w && s.reps >= ex.repMax)
}

function roundKg(n: number): number {
  return Math.round(n * 100) / 100
}

/**
 * Règle de progression. La semaine 6 ne compte pas pour le calcul, et
 * en semaine 6 on ne conseille jamais de monter.
 */
export function adviceFor(sessions: Session[], current: Session, key: string): Advice | null {
  // Pour conseiller, il faut la même séance ou au moins la même fourchette de reps.
  const last = lastOccurrence(sessions, current, key, { skipDeload: true, sameRangeOnly: true })
  if (!last) return null
  const top = topWeight(last.exercise)
  if (top == null) return null
  if (current.cycleWeek === CYCLE_LENGTH) return { kind: 'hold', weight: top }
  if (reachedTop(last.exercise)) {
    const w = doneSets(last.exercise)[0].weight
    return { kind: 'up', weight: roundKg(w + last.exercise.step) }
  }
  return { kind: 'keep', weight: top }
}

export interface Best {
  weight: number
  reps: number
  date: string
}

function bestOf(ex: SessionExercise, date: string): Best | null {
  let best: Best | null = null
  for (const s of doneSets(ex)) {
    if (s.reps < 1) continue
    if (!best || s.weight > best.weight || (s.weight === best.weight && s.reps > best.reps)) {
      best = { weight: s.weight, reps: s.reps, date }
    }
  }
  return best
}

/** Record toutes séances confondues. Avec `before`, seulement les séances antérieures. */
export function recordFor(sessions: Session[], key: string, before?: Session): Best | null {
  let best: Best | null = null
  for (const s of sessions) {
    if (before && (s.id === before.id || !isBefore(s, before))) continue
    for (const ex of s.exercises) {
      if (ex.skipped || exerciseKey(ex.name) !== key) continue
      const b = bestOf(ex, s.date)
      if (b && (!best || b.weight > best.weight || (b.weight === best.weight && b.reps > best.reps))) best = b
    }
  }
  return best
}

export interface BrokenRecord {
  name: string
  weight: number
  previous: number
}

/** Records battus pendant une séance : poids plus lourd que tout ce qui précède. */
export function recordsBroken(sessions: Session[], current: Session): BrokenRecord[] {
  const out: BrokenRecord[] = []
  const seen = new Set<string>()
  for (const ex of current.exercises) {
    const key = exerciseKey(ex.name)
    if (ex.skipped || seen.has(key)) continue
    seen.add(key)
    const top = topWeight(ex)
    const prev = recordFor(sessions, key, current)
    if (top != null && prev && top > prev.weight) out.push({ name: ex.name, weight: top, previous: prev.weight })
  }
  return out
}

export interface HistoryPoint {
  session: Session
  exercise: SessionExercise
  best: number
}

/** Historique d'un exercice, toutes séances, du plus ancien au plus récent. */
export function exerciseHistory(sessions: Session[], key: string): HistoryPoint[] {
  const out: HistoryPoint[] = []
  for (const s of sortSessions(sessions)) {
    for (const ex of s.exercises) {
      if (ex.skipped || exerciseKey(ex.name) !== key) continue
      const top = topWeight(ex)
      if (top != null) out.push({ session: s, exercise: ex, best: top })
    }
  }
  return out
}

/** Valeurs proposées pour une série encore vide. */
export function suggestionFor(
  ex: SessionExercise,
  index: number,
  last: SessionExercise | null,
): { weight: number | null; reps: number | null } {
  const lastDone = last ? doneSets(last) : []
  let prevDone: DoneSet | undefined
  for (let i = index - 1; i >= 0; i--) {
    const s = ex.sets[i]
    if (s.done && s.weight != null && s.reps != null) {
      prevDone = s as DoneSet
      break
    }
  }
  const sameIndex = lastDone[index] ?? lastDone[lastDone.length - 1]
  const weight = prevDone?.weight ?? sameIndex?.weight ?? null
  const reps = lastDone[index]?.reps ?? prevDone?.reps ?? sameIndex?.reps ?? null
  return { weight, reps }
}
