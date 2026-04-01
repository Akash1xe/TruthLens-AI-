import { Source } from '../types/analysis'

export function formatDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export function formatTimestamp(timestamp: string): string {
  try {
    return new Date(timestamp).toLocaleString()
  } catch {
    return timestamp
  }
}

export function getSourceTone(score: Source['trust_score']): string {
  if (score >= 80) return 'bg-emerald-500/15 text-emerald-300 border-emerald-400/20'
  if (score >= 50) return 'bg-amber-500/15 text-amber-200 border-amber-400/20'
  return 'bg-red-500/15 text-red-300 border-red-400/20'
}

export function getVerdictTone(verdict: 'TRUE' | 'FALSE' | 'UNVERIFIED'): string {
  if (verdict === 'TRUE') return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
  if (verdict === 'FALSE') return 'text-red-400 border-red-500/30 bg-red-500/10'
  return 'text-amber-300 border-amber-500/30 bg-amber-500/10'
}
