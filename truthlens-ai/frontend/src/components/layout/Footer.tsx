import { Link } from 'react-router-dom'

const footerLinks = {
  Product: [
    { label: 'Analyze', to: '/analyze' },
    { label: 'Dashboard', to: '/dashboard' },
    { label: 'History', to: '/history' },
  ],
  Company: [
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ],
}

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black/20 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/15 border border-amber-400/30">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-400">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                  <path d="M11 8v6M8 11h6" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-bold text-[var(--text-primary)]">TruthLens AI</p>
                <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-amber-400/70">Fact-Check Engine</p>
              </div>
            </div>
            <p className="text-sm leading-6 text-[var(--text-muted)]">
              AI-powered misinformation detection. Analyze headlines, articles, URLs, and images instantly.
            </p>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber-400/70 mb-4">{section}</p>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Status */}
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-amber-400/70 mb-4">System</p>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
              </span>
              <p className="text-sm text-[var(--text-muted)]">All systems operational</p>
            </div>
            <p className="mt-4 text-xs text-[var(--text-muted)]/60">
              AI models online · Avg response &lt; 8s
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="font-mono text-xs text-[var(--text-muted)]/50">
            © {new Date().getFullYear()} TruthLens AI. Built for truth.
          </p>
          <p className="font-mono text-xs text-[var(--text-muted)]/40">
            Powered by AI · React · FastAPI
          </p>
        </div>
      </div>
    </footer>
  )
}
