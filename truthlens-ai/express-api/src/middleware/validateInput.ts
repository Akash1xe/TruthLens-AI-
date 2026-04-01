import { NextFunction, Request, Response } from 'express'
import { z } from 'zod'

const analyzeInputSchema = z.object({
  text: z.string().trim().min(10, 'text must be at least 10 characters').max(5000, 'text must be at most 5000 characters'),
  type: z.enum(['text', 'image', 'url', 'voice', 'pdf']).default('text'),
})

export function validateInput(req: Request, res: Response, next: NextFunction): void {
  const parsed = analyzeInputSchema.safeParse(req.body)

  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message ?? 'Invalid analysis request payload.',
      code: 'VALIDATION_ERROR',
    })
    return
  }

  req.body = parsed.data
  next()
}
