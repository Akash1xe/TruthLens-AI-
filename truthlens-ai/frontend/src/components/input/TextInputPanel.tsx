import { KeyboardEvent } from 'react'

import { useAnalysisStore } from '../../store/analysisStore'
import { validateAnalysisInput } from '../../utils/validators'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

const MAX_CHARACTERS = 5000

export function TextInputPanel() {
  const { inputText, setInputText, analyze, reset, status } = useAnalysisStore()
  const validationError = validateAnalysisInput(inputText)

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.ctrlKey && event.key === 'Enter' && status !== 'loading' && !validationError) {
      void analyze()
    }
  }

  return (
    <Card className="relative overflow-hidden border-amber-200/10 bg-[var(--bg-panel-strong)]">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/50 to-transparent" />
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber-300/80">Evidence Intake</p>
          <h2 className="mt-2 text-xl font-semibold text-[var(--text-primary)]">Drop in a headline, article, or post for review</h2>
        </div>
        <p className="hidden text-right font-mono text-xs text-[var(--text-muted)] sm:block">Ctrl + Enter to analyze</p>
      </div>

      <textarea
        value={inputText}
        onChange={(event) => setInputText(event.target.value)}
        onKeyDown={handleKeyDown}
        maxLength={MAX_CHARACTERS}
        placeholder="Paste a news headline, article, or social media post..."
        className="mt-6 min-h-[220px] w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-4 text-base leading-7 text-[var(--text-primary)] outline-none transition placeholder:text-stone-500 focus:border-amber-300/40 focus:ring-2 focus:ring-amber-300/10"
      />

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-xs text-[var(--text-muted)]">{inputText.length}/{MAX_CHARACTERS} characters</p>
          {validationError && inputText.length > 0 ? <p className="mt-1 text-sm text-red-300">{validationError}</p> : null}
        </div>
        <div className="flex gap-3">
          {inputText ? (
            <Button
              type="button"
              onClick={reset}
              className="border-white/10 bg-stone-900 text-[var(--text-primary)] hover:bg-stone-800"
            >
              Clear
            </Button>
          ) : null}
          <Button type="button" onClick={() => void analyze()} disabled={status === 'loading' || Boolean(validationError)}>
            {status === 'loading' ? 'Analyzing...' : 'Analyze'}
          </Button>
        </div>
      </div>
    </Card>
  )
}
