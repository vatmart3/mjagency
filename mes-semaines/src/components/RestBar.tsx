import { useEffect, useState } from 'react'
import { formatClock } from '../lib/format'
import { addRest, stopRest, useRestTimer } from '../lib/timer'

/** Minuteur de repos, toujours visible au-dessus de la navigation. */
export function RestBar() {
  const timer = useRestTimer()
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!timer) return
    const tick = () => setNow(Date.now())
    tick()
    const id = window.setInterval(tick, 250)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [timer])

  const remaining = timer ? (timer.endAt - now) / 1000 : 0
  const over = timer != null && remaining <= 0

  useEffect(() => {
    if (!over) return
    try {
      navigator.vibrate?.([200, 100, 200])
    } catch {
      /* pas de vibreur */
    }
    const id = window.setTimeout(stopRest, 8000)
    return () => window.clearTimeout(id)
  }, [over])

  if (!timer) return null
  const progress = Math.min(1, Math.max(0, 1 - remaining / timer.total))
  return (
    <div className={`restbar${over ? ' is-over' : ''}`} role="timer" aria-live="off">
      <div className="restbar-progress" style={{ transform: `scaleX(${progress})` }} />
      <div className="restbar-text">
        <span className="restbar-label">{over ? 'Repos terminé' : 'Repos'}</span>
        <span className="restbar-ex">{timer.label}</span>
      </div>
      <span className="restbar-clock">{over ? '0:00' : formatClock(remaining)}</span>
      {!over && (
        <button type="button" className="restbar-btn" onClick={() => addRest(15)}>
          +15 s
        </button>
      )}
      <button type="button" className="restbar-btn" onClick={stopRest}>
        {over ? 'OK' : 'Passer'}
      </button>
    </div>
  )
}
