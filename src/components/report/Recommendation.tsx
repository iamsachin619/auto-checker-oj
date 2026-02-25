import { ThumbsUp, ThumbsDown, AlertTriangle, UserCheck } from 'lucide-react'
import type { UnderwritingReport } from '@/types'

interface Props {
  recommendation: UnderwritingReport['recommendation']
}

function getDecisionConfig(decision: string) {
  switch (decision) {
    case 'Approve':
      return {
        icon: ThumbsUp,
        bg: 'bg-emerald-50 border-emerald-200',
        text: 'text-emerald-800',
        badge: 'bg-emerald-600 text-white',
      }
    case 'Approve with lower limit':
      return {
        icon: ThumbsUp,
        bg: 'bg-blue-50 border-blue-200',
        text: 'text-blue-800',
        badge: 'bg-blue-600 text-white',
      }
    case 'Refer to human checker':
      return {
        icon: UserCheck,
        bg: 'bg-amber-50 border-amber-200',
        text: 'text-amber-800',
        badge: 'bg-amber-600 text-white',
      }
    case 'Reject':
      return {
        icon: ThumbsDown,
        bg: 'bg-red-50 border-red-200',
        text: 'text-red-800',
        badge: 'bg-red-600 text-white',
      }
    default:
      return {
        icon: AlertTriangle,
        bg: 'bg-secondary border-border',
        text: 'text-foreground',
        badge: 'bg-secondary text-foreground',
      }
  }
}

export function Recommendation({ recommendation }: Props) {
  const config = getDecisionConfig(recommendation.decision)
  const Icon = config.icon

  return (
    <section>
      <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-foreground">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">6</span>
        Recommendation
      </h3>
      <div className={`rounded-xl border p-5 ${config.bg}`}>
        <div className="mb-3 flex items-center gap-3">
          <Icon className={`h-6 w-6 ${config.text}`} />
          <span className={`rounded-full px-3 py-1 text-sm font-bold ${config.badge}`}>
            {recommendation.decision}
          </span>
        </div>
        <p className={`leading-relaxed ${config.text}`}>
          {recommendation.justification}
        </p>
      </div>
    </section>
  )
}
