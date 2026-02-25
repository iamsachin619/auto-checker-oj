import { AlertTriangle } from 'lucide-react'

interface Props {
  flags: string[]
}

export function RedFlags({ flags }: Props) {
  return (
    <section>
      <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-foreground">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">3</span>
        Red Flags Identified
      </h3>
      {flags.length === 0 ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          No red flags detected — financial behavior appears healthy.
        </div>
      ) : (
        <div className="space-y-2">
          {flags.map((flag, i) => (
            <div
              key={i}
              className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <p className="text-sm text-red-800">{flag}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
