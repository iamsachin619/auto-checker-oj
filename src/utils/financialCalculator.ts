import type { Transaction, FinancialMetrics, CategorySummary, RiskLabel } from '@/types'

const INCOME_CATEGORIES = [
  'salary', 'business_income', 'rental_income', 'interest_income', 'freelance_income',
]

const FIXED_EXPENSE_CATEGORIES = [
  'emi_payment', 'rent_payment', 'utility_bill', 'insurance_premium',
  'credit_card_payment', 'loan_disbursal',
]

const DISCRETIONARY_CATEGORIES = [
  'ecommerce', 'luxury', 'dining_entertainment', 'travel', 'gambling_betting', 'crypto',
]

const LIABILITY_CATEGORIES = [
  'emi_payment', 'credit_card_payment', 'bnpl', 'overdraft', 'loan_disbursal',
]

function getMonthKey(dateStr: string): string {
  const d = new Date(dateStr)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function getUniqueMonths(transactions: Transaction[]): string[] {
  const months = new Set(transactions.map(t => getMonthKey(t.date)))
  return Array.from(months).sort()
}

function sumByFilter(transactions: Transaction[], categories: string[], type?: 'credit' | 'debit'): number {
  return transactions
    .filter(t => categories.includes(t.category) && (!type || t.type === type))
    .reduce((sum, t) => sum + Math.abs(t.amount), 0)
}

function standardDeviation(values: number[]): number {
  if (values.length <= 1) return 0
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length
  return Math.sqrt(variance)
}

function coefficientOfVariation(values: number[]): number {
  if (values.length === 0) return 0
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  if (mean === 0) return 0
  return (standardDeviation(values) / mean) * 100
}

export function calculateMetrics(
  transactions: Transaction[],
  cibilScore: number | null,
  existingEmi: number | null
): FinancialMetrics {
  const months = getUniqueMonths(transactions)
  const numMonths = Math.max(months.length, 1)

  const totalIncome = sumByFilter(transactions, INCOME_CATEGORIES, 'credit')
  const totalFixedExpenses = sumByFilter(transactions, FIXED_EXPENSE_CATEGORIES, 'debit')
  const totalDiscretionary = sumByFilter(transactions, DISCRETIONARY_CATEGORIES, 'debit')
  const totalLiabilities = sumByFilter(transactions, LIABILITY_CATEGORIES, 'debit')

  const avgMonthlyIncome = totalIncome / numMonths
  const avgMonthlyFixedExpenses = totalFixedExpenses / numMonths
  const avgMonthlyDiscretionaryExpenses = totalDiscretionary / numMonths
  const netMonthlySurplus = avgMonthlyIncome - avgMonthlyFixedExpenses - avgMonthlyDiscretionaryExpenses

  const totalEmi = (existingEmi ?? 0) + sumByFilter(transactions, ['emi_payment'], 'debit') / numMonths
  const emiToIncomeRatio = avgMonthlyIncome > 0 ? (totalEmi / avgMonthlyIncome) * 100 : 0

  const totalObligations = totalLiabilities / numMonths + (existingEmi ?? 0)
  const foir = avgMonthlyIncome > 0 ? (totalObligations / avgMonthlyIncome) * 100 : 0
  const debtToIncomeRatio = foir

  const totalExpenses = avgMonthlyFixedExpenses + avgMonthlyDiscretionaryExpenses
  const savingsRate = avgMonthlyIncome > 0
    ? ((avgMonthlyIncome - totalExpenses) / avgMonthlyIncome) * 100
    : 0

  const monthlyIncomes = months.map(month =>
    transactions
      .filter(t => getMonthKey(t.date) === month && INCOME_CATEGORIES.includes(t.category) && t.type === 'credit')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0)
  )
  const incomeCV = coefficientOfVariation(monthlyIncomes)
  const incomeStabilityScore = Math.max(0, Math.min(100, 100 - incomeCV))

  const monthlyExpenses = months.map(month =>
    transactions
      .filter(t => getMonthKey(t.date) === month && t.type === 'debit')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0)
  )
  const spendingVolatilityScore = Math.min(100, coefficientOfVariation(monthlyExpenses))

  const riskScore = computeRiskScore(
    incomeStabilityScore,
    avgMonthlyDiscretionaryExpenses / Math.max(avgMonthlyIncome, 1),
    foir,
    cibilScore,
    transactions
  )

  return {
    avgMonthlyIncome: Math.round(avgMonthlyIncome),
    avgMonthlyFixedExpenses: Math.round(avgMonthlyFixedExpenses),
    avgMonthlyDiscretionaryExpenses: Math.round(avgMonthlyDiscretionaryExpenses),
    netMonthlySurplus: Math.round(netMonthlySurplus),
    emiToIncomeRatio: Math.round(emiToIncomeRatio * 10) / 10,
    foir: Math.round(foir * 10) / 10,
    debtToIncomeRatio: Math.round(debtToIncomeRatio * 10) / 10,
    savingsRate: Math.round(savingsRate * 10) / 10,
    incomeStabilityScore: Math.round(incomeStabilityScore * 10) / 10,
    spendingVolatilityScore: Math.round(spendingVolatilityScore * 10) / 10,
    riskScore: Math.round(riskScore),
  }
}

