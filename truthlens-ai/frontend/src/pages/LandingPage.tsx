import { Link } from 'react-router-dom'

const features = [
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
        <polyline points="14 2 14 8 20 8" />
      </svg>
    ),
    title: 'Multi-Format Input',
    desc: 'Paste text, drop a URL, upload an image, record your voice, or submit a PDF — TruthLens handles them all with no extra steps.',
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
    title: 'Confidence Score',
    desc: 'Every verdict comes with a calibrated confidence percentage and a transparent explanation of what drove the AI\'s decision.',
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
    title: 'Source Trail',
    desc: 'Claims are backed by real cited sources with individual trust scores, so you always know where the evidence came from.',
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
      </svg>
    ),
    title: 'Analysis History',
    desc: 'Every check you run is automatically logged. Browse, filter, and revisit previous verdicts from your personal history dashboard.',
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    ),
    title: 'Insightful Dashboard',
    desc: 'Track your fact-checking habits — total analyses, fake vs. real ratios, and trending misinformation patterns.',
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    title: 'Privacy First',
    desc: 'Your inputs are processed securely and never stored for training. TruthLens respects your data and your trust.',
  },
]

const steps = [
  {
    num: '01',
    title: 'Choose your input',
    desc: 'Submit a headline, article body, URL, screenshot, voice recording, or PDF — no conversion or copy-paste gymnastics needed.',
  },
  {
    num: '02',
    title: 'AI runs the pipeline',
    desc: 'TruthLens extracts claims, cross-references evidence across trusted knowledge bases, weighs source credibility, and assembles a verdict.',
  },
  {
    num: '03',
    title: 'Get a full report',
    desc: 'Within seconds receive a verdict (TRUE / FALSE / UNVERIFIED), confidence score, plain-English explanation, and a linked source trail.',
  },
]

const stats = [
  { value: '10M+', label: 'Claims analysed' },
  { value: '94%', label: 'Avg accuracy' },
  { value: '<8s', label: 'Avg response' },
  { value: '50+', label: 'Source domains' },
]

