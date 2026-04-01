export function Loader() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-[var(--line)] bg-[var(--bg-panel)] p-10 text-center">
      <div className="h-12 w-12 animate-spin rounded-full border-2 border-amber-300/20 border-t-amber-300" />
      <div>
        <p className="font-medium text-[var(--text-primary)]">Scanning sources and comparing claims</p>
        <p className="mt-1 text-sm text-[var(--text-muted)]">TruthLens is checking for corroboration, conflicts, and trust signals.</p>
      </div>
    </div>
  )
}
