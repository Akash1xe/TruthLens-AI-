import { ManipulationResult } from '../../types/analysis'
import { Card } from '../ui/Card'

type ManipulationMeterProps = {
  result: ManipulationResult
}

export function ManipulationMeter({ result }: ManipulationMeterProps) {
  const barTone =
    result.manipulation_score >= 70 ? 'bg-red-400' : result.manipulation_score >= 40 ? 'bg-amber-300' : 'bg-emerald-400'

  return (
    <Card className="result-enter">
      <p className="font-mono text-xs uppercase tracking-[0.28em] text-[var(--text-muted)]">Manipulation Meter</p>
      <div className="mt-4 flex items-end justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-[var(--text-primary)]">Tone and framing risk</h3>
          <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">
            Flags sensational language, emotional pressure, and misleading framing patterns.
          </p>
        </div>
        <p className="text-3xl font-bold text-[var(--text-primary)]">{result.manipulation_score}</p>
      </div>

      <div className="mt-5 overflow-hidden rounded-full border border-white/10 bg-black/30">
        <div className={`h-3 rounded-full transition-all duration-700 ${barTone}`} style={{ width: `${result.manipulation_score}%` }} />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {result.flags.length > 0 ? (
          result.flags.map((flag) => (
            <span
              key={flag}
              className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-xs uppercase tracking-[0.18em] text-amber-100"
            >
              {flag}
            </span>
          ))
        ) : (
          <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs uppercase tracking-[0.18em] text-emerald-200">
            No major flags
          </span>
        )}
      </div>
    </Card>
  )
}
