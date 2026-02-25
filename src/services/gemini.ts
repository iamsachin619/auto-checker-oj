import { GoogleGenerativeAI } from '@google/generative-ai'
import type { Transaction, TransactionCategory } from '@/types'

const VALID_CATEGORIES: TransactionCategory[] = [
  'salary', 'business_income', 'rental_income', 'interest_income', 'freelance_income',
  'cash_deposit', 'transfer_in', 'sip_investment', 'mutual_fund', 'stock_trading',
  'loan_disbursal', 'emi_payment', 'credit_card_payment', 'bnpl', 'overdraft',
  'utility_bill', 'rent_payment', 'grocery', 'fuel', 'travel',
  'dining_entertainment', 'insurance_premium', 'ecommerce', 'luxury',
  'gambling_betting', 'crypto', 'atm_withdrawal', 'cheque_bounce',
  'penalty_charge', 'minimum_balance_charge', 'late_payment_fee', 'other',
]

const SYSTEM_PROMPT = `You are an expert financial underwriter AI assistant. Your task is to analyze a bank statement PDF and extract ALL transactions into a structured JSON format.

For EACH transaction found in the bank statement, extract:
1. "date" — Transaction date in YYYY-MM-DD format
2. "description" — The original transaction narration/description
3. "amount" — The transaction amount as a positive number
4. "type" — Either "credit" (money coming in) or "debit" (money going out)
5. "balance" — The running balance after this transaction (0 if not available)
6. "category" — Classify each transaction into exactly ONE of these categories:

INCOME: salary, business_income, rental_income, interest_income, freelance_income
DEPOSITS: cash_deposit, transfer_in
INVESTMENTS: sip_investment, mutual_fund, stock_trading
LIABILITIES: loan_disbursal, emi_payment, credit_card_payment, bnpl, overdraft
EXPENSES: utility_bill, rent_payment, grocery, fuel, travel, dining_entertainment, insurance_premium
DISCRETIONARY: ecommerce, luxury, gambling_betting, crypto
PENALTIES: atm_withdrawal, cheque_bounce, penalty_charge, minimum_balance_charge, late_payment_fee
OTHER: other (use sparingly)

CLASSIFICATION GUIDELINES:
- Salary/wages → salary
- UPI/NEFT/IMPS credits from known entities → business_income or salary
- UPI/NEFT to known billers → utility_bill
- Swiggy/Zomato → dining_entertainment
- Amazon/Flipkart/Myntra → ecommerce
- EMI/loan deductions → emi_payment
- SIP/mutual fund → sip_investment or mutual_fund
- ATM/cash withdrawal → atm_withdrawal
- Bounce/return charges → cheque_bounce
- Penalty/fee/charge → penalty_charge
- Insurance premium → insurance_premium
- Rent/maintenance → rent_payment
- Petrol/diesel/fuel → fuel
- IRCTC/MakeMyTrip/flight/hotel → travel

IMPORTANT:
- Extract EVERY transaction. Do not skip any.
- Return ONLY a valid JSON array. No markdown, no explanation, no code fences.
- Amounts must be positive numbers.
- Dates must be in YYYY-MM-DD format.
- If you cannot determine a category, use "other".`

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      const base64 = result.split(',')[1]
      if (base64) resolve(base64)
      else reject(new Error('Failed to convert file to base64'))
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export async function extractTransactions(pdfFile: File): Promise<Transaction[]> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string
  if (!apiKey) {
    throw new Error('Gemini API key not configured. Please set VITE_GEMINI_API_KEY in your .env file.')
  }

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

  const base64Data = await fileToBase64(pdfFile)

  const result = await model.generateContent([
    { text: SYSTEM_PROMPT },
    {
      inlineData: {
        mimeType: 'application/pdf',
        data: base64Data,
      },
    },
  ])

  const responseText = result.response.text()

  const cleanedText = responseText
    .replace(/```json\s*/g, '')
    .replace(/```\s*/g, '')
    .trim()

  let parsed: unknown
  try {
    parsed = JSON.parse(cleanedText)
  } catch {
    const jsonMatch = cleanedText.match(/\[[\s\S]*\]/)
    if (jsonMatch) {
      parsed = JSON.parse(jsonMatch[0])
    } else {
      throw new Error('Failed to parse Gemini response as JSON. The bank statement may be unreadable or in an unsupported format.')
    }
  }

  if (!Array.isArray(parsed)) {
    throw new Error('Gemini response is not an array of transactions.')
  }

  return parsed.map((t: Record<string, unknown>) => ({
    date: String(t.date ?? ''),
    description: String(t.description ?? ''),
    amount: Math.abs(Number(t.amount) || 0),
    type: t.type === 'credit' ? 'credit' as const : 'debit' as const,
    balance: Number(t.balance) || 0,
    category: VALID_CATEGORIES.includes(t.category as TransactionCategory)
      ? (t.category as TransactionCategory)
      : 'other',
  }))
}
