import { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Analyze', to: '/analyze' },
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'History', to: '/history' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/10 bg-[rgba(9,9,9,0.88)] backdrop-blur-xl'
          : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-2.5 group">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/15 border border-amber-400/30 transition-all duration-200 group-hover:bg-amber-400/25">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-400">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
              <path d="M11 8v6M8 11h6" />
            </svg>
          </span>
          <div className="flex flex-col leading-none">
            <span className="text-sm font-bold tracking-wide text-[var(--text-primary)]">TruthLens</span>
            <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-amber-400/70">AI</span>
          </div>
        </NavLink>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative px-3.5 py-1.5 font-mono text-xs uppercase tracking-[0.18em] transition-colors duration-200 rounded-lg ${
                  isActive
                    ? 'text-amber-400 bg-amber-400/10'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-white/5'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* CTA Button */}
        <NavLink
          to="/analyze"
          className="hidden md:flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] text-black transition-all duration-200 hover:bg-amber-300 hover:shadow-[0_0_20px_rgba(245,165,36,0.35)] active:scale-95"
        >
          Analyze Now
        </NavLink>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex h-9 w-9 flex-col items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 md:hidden transition-colors hover:bg-white/10"
          aria-label="Toggle menu"
        >
          <span className={`block h-px w-4 bg-[var(--text-primary)] transition-all duration-300 ${menuOpen ? 'translate-y-[3px] rotate-45' : ''}`} />
          <span className={`block h-px w-4 bg-[var(--text-primary)] transition-all duration-300 ${menuOpen ? 'opacity-0' : ''}`} />
          <span className={`block h-px w-4 bg-[var(--text-primary)] transition-all duration-300 ${menuOpen ? '-translate-y-[3px] -rotate-45' : ''}`} />
        </button>
      </div>

      {/* Mobile menu */}
      <div
        className={`overflow-hidden border-t border-white/10 bg-[rgba(9,9,9,0.96)] backdrop-blur-xl transition-all duration-300 md:hidden ${
          menuOpen ? 'max-h-96 py-4' : 'max-h-0'
        }`}
      >
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `block px-6 py-3 font-mono text-xs uppercase tracking-[0.2em] transition-colors ${
                isActive ? 'text-amber-400' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
        <div className="px-6 pt-3">
          <NavLink
            to="/analyze"
            className="flex w-full items-center justify-center rounded-xl bg-amber-400 py-2.5 text-xs font-bold uppercase tracking-[0.15em] text-black"
          >
            Analyze Now
          </NavLink>
        </div>
      </div>
    </nav>
  )
}
