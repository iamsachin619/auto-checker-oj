import type { CategorySummary } from '@/types'

interface Props {
  summary: CategorySummary[]
}

function riskBadge(label: string) {
  switch (label) {
    case 'RED':
      return <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-700">RED</span>
    case 'ORANGE':
      return <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-700">ORANGE</span>
    case 'GREEN':
      return <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">GREEN</span>
    default:
      return null
  }
}

export function TransactionRiskSummary({ summary }: Props) {
  return (
    <section>
      <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-foreground">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">2</span>
        Transaction Risk Summary
      </h3>
      <div className="overflow-x-auto rounded-xl border shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-secondary/50">
              <th className="px-4 py-3 text-left font-semibold text-foreground">Category</th>
              <th className="px-4 py-3 text-right font-semibold text-foreground">Monthly Avg</th>
              <th className="px-4 py-3 text-center font-semibold text-foreground">Risk Label</th>
              <th className="px-4 py-3 text-left font-semibold text-foreground">Observation</th>
            </tr>
          </thead>
          <tbody>
            {summary.map((row, i) => (
              <tr
                key={row.category}
                className={`border-b transition-colors hover:bg-secondary/30 ${i % 2 === 0 ? 'bg-white' : 'bg-secondary/10'}`}
              >
                <td className="px-4 py-3 font-medium text-foreground">{row.category}</td>
                <td className="px-4 py-3 text-right tabular-nums text-foreground">
                  ₹{row.monthlyAvg.toLocaleString('en-IN')}
                </td>
                <td className="px-4 py-3 text-center">{riskBadge(row.riskLabel)}</td>
                <td className="px-4 py-3 text-muted-foreground">{row.observation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
