import { CheckCircle2 } from 'lucide-react'

interface Props {
  signals: string[]
}

export function PositiveSignals({ signals }: Props) {
  return (
    <section>
      <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-foreground">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">4</span>
        Positive Signals
      </h3>
      {signals.length === 0 ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
          No strong positive signals identified. Limited financial data available.
        </div>
      ) : (
        <div className="space-y-2">
          {signals.map((signal, i) => (
            <div
              key={i}
              className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <p className="text-sm text-emerald-800">{signal}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
