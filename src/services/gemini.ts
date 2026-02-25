import { GoogleGenerativeAI } from '@google/generative-ai'
import * as XLSX from 'xlsx'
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

const ACCEPTED_EXTENSIONS = ['.pdf', '.csv', '.xlsx', '.xls']

const SYSTEM_PROMPT = `You are an expert financial underwriter AI assistant. Your task is to analyze a bank statement and extract ALL transactions into a structured JSON format.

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
- Interest earned/credited → interest_income
- Transfer from savings/other accounts → transfer_in
- Credit card bill payment → credit_card_payment
- Gym/subscription/OTT → dining_entertainment
- Coffee/restaurant/dining → dining_entertainment
- Gas station → fuel

IMPORTANT:
- Extract EVERY transaction. Do not skip any.
- Return ONLY a valid JSON array. No markdown, no explanation, no code fences.
- Amounts must be positive numbers.
- Dates must be in YYYY-MM-DD format.
- If you cannot determine a category, use "other".
- For rows that are "Opening Balance" or similar headers with no real transaction, skip them.`

function getFileExtension(filename: string): string {
  return filename.slice(filename.lastIndexOf('.')).toLowerCase()
}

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

async function fileToText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsText(file)
  })
}

async function fileToArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as ArrayBuffer)
    reader.onerror = reject
    reader.readAsArrayBuffer(file)
  })
}

async function parseExcelToCSV(file: File): Promise<string> {
  const buffer = await fileToArrayBuffer(file)
  const workbook = XLSX.read(buffer, { type: 'array' })
  const firstSheet = workbook.SheetNames[0]
  if (!firstSheet) throw new Error('Excel file has no sheets.')
  const sheet = workbook.Sheets[firstSheet]!
  return XLSX.utils.sheet_to_csv(sheet)
}

export function isAcceptedFile(file: File): boolean {
  const ext = getFileExtension(file.name)
  return ACCEPTED_EXTENSIONS.includes(ext)
}

export const ACCEPTED_FILE_TYPES = '.pdf,.csv,.xlsx,.xls'

export async function extractTransactions(file: File): Promise<Transaction[]> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY as string
  if (!apiKey) {
    throw new Error('Gemini API key not configured. Please set VITE_GEMINI_API_KEY in your .env file.')
  }

  const ext = getFileExtension(file.name)
  if (!ACCEPTED_EXTENSIONS.includes(ext)) {
    throw new Error(`Unsupported file type "${ext}". Please upload a PDF, CSV, or Excel (.xlsx/.xls) file.`)
  }

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

  let result
  if (ext === '.pdf') {
    const base64Data = await fileToBase64(file)
    result = await model.generateContent([
      { text: SYSTEM_PROMPT },
      {
        inlineData: {
          mimeType: 'application/pdf',
          data: base64Data,
        },
      },
    ])
  } else {
    let csvContent: string
    if (ext === '.csv') {
      csvContent = await fileToText(file)
    } else {
      csvContent = await parseExcelToCSV(file)
    }

    if (!csvContent.trim()) {
      throw new Error('The uploaded file appears to be empty.')
    }

    result = await model.generateContent([
      { text: SYSTEM_PROMPT },
      { text: `Here is the bank statement data in CSV format:\n\n${csvContent}` },
    ])
  }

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
      throw new Error('Failed to parse AI response as JSON. The bank statement may be in an unsupported format.')
    }
  }

  if (!Array.isArray(parsed)) {
    throw new Error('AI response is not an array of transactions.')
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
