import {
  AlertResult,
  AnalysisResult,
  ChainStep,
  FactCheckResult,
  ManipulationResult,
  TrustGraphData,
} from '../types/analysis'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

async function request<T>(input: string, init: RequestInit, timeoutMs: number): Promise<T> {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await fetch(input, {
      ...init,
      signal: controller.signal,
    })

    if (!response.ok) {
      const payload = (await response.json().catch(() => null)) as { error?: string } | null
      throw new Error(payload?.error ?? 'Unable to analyze this request right now.')
    }

    return (await response.json()) as T
  } catch (error) {
    if (!navigator.onLine) {
      throw new Error('No internet connection')
    }

    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('The request took too long. Please try again.')
    }

    if (error instanceof Error) {
      throw error
    }

    throw new Error('Unexpected network error')
  } finally {
    window.clearTimeout(timeout)
  }
}

export async function analyzeText(text: string, type: 'text' | 'voice' = 'text'): Promise<AnalysisResult> {
  return request<AnalysisResult>(
    `${API_URL}/api/analyze`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ text, type }),
    },
    30_000,
  )
}

export async function analyzeImage(file: File): Promise<AnalysisResult> {
  const form = new FormData()
  form.append('file', file)
  return request<AnalysisResult>(
    `${API_URL}/api/analyze/image`,
    {
      method: 'POST',
      body: form,
    },
    60_000,
  )
}

export async function analyzeURL(url: string): Promise<AnalysisResult> {
  return request<AnalysisResult>(
    `${API_URL}/api/analyze/url`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url }),
    },
    60_000,
  )
}

export async function analyzePDF(file: File): Promise<AnalysisResult> {
  const form = new FormData()
  form.append('file', file)
  return request<AnalysisResult>(
    `${API_URL}/api/analyze/pdf`,
    {
      method: 'POST',
      body: form,
    },
    30_000,
  )
}

type NewsContentPayload = {
  title: string
  content: string
}

export async function factCheck(payload: NewsContentPayload): Promise<FactCheckResult> {
  return request<FactCheckResult>(
    `${API_URL}/api/fact-check`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    },
    30_000,
  )
}

export async function detectManipulation(payload: NewsContentPayload): Promise<ManipulationResult> {
  return request<ManipulationResult>(
    `${API_URL}/api/detect-manipulation`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    },
    30_000,
  )
}

export async function trackChain(payload: NewsContentPayload): Promise<ChainStep[]> {
  return request<ChainStep[]>(
    `${API_URL}/api/track-chain`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    },
    30_000,
  )
}

export async function getTrustGraph(): Promise<TrustGraphData> {
  return request<TrustGraphData>(
    `${API_URL}/api/trust-graph`,
    {
      method: 'GET',
    },
    30_000,
  )
}

export async function getAlerts(payload: NewsContentPayload): Promise<AlertResult> {
  return request<AlertResult>(
    `${API_URL}/api/alerts`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    },
    30_000,
  )
}
