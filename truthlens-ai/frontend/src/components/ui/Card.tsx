import { PropsWithChildren } from 'react'

type CardProps = PropsWithChildren<{
  className?: string
}>

export function Card({ children, className = '' }: CardProps) {
  return (
    <section
      className={`rounded-2xl border border-[var(--line)] bg-[var(--bg-panel)] p-5 shadow-[0_20px_80px_rgba(0,0,0,0.28)] backdrop-blur ${className}`}
    >
      {children}
    </section>
  )
}
