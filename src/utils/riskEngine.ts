import type { Transaction, FinancialMetrics, RiskAssessment, RecommendationType } from '@/types'

export function assessRisk(
  transactions: Transaction[],
  metrics: FinancialMetrics,
  cibilScore: number | null
): RiskAssessment {
  const redFlags: string[] = []
  const orangeFlags: string[] = []
  const greenFlags: string[] = []

  // --- RED FLAG CHECKS ---
  const gamblingTxns = transactions.filter(t => t.category === 'gambling_betting')
  if (gamblingTxns.length >= 3) {
    redFlags.push(`Frequent gambling/betting transactions detected (${gamblingTxns.length} transactions)`)
  }

  const cryptoTxns = transactions.filter(t => t.category === 'crypto')
  if (cryptoTxns.length >= 3) {
    redFlags.push(`Heavy crypto speculation activity (${cryptoTxns.length} transactions)`)
  }

  const bounceTxns = transactions.filter(t => t.category === 'cheque_bounce')
  if (bounceTxns.length >= 2) {
    redFlags.push(`Multiple cheque bounces detected (${bounceTxns.length} instances)`)
  }

  const penaltyTxns = transactions.filter(t =>
    ['penalty_charge', 'minimum_balance_charge', 'late_payment_fee'].includes(t.category)
  )
  if (penaltyTxns.length >= 3) {
    redFlags.push(`Frequent penalty charges (${penaltyTxns.length} charges)`)
  }

  if (metrics.incomeStabilityScore < 50) {
    redFlags.push(`Irregular income pattern (stability score: ${metrics.incomeStabilityScore}%)`)
  }

  const cashDeposits = transactions.filter(t => t.category === 'cash_deposit')
  const totalCashDeposit = cashDeposits.reduce((s, t) => s + Math.abs(t.amount), 0)
  if (totalCashDeposit > metrics.avgMonthlyIncome * 0.5 && cashDeposits.length > 3) {
    redFlags.push('Cash-heavy unexplained deposits detected — source verification needed')
  }

  const bnplTxns = transactions.filter(t => t.category === 'bnpl')
  if (bnplTxns.length >= 5) {
    redFlags.push(`High BNPL usage (${bnplTxns.length} transactions)`)
  }

  if (metrics.debtToIncomeRatio > 50) {
    redFlags.push(`Debt-to-income ratio exceeds 50% (current: ${metrics.debtToIncomeRatio}%)`)
  }

  const overdraftTxns = transactions.filter(t => t.category === 'overdraft')
  if (overdraftTxns.length >= 2) {
    redFlags.push(`Overdraft dependency detected (${overdraftTxns.length} instances)`)
  }

  if (cibilScore !== null && cibilScore < 650) {
    redFlags.push(`CIBIL score below threshold (${cibilScore})`)
  }

  // --- ORANGE FLAG CHECKS ---
  if (metrics.incomeStabilityScore >= 50 && metrics.incomeStabilityScore < 70) {
    orangeFlags.push(`Moderate income variability (stability score: ${metrics.incomeStabilityScore}%)`)
  }

  const discretionaryRatio = metrics.avgMonthlyIncome > 0
    ? (metrics.avgMonthlyDiscretionaryExpenses / metrics.avgMonthlyIncome) * 100
    : 0
  if (discretionaryRatio > 40) {
    orangeFlags.push(`High discretionary spending at ${Math.round(discretionaryRatio)}% of income`)
  }

  const emiTxns = transactions.filter(t => t.category === 'emi_payment')
  const uniqueEmis = new Set(emiTxns.map(t => t.description.toLowerCase().trim())).size
  if (uniqueEmis >= 3) {
    orangeFlags.push(`Multiple existing EMI obligations (${uniqueEmis} distinct EMIs)`)
  }

  if (penaltyTxns.length >= 1 && penaltyTxns.length < 3) {
    orangeFlags.push(`Occasional late payments / penalties (${penaltyTxns.length} instances)`)
  }

  if (cibilScore !== null && cibilScore >= 650 && cibilScore <= 700) {
    orangeFlags.push(`CIBIL score in moderate range (${cibilScore})`)
  }

  const transfersIn = transactions.filter(t => t.category === 'transfer_in')
  const totalTransfersIn = transfersIn.reduce((s, t) => s + Math.abs(t.amount), 0)
  if (totalTransfersIn > metrics.avgMonthlyIncome * 0.3) {
    orangeFlags.push('Large incoming transfers from individuals detected')
  }

  const atmTxns = transactions.filter(t => t.category === 'atm_withdrawal')
  if (atmTxns.length >= 10) {
    orangeFlags.push(`High frequency of ATM withdrawals (${atmTxns.length} transactions)`)
  }

  // --- GREEN FLAG CHECKS ---
  const salaryTxns = transactions.filter(t => t.category === 'salary')
  if (salaryTxns.length >= 3 && metrics.incomeStabilityScore >= 80) {
    greenFlags.push('Stable and consistent salary credits')
  }

  if (metrics.incomeStabilityScore >= 70) {
    const incomes = getMonthlyIncomes(transactions)
    if (incomes.length >= 2 && incomes[incomes.length - 1]! > incomes[0]!) {
      greenFlags.push('Increasing income trend observed')
    }
  }

  const sipTxns = transactions.filter(t => t.category === 'sip_investment')
  if (sipTxns.length >= 3) {
    greenFlags.push(`Regular SIP investments (${sipTxns.length} transactions)`)
  }

  const insuranceTxns = transactions.filter(t => t.category === 'insurance_premium')
  if (insuranceTxns.length >= 1) {
    greenFlags.push('Insurance coverage payments maintained')
  }

  if (metrics.emiToIncomeRatio < 30) {
    greenFlags.push(`Low EMI burden (${metrics.emiToIncomeRatio}% of income)`)
  }

  if (metrics.savingsRate > 20) {
    greenFlags.push(`Consistent savings surplus (savings rate: ${metrics.savingsRate}%)`)
  }

  if (cibilScore !== null && cibilScore > 750) {
    greenFlags.push(`Excellent CIBIL score (${cibilScore})`)
  }

  // Overall risk band
  let overallRiskBand: RiskAssessment['overallRiskBand']
  if (metrics.riskScore <= 30) overallRiskBand = 'Low Risk'
  else if (metrics.riskScore <= 60) overallRiskBand = 'Medium Risk'
  else overallRiskBand = 'High Risk'

  return { redFlags, orangeFlags, greenFlags, overallRiskBand }
}