function computeRiskScore(
  incomeStability: number,
  discretionaryRatio: number,
  foir: number,
  cibilScore: number | null,
  transactions: Transaction[]
): number {
  // Income stability: 30% (lower stability = higher risk)
  const incomeComponent = (100 - incomeStability) * 0.30

  // Expense behavior: 30% (higher discretionary ratio = higher risk)
  const expenseComponent = Math.min(100, discretionaryRatio * 100 * 1.5) * 0.30

  // Existing liabilities: 20% (higher FOIR = higher risk)
  const liabilityComponent = Math.min(100, foir * 1.2) * 0.20

  // CIBIL score: 10% (lower score = higher risk)
  let cibilComponent = 50 * 0.10
  if (cibilScore !== null) {
    cibilComponent = Math.max(0, Math.min(100, ((900 - cibilScore) / 300) * 100)) * 0.10
  }

  // Behavioral red flags: 10%
  const redFlagCategories = ['gambling_betting', 'crypto', 'cheque_bounce', 'penalty_charge', 'late_payment_fee']
  const redFlagCount = transactions.filter(t => redFlagCategories.includes(t.category)).length
  const behaviorComponent = Math.min(100, redFlagCount * 15) * 0.10

  return Math.min(100, incomeComponent + expenseComponent + liabilityComponent + cibilComponent + behaviorComponent)
}

export function generateCategorySummary(transactions: Transaction[]): CategorySummary[] {
  const months = getUniqueMonths(transactions)
  const numMonths = Math.max(months.length, 1)

  const categoryGroups: Record<string, { label: string; categories: string[]; type?: 'credit' | 'debit' }> = {
    'Salary Income': { label: 'Salary Income', categories: ['salary'], type: 'credit' },
    'Business Income': { label: 'Business Income', categories: ['business_income', 'freelance_income'], type: 'credit' },
    'Other Income': { label: 'Other Income', categories: ['rental_income', 'interest_income'], type: 'credit' },
    'EMI Payments': { label: 'EMI Payments', categories: ['emi_payment'], type: 'debit' },
    'Credit Card Payments': { label: 'Credit Card Payments', categories: ['credit_card_payment'], type: 'debit' },
    'BNPL Usage': { label: 'BNPL Usage', categories: ['bnpl'], type: 'debit' },
    'Investments (SIP/MF)': { label: 'Investments (SIP/MF)', categories: ['sip_investment', 'mutual_fund', 'stock_trading'], type: 'debit' },
    'Rent': { label: 'Rent', categories: ['rent_payment'], type: 'debit' },
    'Utilities': { label: 'Utilities', categories: ['utility_bill'], type: 'debit' },
    'Insurance': { label: 'Insurance', categories: ['insurance_premium'], type: 'debit' },
    'Grocery & Fuel': { label: 'Grocery & Fuel', categories: ['grocery', 'fuel'], type: 'debit' },
    'Dining & Entertainment': { label: 'Dining & Entertainment', categories: ['dining_entertainment'], type: 'debit' },
    'E-commerce & Luxury': { label: 'E-commerce & Luxury', categories: ['ecommerce', 'luxury'], type: 'debit' },
    'Travel': { label: 'Travel', categories: ['travel'], type: 'debit' },
    'Gambling & Betting': { label: 'Gambling & Betting', categories: ['gambling_betting'], type: 'debit' },
    'Crypto': { label: 'Crypto', categories: ['crypto'], type: 'debit' },
    'ATM Withdrawals': { label: 'ATM Withdrawals', categories: ['atm_withdrawal'], type: 'debit' },
    'Penalties & Bounces': { label: 'Penalties & Bounces', categories: ['cheque_bounce', 'penalty_charge', 'minimum_balance_charge', 'late_payment_fee'], type: 'debit' },
    'Cash Deposits': { label: 'Cash Deposits', categories: ['cash_deposit'], type: 'credit' },
    'Transfers In': { label: 'Transfers In', categories: ['transfer_in'], type: 'credit' },
  }

  const summaries: CategorySummary[] = []

  for (const [key, group] of Object.entries(categoryGroups)) {
    const total = sumByFilter(transactions, group.categories, group.type)
    const monthlyAvg = Math.round(total / numMonths)

    if (monthlyAvg === 0) continue

    const riskLabel = getCategoryRiskLabel(key, monthlyAvg, transactions)
    const observation = getCategoryObservation(key, monthlyAvg, transactions)

    summaries.push({
      category: group.label,
      monthlyAvg,
      riskLabel,
      observation,
    })
  }

  return summaries.sort((a, b) => b.monthlyAvg - a.monthlyAvg)
}

