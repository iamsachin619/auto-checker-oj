import { Shield, RotateCcw } from 'lucide-react'
import { useStore } from '@/store/useStore'

export function Header() {
  const status = useStore((s) => s.status)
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

        {status === 'complete' && (
          <button
            onClick={reset}
            className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <RotateCcw className="h-4 w-4" />
            New Analysis
          </button>
        )}
      </div>
    </header>
  )
}
