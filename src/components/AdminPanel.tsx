import { useState } from 'react'
import { RotateCcw, Save, ChevronDown, ChevronRight } from 'lucide-react'
import { useStore } from '@/store/useStore'
import type { RiskConfig, ThresholdRule } from '@/types'

function RuleRow({
  rule,
  onChange,
}: {
  rule: ThresholdRule
  onChange: (updated: ThresholdRule) => void
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-white px-4 py-3">
      <input
        type="checkbox"
        checked={rule.enabled}
        onChange={(e) => onChange({ ...rule, enabled: e.target.checked })}
        className="h-4 w-4 rounded border-gray-300 accent-primary"
      />
      <span className={`flex-1 text-sm ${rule.enabled ? 'text-foreground' : 'text-muted-foreground line-through'}`}>
        {rule.label}
      </span>
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">Threshold:</span>
        <input
          type="number"
          value={rule.threshold}
          onChange={(e) => onChange({ ...rule, threshold: Number(e.target.value) })}
          disabled={!rule.enabled}
          className="w-20 rounded border bg-white px-2 py-1 text-right text-sm tabular-nums outline-none transition-colors focus:border-primary disabled:opacity-40"
        />
      </div>
    </div>
  )
}

function CollapsibleSection({
  title,
  color,
  children,
  defaultOpen = true,
}: {
  title: string
  color: string
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="rounded-xl border shadow-sm">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-3 px-5 py-4 text-left transition-colors hover:bg-secondary/30"
      >
        {open ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
        <span className={`inline-block h-3 w-3 rounded-full ${color}`} />
        <span className="text-sm font-semibold text-foreground">{title}</span>
      </button>
      {open && <div className="space-y-2 px-5 pb-5">{children}</div>}
    </div>
  )
}

export function AdminPanel() {
  const riskConfig = useStore((s) => s.riskConfig)
  const updateRiskConfig = useStore((s) => s.updateRiskConfig)
  const resetRiskConfig = useStore((s) => s.resetRiskConfig)
  const [draft, setDraft] = useState<RiskConfig>(structuredClone(riskConfig))
  const [saved, setSaved] = useState(false)

  function updateRule(band: 'redFlags' | 'orangeFlags' | 'greenFlags', index: number, updated: ThresholdRule) {
    setDraft((prev) => {
      const next = structuredClone(prev)
      next[band][index] = updated
      return next
    })
    setSaved(false)
  }

  function handleSave() {
    updateRiskConfig(draft)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function handleReset() {
    resetRiskConfig()
    setDraft(structuredClone(useStore.getState().riskConfig))
    setSaved(false)
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Risk Configuration</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Customize risk thresholds, scoring weights, and decision rules. Changes are persisted locally.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleReset}
            className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Defaults
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary/90"
          >
            <Save className="h-4 w-4" />
            {saved ? 'Saved!' : 'Save Config'}
          </button>
        </div>
      </div>

      {/* RED flags */}
      <CollapsibleSection title="RED Flag Rules (High Risk)" color="bg-red-500">
        {draft.redFlags.map((rule, i) => (
          <RuleRow key={rule.id} rule={rule} onChange={(u) => updateRule('redFlags', i, u)} />
        ))}
      </CollapsibleSection>

      {/* ORANGE flags */}
      <CollapsibleSection title="ORANGE Flag Rules (Moderate Risk)" color="bg-amber-500">
        {draft.orangeFlags.map((rule, i) => (
          <RuleRow key={rule.id} rule={rule} onChange={(u) => updateRule('orangeFlags', i, u)} />
        ))}
      </CollapsibleSection>

      {/* GREEN flags */}
      <CollapsibleSection title="GREEN Flag Rules (Positive Signals)" color="bg-emerald-500">
        {draft.greenFlags.map((rule, i) => (
          <RuleRow key={rule.id} rule={rule} onChange={(u) => updateRule('greenFlags', i, u)} />
        ))}
      </CollapsibleSection>

      {/* Scoring Weights */}
      <CollapsibleSection title="Risk Scoring Weights" color="bg-blue-500" defaultOpen={false}>
        <p className="mb-3 text-xs text-muted-foreground">
          Weights must total 100%. They control how much each factor contributes to the composite risk score (0-100).
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {([
            ['incomeStability', 'Income Stability'],
            ['expenseBehavior', 'Expense Behavior'],
            ['existingLiabilities', 'Existing Liabilities'],
            ['cibilScore', 'CIBIL Score'],
            ['behavioralRedFlags', 'Behavioral Red Flags'],
          ] as const).map(([key, label]) => (
            <div key={key} className="flex items-center justify-between rounded-lg border bg-white px-4 py-3">
              <span className="text-sm text-foreground">{label}</span>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={draft.scoringWeights[key]}
                  onChange={(e) => {
                    setDraft((prev) => ({
                      ...prev,
                      scoringWeights: { ...prev.scoringWeights, [key]: Number(e.target.value) },
                    }))
                    setSaved(false)
                  }}
                  className="w-16 rounded border bg-white px-2 py-1 text-right text-sm tabular-nums outline-none focus:border-primary"
                />
                <span className="text-xs text-muted-foreground">%</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 text-right text-xs font-medium">
          {(() => {
            const total = Object.values(draft.scoringWeights).reduce((a, b) => a + b, 0)
            const isValid = total === 100
            return (
              <span className={isValid ? 'text-emerald-600' : 'text-red-600'}>
                Total: {total}% {isValid ? '' : '(must be 100%)'}
              </span>
            )
          })()}
        </div>
      </CollapsibleSection>

      {/* Risk Bands */}
      <CollapsibleSection title="Risk Band Boundaries" color="bg-purple-500" defaultOpen={false}>
        <p className="mb-3 text-xs text-muted-foreground">
          Define the score ranges for Low / Medium / High risk bands.
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-center">
            <p className="text-xs font-semibold text-emerald-700">LOW RISK</p>
            <p className="mt-1 text-lg font-bold text-emerald-800">0 — {draft.riskBands.lowMax}</p>
            <div className="mt-2 flex items-center justify-center gap-1">
              <span className="text-xs text-muted-foreground">Max:</span>
              <input
                type="number"
                min={0}
                max={100}
                value={draft.riskBands.lowMax}
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, riskBands: { ...prev.riskBands, lowMax: Number(e.target.value) } }))
                  setSaved(false)
                }}
                className="w-16 rounded border px-2 py-1 text-center text-sm outline-none focus:border-primary"
              />
            </div>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-center">
            <p className="text-xs font-semibold text-amber-700">MEDIUM RISK</p>
            <p className="mt-1 text-lg font-bold text-amber-800">{draft.riskBands.lowMax + 1} — {draft.riskBands.mediumMax}</p>
            <div className="mt-2 flex items-center justify-center gap-1">
              <span className="text-xs text-muted-foreground">Max:</span>
              <input
                type="number"
                min={0}
                max={100}
                value={draft.riskBands.mediumMax}
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, riskBands: { ...prev.riskBands, mediumMax: Number(e.target.value) } }))
                  setSaved(false)
                }}
                className="w-16 rounded border px-2 py-1 text-center text-sm outline-none focus:border-primary"
              />
            </div>
          </div>
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-center">
            <p className="text-xs font-semibold text-red-700">HIGH RISK</p>
            <p className="mt-1 text-lg font-bold text-red-800">{draft.riskBands.mediumMax + 1} — 100</p>
          </div>
        </div>
      </CollapsibleSection>

      {/* Recommendation Thresholds */}
      <CollapsibleSection title="Recommendation Decision Thresholds" color="bg-indigo-500" defaultOpen={false}>
        <p className="mb-3 text-xs text-muted-foreground">
          Control the score cutoffs and max red-flag counts for each recommendation tier.
        </p>
        <div className="space-y-3">
          {([
            ['approveMax', 'approveMaxRedFlags', 'Approve', 'Max score / Max red flags', 'bg-emerald-50 border-emerald-200'],
            ['conditionalMax', 'conditionalMaxRedFlags', 'Approve with Lower Limit', 'Max score / Max red flags', 'bg-blue-50 border-blue-200'],
            ['referMax', null, 'Refer to Human Checker', 'Max score', 'bg-amber-50 border-amber-200'],
          ] as const).map(([scoreKey, flagKey, label, desc, style]) => (
            <div key={scoreKey} className={`flex items-center justify-between rounded-lg border p-4 ${style}`}>
              <div>
                <p className="text-sm font-semibold text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <span className="text-xs text-muted-foreground">Score ≤</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={draft.recommendationThresholds[scoreKey]}
                    onChange={(e) => {
                      setDraft((prev) => ({
                        ...prev,
                        recommendationThresholds: {
                          ...prev.recommendationThresholds,
                          [scoreKey]: Number(e.target.value),
                        },
                      }))
                      setSaved(false)
                    }}
                    className="w-16 rounded border px-2 py-1 text-right text-sm outline-none focus:border-primary"
                  />
                </div>
                {flagKey && (
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-muted-foreground">Flags ≤</span>
                    <input
                      type="number"
                      min={0}
                      value={draft.recommendationThresholds[flagKey]}
                      onChange={(e) => {
                        setDraft((prev) => ({
                          ...prev,
                          recommendationThresholds: {
                            ...prev.recommendationThresholds,
                            [flagKey]: Number(e.target.value),
                          },
                        }))
                        setSaved(false)
                      }}
                      className="w-16 rounded border px-2 py-1 text-right text-sm outline-none focus:border-primary"
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
          <div className="rounded-lg border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-semibold text-foreground">Reject</p>
            <p className="text-xs text-muted-foreground">All applications exceeding the "Refer" threshold are rejected</p>
          </div>
        </div>
      </CollapsibleSection>
    </div>
  )
}
