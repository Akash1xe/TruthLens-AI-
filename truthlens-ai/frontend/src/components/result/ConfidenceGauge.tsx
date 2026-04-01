import { useEffect, useState } from 'react'

type ConfidenceGaugeProps = {
  confidence: number
}

export function ConfidenceGauge({ confidence }: ConfidenceGaugeProps) {
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setDisplayValue(confidence))
    return () => window.cancelAnimationFrame(frame)
  }, [confidence])

  const toneClass = confidence <= 40 ? 'text-red-300' : confidence <= 70 ? 'text-amber-200' : 'text-emerald-300'

  const ringStyle = {
    background: `conic-gradient(from 180deg, rgba(255,255,255,0.08) 0deg, rgba(255,255,255,0.08) ${Math.max(
      0,
      360 - displayValue * 3.6,
    )}deg, currentColor ${Math.max(0, 360 - displayValue * 3.6)}deg, currentColor 360deg)`,
  }

  return (
    <div className={`relative flex h-40 w-40 items-center justify-center rounded-full border border-white/10 bg-black/25 ${toneClass}`}>
      <div className="absolute inset-3 rounded-full opacity-90 transition-all duration-700" style={ringStyle} />
      <div className="absolute inset-6 rounded-full border border-white/10 bg-[var(--bg-panel-strong)]" />
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.06),transparent_55%)]" />
      <div className="relative text-center font-mono">
        <div className="text-4xl font-semibold">{confidence}</div>
        <div className="mt-1 text-[10px] uppercase tracking-[0.32em] text-[var(--text-muted)]">Confidence</div>
      </div>
    </div>
  )
}
