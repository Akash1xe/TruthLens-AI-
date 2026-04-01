import { useState } from 'react'
import { Link } from 'react-router-dom'

// ── Mock data ──────────────────────────────────────────────────────────────
const summaryStats = [
  { label: 'Total Analyses', value: '248', delta: '+12 this week', icon: 'search', color: 'amber' },
  { label: 'Fake / False', value: '103', delta: '41.5% of total', icon: 'x', color: 'red' },
  { label: 'True / Verified', value: '89', delta: '35.9% of total', icon: 'check', color: 'green' },
  { label: 'Unverified', value: '56', delta: '22.6% of total', icon: 'minus', color: 'muted' },
]

const recentActivity = [
  { id: 1, input: '"Scientists confirm 5G causes COVID-19 mutations"', verdict: 'FALSE', confidence: 97, type: 'text', time: '2 min ago' },
  { id: 2, input: 'reuters.com/article/climate-accord-update', verdict: 'TRUE', confidence: 88, type: 'url', time: '18 min ago' },
  { id: 3, input: '"New study links social media use to depression in teens"', verdict: 'UNVERIFIED', confidence: 61, type: 'text', time: '1 hr ago' },
  { id: 4, input: 'Uploaded screenshot · breaking-news.png', verdict: 'FALSE', confidence: 79, type: 'image', time: '3 hr ago' },
  { id: 5, input: '"WHO declares end to global health emergency"', verdict: 'TRUE', confidence: 94, type: 'text', time: '5 hr ago' },
]

const weeklyData = [
  { day: 'Mon', fake: 8, real: 5, unverified: 3 },
  { day: 'Tue', fake: 12, real: 7, unverified: 4 },
  { day: 'Wed', fake: 6, real: 9, unverified: 2 },
  { day: 'Thu', fake: 14, real: 4, unverified: 6 },
  { day: 'Fri', fake: 9, real: 11, unverified: 3 },
  { day: 'Sat', fake: 4, real: 6, unverified: 1 },
  { day: 'Sun', fake: 7, real: 8, unverified: 2 },
]

const topCategories = [
  { label: 'Health / Medical', pct: 34 },
  { label: 'Politics', pct: 27 },
  { label: 'Science & Tech', pct: 18 },
  { label: 'Finance', pct: 12 },
  { label: 'Other', pct: 9 },
]

// ── Helpers ──────────────────────────────────────────────────────────────
function verdictColor(verdict: string) {
  if (verdict === 'FALSE') return 'text-red-400 bg-red-500/10 border-red-500/25'
  if (verdict === 'TRUE') return 'text-green-400 bg-green-500/10 border-green-500/25'
  return 'text-amber-300 bg-amber-400/10 border-amber-400/25'
}

function StatIcon({ type }: { type: string }) {
  const cls = 'w-5 h-5'
  if (type === 'search') return <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
  if (type === 'x') return <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
  if (type === 'check') return <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
  return <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /></svg>
}

function iconBg(color: string) {
  if (color === 'amber') return 'bg-amber-400/15 border-amber-400/30 text-amber-400'
  if (color === 'red') return 'bg-red-500/15 border-red-500/30 text-red-400'
  if (color === 'green') return 'bg-green-500/15 border-green-500/30 text-green-400'
  return 'bg-white/10 border-white/20 text-[var(--text-muted)]'
}

