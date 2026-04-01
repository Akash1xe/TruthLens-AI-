import { Card } from '../ui/Card'

export function ImageUploadPanel() {
  return (
    <Card className="border-dashed border-white/10 bg-black/20">
      <p className="font-mono text-xs uppercase tracking-[0.28em] text-[var(--text-muted)]">Image Intake</p>
      <p className="mt-3 text-sm leading-6 text-[var(--text-muted)]">
        OCR is not wired yet. For the demo path, paste extracted image text into the main input panel and TruthLens will analyze it as
        `image_text` later when OCR is added.
      </p>
    </Card>
  )
}
