/** Accepte « 62,5 » comme « 62.5 ». Renvoie null si vide ou invalide. */
export function parseNumber(text: string): number | null {
  const t = text.trim().replace(/\s/g, '').replace(',', '.')
  if (t === '' || t === '.') return null
  const n = Number(t)
  return Number.isFinite(n) ? n : null
}

/** 62.5 → « 62,5 » ; 60 → « 60 » */
export function formatNumber(n: number | null | undefined): string {
  if (n == null) return ''
  const r = Math.round(n * 100) / 100
  return String(r).replace('.', ',')
}

export function formatKg(n: number | null | undefined): string {
  return n == null ? '–' : `${formatNumber(n)} kg`
}

/** « 1 h 05 », « 48 min » */
export function formatDuration(ms: number): string {
  const min = Math.max(0, Math.round(ms / 60000))
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  return `${h} h ${String(min % 60).padStart(2, '0')}`
}

/** « 1:45 » */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n > 1 ? many : one}`
}
