import { Link } from 'react-router-dom'

const pipeline = [
  {
    step: '01',
    title: 'Input Normalization',
    desc: 'TruthLens accepts text, URLs, images (OCR), voice (speech-to-text), and PDFs — all converted to a unified text representation before analysis.',
  },
  {
    step: '02',
    title: 'Claim Extraction',
    desc: 'An NLP layer identifies individual factual claims within the input, separating subjective opinions from verifiable statements.',
  },
  {
    step: '03',
    title: 'Evidence Retrieval',
    desc: 'Each claim is matched against a curated knowledge base and real-time web sources. Source trust scores weight the evidence.',
  },
  {
    step: '04',
    title: 'Verdict Assembly',
    desc: 'A reasoning model weighs all evidence and produces a final verdict (TRUE / FALSE / UNVERIFIED) with a calibrated confidence percentage.',
  },
]

const team = [
  { initials: 'TL', name: 'TruthLens AI', role: 'Fact-Check Engine' },
  { initials: 'FP', name: 'FastAPI Backend', role: 'Analysis Pipeline' },
  { initials: 'RC', name: 'React Frontend', role: 'User Interface' },
]

export function AboutPage() {
  return (
    <main className="scanlines min-h-screen px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-16">

        {/* Hero */}
        <section className="text-center pt-6">
          <p className="font-mono text-xs uppercase tracking-[0.38em] text-amber-400/80 mb-4">About</p>
          <h1 className="text-4xl font-bold leading-tight text-[var(--text-primary)] sm:text-5xl">
            Fighting misinformation<br />with transparency.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[var(--text-muted)]">
            TruthLens AI is an open, AI-powered fact-checking platform built to make truth-verification accessible to everyone — journalists, researchers, educators, and everyday readers navigating an information-saturated world.
          </p>
        </section>

        {/* Mission */}
        <section className="rounded-3xl border border-amber-400/15 bg-amber-400/5 px-8 py-10 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber-400/70 mb-4">Mission</p>
          <blockquote className="text-xl font-semibold leading-8 text-[var(--text-primary)] sm:text-2xl">
            "Empower every person with the tools to distinguish fact from fiction — instantly, transparently, and without bias."
          </blockquote>
        </section>

        {/* How the AI works */}
        <section>
          <div className="text-center mb-12">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber-400/70 mb-3">Under the hood</p>
            <h2 className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">How the AI detects fake news</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-[var(--text-muted)]">
              TruthLens combines NLP, claim extraction, evidence retrieval, and a calibrated reasoning model into a single end-to-end pipeline.
            </p>
          </div>

          <div className="relative space-y-4">
            {/* vertical line */}
            <div className="absolute left-[1.65rem] top-8 bottom-8 w-px bg-gradient-to-b from-amber-400/30 via-amber-400/15 to-transparent hidden sm:block" />
            {pipeline.map((p, i) => (
              <div key={p.step} className="flex gap-6 rounded-3xl border border-white/10 bg-black/20 px-6 py-6 transition-all duration-200 hover:border-white/15 hover:bg-black/30">
                <div className={`hidden sm:flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border font-mono text-xs font-bold ${i === 0 ? 'border-amber-400/40 bg-amber-400/15 text-amber-400' : 'border-white/15 bg-black/30 text-[var(--text-muted)]'}`}>
                  {p.step}
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="sm:hidden font-mono text-[10px] text-amber-400/70">Step {p.step}</span>
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">{p.title}</h3>
                  </div>
                  <p className="text-sm leading-6 text-[var(--text-muted)]">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Why trust TruthLens */}
        <section>
          <div className="text-center mb-10">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber-400/70 mb-3">Principles</p>
            <h2 className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">Why trust TruthLens?</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {[
              { title: 'Transparent verdicts', desc: 'Every decision includes a plain-English explanation and a source trail. We never give you a verdict without showing our work.' },
              { title: 'Calibrated confidence', desc: 'TruthLens defaults to UNVERIFIED when evidence is sparse or conflicting — never overstating certainty.' },
              { title: 'Source credibility', desc: 'Sources are ranked by domain trust scores. Newly created sites and known misinformation outlets carry significantly less weight.' },
              { title: 'Privacy by design', desc: 'Your inputs are processed ephemerally and never used for training. No account is required to start fact-checking.' },
            ].map((item) => (
              <div key={item.title} className="rounded-3xl border border-white/10 bg-black/20 p-7 hover:border-white/15 transition-colors">
                <h3 className="text-base font-semibold text-[var(--text-primary)] mb-2">{item.title}</h3>
                <p className="text-sm leading-6 text-[var(--text-muted)]">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Tech stack */}
        <section>
          <div className="text-center mb-10">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber-400/70 mb-3">Stack</p>
            <h2 className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">Built with</h2>
          </div>
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
            {[
              { name: 'React 18', desc: 'UI layer' },
              { name: 'FastAPI', desc: 'AI pipeline' },
              { name: 'TypeScript', desc: 'Type safety' },
              { name: 'Tailwind CSS', desc: 'Styling' },
            ].map((tech) => (
              <div key={tech.name} className="rounded-2xl border border-white/10 bg-black/20 p-5 text-center transition-colors hover:border-amber-400/20">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{tech.name}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">{tech.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="rounded-3xl border border-white/10 bg-black/20 px-8 py-12 text-center">
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">Ready to fact-check?</h2>
          <p className="mt-3 text-sm text-[var(--text-muted)]">No account needed. Start verifying claims instantly.</p>
          <Link
            to="/analyze"
            className="mt-8 inline-flex items-center gap-2.5 rounded-2xl bg-amber-400 px-8 py-3 text-sm font-bold uppercase tracking-[0.15em] text-black transition-all duration-200 hover:bg-amber-300 hover:shadow-[0_0_28px_rgba(245,165,36,0.35)] active:scale-95"
          >
            Open Analyzer
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </section>
      </div>
    </main>
  )
}
