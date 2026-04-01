import { ChangeEvent, DragEvent, KeyboardEvent, useMemo } from 'react'

import { InputMode, useAnalysisStore } from '../../store/analysisStore'
import { validateAnalysisInput } from '../../utils/validators'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { VoiceInputButton } from './VoiceInputButton'

const TEXT_LIMIT = 5000
const IMAGE_LIMIT = 10 * 1024 * 1024
const PDF_LIMIT = 20 * 1024 * 1024

const TABS: { id: InputMode; label: string; desc: string; icon: React.ReactNode }[] = [
  { 
    id: 'text', 
    label: 'Text', 
    desc: 'Paste content directly',
    icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg> 
  },
  { 
    id: 'image', 
    label: 'Image', 
    desc: 'Extract from screenshots',
    icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg> 
  },
  { 
    id: 'url', 
    label: 'URL', 
    desc: 'Scrape a live article',
    icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg> 
  },
  { 
    id: 'voice', 
    label: 'Voice', 
    desc: 'Capture a spoken claim',
    icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" /></svg> 
  },
  { 
    id: 'pdf', 
    label: 'PDF', 
    desc: 'Read a document file',
    icon: <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /></svg> 
  },
]

const LOADING_LABELS: Record<InputMode, string> = {
  text: 'Analyzing...',
  image: 'Extracting text from image...',
  url: 'Scraping article...',
  voice: 'Analyzing your statement...',
  pdf: 'Reading document...',
}

