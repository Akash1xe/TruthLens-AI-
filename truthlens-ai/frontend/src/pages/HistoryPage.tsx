import { useState, useMemo } from 'react'

// ── Mock history data ─────────────────────────────────────────────────────
const MOCK_HISTORY = [
  { id: 'h001', input: '"Scientists confirm 5G causes COVID-19 mutations in humans"', verdict: 'FALSE', confidence: 97, type: 'text', claims: 3, sources: 5, time: '2026-03-31T19:32:00Z' },
  { id: 'h002', input: 'https://reuters.com/article/climate-accord-update-2026', verdict: 'TRUE', confidence: 88, type: 'url', claims: 2, sources: 4, time: '2026-03-31T19:14:00Z' },
  { id: 'h003', input: '"New study links social media use to depression in teenagers"', verdict: 'UNVERIFIED', confidence: 61, type: 'text', claims: 4, sources: 3, time: '2026-03-31T18:05:00Z' },
  { id: 'h004', input: 'Uploaded screenshot · breaking-news-vaccine.png', verdict: 'FALSE', confidence: 79, type: 'image', claims: 2, sources: 6, time: '2026-03-31T16:30:00Z' },
  { id: 'h005', input: '"WHO declares end to global health emergency"', verdict: 'TRUE', confidence: 94, type: 'text', claims: 1, sources: 7, time: '2026-03-31T14:10:00Z' },
  { id: 'h006', input: '"Eating chocolate daily improves memory by 40%"', verdict: 'FALSE', confidence: 85, type: 'text', claims: 2, sources: 4, time: '2026-03-30T22:18:00Z' },
  { id: 'h007', input: 'Voice transcript: "Government hiding alien contact since 1974"', verdict: 'FALSE', confidence: 99, type: 'voice', claims: 5, sources: 2, time: '2026-03-30T20:44:00Z' },
  { id: 'h008', input: 'uploaded-report.pdf · IMF Global Outlook 2026', verdict: 'TRUE', confidence: 91, type: 'pdf', claims: 6, sources: 8, time: '2026-03-30T18:00:00Z' },
  { id: 'h009', input: '"Drinking hot water cures viral infections overnight"', verdict: 'FALSE', confidence: 93, type: 'text', claims: 2, sources: 5, time: '2026-03-29T12:00:00Z' },
  { id: 'h010', input: 'https://nature.com/articles/quantum-computing-breakthrough', verdict: 'TRUE', confidence: 86, type: 'url', claims: 3, sources: 6, time: '2026-03-28T09:15:00Z' },
  { id: 'h011', input: '"Central banks secretly moving to digital-only currency by 2025"', verdict: 'UNVERIFIED', confidence: 54, type: 'text', claims: 3, sources: 2, time: '2026-03-27T15:30:00Z' },
  { id: 'h012', input: '"New electric car breaks world range record at 1,200 miles"', verdict: 'UNVERIFIED', confidence: 67, type: 'text', claims: 2, sources: 3, time: '2026-03-26T11:00:00Z' },
]

type Verdict = 'ALL' | 'TRUE' | 'FALSE' | 'UNVERIFIED'
type InputType = 'all' | 'text' | 'url' | 'image' | 'voice' | 'pdf'

function verdictBadge(v: string) {
  if (v === 'FALSE') return 'text-red-400 bg-red-500/10 border-red-500/25'
  if (v === 'TRUE') return 'text-green-400 bg-green-500/10 border-green-500/25'
  return 'text-amber-300 bg-amber-400/10 border-amber-400/25'
}

function confidenceColor(c: number) {
  if (c >= 85) return 'text-[var(--text-primary)]'
  if (c >= 65) return 'text-amber-300'
  return 'text-[var(--text-muted)]'
}

