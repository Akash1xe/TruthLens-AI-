import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'

import { REACT_ORIGIN } from './config/constants'
import { env } from './config/env'
import { errorHandler } from './middleware/errorHandler'
import analysisRoutes from './routes/analysisRoutes'

const app = express()

app.use(
  cors({
    origin: REACT_ORIGIN,
  }),
)
app.use(helmet())
app.use(morgan('combined'))
app.use(express.json({ limit: '10mb' }))

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api', analysisRoutes)
app.use(errorHandler)

app.listen(env.PORT, () => {
  console.log(`TruthLens Express API listening on port ${env.PORT}`)
})
