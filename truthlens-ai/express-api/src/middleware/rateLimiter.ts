import rateLimit from 'express-rate-limit'

export const analysisRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: {
    error: 'Too many analysis requests from this IP. Please wait a few minutes and try again.',
    code: 'RATE_LIMIT_EXCEEDED',
  },
})
