import { useCallback, useRef } from 'react'
import {
  Upload,
  FileText,
  CreditCard,
  IndianRupee,
  Loader2,
  AlertCircle,
  X,
  Shield,
} from 'lucide-react'
import { useStore } from '@/store/useStore'
import { isAcceptedFile, ACCEPTED_FILE_TYPES } from '@/services/gemini'
import type { LoanType } from '@/types'

const LOAN_TYPE_OPTIONS: { value: LoanType; label: string }[] = [
  { value: 'personal_loan', label: 'Personal Loan' },
  { value: 'home_loan', label: 'Home Loan' },
  { value: 'car_loan', label: 'Car Loan' },
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'business_loan', label: 'Business Loan' },
]

export function UploadPanel() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const {
    input, status, statusMessage, error,
    setStatementFile, setCibilScore, setLoanType, setLoanAmount, setExistingEmi,
    extractStatement,
  } = useStore()

  const isProcessing = status === 'uploading' || status === 'processing'

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const file = e.dataTransfer.files[0]
      if (file && isAcceptedFile(file)) setStatementFile(file)
    },
    [setStatementFile]
  )

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) setStatementFile(file)
    },
    [setStatementFile]
  )

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">Upload & Configure</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload a bank statement and provide applicant details.
        </p>
      </div>

      {/* File Upload Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => fileInputRef.current?.click()}
        className={`group relative cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition-all ${
          input.statementFile
            ? 'border-primary/40 bg-primary/5'
            : 'border-border hover:border-primary/40 hover:bg-secondary/50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_FILE_TYPES}
          onChange={handleFileChange}
          className="hidden"
        />
        {input.statementFile ? (
          <div className="flex flex-col items-center gap-3">
            <FileText className="h-10 w-10 text-primary" />
            <div>
              <p className="text-sm font-medium text-foreground">{input.statementFile.name}</p>
              <p className="text-xs text-muted-foreground">
                {(input.statementFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation()
                setStatementFile(null)
              }}
              className="flex items-center gap-1 text-xs text-destructive hover:underline"
            >
              <X className="h-3 w-3" /> Remove
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <Upload className="h-10 w-10 text-muted-foreground transition-colors group-hover:text-primary" />
            <div>
              <p className="text-sm font-medium text-foreground">
                Drop bank statement here
              </p>
              <p className="text-xs text-muted-foreground">
                PDF, CSV, or Excel (.xlsx/.xls)
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Input Fields */}
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-foreground">
            <CreditCard className="h-4 w-4 text-muted-foreground" />
            CIBIL Score
            <span className="text-xs text-muted-foreground">(optional)</span>
          </label>
          <input
            type="number"
            min={300}
            max={900}
            placeholder="e.g. 750"
            value={input.cibilScore ?? ''}
            onChange={(e) =>
              setCibilScore(e.target.value ? Number(e.target.value) : null)
            }
            className="w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-foreground">
            <FileText className="h-4 w-4 text-muted-foreground" />
            Loan / Product Type
          </label>
          <select
            value={input.loanType}
            onChange={(e) => setLoanType(e.target.value as LoanType)}
            className="w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            {LOAN_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-foreground">
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
            Loan Amount Requested
            <span className="text-xs text-muted-foreground">(optional)</span>
          </label>
          <input
            type="number"
            min={0}
            placeholder="e.g. 500000"
            value={input.loanAmountRequested ?? ''}
            onChange={(e) =>
              setLoanAmount(e.target.value ? Number(e.target.value) : null)
            }
            className="w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-foreground">
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
            Existing Monthly EMI
            <span className="text-xs text-muted-foreground">(optional)</span>
          </label>
          <input
            type="number"
            min={0}
            placeholder="e.g. 15000"
            value={input.existingEmi ?? ''}
            onChange={(e) =>
              setExistingEmi(e.target.value ? Number(e.target.value) : null)
            }
            className="w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {/* Submit Button */}
      <button
        onClick={extractStatement}
        disabled={!input.statementFile || isProcessing}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isProcessing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {statusMessage || 'Processing...'}
          </>
        ) : (
          <>
            <Shield className="h-4 w-4" />
            Analyze Statement
          </>
        )}
      </button>
    </div>
  )
}
