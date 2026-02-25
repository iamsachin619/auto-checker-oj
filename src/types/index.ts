export type TransactionCategory =
  | 'salary'
  | 'business_income'
  | 'rental_income'
  | 'interest_income'
  | 'freelance_income'
  | 'cash_deposit'
  | 'transfer_in'
  | 'sip_investment'
  | 'mutual_fund'
  | 'stock_trading'
  | 'loan_disbursal'
  | 'emi_payment'
  | 'credit_card_payment'
  | 'bnpl'
  | 'overdraft'
  | 'utility_bill'
  | 'rent_payment'
  | 'grocery'
  | 'fuel'
  | 'travel'
  | 'dining_entertainment'
  | 'insurance_premium'
  | 'ecommerce'
  | 'luxury'
  | 'gambling_betting'
  | 'crypto'
  | 'atm_withdrawal'
  | 'cheque_bounce'
  | 'penalty_charge'
  | 'minimum_balance_charge'
  | 'late_payment_fee'
  | 'other'

export type RiskLabel = 'RED' | 'ORANGE' | 'GREEN'

export type RecommendationType =
  | 'Approve'
  | 'Approve with lower limit'
  | 'Refer to human checker'
  | 'Reject'

export interface Transaction {
  date: string
  description: string
  amount: number
  type: 'credit' | 'debit'
  balance: number
  category: TransactionCategory
}

export interface CategorySummary {
  category: string
  monthlyAvg: number
  riskLabel: RiskLabel
  observation: string
}

export interface FinancialMetrics {
  avgMonthlyIncome: number
  avgMonthlyFixedExpenses: number
  avgMonthlyDiscretionaryExpenses: number
  netMonthlySurplus: number
  emiToIncomeRatio: number
  foir: number
  debtToIncomeRatio: number
  savingsRate: number
  incomeStabilityScore: number
  spendingVolatilityScore: number
  riskScore: number
}

export interface RiskAssessment {
  redFlags: string[]
  orangeFlags: string[]
  greenFlags: string[]
  overallRiskBand: 'Low Risk' | 'Medium Risk' | 'High Risk'
}

export interface UnderwritingReport {
  applicantOverview: {
    avgMonthlyIncome: number
    netSurplus: number
    cibilScore: number | null
    foir: number
    riskScore: number
  }
  transactionSummary: CategorySummary[]
  redFlags: string[]
  positiveSignals: string[]
  behavioralAnalysis: string
  recommendation: {
    decision: RecommendationType
    justification: string
  }
  suggestedLimit: {
    amount: number
    reasoning: string
  }
}

export type LoanType =
  | 'personal_loan'
  | 'home_loan'
  | 'car_loan'
  | 'credit_card'
  | 'business_loan'

export interface ApplicationInput {
  pdfFile: File | null
  cibilScore: number | null
  loanType: LoanType
  loanAmountRequested: number | null
  existingEmi: number | null
}

export type AppStatus = 'idle' | 'uploading' | 'processing' | 'analyzing' | 'complete' | 'error'
