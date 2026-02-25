import type { FinancialMetrics } from '@/types'

interface Props {
  metrics: FinancialMetrics
}

function getColor(value: number, thresholds: { good: number; warn: number; invert?: boolean }) {
  if (thresholds.invert) {
    if (value <= thresholds.good) return 'text-emerald-600'
    if (value <= thresholds.warn) return 'text-amber-600'
    return 'text-red-600'
  }
  if (value >= thresholds.good) return 'text-emerald-600'
  if (value >= thresholds.warn) return 'text-amber-600'
  return 'text-red-600'
}

export function MetricsGrid({ metrics }: Props) {
  const items = [
    {
      label: 'Avg Monthly Income',
      value: `₹${metrics.avgMonthlyIncome.toLocaleString('en-IN')}`,
      color: 'text-foreground',
    },
    {
      label: 'Fixed Expenses',
      value: `₹${metrics.avgMonthlyFixedExpenses.toLocaleString('en-IN')}`,
      color: 'text-foreground',
    },
    {
      label: 'Discretionary Expenses',
      value: `₹${metrics.avgMonthlyDiscretionaryExpenses.toLocaleString('en-IN')}`,
      color: 'text-foreground',
    },
    {
      label: 'Net Surplus',
      value: `₹${metrics.netMonthlySurplus.toLocaleString('en-IN')}`,
      color: metrics.netMonthlySurplus >= 0 ? 'text-emerald-600' : 'text-red-600',
    },
    {
      label: 'EMI-to-Income Ratio',
      value: `${metrics.emiToIncomeRatio}%`,
      color: getColor(metrics.emiToIncomeRatio, { good: 30, warn: 50, invert: true }),
    },
    {
      label: 'FOIR',
      value: `${metrics.foir}%`,
      color: getColor(metrics.foir, { good: 40, warn: 60, invert: true }),
    },
    {
      label: 'Debt-to-Income Ratio',
      value: `${metrics.debtToIncomeRatio}%`,
      color: getColor(metrics.debtToIncomeRatio, { good: 30, warn: 50, invert: true }),
    },
    {
      label: 'Savings Rate',
      value: `${metrics.savingsRate}%`,
      color: getColor(metrics.savingsRate, { good: 20, warn: 10 }),
    },
    {
      label: 'Income Stability',
      value: `${metrics.incomeStabilityScore}%`,
      color: getColor(metrics.incomeStabilityScore, { good: 70, warn: 50 }),
    },
    {
      label: 'Spending Volatility',
      value: `${metrics.spendingVolatilityScore}%`,
      color: getColor(metrics.spendingVolatilityScore, { good: 30, warn: 50, invert: true }),
    },
    {
      label: 'Risk Score',
      value: `${metrics.riskScore}/100`,
      color: getColor(metrics.riskScore, { good: 30, warn: 60, invert: true }),
    },
  ]

  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <h4 className="mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
        All Financial Metrics
      </h4>
      <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label}>
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className={`text-sm font-semibold tabular-nums ${item.color}`}>{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
