import { useState, useMemo } from 'react'
import { CheckCircle2, Search, ArrowUpDown } from 'lucide-react'
import { useStore } from '@/store/useStore'
import type { TransactionCategory } from '@/types'

const CATEGORY_OPTIONS: { value: TransactionCategory; label: string; group: string }[] = [
  { value: 'salary', label: 'Salary', group: 'Income' },
  { value: 'business_income', label: 'Business Income', group: 'Income' },
  { value: 'rental_income', label: 'Rental Income', group: 'Income' },
  { value: 'interest_income', label: 'Interest Income', group: 'Income' },
  { value: 'freelance_income', label: 'Freelance Income', group: 'Income' },
  { value: 'cash_deposit', label: 'Cash Deposit', group: 'Deposits' },
  { value: 'transfer_in', label: 'Transfer In', group: 'Deposits' },
  { value: 'sip_investment', label: 'SIP Investment', group: 'Investments' },
  { value: 'mutual_fund', label: 'Mutual Fund', group: 'Investments' },
  { value: 'stock_trading', label: 'Stock Trading', group: 'Investments' },
  { value: 'loan_disbursal', label: 'Loan Disbursal', group: 'Liabilities' },
  { value: 'emi_payment', label: 'EMI Payment', group: 'Liabilities' },
  { value: 'credit_card_payment', label: 'Credit Card Payment', group: 'Liabilities' },
  { value: 'bnpl', label: 'BNPL', group: 'Liabilities' },
  { value: 'overdraft', label: 'Overdraft', group: 'Liabilities' },
  { value: 'utility_bill', label: 'Utility Bill', group: 'Expenses' },
  { value: 'rent_payment', label: 'Rent Payment', group: 'Expenses' },
  { value: 'grocery', label: 'Grocery', group: 'Expenses' },
  { value: 'fuel', label: 'Fuel', group: 'Expenses' },
  { value: 'travel', label: 'Travel', group: 'Expenses' },
  { value: 'dining_entertainment', label: 'Dining & Entertainment', group: 'Expenses' },
  { value: 'insurance_premium', label: 'Insurance Premium', group: 'Expenses' },
  { value: 'ecommerce', label: 'E-commerce', group: 'Discretionary' },
  { value: 'luxury', label: 'Luxury', group: 'Discretionary' },
  { value: 'gambling_betting', label: 'Gambling/Betting', group: 'Discretionary' },
  { value: 'crypto', label: 'Crypto', group: 'Discretionary' },
  { value: 'atm_withdrawal', label: 'ATM Withdrawal', group: 'Penalties & Fees' },
  { value: 'cheque_bounce', label: 'Cheque Bounce', group: 'Penalties & Fees' },
  { value: 'penalty_charge', label: 'Penalty Charge', group: 'Penalties & Fees' },
  { value: 'minimum_balance_charge', label: 'Min Balance Charge', group: 'Penalties & Fees' },
  { value: 'late_payment_fee', label: 'Late Payment Fee', group: 'Penalties & Fees' },
  { value: 'other', label: 'Other', group: 'Other' },
]

const CATEGORY_GROUPS = [...new Set(CATEGORY_OPTIONS.map(c => c.group))]

function CategoryLabel({ category }: { category: TransactionCategory }) {
  const opt = CATEGORY_OPTIONS.find(c => c.value === category)
  return <span>{opt?.label ?? category}</span>
}

type SortKey = 'date' | 'description' | 'amount' | 'type' | 'category'

