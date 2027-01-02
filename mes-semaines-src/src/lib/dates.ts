/*
 * Dates sous forme de texte AAAA-MM-JJ. Les calculs passent par l'UTC pour
 * qu'un changement d'heure (mars, octobre) ne décale jamais un jour.
 */

const DAY_MS = 86_400_000

export function toISO(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function todayISO(now: Date = new Date()): string {
  return toISO(now)
}

function toUTC(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

function fromUTC(ms: number): string {
  const d = new Date(ms)
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(iso: string, n: number): string {
  return fromUTC(toUTC(iso) + n * DAY_MS)
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toUTC(to) - toUTC(from)) / DAY_MS)
}

/** Jour ISO : 1 = lundi … 7 = dimanche */
export function isoWeekday(iso: string): number {
  const d = new Date(toUTC(iso)).getUTCDay()
  return d === 0 ? 7 : d
}

/** Lundi de la semaine (lundi → dimanche) qui contient ce jour. */
export function mondayOf(iso: string): string {
  return addDays(iso, 1 - isoWeekday(iso))
}

/** Les 7 jours, du lundi au dimanche. */
export function weekDays(monday: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

const DAYS_SHORT = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.']
const DAYS_LONG = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']
const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']

export function dayShort(iso: string): string {
  return DAYS_SHORT[isoWeekday(iso) - 1]
}

export function dayLong(iso: string): string {
  return DAYS_LONG[isoWeekday(iso) - 1]
}

/** 1 → « lundi » */
export function weekdayName(n: number): string {
  return DAYS_LONG[n - 1] ?? 'hors semaine type'
}

/** « 21 déc. » */
export function shortDate(iso: string): string {
  const [, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]}`
}

/** « 21 déc. 2026 » */
export function longDate(iso: string): string {
  return `${shortDate(iso)} ${iso.slice(0, 4)}`
}

/** « du 28 déc. au 3 janv. » */
export function weekLabel(monday: string): string {
  return `du ${shortDate(monday)} au ${shortDate(addDays(monday, 6))}`
}

const MONTHS_LONG = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']

/** Mois « AAAA-MM » d'une date. */
export function monthOf(iso: string): string {
  return iso.slice(0, 7)
}

/** « janvier 2027 » */
export function monthLabel(month: string): string {
  const [y, m] = month.split('-').map(Number)
  return `${MONTHS_LONG[m - 1]} ${y}`
}

/** Mois voisin : -1 le précédent, +1 le suivant. */
export function addMonths(month: string, n: number): string {
  const [y, m] = month.split('-').map(Number)
  const i = y * 12 + (m - 1) + n
  return `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`
}

/** Cases du calendrier : semaines complètes du lundi au dimanche, qui couvrent le mois. */
export function monthGrid(month: string): string[] {
  const first = `${month}-01`
  const last = addDays(`${addMonths(month, 1)}-01`, -1)
  const start = mondayOf(first)
  const end = addDays(mondayOf(last), 6)
  const out: string[] = []
  for (let d = start; d <= end; d = addDays(d, 1)) out.push(d)
  return out
}
