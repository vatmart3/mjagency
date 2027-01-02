import { BottomNav } from './components/BottomNav'
import { RestBar } from './components/RestBar'
import { useRoute } from './lib/hooks'
import { useRestTimer } from './lib/timer'
import { Progress } from './screens/Progress'
import { SessionScreen } from './screens/SessionScreen'
import { Settings } from './screens/Settings'
import { Today } from './screens/Today'
import { Tracking } from './screens/Tracking'
import { Week } from './screens/Week'

function Screen({ route }: { route: string }) {
  const [, first, second, third] = route.split('/')
  switch (first) {
    case 'semaine':
      return <Week key={second ?? 'courante'} monday={second} />
    case 'seance':
      return <SessionScreen id={second} from={third} />
    case 'suivi':
      return <Tracking key={second ?? 'courant'} month={second} />
    case 'progres':
      return <Progress />
    case 'reglages':
      return <Settings />
    default:
      return <Today />
  }
}

export function App() {
  const route = useRoute()
  const timer = useRestTimer()
  return (
    <div className={`app${timer ? ' has-timer' : ''}`}>
      <main className="main">
        <Screen route={route} />
      </main>
      <div className="dock">
        <RestBar />
        <BottomNav route={route} />
      </div>
    </div>
  )
}
