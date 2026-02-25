import type { RiskConfig } from '@/types'

export const DEFAULT_RISK_CONFIG: RiskConfig = {
  redFlags: [
    { id: 'gambling', label: 'Frequent gambling/betting transactions', enabled: true, threshold: 3, category: 'gambling_betting' },
    { id: 'crypto', label: 'Crypto speculation-heavy activity', enabled: true, threshold: 3, category: 'crypto' },
    { id: 'cheque_bounce', label: 'Multiple cheque bounces', enabled: true, threshold: 2, category: 'cheque_bounce' },
    { id: 'penalties', label: 'Frequent penalty charges', enabled: true, threshold: 3, category: ['penalty_charge', 'minimum_balance_charge', 'late_payment_fee'] },
    { id: 'income_stability', label: 'Irregular income pattern (stability score below threshold)', enabled: true, threshold: 50 },
    { id: 'cash_deposits', label: 'Cash-heavy unexplained deposits (count threshold)', enabled: true, threshold: 3, category: 'cash_deposit' },
    { id: 'bnpl', label: 'High BNPL usage', enabled: true, threshold: 5, category: 'bnpl' },
    { id: 'debt_ratio', label: 'Debt-to-income ratio exceeds threshold (%)', enabled: true, threshold: 50 },
    { id: 'overdraft', label: 'Overdraft dependency', enabled: true, threshold: 2, category: 'overdraft' },
    { id: 'cibil_red', label: 'CIBIL score below threshold', enabled: true, threshold: 650 },
  ],

  orangeFlags: [
    { id: 'income_variability', label: 'Moderate income variability (stability below threshold)', enabled: true, threshold: 70 },
    { id: 'discretionary_spending', label: 'High discretionary spending (% of income)', enabled: true, threshold: 40 },
    { id: 'multiple_emis', label: 'Multiple existing EMI obligations (distinct count)', enabled: true, threshold: 3 },
    { id: 'occasional_penalties', label: 'Occasional late payments (min count)', enabled: true, threshold: 1 },
    { id: 'cibil_orange', label: 'CIBIL score in moderate range (below threshold)', enabled: true, threshold: 700 },
    { id: 'large_transfers', label: 'Large transfers from individuals (% of income)', enabled: true, threshold: 30 },
    { id: 'atm_withdrawals', label: 'High ATM withdrawal frequency', enabled: true, threshold: 10, category: 'atm_withdrawal' },
  ],

  greenFlags: [
    { id: 'stable_salary', label: 'Stable salary credits (min count & stability above)', enabled: true, threshold: 80 },
    { id: 'income_trend', label: 'Increasing income trend (stability above)', enabled: true, threshold: 70 },
    { id: 'sip', label: 'Regular SIP investments (min count)', enabled: true, threshold: 3, category: 'sip_investment' },
    { id: 'insurance', label: 'Insurance coverage maintained (min count)', enabled: true, threshold: 1, category: 'insurance_premium' },
    { id: 'low_emi', label: 'Low EMI burden (% of income below)', enabled: true, threshold: 30 },
    { id: 'savings', label: 'Consistent savings surplus (savings rate above %)', enabled: true, threshold: 20 },
    { id: 'cibil_green', label: 'Excellent CIBIL score (above threshold)', enabled: true, threshold: 750 },
  ],

  riskBands: {
    lowMax: 30,
    mediumMax: 60,
  },

  scoringWeights: {
    incomeStability: 30,
    expenseBehavior: 30,
    existingLiabilities: 20,
    cibilScore: 10,
    behavioralRedFlags: 10,
  },

  recommendationThresholds: {
    approveMax: 25,
    approveMaxRedFlags: 0,
    conditionalMax: 40,
    conditionalMaxRedFlags: 1,
    referMax: 60,
  },
}
