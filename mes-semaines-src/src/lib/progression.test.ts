import { describe, expect, it } from 'vitest'
import { exerciseKey, programV1 as defaultProgram } from './program'
import { adviceFor, recordFor, recordsBroken, suggestionFor } from './progression'
import { createSession } from './session'
import type { Session } from './types'

const program = defaultProgram()
const pushA = program.find((t) => t.id === 'push-a')!
const pushB = program.find((t) => t.id === 'push-b')!
const BENCH = exerciseKey('Développé couché assis')
const FACE = exerciseKey('Face pull à la corde')

let clock = 1_800_000_000_000

/** Séance faite : pour chaque exercice nommé, la liste [poids, reps] des séries. */
function done(
  template = pushA,
  date: string,
  cycleWeek: number,
  sets: Record<string, [number, number][]>,
): Session {
  const s = createSession(template, date, cycleWeek)
  s.startedAt = clock += 3_600_000
  s.status = 'terminee'
  for (const ex of s.exercises) {
    const rows = sets[exerciseKey(ex.name)]
    if (!rows) continue
    ex.sets = rows.map(([weight, reps]) => ({ weight, reps, done: true }))
  }
  return s
}

function today(template = pushA, date = '2026-12-21', cycleWeek = 3): Session {
  const s = createSession(template, date, cycleWeek)
  s.startedAt = clock += 3_600_000
  return s
}

describe('règle de progression', () => {
  it('monte quand toutes les séries sont en haut de la fourchette avec le même poids', () => {
    const past = done(pushA, '2026-12-14', 2, { [BENCH]: [[60, 10], [60, 10], [60, 10], [60, 10]] })
    expect(adviceFor([past], today(), BENCH)).toEqual({ kind: 'up', weight: 62.5 })
  })

  it('accepte plus de reps que le haut de la fourchette', () => {
    const past = done(pushA, '2026-12-14', 2, { [BENCH]: [[60, 12], [60, 11], [60, 10], [60, 10]] })
    expect(adviceFor([past], today(), BENCH)).toEqual({ kind: 'up', weight: 62.5 })
  })

  it('garde le poids si une série est sous le haut de la fourchette', () => {
    const past = done(pushA, '2026-12-14', 2, { [BENCH]: [[60, 10], [60, 10], [60, 9], [60, 8]] })
    expect(adviceFor([past], today(), BENCH)).toEqual({ kind: 'keep', weight: 60 })
  })

  it('garde le poids si les séries ne sont pas toutes au même poids', () => {
    const past = done(pushA, '2026-12-14', 2, { [BENCH]: [[60, 10], [60, 10], [62.5, 10], [60, 10]] })
    expect(adviceFor([past], today(), BENCH)).toEqual({ kind: 'keep', weight: 62.5 })
  })

  it('garde le poids si toutes les séries prévues ne sont pas faites', () => {
    const past = done(pushA, '2026-12-14', 2, { [BENCH]: [[60, 10], [60, 10], [60, 10]] })
    expect(adviceFor([past], today(), BENCH)).toEqual({ kind: 'keep', weight: 60 })
  })

  it('en semaine 1, les séries prévues sont une de moins', () => {
    const past = done(pushA, '2026-12-07', 1, { [BENCH]: [[60, 10], [60, 10], [60, 10]] })
    expect(past.exercises[0].plannedSets).toBe(3)
    expect(adviceFor([past], today(pushA, '2026-12-14', 2), BENCH)).toEqual({ kind: 'up', weight: 62.5 })
  })

  it('utilise le palier de l’exercice', () => {
    const past = done(pushA, '2026-12-14', 2, { [BENCH]: [[60, 10], [60, 10], [60, 10], [60, 10]] })
    past.exercises[0].step = 5
    expect(adviceFor([past], today(), BENCH)).toEqual({ kind: 'up', weight: 65 })
  })

  it('fourchette à une seule valeur (Face pull : 15)', () => {
    const pullA = program.find((t) => t.id === 'pull-a')!
    const ok = done(pullA, '2026-12-15', 2, { [FACE]: [[20, 15], [20, 15], [20, 15]] })
    expect(adviceFor([ok], today(pullA, '2026-12-22', 3), FACE)).toEqual({ kind: 'up', weight: 22.5 })
    const ko = done(pullA, '2026-12-15', 2, { [FACE]: [[20, 15], [20, 14], [20, 15]] })
    expect(adviceFor([ko], today(pullA, '2026-12-22', 3), FACE)).toEqual({ kind: 'keep', weight: 20 })
  })

  it('pas de conseil sans historique', () => {
    expect(adviceFor([], today(), BENCH)).toBeNull()
  })

  it('compare avec la dernière fois dans la même séance (Push A avec Push A)', () => {
    const a = done(pushA, '2026-12-14', 2, { [BENCH]: [[60, 10], [60, 10], [60, 10], [60, 10]] })
    // Push B plus récent, fourchette 10-12, pas au top : ne doit pas compter pour Push A.
    const b = done(pushB, '2026-12-17', 2, { [BENCH]: [[55, 10], [55, 9], [55, 9]] })
    expect(adviceFor([a, b], today(pushA, '2026-12-21'), BENCH)).toEqual({ kind: 'up', weight: 62.5 })
    expect(adviceFor([a, b], today(pushB, '2026-12-24'), BENCH)).toEqual({ kind: 'keep', weight: 55 })
  })

  it('prend la séance la plus récente', () => {
    const old = done(pushA, '2026-12-07', 2, { [BENCH]: [[57.5, 10], [57.5, 10], [57.5, 10], [57.5, 10]] })
    const last = done(pushA, '2026-12-14', 3, { [BENCH]: [[60, 9], [60, 9], [60, 8], [60, 8]] })
    expect(adviceFor([last, old], today(), BENCH)).toEqual({ kind: 'keep', weight: 60 })
  })

  it("ignore un exercice passé lors de la dernière séance", () => {
    const old = done(pushA, '2026-12-07', 2, { [BENCH]: [[60, 10], [60, 10], [60, 10], [60, 10]] })
    const skipped = done(pushA, '2026-12-14', 3, { [BENCH]: [[40, 5]] })
    skipped.exercises[0].skipped = true
    expect(adviceFor([old, skipped], today(), BENCH)).toEqual({ kind: 'up', weight: 62.5 })
  })

  it('ne conseille jamais de monter en semaine 6', () => {
    const past = done(pushA, '2026-12-14', 5, { [BENCH]: [[60, 10], [60, 10], [60, 10], [60, 10]] })
    expect(adviceFor([past], today(pushA, '2026-12-21', 6), BENCH)).toEqual({ kind: 'hold', weight: 60 })
  })

  it('la semaine 6 ne compte pas pour le conseil suivant', () => {
    const week5 = done(pushA, '2026-12-14', 5, { [BENCH]: [[60, 10], [60, 10], [60, 10], [60, 10]] })
    // Semaine 6 : 2 séries au top, ce qui ferait « monter » si elle comptait.
    const week6 = done(pushA, '2026-12-21', 6, { [BENCH]: [[62.5, 10], [62.5, 10]] })
    const next = today(pushA, '2026-12-28', 1)
    expect(adviceFor([week5, week6], next, BENCH)).toEqual({ kind: 'up', weight: 62.5 })

    const week5ko = done(pushA, '2026-12-14', 5, { [BENCH]: [[60, 10], [60, 9], [60, 9], [60, 8]] })
    expect(adviceFor([week5ko, week6], next, BENCH)).toEqual({ kind: 'keep', weight: 60 })
  })

  it('ignore les séances postérieures quand je corrige une ancienne séance', () => {
    const before = done(pushA, '2026-12-07', 2, { [BENCH]: [[60, 9], [60, 9], [60, 9], [60, 9]] })
    const editing = done(pushA, '2026-12-14', 3, {})
    const after = done(pushA, '2026-12-21', 4, { [BENCH]: [[70, 10], [70, 10], [70, 10], [70, 10]] })
    expect(adviceFor([before, editing, after], editing, BENCH)).toEqual({ kind: 'keep', weight: 60 })
  })
})

