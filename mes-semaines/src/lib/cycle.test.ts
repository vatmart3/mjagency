import { describe, expect, it } from 'vitest'
import { cycleWeekFor, plannedSetsFor } from './cycle'

describe('cycle de 6 semaines', () => {
  const start = '2026-11-30' // un lundi

  it('compte les semaines à partir de la date de début', () => {
    expect(cycleWeekFor('2026-11-30', start)).toBe(1)
    expect(cycleWeekFor('2026-12-06', start)).toBe(1) // dimanche de la semaine 1
    expect(cycleWeekFor('2026-12-07', start)).toBe(2)
    expect(cycleWeekFor('2026-12-21', start)).toBe(4)
    expect(cycleWeekFor('2027-01-04', start)).toBe(6)
    expect(cycleWeekFor('2027-01-10', start)).toBe(6)
  })

  it('recommence à la semaine 1 après la semaine 6', () => {
    expect(cycleWeekFor('2027-01-11', start)).toBe(1)
    expect(cycleWeekFor('2027-01-18', start)).toBe(2)
    expect(cycleWeekFor('2027-02-15', start)).toBe(6)
    expect(cycleWeekFor('2027-02-22', start)).toBe(1)
  })

  it('accepte une date de début qui ne tombe pas un lundi', () => {
    expect(cycleWeekFor('2026-11-30', '2026-12-03')).toBe(1)
    expect(cycleWeekFor('2026-12-07', '2026-12-03')).toBe(2)
  })

  it('reste dans 1 à 6 avant la date de début', () => {
    expect(cycleWeekFor('2026-11-23', start)).toBe(6)
    expect(cycleWeekFor('2026-11-16', start)).toBe(5)
  })

  it("traverse le changement d'année sans sauter de semaine", () => {
    expect(cycleWeekFor('2026-12-31', '2026-12-21')).toBe(2)
    expect(cycleWeekFor('2027-01-03', '2026-12-21')).toBe(2)
    expect(cycleWeekFor('2027-01-04', '2026-12-21')).toBe(3)
  })

  it('semaine 1 : une série de moins, au moins une', () => {
    expect(plannedSetsFor(4, 1)).toBe(3)
    expect(plannedSetsFor(3, 1)).toBe(2)
    expect(plannedSetsFor(2, 1)).toBe(1)
    expect(plannedSetsFor(1, 1)).toBe(1)
  })

  it('semaines 2 à 5 : programme complet', () => {
    for (const w of [2, 3, 4, 5]) {
      expect(plannedSetsFor(4, w)).toBe(4)
      expect(plannedSetsFor(3, w)).toBe(3)
    }
  })

  it('semaine 6 : moitié des séries arrondie au supérieur', () => {
    expect(plannedSetsFor(4, 6)).toBe(2)
    expect(plannedSetsFor(3, 6)).toBe(2)
    expect(plannedSetsFor(2, 6)).toBe(1)
    expect(plannedSetsFor(1, 6)).toBe(1)
  })
})
