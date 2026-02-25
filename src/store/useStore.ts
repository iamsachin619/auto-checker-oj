import { create } from 'zustand'
import type {
  Transaction,
  FinancialMetrics,
  RiskAssessment,
  UnderwritingReport,
  ApplicationInput,
  AppStatus,
  LoanType,
} from '@/types'
import { extractTransactions } from '@/services/gemini'
import { calculateMetrics, generateCategorySummary, suggestCreditLimit } from '@/utils/financialCalculator'
import { assessRisk, generateRecommendation, generateBehavioralAnalysis } from '@/utils/riskEngine'

interface AppState {
  input: ApplicationInput
  status: AppStatus
  statusMessage: string
  transactions: Transaction[]
  metrics: FinancialMetrics | null
  riskAssessment: RiskAssessment | null
  report: UnderwritingReport | null
  error: string | null

  setPdfFile: (file: File | null) => void
  setCibilScore: (score: number | null) => void
  setLoanType: (type: LoanType) => void
  setLoanAmount: (amount: number | null) => void
  setExistingEmi: (emi: number | null) => void
  processStatement: () => Promise<void>
  reset: () => void
}

const initialInput: ApplicationInput = {
  pdfFile: null,
  cibilScore: null,
  loanType: 'personal_loan',
  loanAmountRequested: null,
  existingEmi: null,
}

export const useStore = create<AppState>((set, get) => ({
  input: { ...initialInput },
  status: 'idle',
  statusMessage: '',
  transactions: [],
  metrics: null,
  riskAssessment: null,
  report: null,
  error: null,

  setPdfFile: (file) =>
    set((state) => ({ input: { ...state.input, pdfFile: file } })),

  setCibilScore: (score) =>
    set((state) => ({ input: { ...state.input, cibilScore: score } })),

  setLoanType: (type) =>
    set((state) => ({ input: { ...state.input, loanType: type } })),

  setLoanAmount: (amount) =>
    set((state) => ({ input: { ...state.input, loanAmountRequested: amount } })),

  setExistingEmi: (emi) =>
    set((state) => ({ input: { ...state.input, existingEmi: emi } })),

  processStatement: async () => {
    const { input } = get()
    if (!input.pdfFile) {
      set({ error: 'Please upload a bank statement PDF.', status: 'error' })
      return
    }

    try {
      set({ status: 'uploading', statusMessage: 'Reading bank statement...', error: null })

      set({ status: 'processing', statusMessage: 'Extracting transactions via AI...' })
      const transactions = await extractTransactions(input.pdfFile)

      if (transactions.length === 0) {
        throw new Error('No transactions could be extracted from the uploaded PDF. Please verify the file.')
      }

      set({ transactions, status: 'analyzing', statusMessage: 'Calculating financial metrics...' })

      const metrics = calculateMetrics(transactions, input.cibilScore, input.existingEmi)
      set({ metrics })

      const riskAssessment = assessRisk(transactions, metrics, input.cibilScore)
      set({ riskAssessment })

      const categorySummary = generateCategorySummary(transactions)
      const recommendation = generateRecommendation(metrics, riskAssessment, input.cibilScore)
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

      set({ report, status: 'complete', statusMessage: 'Analysis complete!' })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred.'
      set({ error: message, status: 'error', statusMessage: '' })
    }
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
}))
