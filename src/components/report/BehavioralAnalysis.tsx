import { Brain } from 'lucide-react'

interface Props {
  analysis: string
}

export function BehavioralAnalysis({ analysis }: Props) {
  return (
    <section>
      <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-foreground">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">5</span>
        Behavioral Analysis
      </h3>
      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2 text-primary">
          <Brain className="h-5 w-5" />
          <span className="text-xs font-semibold uppercase tracking-wider">AI Assessment</span>
        </div>
        <p className="leading-relaxed text-foreground">{analysis}</p>
      </div>
    </section>
  )
}
