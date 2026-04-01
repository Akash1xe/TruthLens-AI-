import { ChainStep } from '../../types/analysis'
import { formatTimestamp } from '../../utils/formatters'
import { Card } from '../ui/Card'

type ChainTimelineProps = {
  steps: ChainStep[]
}

const TONE: Record<'low' | 'medium' | 'high', string> = {
  low: 'bg-red-400',
  medium: 'bg-amber-300',
  high: 'bg-emerald-400',
}

export function ChainTimeline({ steps }: ChainTimelineProps) {
  return (
    <Card className="result-enter">
      <p className="font-mono text-xs uppercase tracking-[0.28em] text-[var(--text-muted)]">News Chain Tracking</p>
      <h3 className="mt-3 text-xl font-semibold text-[var(--text-primary)]">Propagation timeline</h3>

      <div className="mt-6 space-y-4">
        {steps.map((step, index) => (
          <div key={`${step.source}-${step.time}`} className="grid grid-cols-[auto_1fr] gap-4">
            <div className="flex flex-col items-center">
              <span className={`h-3 w-3 rounded-full ${TONE[step.credibility]}`} />
              {index < steps.length - 1 ? <span className="mt-2 h-full w-px bg-white/10" /> : null}
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm font-medium text-[var(--text-primary)]">{step.source}</p>
                <span className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">{step.credibility} credibility</span>
              </div>
              <p className="mt-2 text-sm text-[var(--text-muted)]">{formatTimestamp(step.time)}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
