import { shortDate } from '../lib/dates'
import { formatNumber } from '../lib/format'

export interface ChartPoint {
  date: string
  value: number
}

const W = 358
const H = 180
const PAD = { top: 16, right: 12, bottom: 26, left: 40 }

function x(date: string, min: number, max: number) {
  const t = Date.parse(date)
  const span = max - min || 1
  return PAD.left + ((t - min) / span) * (W - PAD.left - PAD.right)
}

/** Courbe simple en SVG : une ligne principale, des points secondaires facultatifs. */
export function LineChart({ points, dots = [], unit }: { points: ChartPoint[]; dots?: ChartPoint[]; unit: string }) {
  const all = [...points, ...dots]
  if (all.length === 0) return <p className="empty">Pas encore de données.</p>
  const times = all.map((p) => Date.parse(p.date))
  let tMin = Math.min(...times)
  let tMax = Math.max(...times)
  if (tMin === tMax) {
    tMin -= 3 * 86_400_000
    tMax += 3 * 86_400_000
  }
  const values = all.map((p) => p.value)
  let vMin = Math.min(...values)
  let vMax = Math.max(...values)
  const margin = Math.max((vMax - vMin) * 0.15, 1)
  vMin -= margin
  vMax += margin
  const y = (v: number) => PAD.top + (1 - (v - vMin) / (vMax - vMin)) * (H - PAD.top - PAD.bottom)
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.date, tMin, tMax).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')
  const ticks = [vMax - margin, (vMax + vMin) / 2, vMin + margin]
  const first = all.reduce((a, b) => (a.date < b.date ? a : b)).date
  const last = all.reduce((a, b) => (a.date > b.date ? a : b)).date
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Courbe en ${unit}`}>
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="chart-grid" />
          <text x={PAD.left - 8} y={y(t) + 4} className="chart-label" textAnchor="end">
            {formatNumber(Math.round(t * 10) / 10)}
          </text>
        </g>
      ))}
      <text x={PAD.left} y={H - 6} className="chart-label">
        {shortDate(first)}
      </text>
      {last !== first && (
        <text x={W - PAD.right} y={H - 6} className="chart-label" textAnchor="end">
          {shortDate(last)}
        </text>
      )}
      {dots.map((p, i) => (
        <circle key={`d${i}`} cx={x(p.date, tMin, tMax)} cy={y(p.value)} r={3} className="chart-dot-muted" />
      ))}
      {points.length > 1 && <path d={path} className="chart-line" />}
      {points.map((p, i) => (
        <circle key={i} cx={x(p.date, tMin, tMax)} cy={y(p.value)} r={4} className="chart-dot" />
      ))}
    </svg>
  )
}
