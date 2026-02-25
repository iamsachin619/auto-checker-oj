import type { Transaction, FinancialMetrics, RiskAssessment, RiskConfig, RecommendationType } from '@/types'

function getRule(config: RiskConfig, band: 'redFlags' | 'orangeFlags' | 'greenFlags', id: string) {
  return config[band].find(r => r.id === id)
}

function isEnabled(config: RiskConfig, band: 'redFlags' | 'orangeFlags' | 'greenFlags', id: string): boolean {
  return getRule(config, band, id)?.enabled ?? true
}

function threshold(config: RiskConfig, band: 'redFlags' | 'orangeFlags' | 'greenFlags', id: string, fallback: number): number {
  return getRule(config, band, id)?.threshold ?? fallback
}

export function assessRisk(
  transactions: Transaction[],
  metrics: FinancialMetrics,
  cibilScore: number | null,
  config: RiskConfig
): RiskAssessment {
  const redFlags: string[] = []
  const orangeFlags: string[] = []
  const greenFlags: string[] = []

  // --- RED FLAG CHECKS ---
  if (isEnabled(config, 'redFlags', 'gambling')) {
    const t = threshold(config, 'redFlags', 'gambling', 3)
    const txns = transactions.filter(tx => tx.category === 'gambling_betting')
    if (txns.length >= t) {
      redFlags.push(`Frequent gambling/betting transactions detected (${txns.length} transactions, threshold: ${t})`)
    }
  }

  if (isEnabled(config, 'redFlags', 'crypto')) {
    const t = threshold(config, 'redFlags', 'crypto', 3)
    const txns = transactions.filter(tx => tx.category === 'crypto')
    if (txns.length >= t) {
      redFlags.push(`Heavy crypto speculation activity (${txns.length} transactions, threshold: ${t})`)
    }
  }

  if (isEnabled(config, 'redFlags', 'cheque_bounce')) {
    const t = threshold(config, 'redFlags', 'cheque_bounce', 2)
    const txns = transactions.filter(tx => tx.category === 'cheque_bounce')
    if (txns.length >= t) {
      redFlags.push(`Multiple cheque bounces detected (${txns.length} instances, threshold: ${t})`)
    }
  }

  if (isEnabled(config, 'redFlags', 'penalties')) {
    const t = threshold(config, 'redFlags', 'penalties', 3)
    const txns = transactions.filter(tx =>
      ['penalty_charge', 'minimum_balance_charge', 'late_payment_fee'].includes(tx.category)
    )
    if (txns.length >= t) {
      redFlags.push(`Frequent penalty charges (${txns.length} charges, threshold: ${t})`)
    }
  }

  if (isEnabled(config, 'redFlags', 'income_stability')) {
    const t = threshold(config, 'redFlags', 'income_stability', 50)
    if (metrics.incomeStabilityScore < t) {
      redFlags.push(`Irregular income pattern (stability: ${metrics.incomeStabilityScore}%, threshold: <${t}%)`)
    }
  }

  if (isEnabled(config, 'redFlags', 'cash_deposits')) {
    const t = threshold(config, 'redFlags', 'cash_deposits', 3)
    const cashDeposits = transactions.filter(tx => tx.category === 'cash_deposit')
    const totalCashDeposit = cashDeposits.reduce((s, tx) => s + Math.abs(tx.amount), 0)
    if (totalCashDeposit > metrics.avgMonthlyIncome * 0.5 && cashDeposits.length > t) {
      redFlags.push('Cash-heavy unexplained deposits detected — source verification needed')
    }
  }

  if (isEnabled(config, 'redFlags', 'bnpl')) {
    const t = threshold(config, 'redFlags', 'bnpl', 5)
    const txns = transactions.filter(tx => tx.category === 'bnpl')
    if (txns.length >= t) {
      redFlags.push(`High BNPL usage (${txns.length} transactions, threshold: ${t})`)
    }
  }

  if (isEnabled(config, 'redFlags', 'debt_ratio')) {
    const t = threshold(config, 'redFlags', 'debt_ratio', 50)
    if (metrics.debtToIncomeRatio > t) {
      redFlags.push(`Debt-to-income ratio exceeds ${t}% (current: ${metrics.debtToIncomeRatio}%)`)
    }
  }

  if (isEnabled(config, 'redFlags', 'overdraft')) {
    const t = threshold(config, 'redFlags', 'overdraft', 2)
    const txns = transactions.filter(tx => tx.category === 'overdraft')
    if (txns.length >= t) {
      redFlags.push(`Overdraft dependency detected (${txns.length} instances, threshold: ${t})`)
    }
  }

  if (isEnabled(config, 'redFlags', 'cibil_red')) {
    const t = threshold(config, 'redFlags', 'cibil_red', 650)
    if (cibilScore !== null && cibilScore < t) {
      redFlags.push(`CIBIL score below threshold (${cibilScore}, threshold: <${t})`)
    }
  }

  // --- ORANGE FLAG CHECKS ---
  const penaltyTxns = transactions.filter(tx =>
    ['penalty_charge', 'minimum_balance_charge', 'late_payment_fee'].includes(tx.category)
  )

  if (isEnabled(config, 'orangeFlags', 'income_variability')) {
    const t = threshold(config, 'orangeFlags', 'income_variability', 70)
    const redT = threshold(config, 'redFlags', 'income_stability', 50)
    if (metrics.incomeStabilityScore >= redT && metrics.incomeStabilityScore < t) {
      orangeFlags.push(`Moderate income variability (stability: ${metrics.incomeStabilityScore}%, threshold: <${t}%)`)
    }
  }

  if (isEnabled(config, 'orangeFlags', 'discretionary_spending')) {
    const t = threshold(config, 'orangeFlags', 'discretionary_spending', 40)
    const discretionaryRatio = metrics.avgMonthlyIncome > 0
      ? (metrics.avgMonthlyDiscretionaryExpenses / metrics.avgMonthlyIncome) * 100
      : 0
    if (discretionaryRatio > t) {
      orangeFlags.push(`High discretionary spending at ${Math.round(discretionaryRatio)}% of income (threshold: >${t}%)`)
    }
  }

  if (isEnabled(config, 'orangeFlags', 'multiple_emis')) {
    const t = threshold(config, 'orangeFlags', 'multiple_emis', 3)
    const emiTxns = transactions.filter(tx => tx.category === 'emi_payment')
    const uniqueEmis = new Set(emiTxns.map(tx => tx.description.toLowerCase().trim())).size
    if (uniqueEmis >= t) {
      orangeFlags.push(`Multiple existing EMI obligations (${uniqueEmis} distinct EMIs, threshold: ${t})`)
    }
  }

  if (isEnabled(config, 'orangeFlags', 'occasional_penalties')) {
    const minT = threshold(config, 'orangeFlags', 'occasional_penalties', 1)
    const redT = threshold(config, 'redFlags', 'penalties', 3)
    if (penaltyTxns.length >= minT && penaltyTxns.length < redT) {
      orangeFlags.push(`Occasional late payments / penalties (${penaltyTxns.length} instances)`)
    }
  }

  if (isEnabled(config, 'orangeFlags', 'cibil_orange')) {
    const t = threshold(config, 'orangeFlags', 'cibil_orange', 700)
    const redT = threshold(config, 'redFlags', 'cibil_red', 650)
    if (cibilScore !== null && cibilScore >= redT && cibilScore <= t) {
      orangeFlags.push(`CIBIL score in moderate range (${cibilScore}, range: ${redT}-${t})`)
    }
  }

  if (isEnabled(config, 'orangeFlags', 'large_transfers')) {
    const t = threshold(config, 'orangeFlags', 'large_transfers', 30)
    const transfersIn = transactions.filter(tx => tx.category === 'transfer_in')
    const totalTransfersIn = transfersIn.reduce((s, tx) => s + Math.abs(tx.amount), 0)
    if (totalTransfersIn > metrics.avgMonthlyIncome * (t / 100)) {
      orangeFlags.push('Large incoming transfers from individuals detected')
    }
  }

  if (isEnabled(config, 'orangeFlags', 'atm_withdrawals')) {
    const t = threshold(config, 'orangeFlags', 'atm_withdrawals', 10)
    const atmTxns = transactions.filter(tx => tx.category === 'atm_withdrawal')
    if (atmTxns.length >= t) {
      orangeFlags.push(`High frequency of ATM withdrawals (${atmTxns.length} transactions, threshold: ${t})`)
    }
  }

  // --- GREEN FLAG CHECKS ---
  if (isEnabled(config, 'greenFlags', 'stable_salary')) {
    const t = threshold(config, 'greenFlags', 'stable_salary', 80)
    const salaryTxns = transactions.filter(tx => tx.category === 'salary')
    if (salaryTxns.length >= 3 && metrics.incomeStabilityScore >= t) {
      greenFlags.push('Stable and consistent salary credits')
    }
  }

  if (isEnabled(config, 'greenFlags', 'income_trend')) {
    const t = threshold(config, 'greenFlags', 'income_trend', 70)
    if (metrics.incomeStabilityScore >= t) {
      const incomes = getMonthlyIncomes(transactions)
      if (incomes.length >= 2 && incomes[incomes.length - 1]! > incomes[0]!) {
        greenFlags.push('Increasing income trend observed')
      }
    }
  }

  if (isEnabled(config, 'greenFlags', 'sip')) {
    const t = threshold(config, 'greenFlags', 'sip', 3)
    const sipTxns = transactions.filter(tx => tx.category === 'sip_investment')
    if (sipTxns.length >= t) {
      greenFlags.push(`Regular SIP investments (${sipTxns.length} transactions)`)
    }
  }

  if (isEnabled(config, 'greenFlags', 'insurance')) {
    const t = threshold(config, 'greenFlags', 'insurance', 1)
    const insuranceTxns = transactions.filter(tx => tx.category === 'insurance_premium')
    if (insuranceTxns.length >= t) {
      greenFlags.push('Insurance coverage payments maintained')
    }
  }

  if (isEnabled(config, 'greenFlags', 'low_emi')) {
    const t = threshold(config, 'greenFlags', 'low_emi', 30)
    if (metrics.emiToIncomeRatio < t) {
      greenFlags.push(`Low EMI burden (${metrics.emiToIncomeRatio}% of income, threshold: <${t}%)`)
    }
  }

  if (isEnabled(config, 'greenFlags', 'savings')) {
    const t = threshold(config, 'greenFlags', 'savings', 20)
    if (metrics.savingsRate > t) {
      greenFlags.push(`Consistent savings surplus (savings rate: ${metrics.savingsRate}%, threshold: >${t}%)`)
    }
  }

  if (isEnabled(config, 'greenFlags', 'cibil_green')) {
    const t = threshold(config, 'greenFlags', 'cibil_green', 750)
    if (cibilScore !== null && cibilScore > t) {
      greenFlags.push(`Excellent CIBIL score (${cibilScore}, threshold: >${t})`)
    }
  }

  // Overall risk band
  let overallRiskBand: RiskAssessment['overallRiskBand']
  if (metrics.riskScore <= config.riskBands.lowMax) overallRiskBand = 'Low Risk'
  else if (metrics.riskScore <= config.riskBands.mediumMax) overallRiskBand = 'Medium Risk'
  else overallRiskBand = 'High Risk'

  return { redFlags, orangeFlags, greenFlags, overallRiskBand }
}