export function InputPanel() {
  const {
    inputText,
    inputURL,
    voiceTranscript,
    activeInputType,
    selectedFile,
    status,
    setInputText,
    setInputURL,
    setSelectedFile,
    setVoiceTranscript,
    setActiveInputType,
    analyze,
    reset,
  } = useAnalysisStore()

  const textValidation = validateAnalysisInput(inputText)
  const isURLValid = useMemo(() => {
    if (!inputURL.trim()) return false
    try {
      const parsed = new URL(inputURL)
      return ['http:', 'https:'].includes(parsed.protocol)
    } catch {
      return false
    }
  }, [inputURL])

  const isAnalyzeDisabled =
    status === 'loading' ||
    (activeInputType === 'text' && Boolean(textValidation)) ||
    (activeInputType === 'image' && !selectedFile) ||
    (activeInputType === 'url' && !isURLValid) ||
    (activeInputType === 'voice' && voiceTranscript.trim().length < 10) ||
    (activeInputType === 'pdf' && !selectedFile)

  const handleTextKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.ctrlKey && event.key === 'Enter' && !isAnalyzeDisabled) {
      void analyze()
    }
  }

  const handleFileSelection = (event: ChangeEvent<HTMLInputElement>, expected: 'image' | 'pdf') => {
    const file = event.target.files?.[0] ?? null
    if (!file) return

    if (expected === 'image') {
      if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type) || file.size > IMAGE_LIMIT) {
        setSelectedFile(null)
        return
      }
    }

    if (expected === 'pdf') {
      if (file.type !== 'application/pdf' || file.size > PDF_LIMIT) {
        setSelectedFile(null)
        return
      }
    }

    setSelectedFile(file)
  }

  const handleDrop = (event: DragEvent<HTMLLabelElement>, expected: 'image' | 'pdf') => {
    event.preventDefault()
    const file = event.dataTransfer.files?.[0]
    if (!file) return
    if (expected === 'image' && ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type) && file.size <= IMAGE_LIMIT) {
      setSelectedFile(file)
    }
    if (expected === 'pdf' && file.type === 'application/pdf' && file.size <= PDF_LIMIT) {
      setSelectedFile(file)
    }
  }

  const handleVoiceTranscript = (text: string) => {
    setVoiceTranscript(text)
    setInputText(text)
    setActiveInputType('text')
  }

  return (
    <Card className="relative overflow-hidden border-amber-200/10 bg-[var(--bg-panel-strong)]">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-300/50 to-transparent" />
      <div className="space-y-6 border-b border-white/10 pb-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-amber-300/80">Analysis Intake</p>
            <h2 className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">Choose a source and investigate it in place</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-muted)]">
              Pick an input type, add the evidence, and run the existing verification pipeline without changing the current flow.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[var(--text-muted)]">Quick Action</p>
            <p className="mt-2 text-sm text-[var(--text-primary)]">Press `Ctrl + Enter` from the text tab to analyze instantly.</p>
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveInputType(tab.id)}
              className={`flex flex-col rounded-2xl border px-4 py-3 text-left transition ${
                activeInputType === tab.id
                  ? 'border-amber-300/40 bg-amber-300/10 text-amber-100'
                  : 'border-white/10 bg-black/20 text-[var(--text-muted)] hover:bg-black/30'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className={activeInputType === tab.id ? 'text-amber-400' : 'text-[var(--text-muted)]/70'}>
                  {tab.icon}
                </span>
                <p className="font-mono text-[11px] uppercase tracking-[0.24em]">{tab.label}</p>
              </div>
              <p className={`text-xs mt-auto ${activeInputType === tab.id ? 'opacity-90' : 'opacity-60'}`}>
                {tab.desc}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-[1.75rem] border border-white/10 bg-black/15 p-4 sm:p-5">
        {activeInputType === 'text' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">Text Evidence</p>
                <p className="mt-1 text-sm text-[var(--text-muted)]">Paste a headline, article excerpt, or social post.</p>
              </div>
              <p className="hidden font-mono text-xs text-[var(--text-muted)] sm:block">{inputText.length}/{TEXT_LIMIT}</p>
            </div>
            <textarea
              value={inputText}
              onChange={(event) => setInputText(event.target.value)}
              onKeyDown={handleTextKeyDown}
              maxLength={TEXT_LIMIT}
              placeholder="Paste a news headline, article, or social media post..."
              className="min-h-[220px] w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-4 text-base leading-7 text-[var(--text-primary)] outline-none transition placeholder:text-stone-500 focus:border-amber-300/40 focus:ring-2 focus:ring-amber-300/10"
            />
            <p className="mt-3 font-mono text-xs text-[var(--text-muted)]">{inputText.length}/{TEXT_LIMIT} characters</p>
          </div>
        ) : null}

        {activeInputType === 'image' ? (
          <FileDropZone
            title="Image Evidence"
            accept="image/jpeg,image/png,image/webp,image/gif"
            file={selectedFile}
            helper="We'll extract text from this image automatically"
            onChange={(event) => handleFileSelection(event, 'image')}
            onDrop={(event) => handleDrop(event, 'image')}
            onRemove={() => setSelectedFile(null)}
          />
        ) : null}

        {activeInputType === 'url' ? (
          <div className="space-y-3">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">Article URL</p>
              <p className="mt-1 text-sm text-[var(--text-muted)]">Provide a public article link for scraping and verification.</p>
            </div>
            <input
              type="url"
              value={inputURL}
              onChange={(event) => setInputURL(event.target.value)}
              placeholder="https://newssite.com/article-title"
              className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-4 text-base text-[var(--text-primary)] outline-none placeholder:text-stone-500 focus:border-amber-300/40 focus:ring-2 focus:ring-amber-300/10"
            />
            <div className="mt-3 flex items-center gap-3 text-sm">
              <span className={isURLValid ? 'text-emerald-300' : 'text-red-300'}>{isURLValid ? 'Valid URL' : 'Enter a valid URL'}</span>
              <span className="text-[var(--text-muted)]">We'll scrape and analyze the article</span>
            </div>
          </div>
        ) : null}

        {activeInputType === 'voice' ? (
          <VoiceInputButton
            disabled={status === 'loading'}
            onTranscript={handleVoiceTranscript}
            onError={(message) => setVoiceTranscript(message)}
          />
        ) : null}

        {activeInputType === 'pdf' ? (
          <FileDropZone
            title="PDF Evidence"
            accept="application/pdf"
            file={selectedFile}
            helper="First 4000 characters will be analyzed"
            onChange={(event) => handleFileSelection(event, 'pdf')}
            onDrop={(event) => handleDrop(event, 'pdf')}
            onRemove={() => setSelectedFile(null)}
          />
        ) : null}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          {activeInputType === 'text' && textValidation && inputText.length > 0 ? <p className="text-sm text-red-300">{textValidation}</p> : null}
          {activeInputType === 'voice' && voiceTranscript ? (
            <p className="text-sm text-[var(--text-muted)]">Transcript captured. Review it in the Text tab before analyzing if needed.</p>
          ) : null}
        </div>
        <div className="flex gap-3">
          <Button
            type="button"
            onClick={reset}
            className="border-white/10 bg-stone-900 text-[var(--text-primary)] hover:bg-stone-800"
          >
            Clear
          </Button>
          <Button type="button" onClick={() => void analyze()} disabled={isAnalyzeDisabled}>
            {status === 'loading' ? LOADING_LABELS[activeInputType] : 'Analyze'}
          </Button>
        </div>
      </div>
    </Card>
  )
}

type FileDropZoneProps = {
  title: string
  accept: string
  file: File | null
  helper: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  onDrop: (event: DragEvent<HTMLLabelElement>) => void
  onRemove: () => void
}

function FileDropZone({ title, accept, file, helper, onChange, onDrop, onRemove }: FileDropZoneProps) {
  return (
    <div className="space-y-4">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.24em] text-[var(--text-muted)]">{title}</p>
        <p className="mt-1 text-sm text-[var(--text-muted)]">{helper}</p>
      </div>
      <label
        onDragOver={(event) => event.preventDefault()}
        onDrop={onDrop}
        className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-black/25 px-6 py-10 text-center"
      >
        <input type="file" accept={accept} onChange={onChange} className="hidden" />
        {file ? (
          <div className="space-y-2">
            <p className="text-base font-semibold text-[var(--text-primary)]">{file.name}</p>
            <p className="text-sm text-[var(--text-muted)]">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-base font-semibold text-[var(--text-primary)]">Drag and drop a file here, or click to browse</p>
            <p className="text-sm text-[var(--text-muted)]">Accepted by the current pipeline.</p>
          </div>
        )}
      </label>
      {file ? (
        <Button
          type="button"
          onClick={onRemove}
          className="border-white/10 bg-stone-900 text-[var(--text-primary)] hover:bg-stone-800"
        >
          Remove
        </Button>
      ) : null}
    </div>
  )
}
