import { create } from 'zustand'

import * as api from '../services/api'
import { AdvancedAnalysisResult, AnalysisResult, AnalysisStatus } from '../types/analysis'

export type InputMode = 'text' | 'image' | 'url' | 'voice' | 'pdf'

interface AnalysisStore {
  result: AnalysisResult | null
  advancedResult: AdvancedAnalysisResult | null
  status: AnalysisStatus
  error: string | null
  inputText: string
  activeInputType: InputMode
  selectedFile: File | null
  inputURL: string
  voiceTranscript: string
  isSlow: boolean
  setInputText: (text: string) => void
  setActiveInputType: (type: InputMode) => void
  setSelectedFile: (file: File | null) => void
  setInputURL: (url: string) => void
  setVoiceTranscript: (text: string) => void
  analyze: () => Promise<void>
  reset: () => void
}

export const useAnalysisStore = create<AnalysisStore>((set, get) => ({
  result: null,
  advancedResult: null,
  status: 'idle',
  error: null,
  inputText: '',
  activeInputType: 'text',
  selectedFile: null,
  inputURL: '',
  voiceTranscript: '',
  isSlow: false,
  setInputText: (text) => set({ inputText: text }),
  setActiveInputType: (type) => set({ activeInputType: type, error: null }),
  setSelectedFile: (file) => set({ selectedFile: file, error: null }),
  setInputURL: (url) => set({ inputURL: url, error: null }),
  setVoiceTranscript: (text) => set({ voiceTranscript: text, error: null }),
  analyze: async () => {
    set({ status: 'loading', error: null, result: null, advancedResult: null, isSlow: false })
    const slowTimer = window.setTimeout(() => {
      if (get().status === 'loading') {
        set({ isSlow: true })
      }
    }, 10_000)

    try {
      const state = get()
      let result: AnalysisResult

      switch (state.activeInputType) {
        case 'text': {
          const text = state.inputText.trim()
          if (text.length < 10) throw new Error('Please enter at least 10 characters to analyze.')
          const voiceOrigin = state.voiceTranscript.trim() && state.voiceTranscript.trim() === text
          result = await api.analyzeText(text, voiceOrigin ? 'voice' : 'text')
          if (voiceOrigin) {
            result.source_label = result.source_label ?? 'Voice input'
          }
          break
        }
        case 'voice': {
          const transcript = state.voiceTranscript.trim() || state.inputText.trim()
          if (transcript.length < 10) throw new Error('No voice transcript is ready to analyze yet.')
          result = await api.analyzeText(transcript, 'voice')
          result.source_label = result.source_label ?? 'Voice input'
          break
        }
        case 'image':
          if (!state.selectedFile) throw new Error('No image selected')
          result = await api.analyzeImage(state.selectedFile)
          break
        case 'url':
          if (!state.inputURL.trim()) throw new Error('Please enter a URL to analyze.')
          result = await api.analyzeURL(state.inputURL.trim())
          break
        case 'pdf':
          if (!state.selectedFile) throw new Error('No PDF selected')
          result = await api.analyzePDF(state.selectedFile)
          break
      }

      const advancedResult = await loadAdvancedResults(get(), result)
      set({ result, advancedResult, status: 'success', error: null, isSlow: false })
    } catch (error) {
      set({
        status: 'error',
        error: error instanceof Error ? error.message : 'Something went wrong.',
        isSlow: false,
      })
    } finally {
      window.clearTimeout(slowTimer)
    }
  },
  reset: () =>
    set({
      result: null,
      advancedResult: null,
      status: 'idle',
      error: null,
      inputText: '',
      activeInputType: 'text',
      selectedFile: null,
      inputURL: '',
      voiceTranscript: '',
      isSlow: false,
    }),
}))

function buildAdvancedPayload(state: Pick<AnalysisStore, 'inputText' | 'inputURL' | 'voiceTranscript'>, result: AnalysisResult) {
  // Prefer the normalized backend text so advanced features work for OCR, URL scraping, and PDF flows too.
  const normalized = result.normalized_text?.trim()
  const fallbackContent = state.inputText.trim() || state.voiceTranscript.trim() || normalized || ''
  const content = normalized || fallbackContent

  if (content.length < 20) {
    return null
  }

  const titleFromText = content.split(/[\n.!?]/)[0]?.trim() ?? ''
  const title =
    result.scraped_title?.trim() ||
    titleFromText ||
    state.inputURL.trim() ||
    'Untitled claim'

  return {
    title: title.slice(0, 300),
    content: content.slice(0, 10000),
  }
}

async function loadAdvancedResults(
  state: Pick<AnalysisStore, 'inputText' | 'inputURL' | 'voiceTranscript'>,
  result: AnalysisResult,
): Promise<AdvancedAnalysisResult | null> {
  // Advanced panels are additive; failures here should never block the main verdict experience.
  const payload = buildAdvancedPayload(state, result)

  const [factCheck, manipulation, chain, trustGraph, alert] = await Promise.allSettled([
    payload ? api.factCheck(payload) : Promise.resolve(null),
    payload ? api.detectManipulation(payload) : Promise.resolve(null),
    payload ? api.trackChain(payload) : Promise.resolve([]),
    api.getTrustGraph(),
    payload ? api.getAlerts(payload) : Promise.resolve(null),
  ])

  return {
    factCheck: factCheck.status === 'fulfilled' ? factCheck.value : null,
    manipulation: manipulation.status === 'fulfilled' ? manipulation.value : null,
    chain: chain.status === 'fulfilled' ? chain.value : [],
    trustGraph: trustGraph.status === 'fulfilled' ? trustGraph.value : null,
    alert: alert.status === 'fulfilled' ? alert.value : null,
  }
}