// ── Simple bar chart (pure SVG, no deps) ─────────────────────────────────
function BarChart() {
  const maxTotal = Math.max(...weeklyData.map(d => d.fake + d.real + d.unverified))
  const h = 140
  const barW = 28
  const gap = 16

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${weeklyData.length * (barW + gap)} ${h + 28}`}
      preserveAspectRatio="xMidYMid meet"
      className="overflow-visible"
    >
      {weeklyData.map((d, i) => {
        const total = d.fake + d.real + d.unverified
        const fakeH = (d.fake / maxTotal) * h
        const realH = (d.real / maxTotal) * h
        const unverH = (d.unverified / maxTotal) * h
        const x = i * (barW + gap)

        return (
          <g key={d.day}>
            {/* unverified */}
            <rect x={x} y={h - fakeH - realH - unverH} width={barW} height={unverH} rx="3" fill="rgba(245,165,36,0.35)" />
            {/* real */}
            <rect x={x} y={h - fakeH - realH} width={barW} height={realH} rx="3" fill="rgba(34,197,94,0.45)" />
            {/* fake */}
            <rect x={x} y={h - fakeH} width={barW} height={fakeH} rx="3" fill="rgba(239,68,68,0.55)" />
            {/* label */}
            <text x={x + barW / 2} y={h + 18} textAnchor="middle" fontSize="9" fill="rgba(182,170,150,0.8)" fontFamily="IBM Plex Mono, monospace">
              {d.day}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// ── Donut chart ───────────────────────────────────────────────────────────
function DonutChart({ fake, real, unverified, total }: { fake: number; real: number; unverified: number; total: number }) {
  const r = 52
  const cx = 70
  const cy = 70
  const circumference = 2 * Math.PI * r

  const fakeAngle = (fake / total) * 360
  const realAngle = (real / total) * 360
  const unverAngle = (unverified / total) * 360

  function arc(startDeg: number, degrees: number, color: string) {
    const start = ((startDeg - 90) * Math.PI) / 180
    const end = ((startDeg + degrees - 90) * Math.PI) / 180
    const x1 = cx + r * Math.cos(start)
    const y1 = cy + r * Math.sin(start)
    const x2 = cx + r * Math.cos(end)
    const y2 = cy + r * Math.sin(end)
    const large = degrees > 180 ? 1 : 0
    return (
      <path
        d={`M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`}
        fill="none"
        stroke={color}
        strokeWidth="14"
        strokeLinecap="butt"
      />
    )
  }

  return (
    <svg viewBox="0 0 140 140" className="w-36 h-36">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="14" />
      {arc(0, fakeAngle, 'rgba(239,68,68,0.75)')}
      {arc(fakeAngle, realAngle, 'rgba(34,197,94,0.75)')}
      {arc(fakeAngle + realAngle, unverAngle, 'rgba(245,165,36,0.6)')}
      <text x={cx} y={cy - 6} textAnchor="middle" fontSize="18" fontWeight="bold" fill="#f5f0e6" fontFamily="IBM Plex Sans, sans-serif">{total}</text>
      <text x={cx} y={cy + 11} textAnchor="middle" fontSize="8" fill="rgba(182,170,150,0.8)" fontFamily="IBM Plex Mono, monospace">TOTAL</text>
    </svg>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────
export function DashboardPage() {
  const [period, setPeriod] = useState<'week' | 'month' | 'all'>('week')

  return (
    <main className="scanlines min-h-screen px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">

        {/* Header */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.34em] text-amber-400/80">Overview</p>
            <h1 className="mt-2 text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">Dashboard</h1>
            <p className="mt-1 text-sm text-[var(--text-muted)]">Your fact-checking activity at a glance.</p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/20 p-1">
            {(['week', 'month', 'all'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`rounded-xl px-4 py-1.5 font-mono text-xs uppercase tracking-[0.15em] transition-all duration-200 ${period === p ? 'bg-amber-400/15 text-amber-400' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
              >
                {p}
              </button>
            ))}
          </div>
        </header>

        {/* Stat cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryStats.map((s) => (
            <div
              key={s.label}
              className="rounded-3xl border border-white/10 bg-black/20 p-6 transition-all duration-200 hover:border-white/15 hover:bg-black/30"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-muted)]">{s.label}</p>
                  <p className="mt-3 text-4xl font-bold text-[var(--text-primary)]">{s.value}</p>
                  <p className="mt-2 text-xs text-[var(--text-muted)]">{s.delta}</p>
                </div>
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${iconBg(s.color)}`}>
                  <StatIcon type={s.icon} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts row */}
        <div className="grid gap-6 xl:grid-cols-[1fr_auto]">
          {/* Bar chart */}
          <div className="rounded-3xl border border-white/10 bg-black/20 p-7">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-muted)]">Daily Breakdown</p>
                <p className="mt-1 text-base font-semibold text-[var(--text-primary)]">Analyses this week</p>
              </div>
              <div className="flex items-center gap-4">
                {[['red', 'False'], ['green', 'True'], ['amber', 'Unverified']].map(([color, label]) => (
                  <div key={label} className="flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${color === 'red' ? 'bg-red-400' : color === 'green' ? 'bg-green-400' : 'bg-amber-400'}`} />
                    <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-[var(--text-muted)]">{label}</span>
                  </div>
                ))}
              </div>
            </div>
            <BarChart />
          </div>

          {/* Donut + legend */}
          <div className="rounded-3xl border border-white/10 bg-black/20 p-7 flex flex-col items-center gap-6 min-w-[220px]">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-muted)] text-center">Verdict Split</p>
              <p className="mt-1 text-base font-semibold text-[var(--text-primary)] text-center">All time</p>
            </div>
            <DonutChart fake={103} real={89} unverified={56} total={248} />
            <div className="space-y-2.5 w-full">
              {[
                { color: 'bg-red-400', label: 'False', val: '103' },
                { color: 'bg-green-400', label: 'True', val: '89' },
                { color: 'bg-amber-400', label: 'Unverified', val: '56' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${item.color}`} />
                    <span className="text-xs text-[var(--text-muted)]">{item.label}</span>
                  </div>
                  <span className="font-mono text-xs text-[var(--text-primary)]">{item.val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom row: Recent + Categories */}
        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
          {/* Recent activity */}
          <div className="rounded-3xl border border-white/10 bg-black/20 p-7">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-muted)]">Activity</p>
                <p className="mt-1 text-base font-semibold text-[var(--text-primary)]">Recent Analyses</p>
              </div>
              <Link to="/history" className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-400/80 hover:text-amber-400 transition-colors">
                View all →
              </Link>
            </div>
            <div className="space-y-3">
              {recentActivity.map((item) => (
                <div key={item.id} className="flex items-start gap-4 rounded-2xl border border-white/8 bg-white/3 px-4 py-3.5 transition-colors hover:bg-white/5">
                  <span className={`mt-0.5 inline-flex shrink-0 items-center rounded-lg border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.15em] ${verdictColor(item.verdict)}`}>
                    {item.verdict}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-[var(--text-primary)]">{item.input}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-[var(--text-muted)]">{item.type} · {item.confidence}% · {item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top categories */}
          <div className="rounded-3xl border border-white/10 bg-black/20 p-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[var(--text-muted)]">Categories</p>
            <p className="mt-1 mb-6 text-base font-semibold text-[var(--text-primary)]">Top Topics</p>
            <div className="space-y-4">
              {topCategories.map((cat) => (
                <div key={cat.label}>
                  <div className="flex justify-between mb-1.5">
                    <span className="text-xs text-[var(--text-muted)]">{cat.label}</span>
                    <span className="font-mono text-xs text-amber-400/80">{cat.pct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/8">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-400/70 to-amber-400/40 transition-all duration-500"
                      style={{ width: `${cat.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
