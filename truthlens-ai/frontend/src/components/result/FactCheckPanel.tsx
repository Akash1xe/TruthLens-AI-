import { FactCheckResult } from '../../types/analysis'
import { Card } from '../ui/Card'

type FactCheckPanelProps = {
  result: FactCheckResult
}

const STATUS_TONE: Record<'verified' | 'false' | 'unverified', string> = {
  verified: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-200',
  false: 'border-red-500/25 bg-red-500/10 text-red-200',
  unverified: 'border-amber-500/25 bg-amber-500/10 text-amber-100',
}

export function FactCheckPanel({ result }: FactCheckPanelProps) {
  return (
    <Card className="result-enter">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-[var(--text-muted)]">Fact Check</p>
          <h3 className="mt-2 text-xl font-semibold text-[var(--text-primary)]">Claim-by-claim evidence review</h3>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[var(--text-muted)]">Verdict</p>
          <p className="mt-2 text-lg font-semibold text-[var(--text-primary)]">
            {result.verdict} • {result.confidence}%
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {result.claims.map((claim) => (
          <article key={claim.claim} className="rounded-2xl border border-white/10 bg-black/20 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <p className="text-sm leading-6 text-[var(--text-primary)]">{claim.claim}</p>
              <span className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${STATUS_TONE[claim.status]}`}>
                {claim.status}
              </span>
            </div>

            <div className="mt-4 grid gap-3">
              {claim.evidence.length > 0 ? (
                claim.evidence.map((evidence) => (
                  <a
                    key={`${claim.claim}-${evidence.url}`}
                    href={evidence.url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 transition hover:border-amber-300/30 hover:bg-black/35"
                  >
                    <p className="text-sm font-medium text-[var(--text-primary)]">{evidence.title}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">{evidence.source}</p>
                  </a>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-amber-300/20 bg-amber-300/6 px-4 py-3 text-sm text-amber-100">
                  No matching evidence was found for this claim yet.
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </Card>
  )
}
