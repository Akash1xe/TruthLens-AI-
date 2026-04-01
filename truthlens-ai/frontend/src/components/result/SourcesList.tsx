import { Source } from '../../types/analysis'
import { formatDomain, getSourceTone } from '../../utils/formatters'
import { Card } from '../ui/Card'

type SourcesListProps = {
  sources: Source[]
}

export function SourcesList({ sources }: SourcesListProps) {
  return (
    <Card>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-[var(--text-muted)]">Sources</p>
          <p className="mt-2 text-sm text-[var(--text-muted)]">Ranked references returned by the current research pass.</p>
        </div>
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">{sources.length} linked</p>
      </div>

      <div className="mt-5 space-y-3">
        {sources.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">No external sources were available for this analysis.</p>
        ) : null}
        {sources.map((source) => {
          const domain = formatDomain(source.url)
          return (
            <a
              key={source.url}
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="grid gap-4 rounded-2xl border border-white/8 bg-black/25 p-4 transition hover:-translate-y-0.5 hover:border-amber-300/20 sm:grid-cols-[auto_minmax(0,1fr)_auto]"
            >
              <div className="flex items-center gap-4">
                <img
                  src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
                  alt=""
                  className="h-10 w-10 rounded-full bg-white/5 p-2"
                />
                <div className="rounded-full border border-white/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.24em] text-[var(--text-muted)] sm:hidden">
                  {domain}
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{source.title}</p>
                <p className="mt-1 font-mono text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">{domain}</p>
              </div>
              <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${getSourceTone(source.trust_score)}`}>
                Trust {source.trust_score}
              </span>
            </a>
          )
        })}
      </div>
    </Card>
  )
}
