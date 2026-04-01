import { NextFunction, Request, Response } from 'express'
import { v4 as uuid } from 'uuid'

import { cacheService } from '../services/cacheService'
import { forwardImageToFastAPI, forwardPDFToFastAPI, forwardURLToFastAPI } from '../services/uploadGateway'
import { PublicAnalysisResponse } from '../types/pipeline'

type UploadRequest = Request & {
  file?: Express.Multer.File
}

export async function analyzeImage(req: UploadRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.file) {
      throw new Error('No file uploaded')
    }

    const result = await forwardImageToFastAPI(req.file.buffer, req.file.mimetype, req.file.originalname)
    const response: PublicAnalysisResponse = {
      ...result,
      cached: false,
      timestamp: new Date().toISOString(),
    }
    res.json(response)
  } catch (err) {
    next(err)
  }
}

export async function analyzeURL(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { url } = req.body as { url?: string }
    if (!url) {
      throw new Error('URL is required')
    }

    const cached = await cacheService.get(url)
    if (cached) {
      res.json({ ...cached, cached: true, timestamp: new Date().toISOString() })
      return
    }

    const requestId = uuid()
    const result = await forwardURLToFastAPI(url, requestId)
    await cacheService.set(url, result)

    const response: PublicAnalysisResponse = {
      ...result,
      cached: false,
      timestamp: new Date().toISOString(),
    }
    res.json(response)
  } catch (err) {
    next(err)
  }
}

export async function analyzePDF(req: UploadRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.file) {
      throw new Error('No file uploaded')
    }

    const result = await forwardPDFToFastAPI(req.file.buffer, req.file.originalname)
    const response: PublicAnalysisResponse = {
      ...result,
      cached: false,
      timestamp: new Date().toISOString(),
    }
    res.json(response)
  } catch (err) {
    next(err)
  }
}
