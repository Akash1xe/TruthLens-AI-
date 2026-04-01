import { Router } from 'express'

import { analyzeController } from '../controllers/analysisController'
import {
  alertController,
  chainTrackingController,
  factCheckController,
  manipulationController,
  trustGraphController,
} from '../controllers/intelligenceController'
import { analyzeImage, analyzePDF, analyzeURL } from '../controllers/uploadController'
import { analysisRateLimiter } from '../middleware/rateLimiter'
import { imageUpload, pdfUpload } from '../middleware/uploadProxy'
import { validateInput } from '../middleware/validateInput'
import { validateURLInput } from '../middleware/validateURLInput'

const router = Router()

router.post('/analyze', analysisRateLimiter, validateInput, analyzeController)
router.post('/analyze/image', analysisRateLimiter, imageUpload.single('file'), analyzeImage)
router.post('/analyze/url', analysisRateLimiter, validateURLInput, analyzeURL)
router.post('/analyze/pdf', analysisRateLimiter, pdfUpload.single('file'), analyzePDF)
router.post('/fact-check', analysisRateLimiter, factCheckController)
router.post('/detect-manipulation', analysisRateLimiter, manipulationController)
router.post('/track-chain', analysisRateLimiter, chainTrackingController)
router.get('/trust-graph', analysisRateLimiter, trustGraphController)
router.post('/alerts', analysisRateLimiter, alertController)

export default router
