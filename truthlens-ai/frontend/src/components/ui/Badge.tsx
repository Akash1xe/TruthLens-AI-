import { PropsWithChildren } from 'react'

type BadgeProps = PropsWithChildren<{
  className?: string
}>

export function Badge({ children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] ${className}`}
    >
      {children}
    </span>
  )
}
