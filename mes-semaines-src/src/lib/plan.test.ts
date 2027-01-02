import { describe, expect, it } from 'vitest'
import { programV1 as defaultProgram } from './program'
import { planFor, plannedCount, REPOS, setRestWeekday, setTemplateDay } from './plan'

const program = defaultProgram()
const days = (p = program) => Object.fromEntries(p.map((t) => [t.id, t.day]))

describe('séance prévue un jour donné', () => {
  it('suit la semaine type sans choix particulier', () => {
    expect(planFor(program, '2026-12-21')?.id).toBe('push-a') // lundi
    expect(planFor(program, '2026-12-26')?.id).toBe('legs-b') // samedi
    expect(planFor(program, '2026-12-27')).toBeUndefined() // dimanche
  })

  it('un choix pour ce jour-là passe avant', () => {
    expect(planFor(program, '2026-12-27', { '2026-12-27': 'pull-a' })?.id).toBe('pull-a')
    expect(planFor(program, '2026-12-21', { '2026-12-21': REPOS })).toBeUndefined()
    expect(planFor(program, '2026-12-22', { '2026-12-21': REPOS })?.id).toBe('pull-a')
  })

  it('ignore un choix vers une séance supprimée', () => {
    expect(planFor(program, '2026-12-21', { '2026-12-21': 'disparue' })?.id).toBe('push-a')
  })
})

describe('semaine type', () => {
  it('échange deux séances', () => {
    const p = setTemplateDay(program, 'legs-b', 1)
    expect(days(p)['legs-b']).toBe(1)
    expect(days(p)['push-a']).toBe(6)
    expect(plannedCount(p)).toBe(6)
  })

  it('déplace une séance vers le jour de repos', () => {
    const p = setTemplateDay(program, 'push-a', 7)
    expect(days(p)['push-a']).toBe(7)
    expect(p.filter((t) => t.day === 1)).toHaveLength(0) // lundi devient repos
    expect(plannedCount(p)).toBe(6)
  })

  it('met un jour en repos', () => {
    const p = setRestWeekday(program, 3)
    expect(days(p)['legs-a']).toBe(0)
    expect(plannedCount(p)).toBe(5)
    // la séance sortie peut revenir sur un jour libre
    const back = setTemplateDay(p, 'legs-a', 7)
    expect(days(back)['legs-a']).toBe(7)
    expect(plannedCount(back)).toBe(6)
  })

  it('une séance hors semaine prend un jour occupé : l’autre sort', () => {
    const p = setTemplateDay(setRestWeekday(program, 3), 'legs-a', 1)
    expect(days(p)['legs-a']).toBe(1)
    expect(days(p)['push-a']).toBe(0)
  })
})
