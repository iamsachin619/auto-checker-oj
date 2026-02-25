import { Banknote } from 'lucide-react'
import type { UnderwritingReport } from '@/types'

interface Props {
  suggestedLimit: UnderwritingReport['suggestedLimit']
  loanType: string
}

const LOAN_TYPE_LABELS: Record<string, string> = {
  personal_loan: 'Loan Amount',
  home_loan: 'Loan Amount',
  car_loan: 'Loan Amount',
  credit_card: 'Credit Limit',
  business_loan: 'Loan Amount',
}

export function SuggestedLimit({ suggestedLimit, loanType }: Props) {
  const label = LOAN_TYPE_LABELS[loanType] ?? 'Amount'

  return (
    <section>
      <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-foreground">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">7</span>
        Suggested {label}
      </h3>
      <div className="rounded-xl border bg-gradient-to-br from-primary/5 to-primary/10 p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <Banknote className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Recommended {label}</p>
            <p className="text-2xl font-bold text-foreground">
              ₹{suggestedLimit.amount.toLocaleString('en-IN')}
            </p>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {suggestedLimit.reasoning}
        </p>
      </div>
    </section>
  )
}
