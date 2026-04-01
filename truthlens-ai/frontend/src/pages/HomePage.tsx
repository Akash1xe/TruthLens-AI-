import { InputPanel } from '../components/input/InputPanel'
import { AlertBanner } from '../components/result/AlertBanner'
import { ChainTimeline } from '../components/result/ChainTimeline'
import { ClaimsList } from '../components/result/ClaimsList'
import { ExplanationPanel } from '../components/result/ExplanationPanel'
import { FactCheckPanel } from '../components/result/FactCheckPanel'
import { ManipulationMeter } from '../components/result/ManipulationMeter'
import { SourcesList } from '../components/result/SourcesList'
import { TrustGraph } from '../components/result/TrustGraph'
import { VerdictCard } from '../components/result/VerdictCard'
import { Loader } from '../components/ui/Loader'
import { useAnalysisStore } from '../store/analysisStore'
import { formatTimestamp } from '../utils/formatters'

export function HomePage() {
  const { result, advancedResult, status, error, isSlow } = useAnalysisStore()

  return (
    <main className="scanlines min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <header className="rounded-[2rem] border border-white/10 bg-black/10 p-6 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)] lg:items-end">
            <div className="space-y-5">
              <p className="font-mono text-xs uppercase tracking-[0.34em] text-amber-300/80">TruthLens AI</p>
              <div className="space-y-4">
                <h1 className="max-w-4xl text-4xl font-bold leading-tight text-[var(--text-primary)] sm:text-5xl">
                  Investigate claims before they spread.
                </h1>
                <p className="max-w-2xl text-base leading-7 text-[var(--text-muted)]">
                  Paste a headline, article, social post, screenshot, URL, spoken prompt, or PDF and get a verdict, confidence score,
                  explanation, and source trail in one pass.
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <div className="rounded-2xl border border-white/10 bg-black/20 px-5 py-4">
                <p className="font-mono text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">System Status</p>
                <p className="mt-3 text-sm text-[var(--text-primary)]">
                  {status === 'loading' ? 'Analysis in progress' : result ? 'Ready with latest report' : 'Waiting for input'}
                </p>
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  {status === 'loading'
                    ? 'Claims, sources, and trust signals are being compared.'
                    : 'Use any supported input type and keep your current workflow unchanged.'}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/20 px-5 py-4">
                <p className="font-mono text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">Last Analysis</p>
                <p className="mt-3 text-sm text-[var(--text-primary)]">
                  {result ? formatTimestamp(result.timestamp) : 'No analyses yet'}
                </p>
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  {result ? `${result.verdict} with ${result.confidence}% confidence` : 'Run a check to populate the live report panel.'}
                </p>
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
          <div className="space-y-6">
            <InputPanel />

            {status === 'loading' ? <Loader /> : null}
            {status === 'loading' && isSlow ? <p className="text-sm text-amber-200">This is taking longer than usual...</p> : null}
            {status === 'error' && error ? (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-red-200">{error}</div>
            ) : null}
          </div>

          <aside className="grid gap-6 self-start md:grid-cols-2 xl:grid-cols-1">
            <div className="rounded-3xl border border-white/10 bg-black/15 p-6">
              <p className="font-mono text-xs uppercase tracking-[0.28em] text-[var(--text-muted)]">Investigator Notes</p>
              <ul className="mt-4 space-y-3 text-sm leading-7 text-[var(--text-muted)]">
                <li>TruthLens defaults to `UNVERIFIED` when evidence is sparse or conflicting.</li>
                <li>Trusted sources carry more weight than newly created or known misinformation domains.</li>
                <li>Images, URLs, voice transcripts, and PDFs are normalized into text before analysis.</li>
              </ul>
            </div>

            {result ? (
              <div className="rounded-3xl border border-white/10 bg-black/15 p-6">
                <p className="font-mono text-xs uppercase tracking-[0.28em] text-[var(--text-muted)]">Live Snapshot</p>
                <div className="mt-4 space-y-4">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">Verdict</p>
                    <p className="mt-2 text-2xl font-bold text-[var(--text-primary)]">{result.verdict}</p>
                  </div>
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">Confidence</p>
                    <p className="mt-2 text-lg text-[var(--text-primary)]">{result.confidence}%</p>
                  </div>
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">Sources</p>
                    <p className="mt-2 text-sm text-[var(--text-primary)]">{result.sources.length} linked references</p>
                  </div>
                </div>
              </div>
            ) : null}
          </aside>
        </section>

        <section className="space-y-6">
          {!result && status === 'idle' ? (
            <div className="grid gap-6 xl:grid-cols-3">
              <div className="rounded-3xl border border-white/10 bg-black/15 p-6">
                <p className="font-mono text-xs uppercase tracking-[0.28em] text-[var(--text-muted)]">Step 01</p>
                <h3 className="mt-3 text-lg font-semibold text-[var(--text-primary)]">Choose your input</h3>
                <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">
                  Start from text, URL, screenshot, voice, or PDF without changing the underlying analysis workflow.
                </p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-black/15 p-6">
                <p className="font-mono text-xs uppercase tracking-[0.28em] text-[var(--text-muted)]">Step 02</p>
                <h3 className="mt-3 text-lg font-semibold text-[var(--text-primary)]">Run the pipeline</h3>
                <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">
                  TruthLens extracts claims, collects evidence, scores trust, and assembles the verdict automatically.
                </p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-black/15 p-6">
                <p className="font-mono text-xs uppercase tracking-[0.28em] text-[var(--text-muted)]">Step 03</p>
                <h3 className="mt-3 text-lg font-semibold text-[var(--text-primary)]">Review the outcome</h3>
                <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">
                  The final screen shows the verdict, confidence, extracted claims, and supporting source trail.
                </p>
              </div>
            </div>
          ) : null}

          {status === 'success' && result ? (
            <>
              {advancedResult?.alert ? <AlertBanner alert={advancedResult.alert} /> : null}

              <div className="grid gap-6 2xl:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)]">
                <VerdictCard result={result} />
                <ExplanationPanel result={result} />
              </div>

              <div className="grid gap-6 2xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
                <ClaimsList claims={result.claims} />
                <SourcesList sources={result.sources} />
              </div>

              {advancedResult ? (
                <>
                  {advancedResult.factCheck || advancedResult.manipulation ? (
                    <div className="grid gap-6 2xl:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)]">
                      {advancedResult.factCheck ? <FactCheckPanel result={advancedResult.factCheck} /> : null}
                      {advancedResult.manipulation ? <ManipulationMeter result={advancedResult.manipulation} /> : null}
                    </div>
                  ) : null}

                  {advancedResult.chain.length > 0 || advancedResult.trustGraph ? (
                    <div className="grid gap-6 2xl:grid-cols-[minmax(340px,0.8fr)_minmax(0,1.2fr)]">
                      {advancedResult.chain.length > 0 ? <ChainTimeline steps={advancedResult.chain} /> : null}
                      {advancedResult.trustGraph ? <TrustGraph graph={advancedResult.trustGraph} /> : null}
                    </div>
                  ) : null}
                </>
              ) : null}
            </>
          ) : null}
        </section>
      </div>
    </main>
  )
}