export function generateRecommendation(
  metrics: FinancialMetrics,
  riskAssessment: RiskAssessment,
  cibilScore: number | null,
  config: RiskConfig
): { decision: RecommendationType; justification: string } {
  const { riskScore } = metrics
  const { redFlags, overallRiskBand } = riskAssessment
  const t = config.recommendationThresholds

  if (riskScore <= t.approveMax && redFlags.length <= t.approveMaxRedFlags) {
    return {
      decision: 'Approve',
      justification: `Strong financial profile with a risk score of ${riskScore} (${overallRiskBand}). No red flags detected. Stable income, healthy savings rate, and manageable obligations.`,
    }
  }

  if (riskScore <= t.conditionalMax && redFlags.length <= t.conditionalMaxRedFlags) {
    return {
      decision: 'Approve with lower limit',
      justification: `Moderate financial profile with risk score of ${riskScore} (${overallRiskBand}). ${redFlags.length === 1 ? `Minor concern: ${redFlags[0]}. ` : ''}Recommend approval with conservative limits and periodic review.`,
    }
  }

  if (riskScore <= t.referMax) {
    return {
      decision: 'Refer to human checker',
      justification: `Borderline risk profile with score of ${riskScore} (${overallRiskBand}). ${redFlags.length} red flag(s) identified. ${cibilScore ? `CIBIL: ${cibilScore}. ` : ''}Manual review recommended to evaluate nuanced financial behavior.`,
    }
  }

  return {
    decision: 'Reject',
    justification: `High-risk profile with score of ${riskScore} (${overallRiskBand}). ${redFlags.length} significant red flag(s): ${redFlags.slice(0, 3).join('; ')}. Financial indicators suggest elevated credit risk.`,
  }
}

