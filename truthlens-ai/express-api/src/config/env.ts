import { config } from 'dotenv'
import { z } from 'zod'

config()

const envSchema = z.object({
  FASTAPI_URL: z.string().url(),
  PORT: z.coerce.number().int().positive(),
  REDIS_URL: z.string().url().optional(),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  throw new Error(`Invalid environment configuration: ${parsed.error.message}`)
}

export const env = parsed.data
