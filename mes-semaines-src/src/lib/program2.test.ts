import { describe, expect, it } from 'vitest'
import { planFor } from './plan'
import { buildV2, exerciseKey, programV1 } from './program'
import { adviceFor, lastOccurrence } from './progression'
import { createSession } from './session'
import type { Session, Template } from './types'

const v1 = programV1()
const v2 = buildV2(v1)
const names = (p: Template[]) => new Set(p.flatMap((t) => t.exercises.map((e) => exerciseKey(e.name))))

describe('programme 2', () => {
  it('cinq séances, du lundi au vendredi', () => {
    expect(v2.map((t) => [t.name, t.day])).toEqual([
      ['Pecs / Dos / Trapèzes', 1],
      ['Bras / Épaules A', 2],
      ['Jambes / Abdos', 3],
      ['Pecs / Dos', 4],
      ['Bras / Épaules B', 5],
    ])
  })

  it('garde tous les exercices du programme 1', () => {
    expect(names(v2)).toEqual(names(v1))
  })

  it('un même exercice une seule fois par séance', () => {
    for (const t of v2) expect(new Set(t.exercises.map((e) => exerciseKey(e.name))).size).toBe(t.exercises.length)
  })

  it('contenu des séances', () => {
    const list = (id: string) => v2.find((t) => t.id === id)!.exercises.map((e) => e.name)
    expect(list('pecs-dos-trapezes')).toEqual([
      'Développé couché assis', 'Écarté à la poulie, de bas en haut', 'Pec fly',
      'Tirage vertical grande barre', 'Rowing pronation', 'Shrugs à la poulie basse',
    ])
    expect(list('jambes-abdos')).toEqual([
      'Presse', 'Presse, pieds hauts', 'Quadri', 'Ischio', 'Tirage corde entre les jambes, poulie basse',
      'Adducteurs', 'Mollets à la presse', 'Crunch à la poulie',
    ])
    expect(list('bras-epaules-b')).toContain('Flexions des poignets à la poulie')
  })

  it('reprend les noms et réglages modifiés, et les exercices ajoutés à la main', () => {
    const edited = structuredClone(v1)
    const pushA = edited.find((t) => t.id === 'push-a')!
    pushA.exercises[0].name = 'DC assis'
    pushA.exercises[0].step = 1
    pushA.exercises.push({ id: 'x1', name: 'Dips', muscle: 'Triceps', sets: 3, repMin: 8, repMax: 12, rest: 90, step: 2.5 })
    edited.find((t) => t.id === 'legs-a')!.exercises = edited.find((t) => t.id === 'legs-a')!.exercises.filter((e) => e.name !== 'Quadri')
    const out = buildV2(edited)
    const pdt = out.find((t) => t.id === 'pecs-dos-trapezes')!.exercises
    expect(pdt[0]).toMatchObject({ name: 'DC assis', step: 1 })
    expect(pdt.at(-1)!.name).toBe('Dips')
    expect(names(out).has('quadri')).toBe(false) // supprimé : ne revient pas
  })
})

describe('semaines passées', () => {
  const archive = [{ until: '2027-01-01', program: v1 }]
  it('les jours jusqu’au 1er janvier gardent l’ancien programme', () => {
    expect(planFor(v2, '2026-12-28', {}, archive)?.name).toBe('Push A')
    expect(planFor(v2, '2027-01-01', {}, archive)?.name).toBe('Pull B')
    expect(planFor(v2, '2027-01-04', {}, archive)?.name).toBe('Pecs / Dos / Trapèzes')
    expect(planFor(v2, '2027-01-09', {}, archive)).toBeUndefined() // samedi : repos
  })
  it('samedi 2 et dimanche 3 janvier : Pecs / Dos puis Bras / Épaules B', () => {
    const plan = { '2027-01-02': 'pecs-dos', '2027-01-03': 'bras-epaules-b' }
    expect(planFor(v2, '2027-01-02', plan, archive)?.name).toBe('Pecs / Dos')
    expect(planFor(v2, '2027-01-03', plan, archive)?.name).toBe('Bras / Épaules B')
  })
})

describe('historique à travers le changement de programme', () => {
  let clock = 1_800_000_000_000
  const done = (t: Template, date: string, rows: Record<string, [number, number][]>): Session => {
    const s = createSession(t, date, 2)
    s.startedAt = clock += 3_600_000
    for (const ex of s.exercises) {
      const r = rows[exerciseKey(ex.name)]
      if (r) ex.sets = r.map(([weight, reps]) => ({ weight, reps, done: true }))
    }
    return s
  }
  const BENCH = exerciseKey('Développé couché assis')
  const t = (list: Template[], id: string) => list.find((x) => x.id === id)!

  it('première fois dans la nouvelle séance : reprend la même fourchette de reps', () => {
    const a = done(t(v1, 'push-a'), '2026-12-28', { [BENCH]: [[60, 10], [60, 10], [60, 10], [60, 10]] }) // 8-10
    const b = done(t(v1, 'push-b'), '2026-12-31', { [BENCH]: [[50, 12], [50, 12], [50, 12]] }) // 10-12
    const mon = createSession(t(v2, 'pecs-dos-trapezes'), '2027-01-04', 2) // 4 × 8-10
    const sat = createSession(t(v2, 'pecs-dos'), '2027-01-02', 2) // 3 × 10-12
    expect(lastOccurrence([a, b], mon, BENCH)?.session.id).toBe(a.id)
    expect(adviceFor([a, b], mon, BENCH)).toEqual({ kind: 'up', weight: 62.5 })
    expect(lastOccurrence([a, b], sat, BENCH)?.session.id).toBe(b.id)
    expect(adviceFor([a, b], sat, BENCH)).toEqual({ kind: 'up', weight: 52.5 })
  })

  it('sans même fourchette : « dernière fois » affichée, pas de conseil', () => {
    const face = exerciseKey('Pull-over bras tendus à la poulie')
    const old = done(t(v1, 'pull-b'), '2026-12-25', { [face]: [[20, 15], [20, 15], [20, 15]] })
    const next = createSession(t(v2, 'pecs-dos'), '2027-01-02', 2)
    next.exercises.find((e) => exerciseKey(e.name) === face)!.repMin = 8
    expect(lastOccurrence([old], next, face)?.session.id).toBe(old.id)
    expect(adviceFor([old], next, face)).toBeNull()
  })

  it('une fois la nouvelle séance faite, elle sert de référence', () => {
    const old = done(t(v1, 'push-a'), '2026-12-28', { [BENCH]: [[60, 10], [60, 10], [60, 10], [60, 10]] })
    const first = done(t(v2, 'pecs-dos-trapezes'), '2027-01-04', { [BENCH]: [[62.5, 8], [62.5, 8], [62.5, 8], [62.5, 8]] })
    const second = createSession(t(v2, 'pecs-dos-trapezes'), '2027-01-11', 2)
    expect(adviceFor([old, first], second, BENCH)).toEqual({ kind: 'keep', weight: 62.5 })
  })
})
