import { Header } from '@/components/Header'
import { UploadPanel } from '@/components/UploadPanel'
import { ReportDashboard } from '@/components/ReportDashboard'
import { WelcomeState } from '@/components/WelcomeState'
import { ProcessingState } from '@/components/ProcessingState'
import { useStore } from '@/store/useStore'

export default function App() {
  const status = useStore((s) => s.status)
  const isProcessing = status === 'uploading' || status === 'processing' || status === 'analyzing'
  const isComplete = status === 'complete'

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
      <Header />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Left Panel — Upload & Inputs */}
          <aside className="w-full shrink-0 lg:w-80">
            <div className="sticky top-24 rounded-2xl border bg-white p-6 shadow-sm">
              <UploadPanel />
            </div>
          </aside>

          {/* Right Panel — Report or Placeholder */}
          <main className="min-w-0 flex-1">
            {isProcessing ? (
              <div className="rounded-2xl border bg-white shadow-sm">
                <ProcessingState />
              </div>
            ) : isComplete ? (
              <div className="rounded-2xl border bg-white/50 p-6 shadow-sm backdrop-blur-sm">
                <ReportDashboard />
              </div>
            ) : (
              <div className="rounded-2xl border bg-white shadow-sm">
                <WelcomeState />
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
