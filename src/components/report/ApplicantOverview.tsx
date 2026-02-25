import { IndianRupee, TrendingUp, ShieldCheck, Percent, Activity } from 'lucide-react'
import type { UnderwritingReport } from '@/types'

interface Props {
  overview: UnderwritingReport['applicantOverview']
}

function getRiskColor(score: number) {
  if (score <= 30) return 'text-emerald-600 bg-emerald-50 border-emerald-200'
  if (score <= 60) return 'text-amber-600 bg-amber-50 border-amber-200'
  return 'text-red-600 bg-red-50 border-red-200'
}

function getRiskBand(score: number) {
  if (score <= 30) return 'Low Risk'
  if (score <= 60) return 'Medium Risk'
  return 'High Risk'
}

export function ApplicantOverview({ overview }: Props) {
  const cards = [
    {
      label: 'Avg Monthly Income',
      value: `₹${overview.avgMonthlyIncome.toLocaleString('en-IN')}`,
      icon: IndianRupee,
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'Net Surplus',
      value: `₹${overview.netSurplus.toLocaleString('en-IN')}`,
      icon: TrendingUp,
      color: overview.netSurplus >= 0 ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50',
    },
    {
      label: 'CIBIL Score',
      value: overview.cibilScore !== null ? String(overview.cibilScore) : 'N/A',
      icon: ShieldCheck,
      color: overview.cibilScore !== null && overview.cibilScore > 750
        ? 'text-emerald-600 bg-emerald-50'
        : overview.cibilScore !== null && overview.cibilScore >= 650
          ? 'text-amber-600 bg-amber-50'
          : 'text-red-600 bg-red-50',
    },
    {
      label: 'FOIR',
      value: `${overview.foir}%`,
      icon: Percent,
      color: overview.foir < 40 ? 'text-emerald-600 bg-emerald-50' : overview.foir < 60 ? 'text-amber-600 bg-amber-50' : 'text-red-600 bg-red-50',
    },
    {
      label: 'Risk Score',
      value: `${overview.riskScore}/100`,
      icon: Activity,
      color: getRiskColor(overview.riskScore),
      badge: getRiskBand(overview.riskScore),
    },
  ]

  return (
    <section>
      <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-foreground">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">1</span>
        Applicant Overview
      </h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className={`mb-2 inline-flex rounded-lg p-2 ${card.color}`}>
              <card.icon className="h-4 w-4" />
            </div>
            <p className="text-xs text-muted-foreground">{card.label}</p>
            <p className="mt-0.5 text-lg font-bold text-foreground">{card.value}</p>
            {card.badge && (
              <span className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${card.color}`}>
                {card.badge}
              </span>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