export function generateRecommendation(
  metrics: FinancialMetrics,
  riskAssessment: RiskAssessment,
  cibilScore: number | null
): { decision: RecommendationType; justification: string } {
  const { riskScore } = metrics
  const { redFlags, overallRiskBand } = riskAssessment

  if (riskScore <= 25 && redFlags.length === 0) {
    return {
      decision: 'Approve',
      justification: `Strong financial profile with a risk score of ${riskScore} (${overallRiskBand}). No red flags detected. Stable income, healthy savings rate, and manageable obligations.`,
    }
  }

  if (riskScore <= 40 && redFlags.length <= 1) {
    return {
      decision: 'Approve with lower limit',
      justification: `Moderate financial profile with risk score of ${riskScore} (${overallRiskBand}). ${redFlags.length === 1 ? `Minor concern: ${redFlags[0]}. ` : ''}Recommend approval with conservative limits and periodic review.`,
    }
  }

  if (riskScore <= 60) {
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

  // Income consistency
  if (metrics.incomeStabilityScore >= 80) {
    parts.push('The applicant demonstrates highly consistent income patterns, indicating stable employment or reliable business revenue.')
  } else if (metrics.incomeStabilityScore >= 60) {
    parts.push('Income shows moderate variability across the statement period, which may indicate variable compensation or seasonal business cycles.')
  } else {
    parts.push('Income patterns are irregular and inconsistent, raising concerns about employment stability or income reliability.')
  }

  // Spending habits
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

  // Financial discipline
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

  // Savings behavior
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
