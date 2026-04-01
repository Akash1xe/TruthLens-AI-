import { NextFunction, Request, Response } from 'express'

import { AIEngineError, ServiceUnavailableError, TimeoutError } from '../services/aiGateway'

type AppError = Error & {
  code?: string
  requestId?: string
  request_id?: string
  statusCode?: number
}

export function errorHandler(error: AppError, _req: Request, res: Response, _next: NextFunction): void {
  console.error('Unhandled application error:', error)

  if (error.name === 'ValidationError') {
    res.status(400).json({
      error: error.message || 'Invalid request.',
      code: 'VALIDATION_ERROR',
      request_id: error.requestId ?? error.request_id,
    })
    return
  }

  if (error instanceof TimeoutError) {
    res.status(504).json({
      error: error.message,
      code: 'TIMEOUT',
      request_id: error.requestId,
    })
    return
  }

  if (error instanceof ServiceUnavailableError) {
    res.status(503).json({
      error: error.message,
      code: 'SERVICE_UNAVAILABLE',
      request_id: error.requestId,
    })
    return
  }

  if (error instanceof AIEngineError) {
    res.status(500).json({
      error: error.message,
      code: 'AI_ENGINE_ERROR',
      request_id: error.requestId,
    })
    return
  }

  if (typeof error.statusCode === 'number') {
    res.status(error.statusCode).json({
      error: error.message || 'Request failed.',
      code: error.statusCode >= 500 ? 'UPSTREAM_ERROR' : 'REQUEST_ERROR',
      request_id: error.requestId ?? error.request_id,
    })
    return
  }

  if (error.message) {
    res.status(400).json({
      error: error.message,
      code: 'REQUEST_ERROR',
      request_id: error.requestId ?? error.request_id,
    })
    return
  }

  res.status(500).json({
    error: 'An unexpected error occurred.',
    code: 'INTERNAL_SERVER_ERROR',
    request_id: error.requestId ?? error.request_id,
  })
}