export function TransactionReview() {
  const transactions = useStore((s) => s.transactions)
  const updateTransactionCategory = useStore((s) => s.updateTransactionCategory)
  const confirmAndAnalyze = useStore((s) => s.confirmAndAnalyze)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('date')
  const [sortAsc, setSortAsc] = useState(true)
  const [editedIndices, setEditedIndices] = useState<Set<number>>(new Set())

  const handleCategoryChange = (index: number, category: TransactionCategory) => {
    updateTransactionCategory(index, category)
    setEditedIndices(prev => new Set(prev).add(index))
  }

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc)
    else { setSortKey(key); setSortAsc(true) }
  }

  const indexedTransactions = useMemo(() =>
    transactions.map((t, i) => ({ ...t, _index: i })),
    [transactions]
  )

  const filtered = useMemo(() => {
    let list = indexedTransactions
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(t =>
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.date.includes(q)
      )
    }
    list = [...list].sort((a, b) => {
      let cmp = 0
      switch (sortKey) {
        case 'date': cmp = a.date.localeCompare(b.date); break
        case 'description': cmp = a.description.localeCompare(b.description); break
        case 'amount': cmp = a.amount - b.amount; break
        case 'type': cmp = a.type.localeCompare(b.type); break
        case 'category': cmp = a.category.localeCompare(b.category); break
      }
      return sortAsc ? cmp : -cmp
    })
    return list
  }, [indexedTransactions, searchQuery, sortKey, sortAsc])

  const totalCredits = transactions.filter(t => t.type === 'credit').reduce((s, t) => s + t.amount, 0)
  const totalDebits = transactions.filter(t => t.type === 'debit').reduce((s, t) => s + t.amount, 0)

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Review Transactions</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {transactions.length} transactions extracted. Review AI classifications and correct any errors before running analysis.
            {editedIndices.size > 0 && (
              <span className="ml-2 font-medium text-primary">
                ({editedIndices.size} corrected)
              </span>
            )}
          </p>
        </div>
        <button
          onClick={confirmAndAnalyze}
          className="flex shrink-0 items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary/90"
        >
          <CheckCircle2 className="h-4 w-4" />
          Confirm & Run Analysis
        </button>
      </div>

      {/* Summary bar */}
      <div className="flex flex-wrap gap-3">
        <div className="rounded-lg border bg-white px-4 py-2 text-sm">
          <span className="text-muted-foreground">Total Credits: </span>
          <span className="font-semibold text-emerald-600">
            {totalCredits.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })}
          </span>
        </div>
        <div className="rounded-lg border bg-white px-4 py-2 text-sm">
          <span className="text-muted-foreground">Total Debits: </span>
          <span className="font-semibold text-red-600">
            {totalDebits.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })}
          </span>
        </div>
        <div className="rounded-lg border bg-white px-4 py-2 text-sm">
          <span className="text-muted-foreground">Transactions: </span>
          <span className="font-semibold">{transactions.length}</span>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search by description, category, or date..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-lg border bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-secondary/50">
              <th className="w-8 px-3 py-3 text-center text-xs text-muted-foreground">#</th>
              {(['date', 'description', 'amount', 'type', 'category'] as SortKey[]).map((key) => (
                <th key={key} className="px-3 py-3 text-left">
                  <button
                    onClick={() => handleSort(key)}
                    className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-foreground hover:text-primary"
                  >
                    {key === 'amount' ? 'Amount' : key.charAt(0).toUpperCase() + key.slice(1)}
                    {sortKey === key && (
                      <ArrowUpDown className="h-3 w-3" />
                    )}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((txn) => {
              const wasEdited = editedIndices.has(txn._index)
              return (
                <tr
                  key={txn._index}
                  className={`border-b transition-colors hover:bg-secondary/30 ${
                    wasEdited ? 'bg-blue-50/50' : txn._index % 2 === 0 ? 'bg-white' : 'bg-secondary/10'
                  }`}
                >
                  <td className="px-3 py-2.5 text-center text-xs text-muted-foreground">
                    {txn._index + 1}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 tabular-nums text-foreground">
                    {txn.date}
                  </td>
                  <td className="max-w-[250px] truncate px-3 py-2.5 text-foreground" title={txn.description}>
                    {txn.description}
                  </td>
                  <td className={`whitespace-nowrap px-3 py-2.5 text-right tabular-nums font-medium ${
                    txn.type === 'credit' ? 'text-emerald-600' : 'text-red-600'
                  }`}>
                    {txn.type === 'credit' ? '+' : '-'}
                    {txn.amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      txn.type === 'credit'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {txn.type}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <select
                      value={txn.category}
                      onChange={(e) => handleCategoryChange(txn._index, e.target.value as TransactionCategory)}
                      className={`w-full min-w-[160px] rounded border bg-white px-2 py-1 text-sm outline-none transition-colors focus:border-primary ${
                        wasEdited ? 'border-blue-400 ring-1 ring-blue-200' : ''
                      }`}
                    >
                      {CATEGORY_GROUPS.map(group => (
                        <optgroup key={group} label={group}>
                          {CATEGORY_OPTIONS.filter(c => c.group === group).map(c => (
                            <option key={c.value} value={c.value}>{c.label}</option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Bottom confirm */}
      <div className="flex justify-end">
        <button
          onClick={confirmAndAnalyze}
          className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary/90"
        >
          <CheckCircle2 className="h-4 w-4" />
          Confirm & Run Analysis
        </button>
      </div>
    </div>
  )
}
