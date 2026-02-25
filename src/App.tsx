import { Header } from '@/components/Header'
import { UploadPanel } from '@/components/UploadPanel'
import { ReportDashboard } from '@/components/ReportDashboard'
import { WelcomeState } from '@/components/WelcomeState'
import { ProcessingState } from '@/components/ProcessingState'
import { TransactionReview } from '@/components/TransactionReview'
import { AdminPanel } from '@/components/AdminPanel'
import { useStore } from '@/store/useStore'

export default function App() {
  const status = useStore((s) => s.status)
  const view = useStore((s) => s.view)
  const isExtracting = status === 'uploading' || status === 'processing'
  const isReview = status === 'review'
  const isAnalyzing = status === 'analyzing'
  const isComplete = status === 'complete'

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/30">
      <Header />

      {view === 'admin' ? (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <AdminPanel />
        </div>
      ) : (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row">
            {/* Left Panel — Upload & Inputs (hidden during review to give full width) */}
            {!isReview && (
              <aside className="w-full shrink-0 lg:w-80">
                <div className="sticky top-24 rounded-2xl border bg-white p-6 shadow-sm">
                  <UploadPanel />
                </div>
              </aside>
            )}

            {/* Right Panel */}
            <main className="min-w-0 flex-1">
              {isExtracting ? (
                <div className="rounded-2xl border bg-white shadow-sm">
                  <ProcessingState />
                </div>
              ) : isReview ? (
                <div className="rounded-2xl border bg-white/50 p-6 shadow-sm backdrop-blur-sm">
                  <TransactionReview />
                </div>
              ) : isAnalyzing ? (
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
      )}
    </div>
  )
}
