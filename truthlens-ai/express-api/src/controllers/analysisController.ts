import { NextFunction, Request, Response } from 'express'
import { v4 as uuidv4 } from 'uuid'

import { callAIEngine } from '../services/aiGateway'
import { cacheService } from '../services/cacheService'
import { historyService } from '../services/historyService'
import { AnalyzeInput, PublicAnalysisResponse } from '../types/pipeline'

export async function analyzeController(req: Request, res: Response, next: NextFunction): Promise<void> {
  const { text, type } = req.body as AnalyzeInput
  const requestId = uuidv4()

  try {
    if (!text) {
      throw new Error('Text input is required')
    }

    const cachedResult = await cacheService.get(text)
    if (cachedResult) {
      const response: PublicAnalysisResponse = {
        ...cachedResult,
        cached: true,
        timestamp: new Date().toISOString(),
      }
      historyService.add(response)
      res.json(response)
      return
    }

    const result = await callAIEngine({
      text,
      type,
      url: null,
      request_id: requestId,
    })

    await cacheService.set(text, result)

    const response: PublicAnalysisResponse = {
      ...result,
      cached: false,
      timestamp: new Date().toISOString(),
    }

    historyService.add(response)
    res.json(response)
  } catch (error) {
    next(error)
  }
}