export function generateBehavioralAnalysis(
  transactions: Transaction[],
  metrics: FinancialMetrics,
  riskAssessment: RiskAssessment
): string {
  const parts: string[] = []

  if (metrics.incomeStabilityScore >= 80) {
    parts.push('The applicant demonstrates highly consistent income patterns, indicating stable employment or reliable business revenue.')
  } else if (metrics.incomeStabilityScore >= 60) {
    parts.push('Income shows moderate variability across the statement period, which may indicate variable compensation or seasonal business cycles.')
  } else {
    parts.push('Income patterns are irregular and inconsistent, raising concerns about employment stability or income reliability.')
  }

  const discretionaryRatio = metrics.avgMonthlyIncome > 0
    ? (metrics.avgMonthlyDiscretionaryExpenses / metrics.avgMonthlyIncome) * 100
    : 0
  if (discretionaryRatio < 20) {
    parts.push('Spending behavior is conservative with low discretionary expenditure, suggesting financial discipline.')
  } else if (discretionaryRatio < 40) {
    parts.push('Discretionary spending is moderate and within acceptable ranges for the income level.')
  } else {
    parts.push('Discretionary spending is disproportionately high relative to income, potentially impacting repayment capacity.')
  }

  const penalties = transactions.filter(t =>
    ['cheque_bounce', 'penalty_charge', 'minimum_balance_charge', 'late_payment_fee'].includes(t.category)
  ).length

  if (penalties === 0) {
    parts.push('No penalties, bounces, or late fees observed — indicative of good financial discipline and account management.')
  } else if (penalties <= 2) {
    parts.push(`Minor financial discipline concerns with ${penalties} penalty/bounce event(s) in the period.`)
  } else {
    parts.push(`Significant financial management issues evident with ${penalties} penalty/bounce events, suggesting potential cash flow strain.`)
  }

  if (metrics.savingsRate > 30) {
    parts.push(`Strong savings discipline with a ${metrics.savingsRate}% savings rate.`)
  } else if (metrics.savingsRate > 10) {
    parts.push(`Adequate savings behavior with a ${metrics.savingsRate}% savings rate.`)
  } else {
    parts.push(`Minimal savings capacity (${metrics.savingsRate}%), leaving little buffer for unexpected expenses or EMI obligations.`)
  }

  if (riskAssessment.greenFlags.length > riskAssessment.redFlags.length) {
    parts.push('Overall, positive financial signals outweigh concerns.')
  } else if (riskAssessment.redFlags.length > riskAssessment.greenFlags.length) {
    parts.push('Overall, risk indicators outweigh positive signals — heightened caution is recommended.')
  }

  return parts.join(' ')
}

function getMonthlyIncomes(transactions: Transaction[]): number[] {
  const incomeCategories = ['salary', 'business_income', 'rental_income', 'interest_income', 'freelance_income']
  const monthMap = new Map<string, number>()

  for (const t of transactions) {
    if (incomeCategories.includes(t.category) && t.type === 'credit') {
      const key = getMonthKey(t.date)
      monthMap.set(key, (monthMap.get(key) ?? 0) + Math.abs(t.amount))
    }
  }

  return Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => v)
}

function getMonthKey(dateStr: string): string {
  const d = new Date(dateStr)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}
