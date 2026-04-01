export function validateAnalysisInput(text: string): string | null {
  const trimmed = text.trim()
  if (!trimmed) return 'Please paste a headline, article, or post.'
  if (trimmed.length < 10) return 'Enter at least 10 characters.'
  if (trimmed.length > 5000) return 'Input must stay under 5000 characters.'
  return null
}
