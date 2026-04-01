import { AnalysisResult } from '../../types/analysis'
import { Card } from '../ui/Card'

type ExplanationPanelProps = {
  result: AnalysisResult
}

export function ExplanationPanel({ result }: ExplanationPanelProps) {
  const borderTone =
    result.verdict === 'TRUE' ? 'border-emerald-400/60' : result.verdict === 'FALSE' ? 'border-red-400/60' : 'border-amber-300/60'

  return (
    <Card className={`border-l-4 ${borderTone}`}>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_240px]">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-[var(--text-muted)]">Plain-English Brief</p>
          <p className="mt-4 text-lg leading-8 text-[var(--text-primary)]">{result.explanation}</p>
        </div>

        <div className="grid gap-3">
          {result.scraped_title ? (
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[var(--text-muted)]">Article Title</p>
              <p className="mt-2 text-sm leading-6 text-[var(--text-primary)]">{result.scraped_title}</p>
            </div>
          ) : null}
          {result.scraped_domain ? (
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[var(--text-muted)]">Source Domain</p>
              <p className="mt-2 text-sm text-[var(--text-primary)]">{result.scraped_domain}</p>
            </div>
          ) : null}
          {result.ocr_char_count ? (
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[var(--text-muted)]">OCR Characters</p>
              <p className="mt-2 text-sm text-[var(--text-primary)]">{result.ocr_char_count}</p>
            </div>
          ) : null}
        </div>
      </div>
    </Card>
  )
}
