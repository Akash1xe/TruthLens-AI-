import { NextFunction, Request, Response } from 'express'

import {
  callAlertEngine,
  callChainTrackingEngine,
  callFactCheckEngine,
  callManipulationEngine,
  callTrustGraphEngine,
} from '../services/aiGateway'
import { NewsContentPayload } from '../types/pipeline'

function parseNewsContent(body: unknown): NewsContentPayload {
  const payload = body as Partial<NewsContentPayload>
  const title = payload.title?.trim()
  const content = payload.content?.trim()

  if (!title || !content) {
    throw new Error('Both title and content are required.')
  }

  return { title, content }
}

export async function factCheckController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = parseNewsContent(req.body)
    const result = await callFactCheckEngine(payload)
    res.json(result)
  } catch (error) {
    next(error)
  }
}

export async function manipulationController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = parseNewsContent(req.body)
    const result = await callManipulationEngine(payload)
    res.json(result)
  } catch (error) {
    next(error)
  }
}

export async function chainTrackingController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = parseNewsContent(req.body)
    const result = await callChainTrackingEngine(payload)
    res.json(result)
  } catch (error) {
    next(error)
  }
}

export async function alertController(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const payload = parseNewsContent(req.body)
    const result = await callAlertEngine(payload)
    res.json(result)
  } catch (error) {
    next(error)
  }
}

export async function trustGraphController(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await callTrustGraphEngine()
    res.json(result)
  } catch (error) {
    next(error)
  }
}
