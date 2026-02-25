import { Shield, RotateCcw, Settings, LayoutDashboard } from 'lucide-react'
import { useStore } from '@/store/useStore'

export function Header() {
  const status = useStore((s) => s.status)
  const view = useStore((s) => s.view)
  const setView = useStore((s) => s.setView)
  const reset = useStore((s) => s.reset)

  return (
    <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-foreground">
              AutoChecker
            </h1>
            <p className="text-xs text-muted-foreground">
              AI Credit Underwriting Assistant
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Navigation Tabs */}
          <nav className="flex rounded-lg border bg-secondary/50 p-1">
            <button
              onClick={() => setView('dashboard')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all ${
                view === 'dashboard'
                  ? 'bg-white text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Dashboard
            </button>
            <button
              onClick={() => setView('admin')}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all ${
                view === 'admin'
                  ? 'bg-white text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              Risk Config
            </button>
          </nav>

          {status === 'complete' && view === 'dashboard' && (
            <button
              onClick={reset}
              className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <RotateCcw className="h-4 w-4" />
              New Analysis
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
