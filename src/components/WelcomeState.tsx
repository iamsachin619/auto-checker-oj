import { Shield, FileText, Brain, BarChart3 } from 'lucide-react'

export function WelcomeState() {
  const steps = [
    {
      icon: FileText,
      title: 'Upload Statement',
      desc: 'Upload a bank statement PDF (1-6 months)',
    },
    {
      icon: Brain,
      title: 'AI Extraction',
      desc: 'Gemini AI reads and classifies all transactions',
    },
    {
      icon: BarChart3,
      title: 'Risk Analysis',
      desc: 'Financial metrics and risk scoring computed',
    },
    {
      icon: Shield,
      title: 'Get Report',
      desc: 'Full 7-part underwriting report generated',
    },
  ]

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 py-16">
      <div className="mx-auto max-w-lg text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <Shield className="h-8 w-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">
          AI-Powered Credit Underwriting
        </h2>
        <p className="mt-2 text-muted-foreground">
          Upload a bank statement to get an automated risk assessment report. 
          Replace the manual "Maker" with consistent, explainable AI analysis.
        </p>
      </div>

      <div className="mx-auto mt-12 grid max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4">
        {steps.map((step, i) => (
          <div
            key={step.title}
            className="group relative flex flex-col items-center rounded-xl border bg-white p-4 text-center shadow-sm transition-shadow hover:shadow-md"
          >
            <span className="absolute -top-2 -left-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
              {i + 1}
            </span>
            <step.icon className="mb-2 h-6 w-6 text-primary" />
            <p className="text-sm font-semibold text-foreground">{step.title}</p>
            <p className="mt-1 text-xs text-muted-foreground">{step.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
