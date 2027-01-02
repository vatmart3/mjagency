import { isoWeekday } from './dates'
import type { Template } from './types'

/** Choix fait pour un jour précis : l'id d'une séance, ou REPOS. */
export type DayPlan = Record<string, string>
export const REPOS = 'repos'

/** Ancien programme, qui reste celui des jours jusqu'à `until` inclus. */
export interface ArchivedProgram {
  until: string
  program: Template[]
}

/**
 * Séance prévue un jour donné. Un choix fait pour ce jour-là passe avant
 * la semaine type ; sinon, la séance rangée sur ce jour de la semaine.
 */
export function planFor(
  program: Template[],
  date: string,
  plan: DayPlan = {},
  archive: ArchivedProgram[] = [],
): Template | undefined {
  // Les jours passés gardent le programme de leur époque.
  const then = archive.filter((a) => date <= a.until).sort((a, b) => (a.until < b.until ? -1 : 1))[0]?.program ?? program
  const chosen = plan[date]
  if (chosen === REPOS) return undefined
  if (chosen) {
    const t = then.find((x) => x.id === chosen) ?? program.find((x) => x.id === chosen)
    if (t) return t
  }
  return then.find((t) => t.day === isoWeekday(date))
}

/**
 * Range une séance sur un jour de la semaine (1 = lundi … 7 = dimanche,
 * 0 = hors semaine type). La séance qui occupait ce jour prend l'ancienne
 * place de celle qu'on déplace : les deux s'échangent.
 */
export function setTemplateDay(program: Template[], templateId: string, day: number): Template[] {
  const moving = program.find((t) => t.id === templateId)
  if (!moving) return program
  const from = moving.day
  return program.map((t) => {
    if (t.id === templateId) return { ...t, day }
    if (day >= 1 && t.day === day) return { ...t, day: from }
    return t
  })
}

/** Met un jour de la semaine en repos : la séance qui s'y trouvait sort de la semaine type. */
export function setRestWeekday(program: Template[], day: number): Template[] {
  return program.map((t) => (t.day === day ? { ...t, day: 0 } : t))
}

/** Séances rangées dans la semaine type. */
export function plannedCount(program: Template[]): number {
  return program.filter((t) => t.day >= 1 && t.day <= 7).length
}