function getCategoryRiskLabel(category: string, _monthlyAvg: number, transactions: Transaction[]): RiskLabel {
  const redCategories = ['Gambling & Betting', 'Crypto', 'Penalties & Bounces']
  if (redCategories.includes(category)) {
    const count = transactions.filter(t =>
      ['gambling_betting', 'crypto', 'cheque_bounce', 'penalty_charge', 'late_payment_fee'].includes(t.category)
    ).length
    return count > 2 ? 'RED' : count > 0 ? 'ORANGE' : 'GREEN'
  }

  const orangeCategories = ['E-commerce & Luxury', 'ATM Withdrawals', 'BNPL Usage']
  if (orangeCategories.includes(category)) return 'ORANGE'

  const greenCategories = ['Salary Income', 'Investments (SIP/MF)', 'Insurance']
  if (greenCategories.includes(category)) return 'GREEN'

  return 'GREEN'
}

function getCategoryObservation(category: string, monthlyAvg: number, _transactions: Transaction[]): string {
  const observations: Record<string, string> = {
    'Salary Income': monthlyAvg > 0 ? 'Regular salary credits detected' : 'No salary income detected',
    'Business Income': 'Business/freelance income present',
    'Other Income': 'Additional income streams detected',
    'EMI Payments': `Monthly EMI obligations of ₹${monthlyAvg.toLocaleString('en-IN')}`,
    'Credit Card Payments': 'Credit card payments being serviced',
    'BNPL Usage': 'Buy-now-pay-later usage detected',
    'Investments (SIP/MF)': 'Active investment behavior — positive signal',
    'Rent': 'Regular rent payments',
    'Utilities': 'Consistent utility bill payments',
    'Insurance': 'Insurance coverage maintained — positive signal',
    'Grocery & Fuel': 'Regular essential spending',
    'Dining & Entertainment': 'Discretionary dining/entertainment expenses',
    'E-commerce & Luxury': 'High discretionary online/luxury spending',
    'Travel': 'Travel-related expenses detected',
    'Gambling & Betting': 'HIGH RISK: Gambling/betting transactions detected',
    'Crypto': 'Cryptocurrency trading activity detected',
    'ATM Withdrawals': 'Frequent cash withdrawals',
    'Penalties & Bounces': 'Penalty charges / bounced cheques detected',
    'Cash Deposits': 'Cash deposits — source verification recommended',
    'Transfers In': 'Incoming transfers from individuals',
  }
  return observations[category] ?? 'Activity detected'
}

export function suggestCreditLimit(
  metrics: FinancialMetrics,
  loanAmountRequested: number | null,
  loanType: string
): { amount: number; reasoning: string } {
  const { netMonthlySurplus, riskScore, foir } = metrics

  const maxAffordableEmi = netMonthlySurplus * 0.5
  let multiplier = 36

  switch (loanType) {
    case 'home_loan': multiplier = 180; break
    case 'car_loan': multiplier = 60; break
    case 'personal_loan': multiplier = 36; break
    case 'business_loan': multiplier = 48; break
    case 'credit_card': multiplier = 1; break
  }

  let suggestedAmount: number
  if (loanType === 'credit_card') {
    suggestedAmount = Math.round(netMonthlySurplus * 3)
  } else {
    suggestedAmount = Math.round(maxAffordableEmi * multiplier)
  }

  if (riskScore > 60) suggestedAmount = Math.round(suggestedAmount * 0.5)
  else if (riskScore > 30) suggestedAmount = Math.round(suggestedAmount * 0.75)

  if (loanAmountRequested && suggestedAmount > loanAmountRequested) {
    suggestedAmount = loanAmountRequested
  }

  suggestedAmount = Math.max(0, suggestedAmount)

  const reasoning = loanType === 'credit_card'
    ? `Based on net monthly surplus of ₹${netMonthlySurplus.toLocaleString('en-IN')}, risk score of ${riskScore}, and FOIR of ${foir}%. Credit limit set at ~3x monthly surplus adjusted for risk.`
    : `Based on net monthly surplus of ₹${netMonthlySurplus.toLocaleString('en-IN')}, affordable EMI of ₹${maxAffordableEmi.toLocaleString('en-IN')}, risk score of ${riskScore}, and FOIR of ${foir}%. Loan tenure assumed: ${multiplier} months.`

  return { amount: suggestedAmount, reasoning }
}
