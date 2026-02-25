import { create } from 'zustand'
import type {
  Transaction,
  TransactionCategory,
  FinancialMetrics,
  RiskAssessment,
  UnderwritingReport,
  ApplicationInput,
  AppStatus,
  AppView,
  LoanType,
  RiskConfig,
} from '@/types'
import { extractTransactions } from '@/services/gemini'
import { calculateMetrics, generateCategorySummary, suggestCreditLimit } from '@/utils/financialCalculator'
import { assessRisk, generateRecommendation, generateBehavioralAnalysis } from '@/utils/riskEngine'
import { DEFAULT_RISK_CONFIG } from '@/utils/defaultRiskConfig'

const RISK_CONFIG_KEY = 'autochecker_risk_config'

function loadRiskConfig(): RiskConfig {
  try {
    const saved = localStorage.getItem(RISK_CONFIG_KEY)
    if (saved) return JSON.parse(saved) as RiskConfig
  } catch { /* use default */ }
  return structuredClone(DEFAULT_RISK_CONFIG)
}

function saveRiskConfig(config: RiskConfig) {
  localStorage.setItem(RISK_CONFIG_KEY, JSON.stringify(config))
}

interface AppState {
  view: AppView
  input: ApplicationInput
  status: AppStatus
  statusMessage: string
  transactions: Transaction[]
  metrics: FinancialMetrics | null
  riskAssessment: RiskAssessment | null
  report: UnderwritingReport | null
  error: string | null
  riskConfig: RiskConfig

  setView: (view: AppView) => void
  setStatementFile: (file: File | null) => void
  setCibilScore: (score: number | null) => void
  setLoanType: (type: LoanType) => void
  setLoanAmount: (amount: number | null) => void
  setExistingEmi: (emi: number | null) => void

  /** Phase 1: Extract + classify via Gemini, then pause for user review */
  extractStatement: () => Promise<void>
  /** Update a single transaction's category during review */
  updateTransactionCategory: (index: number, category: TransactionCategory) => void
  /** Phase 2: Run programmatic analysis on (possibly edited) transactions */
  confirmAndAnalyze: () => void

  reset: () => void
  updateRiskConfig: (config: RiskConfig) => void
  resetRiskConfig: () => void
}

const initialInput: ApplicationInput = {
  statementFile: null,
  cibilScore: null,
  loanType: 'personal_loan',
  loanAmountRequested: null,
  existingEmi: null,
}

export const useStore = create<AppState>((set, get) => ({
  view: 'dashboard',
  input: { ...initialInput },
  status: 'idle',
  statusMessage: '',
  transactions: [],
  metrics: null,
  riskAssessment: null,
  report: null,
  error: null,
  riskConfig: loadRiskConfig(),

  setView: (view) => set({ view }),

  setStatementFile: (file) =>
    set((state) => ({ input: { ...state.input, statementFile: file } })),

  setCibilScore: (score) =>
    set((state) => ({ input: { ...state.input, cibilScore: score } })),

  setLoanType: (type) =>
    set((state) => ({ input: { ...state.input, loanType: type } })),

  setLoanAmount: (amount) =>
    set((state) => ({ input: { ...state.input, loanAmountRequested: amount } })),

  setExistingEmi: (emi) =>
    set((state) => ({ input: { ...state.input, existingEmi: emi } })),

  extractStatement: async () => {
    const { input } = get()
    if (!input.statementFile) {
      set({ error: 'Please upload a bank statement file.', status: 'error' })
      return
    }

    try {
      set({ status: 'uploading', statusMessage: 'Reading bank statement...', error: null, report: null, metrics: null, riskAssessment: null })
      set({ status: 'processing', statusMessage: 'Extracting & classifying transactions via AI...' })

      const transactions = await extractTransactions(input.statementFile)

      if (transactions.length === 0) {
        throw new Error('No transactions could be extracted from the uploaded file. Please verify the file.')
      }

      set({
        transactions,
        status: 'review',
        statusMessage: 'Review the AI-classified transactions below. Correct any categories, then confirm to run analysis.',
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred.'
      set({ error: message, status: 'error', statusMessage: '' })
    }
  },

  updateTransactionCategory: (index, category) => {
    set((state) => {
      const updated = [...state.transactions]
      const txn = updated[index]
      if (txn) {
        updated[index] = { ...txn, category }
      }
      return { transactions: updated }
    })
  },

  confirmAndAnalyze: () => {
    const { transactions, input, riskConfig } = get()

    set({ status: 'analyzing', statusMessage: 'Running programmatic risk analysis...' })

    const metrics = calculateMetrics(transactions, input.cibilScore, input.existingEmi)
    const riskAssessment = assessRisk(transactions, metrics, input.cibilScore, riskConfig)
    const categorySummary = generateCategorySummary(transactions)
    const recommendation = generateRecommendation(metrics, riskAssessment, input.cibilScore, riskConfig)
    const behavioralAnalysis = generateBehavioralAnalysis(transactions, metrics, riskAssessment)
    const suggested = suggestCreditLimit(metrics, input.loanAmountRequested, input.loanType)

    const report: UnderwritingReport = {
      applicantOverview: {
        avgMonthlyIncome: metrics.avgMonthlyIncome,
        netSurplus: metrics.netMonthlySurplus,
        cibilScore: input.cibilScore,
        foir: metrics.foir,
        riskScore: metrics.riskScore,
      },
      transactionSummary: categorySummary,
      redFlags: riskAssessment.redFlags,
      positiveSignals: riskAssessment.greenFlags,
      behavioralAnalysis,
      recommendation,
      suggestedLimit: suggested,
    }

    set({ metrics, riskAssessment, report, status: 'complete', statusMessage: 'Analysis complete!' })
  },

  reset: () =>
    set({
      input: { ...initialInput },
      status: 'idle',
      statusMessage: '',
      transactions: [],
      metrics: null,
      riskAssessment: null,
      report: null,
      error: null,
    }),

  updateRiskConfig: (config) => {
    saveRiskConfig(config)
    set({ riskConfig: config })
  },

  resetRiskConfig: () => {
    const defaults = structuredClone(DEFAULT_RISK_CONFIG)
    saveRiskConfig(defaults)
    set({ riskConfig: defaults })
  },
}))
