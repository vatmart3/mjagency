import { describe, expect, it } from 'vitest'
import { addDays, addMonths, daysBetween, isoWeekday, mondayOf, monthGrid, monthLabel, todayISO, weekDays, weekLabel } from './dates'

describe('semaines du lundi au dimanche', () => {
  it('trouve le lundi pour chaque jour de la semaine', () => {
    for (const d of ['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27']) {
      expect(mondayOf(d)).toBe('2026-12-21')
    }
  })

  it('le dimanche appartient à la semaine qui finit, pas à la suivante', () => {
    expect(isoWeekday('2026-12-27')).toBe(7)
    expect(mondayOf('2026-12-27')).toBe('2026-12-21')
    expect(mondayOf('2026-12-28')).toBe('2026-12-28')
  })

  it("gère le changement d'année", () => {
    // Le 1er janvier 2027 est un vendredi : sa semaine commence le lundi 28 décembre 2026.
    expect(isoWeekday('2027-01-01')).toBe(5)
    expect(mondayOf('2027-01-01')).toBe('2026-12-28')
    expect(mondayOf('2027-01-03')).toBe('2026-12-28')
    expect(mondayOf('2027-01-04')).toBe('2027-01-04')
    expect(mondayOf('2025-12-31')).toBe('2025-12-29')
    expect(mondayOf('2026-01-01')).toBe('2025-12-29')
    expect(weekDays('2026-12-28')).toEqual([
      '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03',
    ])
    expect(weekLabel('2026-12-28')).toBe('du 28 déc. au 3 janv.')
  })

  it('gère les années bissextiles', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01')
    expect(mondayOf('2028-03-01')).toBe('2028-02-28')
  })

  it("ne se décale pas au changement d'heure", () => {
    // Passage à l'heure d'été en France le dimanche 29 mars 2026, à l'heure d'hiver le 25 octobre 2026.
    expect(mondayOf('2026-03-29')).toBe('2026-03-23')
    expect(addDays('2026-03-28', 1)).toBe('2026-03-29')
    expect(addDays('2026-03-29', 1)).toBe('2026-03-30')
    expect(addDays('2026-10-25', 1)).toBe('2026-10-26')
    expect(daysBetween('2026-03-23', '2026-03-30')).toBe(7)
    expect(daysBetween('2026-10-19', '2026-10-26')).toBe(7)
  })

  it("utilise la date locale pour aujourd'hui", () => {
    expect(todayISO(new Date(2027, 0, 1, 0, 5))).toBe('2027-01-01')
    expect(todayISO(new Date(2026, 11, 31, 23, 55))).toBe('2026-12-31')
  })
})

describe('calendrier du mois', () => {
  it('mois voisins, y compris au changement d’année', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01')
    expect(addMonths('2027-01', -1)).toBe('2026-12')
    expect(addMonths('2027-03', -14)).toBe('2026-01')
    expect(monthLabel('2027-01')).toBe('janvier 2027')
  })
  it('des semaines entières du lundi au dimanche', () => {
    const jan = monthGrid('2027-01') // 1er janvier 2027 : un vendredi
    expect(jan[0]).toBe('2026-12-28')
    expect(jan.at(-1)).toBe('2027-01-31')
    expect(jan.length).toBe(35)
    const feb = monthGrid('2027-02') // commence un lundi, 28 jours
    expect(feb[0]).toBe('2027-02-01')
    expect(feb.length).toBe(28)
  })
})
