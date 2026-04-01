import axios, { AxiosError } from 'axios'

import { REQUEST_TIMEOUT_MS } from '../config/constants'
import { env } from '../config/env'
import {
  AIRequest,
  AIResponse,
  AlertResponse,
  ChainStep,
  FactCheckResponse,
  ManipulationResponse,
  NewsContentPayload,
  TrustGraphResponse,
} from '../types/pipeline'

export class TimeoutError extends Error {
  constructor(message: string, public readonly requestId?: string) {
    super(message)
    this.name = 'TimeoutError'
  }
}

export class ServiceUnavailableError extends Error {
  constructor(message: string, public readonly requestId?: string) {
    super(message)
    this.name = 'ServiceUnavailableError'
  }
}

export class AIEngineError extends Error {
  constructor(message: string, public readonly requestId?: string) {
    super(message)
    this.name = 'AIEngineError'
  }
}

const client = axios.create({
  baseURL: env.FASTAPI_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
  },
})

export async function callAIEngine(payload: AIRequest): Promise<AIResponse> {
  try {
    const response = await client.post<AIResponse>('/ai/analyze', payload)
    return response.data
  } catch (error) {
    if (error instanceof AxiosError) {
      if (error.code === 'ECONNABORTED') {
        throw new TimeoutError('The AI engine took too long to respond.', payload.request_id)
      }

      if (!error.response) {
        throw new ServiceUnavailableError('The AI engine is currently unreachable.', payload.request_id)
      }

      console.error('AI engine error body:', error.response.data)
      throw new AIEngineError('The AI engine returned an invalid response.', payload.request_id)
    }

    throw new AIEngineError('Unexpected AI gateway failure.', payload.request_id)
  }
}

async function postToIntelligenceEngine<T>(path: string, payload: NewsContentPayload): Promise<T> {
  try {
    const response = await client.post<T>(path, payload)
    return response.data
  } catch (error) {
    if (error instanceof AxiosError) {
      if (error.code === 'ECONNABORTED') {
        throw new TimeoutError(`The AI engine timed out while calling ${path}.`)
      }

      if (!error.response) {
        throw new ServiceUnavailableError(`The AI engine is currently unreachable for ${path}.`)
      }

      console.error(`AI engine error body for ${path}:`, error.response.data)
      throw new AIEngineError(`The AI engine returned an invalid response for ${path}.`)
    }

    throw new AIEngineError(`Unexpected AI gateway failure for ${path}.`)
  }
}

export async function callFactCheckEngine(payload: NewsContentPayload): Promise<FactCheckResponse> {
  return postToIntelligenceEngine<FactCheckResponse>('/fact-check', payload)
}

export async function callManipulationEngine(payload: NewsContentPayload): Promise<ManipulationResponse> {
  return postToIntelligenceEngine<ManipulationResponse>('/detect-manipulation', payload)
}

export async function callChainTrackingEngine(payload: NewsContentPayload): Promise<ChainStep[]> {
  return postToIntelligenceEngine<ChainStep[]>('/track-chain', payload)
}

export async function callAlertEngine(payload: NewsContentPayload): Promise<AlertResponse> {
  return postToIntelligenceEngine<AlertResponse>('/alerts', payload)
}

export async function callTrustGraphEngine(): Promise<TrustGraphResponse> {
  try {
    const response = await client.get<TrustGraphResponse>('/trust-graph')
    return response.data
  } catch (error) {
    if (error instanceof AxiosError) {
      if (error.code === 'ECONNABORTED') {
        throw new TimeoutError('The AI engine timed out while loading /trust-graph.')
      }

      if (!error.response) {
        throw new ServiceUnavailableError('The AI engine is currently unreachable for /trust-graph.')
      }

      console.error('AI engine error body for /trust-graph:', error.response.data)
      throw new AIEngineError('The AI engine returned an invalid trust graph response.')
    }

    throw new AIEngineError('Unexpected AI gateway failure for /trust-graph.')
  }
}
