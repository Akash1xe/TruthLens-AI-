import { AlertResult } from '../../types/analysis'

type AlertBannerProps = {
  alert: AlertResult
}

export function AlertBanner({ alert }: AlertBannerProps) {
  const tone = alert.alert
    ? 'border-red-500/30 bg-red-500/12 text-red-100'
    : 'border-emerald-500/20 bg-emerald-500/10 text-emerald-100'

  return (
    <div className={`result-enter rounded-2xl border px-5 py-4 ${tone}`}>
      <div className="flex items-start gap-3">
        <div className={`mt-1 h-2.5 w-2.5 rounded-full ${alert.alert ? 'bg-red-400' : 'bg-emerald-400'}`} />
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.24em] opacity-80">Fake News Alert System</p>
          <p className="mt-2 text-sm leading-6">{alert.message}</p>
        </div>
      </div>
    </div>
  )
}