function typeIcon(type: string) {
  const cls = 'w-3.5 h-3.5'
  switch (type) {
    case 'url': return <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>
    case 'image': return <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>
    case 'voice': return <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" /></svg>
    case 'pdf': return <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /></svg>
    default: return <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="17" y1="10" x2="3" y2="10" /><line x1="21" y1="6" x2="3" y2="6" /><line x1="21" y1="14" x2="3" y2="14" /><line x1="17" y1="18" x2="3" y2="18" /></svg>
  }
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function HistoryPage() {
  const [query, setQuery] = useState('')
  const [verdictFilter, setVerdictFilter] = useState<Verdict>('ALL')
  const [typeFilter, setTypeFilter] = useState<InputType>('all')

  const filtered = useMemo(() => {
    return MOCK_HISTORY.filter((h) => {
      const matchQ = h.input.toLowerCase().includes(query.toLowerCase())
      const matchV = verdictFilter === 'ALL' || h.verdict === verdictFilter
      const matchT = typeFilter === 'all' || h.type === typeFilter
      return matchQ && matchV && matchT
    })
  }, [query, verdictFilter, typeFilter])

  return (
    <main className="scanlines min-h-screen px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">

        {/* Header */}
        <header>
          <p className="font-mono text-xs uppercase tracking-[0.34em] text-amber-400/80">Records</p>
          <h1 className="mt-2 text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">History</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">{MOCK_HISTORY.length} analyses on record · filtered to {filtered.length}</p>
        </header>

        {/* Filters */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Search */}
          <div className="relative flex-1">
            <svg className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search analyses…"
              className="w-full rounded-2xl border border-white/10 bg-black/20 py-2.5 pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none transition-colors focus:border-amber-400/40 focus:bg-black/30"
            />
          </div>

          {/* Verdict filter */}
          <div className="flex gap-1 rounded-2xl border border-white/10 bg-black/20 p-1">
            {(['ALL', 'TRUE', 'FALSE', 'UNVERIFIED'] as Verdict[]).map((v) => (
              <button
                key={v}
                onClick={() => setVerdictFilter(v)}
                className={`rounded-xl px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.15em] transition-all duration-200 ${verdictFilter === v ? 'bg-amber-400/15 text-amber-400' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
              >
                {v}
              </button>
            ))}
          </div>

          {/* Type filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as InputType)}
            className="rounded-2xl border border-white/10 bg-black/20 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.15em] text-[var(--text-muted)] outline-none transition-colors focus:border-amber-400/40 cursor-pointer"
          >
            {(['all', 'text', 'url', 'image', 'voice', 'pdf'] as InputType[]).map((t) => (
              <option key={t} value={t} className="bg-[#0d0b09]">{t === 'all' ? 'All Types' : t.toUpperCase()}</option>
            ))}
          </select>
        </div>

        {/* List */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-black/20 p-16 text-center">
            <p className="text-[var(--text-muted)]">No analyses match your filters.</p>
            <button onClick={() => { setQuery(''); setVerdictFilter('ALL'); setTypeFilter('all') }} className="mt-4 font-mono text-xs uppercase tracking-[0.15em] text-amber-400/80 hover:text-amber-400 transition-colors">
              Clear filters
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="group rounded-3xl border border-white/10 bg-black/20 px-6 py-5 transition-all duration-200 hover:border-white/15 hover:bg-black/30"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center rounded-lg border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.15em] ${verdictBadge(item.verdict)}`}>
                        {item.verdict}
                      </span>
                      <span className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                        {typeIcon(item.type)} {item.type}
                      </span>
                    </div>
                    <p className="text-sm leading-5 text-[var(--text-primary)] line-clamp-2">{item.input}</p>
                  </div>

                  <div className="flex shrink-0 flex-row gap-5 sm:flex-col sm:items-end sm:gap-2">
                    <div className="text-right">
                      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--text-muted)]">Confidence</p>
                      <p className={`text-lg font-bold ${confidenceColor(item.confidence)}`}>{item.confidence}%</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--text-muted)]">Sources</p>
                      <p className="text-sm text-[var(--text-primary)]">{item.sources} linked</p>
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-4 border-t border-white/8 pt-3">
                  <p className="font-mono text-[10px] text-[var(--text-muted)]">{formatDate(item.time)}</p>
                  <p className="font-mono text-[10px] text-[var(--text-muted)]">· {item.claims} claim{item.claims !== 1 ? 's' : ''}</p>
                  <p className="font-mono text-[10px] text-[var(--text-muted)]">· ID: {item.id}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
