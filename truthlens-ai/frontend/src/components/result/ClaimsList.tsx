import { Card } from '../ui/Card'

type ClaimsListProps = {
  claims: string[]
}

export function ClaimsList({ claims }: ClaimsListProps) {
  return (
    <Card>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-[var(--text-muted)]">Extracted Claims</p>
          <p className="mt-2 text-sm text-[var(--text-muted)]">These are the atomic statements sent through the verification flow.</p>
        </div>
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">{claims.length} total</p>
      </div>

      <div className="mt-5 grid gap-3">
        {claims.map((claim, index) => (
          <div key={`${claim}-${index}`} className="grid gap-4 rounded-2xl border border-white/8 bg-black/25 p-4 sm:grid-cols-[auto_minmax(0,1fr)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-black/30 font-mono text-sm text-amber-200/80">
              {index + 1}
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-amber-200/70">Claim {index + 1}</p>
              <p className="mt-2 font-mono text-sm leading-7 text-[var(--text-primary)]">{claim}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
