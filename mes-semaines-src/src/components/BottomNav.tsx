import { go } from '../lib/hooks'
import { IconProgress, IconSettings, IconToday, IconWeek } from './Icons'

const TABS = [
  { path: '/', label: "Aujourd'hui", icon: IconToday },
  { path: '/semaine', label: 'Semaine', icon: IconWeek },
  { path: '/progres', label: 'Progrès', icon: IconProgress },
  { path: '/reglages', label: 'Réglages', icon: IconSettings },
]

export function tabFor(route: string): string {
  if (route.startsWith('/semaine') || route.startsWith('/seance')) return '/semaine'
  if (route.startsWith('/progres')) return '/progres'
  if (route.startsWith('/reglages')) return '/reglages'
  return '/'
}

export function BottomNav({ route }: { route: string }) {
  const current = tabFor(route)
  return (
    <nav className="nav" aria-label="Navigation principale">
      {TABS.map(({ path, label, icon: Icon }) => (
        <button
          key={path}
          type="button"
          className={`nav-item${current === path ? ' is-active' : ''}`}
          aria-current={current === path ? 'page' : undefined}
          onClick={() => {
            go(path)
            window.scrollTo(0, 0)
          }}
        >
          <Icon />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  )
}
