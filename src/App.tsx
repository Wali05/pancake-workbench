import { useCallback, useEffect, useState } from 'react'
import { JourneyDrawer } from './components/JourneyDrawer'
import type { JourneyTarget } from './components/JourneyDrawer'
import { AS_OF } from './data'
import { formatDate } from './format'
import { CostView } from './views/CostView'
import { McpView } from './views/McpView'
import { PlaysView } from './views/PlaysView'
import { SignalsView } from './views/SignalsView'

const VIEWS = [
  { id: 'signals', label: 'Signals' },
  { id: 'plays', label: 'Play dry run' },
  { id: 'mcp', label: 'MCP inspector' },
  { id: 'cost', label: 'Data cost' },
] as const
type ViewId = (typeof VIEWS)[number]['id']

const viewFromHash = (): ViewId => VIEWS.find((v) => `#${v.id}` === window.location.hash)?.id ?? 'signals'

export function App() {
  const [view, setView] = useState(viewFromHash)
  const [target, setTarget] = useState<JourneyTarget | null>(null)
  const closeDrawer = useCallback(() => setTarget(null), [])

  useEffect(() => {
    const onHashChange = () => {
      setView(viewFromHash())
      setTarget(null)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M5 6h14M3 12h18M5 18h14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <div><strong>Pancake</strong><span>Play &amp; Signal Workbench</span></div>
        </div>
        <nav aria-label="Views">
          {VIEWS.map((v) => (
            <a key={v.id} href={`#${v.id}`} aria-current={view === v.id ? 'page' : undefined}>{v.label}</a>
          ))}
        </nav>
        <p className="sample-note">Sample data as of {formatDate(AS_OF)}. All companies and people are fictional.</p>
      </aside>

      <div className="content">
        <main>
          {view === 'signals' && <SignalsView onOpen={setTarget} />}
          {view === 'plays' && <PlaysView onOpen={setTarget} />}
          {view === 'mcp' && <McpView />}
          {view === 'cost' && <CostView />}
        </main>
        <footer>Concept prototype built by Wali Ahed Hussain · sample data</footer>
      </div>

      {target && <JourneyDrawer target={target} onClose={closeDrawer} />}
    </div>
  )
}