describe('records', () => {
  it('comptent toutes les séances, quelle que soit la fourchette', () => {
    const a = done(pushA, '2026-12-14', 2, { [BENCH]: [[60, 10], [60, 10]] })
    const b = done(pushB, '2026-12-17', 2, { [BENCH]: [[65, 6]] })
    expect(recordFor([a, b], BENCH)).toEqual({ weight: 65, reps: 6, date: '2026-12-17' })
  })

  it('signale un record battu à la fin de la séance', () => {
    const a = done(pushA, '2026-12-14', 2, { [BENCH]: [[60, 10]] })
    const b = done(pushB, '2026-12-17', 2, { [BENCH]: [[62.5, 8]] })
    const now = done(pushA, '2026-12-21', 3, { [BENCH]: [[65, 6], [60, 10]] })
    expect(recordsBroken([a, b, now], now)).toEqual([{ name: 'Développé couché assis', weight: 65, previous: 62.5 }])
  })

  it("égaler un record ne compte pas, et la première fois n'est pas un record", () => {
    const a = done(pushA, '2026-12-14', 2, { [BENCH]: [[60, 10]] })
    const now = done(pushA, '2026-12-21', 3, { [BENCH]: [[60, 12]] })
    expect(recordsBroken([a, now], now)).toEqual([])
    expect(recordsBroken([a], a)).toEqual([])
  })
})

describe('préremplissage', () => {
  it('reprend le poids de la dernière fois, puis celui de la série précédente', () => {
    const last = done(pushA, '2026-12-14', 2, { [BENCH]: [[60, 10], [60, 9], [57.5, 8], [57.5, 8]] })
    const ex = today().exercises[0]
    expect(suggestionFor(ex, 0, last.exercises[0])).toEqual({ weight: 60, reps: 10 })
    ex.sets[0] = { weight: 62.5, reps: 8, done: true }
    expect(suggestionFor(ex, 1, last.exercises[0])).toEqual({ weight: 62.5, reps: 9 })
  })

  it('sans historique, reprend la série précédente', () => {
    const ex = today().exercises[0]
    expect(suggestionFor(ex, 0, null)).toEqual({ weight: null, reps: null })
    ex.sets[0] = { weight: 40, reps: 10, done: true }
    expect(suggestionFor(ex, 1, null)).toEqual({ weight: 40, reps: 10 })
  })
})
