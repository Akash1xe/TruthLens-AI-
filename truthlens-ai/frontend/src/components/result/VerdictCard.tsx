import { AnalysisResult } from '../../types/analysis'
import { getVerdictTone } from '../../utils/formatters'
import { Badge } from '../ui/Badge'
import { Card } from '../ui/Card'
import { ConfidenceGauge } from './ConfidenceGauge'

type VerdictCardProps = {
  result: AnalysisResult
}

export function VerdictCard({ result }: VerdictCardProps) {
  const sourceTag =
    result.input_type === 'image'
      ? 'IMG'
      : result.input_type === 'url'
        ? 'URL'
        : result.input_type === 'pdf'
          ? 'PDF'
          : result.input_type === 'voice'
            ? 'MIC'
            : 'TXT'

  return (
    <Card className="result-enter overflow-hidden">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_auto]">
        <div className="space-y-5">
          <div className="flex flex-wrap gap-3">
            {result.source_label ? (
              <Badge className="border-white/10 bg-black/20 text-[var(--text-primary)]">
                {sourceTag} {result.source_label}
              </Badge>
            ) : null}
            <Badge className={getVerdictTone(result.verdict)}>TruthLens Verdict</Badge>
          </div>

          <div className="space-y-3">
            <p className={`text-4xl font-bold tracking-[0.18em] sm:text-5xl ${getVerdictTone(result.verdict).split(' ')[0]}`}>
              {result.verdict}
            </p>
            <p className="max-w-2xl text-sm leading-6 text-[var(--text-muted)]">
              Processed in {result.processing_time_ms} ms
              {result.cached ? ' • served from cache' : ' • live pipeline execution'}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[var(--text-muted)]">Input Type</p>
              <p className="mt-2 text-sm text-[var(--text-primary)]">{result.input_type ?? 'text'}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[var(--text-muted)]">Claims</p>
              <p className="mt-2 text-sm text-[var(--text-primary)]">{result.claims.length}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[var(--text-muted)]">Sources</p>
              <p className="mt-2 text-sm text-[var(--text-primary)]">{result.sources.length}</p>
            </div>
          </div>

          <div className="overflow-hidden rounded-full border border-white/10 bg-black/30">
            <div
              className={`h-3 rounded-full transition-all duration-700 ${
                result.verdict === 'TRUE' ? 'bg-emerald-400' : result.verdict === 'FALSE' ? 'bg-red-400' : 'bg-amber-300'
              }`}
              style={{ width: `${result.confidence}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-center">
          <ConfidenceGauge confidence={result.confidence} />
        </div>
      </div>
    </Card>
  )
}
