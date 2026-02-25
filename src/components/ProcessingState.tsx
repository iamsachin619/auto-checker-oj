import { Loader2, FileSearch, Brain, BarChart3 } from 'lucide-react'
import { useStore } from '@/store/useStore'

export function ProcessingState() {
  const status = useStore((s) => s.status)
  const statusMessage = useStore((s) => s.statusMessage)

  const steps = [
    { key: 'uploading', icon: FileSearch, label: 'Reading PDF' },
    { key: 'processing', icon: Brain, label: 'AI Transaction Extraction' },
    { key: 'analyzing', icon: BarChart3, label: 'Risk Analysis' },
  ]

  const currentIndex = steps.findIndex((s) => s.key === status)

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 py-16">
      <Loader2 className="mb-6 h-12 w-12 animate-spin text-primary" />
      <h2 className="text-xl font-bold text-foreground">Processing Statement</h2>
      <p className="mt-2 text-sm text-muted-foreground">{statusMessage}</p>

      <div className="mt-10 flex items-center gap-4">
        {steps.map((step, i) => {
          const isActive = i === currentIndex
          const isDone = i < currentIndex

          return (
            <div key={step.key} className="flex items-center gap-4">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full transition-all ${
                    isDone
                      ? 'bg-emerald-100 text-emerald-600'
                      : isActive
                        ? 'bg-primary text-white shadow-lg shadow-primary/30'
                        : 'bg-secondary text-muted-foreground'
                  }`}
                >
                  <step.icon className={`h-5 w-5 ${isActive ? 'animate-pulse' : ''}`} />
                </div>
                <span
                  className={`text-xs font-medium ${
                    isActive ? 'text-primary' : isDone ? 'text-emerald-600' : 'text-muted-foreground'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`h-0.5 w-8 rounded ${
                    isDone ? 'bg-emerald-300' : 'bg-border'
                  }`}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