export function LandingPage() {
  return (
    <main className="scanlines">
      {/* ── HERO ── */}
      <section className="relative overflow-hidden px-4 pb-24 pt-16 sm:px-6 lg:px-8 lg:pb-32 lg:pt-20">
        {/* Ambient glow */}
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-1/2 top-0 h-[600px] w-[800px] -translate-x-1/2 rounded-full bg-amber-400/6 blur-3xl" />
        </div>

        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-4xl text-center">
            <p className="font-mono text-xs uppercase tracking-[0.4em] text-amber-400/80 mb-6">
              TruthLens AI · Fact-Check Engine
            </p>
            <h1 className="text-5xl font-bold leading-[1.12] text-[var(--text-primary)] sm:text-6xl lg:text-7xl">
              Stop misinformation
              <br />
              <span className="text-amber-400">before it spreads.</span>
            </h1>
            <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-[var(--text-muted)]">
              TruthLens AI analyses headlines, articles, social posts, images, URLs, and PDFs in seconds — delivering a verdict, confidence score, and full source trail.
            </p>
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Link
                to="/analyze"
                className="inline-flex items-center gap-2.5 rounded-2xl bg-amber-400 px-8 py-3.5 text-sm font-bold uppercase tracking-[0.15em] text-black transition-all duration-200 hover:bg-amber-300 hover:shadow-[0_0_32px_rgba(245,165,36,0.4)] active:scale-95"
              >
                Start Analyzing
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-8 py-3.5 text-sm font-medium text-[var(--text-muted)] transition-all duration-200 hover:border-white/25 hover:bg-white/10 hover:text-[var(--text-primary)]"
              >
                Learn how it works
              </Link>
            </div>
          </div>

          {/* Stats row */}
          <div className="mx-auto mt-20 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-white/10 bg-black/20 px-5 py-5 text-center transition-colors duration-200 hover:border-amber-400/20 hover:bg-black/30"
              >
                <p className="text-3xl font-bold text-amber-400">{s.value}</p>
                <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Hero card preview */}
          <div className="mx-auto mt-16 max-w-2xl rounded-3xl border border-white/10 bg-black/25 p-6 shadow-[0_0_80px_rgba(0,0,0,0.6)] backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
              <div className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
              <div className="h-2.5 w-2.5 rounded-full bg-green-500/70" />
              <div className="ml-auto font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">Live Demo · Verdict</div>
            </div>
            <div className="space-y-3">
              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">Input</p>
                <p className="mt-1.5 text-sm text-[var(--text-primary)]">"Scientists discover that drinking coffee causes immediate weight loss in 48 hours."</p>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-center">
                  <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--text-muted)]">Verdict</p>
                  <p className="mt-1 text-base font-bold text-red-400">FALSE</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center">
                  <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--text-muted)]">Confidence</p>
                  <p className="mt-1 text-base font-bold text-[var(--text-primary)]">92%</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center">
                  <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--text-muted)]">Sources</p>
                  <p className="mt-1 text-base font-bold text-[var(--text-primary)]">4</p>
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">Summary</p>
                <p className="mt-1.5 text-xs leading-5 text-[var(--text-muted)]">No peer-reviewed evidence supports rapid weight loss from coffee consumption. This claim contradicts established nutritional science.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <p className="font-mono text-xs uppercase tracking-[0.35em] text-amber-400/70 mb-4">Capabilities</p>
            <h2 className="text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">Everything you need to verify the truth</h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-[var(--text-muted)]">
              A complete fact-checking toolkit built for journalists, researchers, educators, and curious minds.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="group rounded-3xl border border-white/10 bg-black/20 p-7 transition-all duration-200 hover:border-amber-400/20 hover:bg-black/30 hover:-translate-y-0.5"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/10 border border-amber-400/20 text-amber-400 transition-colors group-hover:bg-amber-400/15">
                  {f.icon}
                </div>
                <h3 className="mt-5 text-base font-semibold text-[var(--text-primary)]">{f.title}</h3>
                <p className="mt-2.5 text-sm leading-6 text-[var(--text-muted)]">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <p className="font-mono text-xs uppercase tracking-[0.35em] text-amber-400/70 mb-4">Process</p>
            <h2 className="text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">How TruthLens works</h2>
          </div>
          <div className="relative grid gap-8 lg:grid-cols-3">
            {/* connector line */}
            <div className="absolute top-[2.2rem] left-[calc(16.67%+1.5rem)] right-[calc(16.67%+1.5rem)] hidden h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent lg:block" />

            {steps.map((step, i) => (
              <div key={step.num} className="relative flex flex-col items-center text-center px-4">
                <div className={`flex h-14 w-14 items-center justify-center rounded-2xl border font-mono text-xl font-bold transition-all duration-200 ${i === 1 ? 'border-amber-400/50 bg-amber-400/15 text-amber-400' : 'border-white/15 bg-black/25 text-[var(--text-muted)]'}`}>
                  {step.num}
                </div>
                <h3 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl rounded-3xl border border-amber-400/20 bg-amber-400/5 px-8 py-16 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.35em] text-amber-400/70 mb-4">Ready?</p>
          <h2 className="text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">Start fact-checking in seconds</h2>
          <p className="mx-auto mt-4 max-w-md text-base text-[var(--text-muted)]">
            No account required. Paste your first claim and TruthLens delivers a full report instantly.
          </p>
          <Link
            to="/analyze"
            className="mt-10 inline-flex items-center gap-2.5 rounded-2xl bg-amber-400 px-10 py-4 text-sm font-bold uppercase tracking-[0.15em] text-black transition-all duration-200 hover:bg-amber-300 hover:shadow-[0_0_40px_rgba(245,165,36,0.35)] active:scale-95"
          >
            Analyze a Claim Now
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </section>
    </main>
  )
}
