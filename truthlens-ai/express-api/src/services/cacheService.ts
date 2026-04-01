import crypto from 'crypto'

import Redis from 'ioredis'

import { CACHE_TTL_SECONDS } from '../config/constants'
import { env } from '../config/env'
import { AIResponse } from '../types/pipeline'

type CacheEntry = {
  expiresAt: number
  value: AIResponse
}

class CacheService {
  private readonly memoryCache = new Map<string, CacheEntry>()

  private readonly redis = env.REDIS_URL ? new Redis(env.REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: 1 }) : null

  async get(text: string): Promise<AIResponse | null> {
    const key = this.buildKey(text)

    if (this.redis) {
      try {
        if (this.redis.status === 'wait') {
          await this.redis.connect()
        }
        const raw = await this.redis.get(key)
        return raw ? (JSON.parse(raw) as AIResponse) : null
      } catch (error) {
        console.error('Cache get failed:', error)
      }
    }

    const entry = this.memoryCache.get(key)
    if (!entry) {
      return null
    }
    if (entry.expiresAt < Date.now()) {
      this.memoryCache.delete(key)
      return null
    }
    return entry.value
  }

  async set(text: string, result: AIResponse): Promise<void> {
    const key = this.buildKey(text)

    if (this.redis) {
      try {
        if (this.redis.status === 'wait') {
          await this.redis.connect()
        }
        await this.redis.set(key, JSON.stringify(result), 'EX', CACHE_TTL_SECONDS)
        return
      } catch (error) {
        console.error('Cache set failed:', error)
      }
    }

    this.memoryCache.set(key, {
      value: result,
      expiresAt: Date.now() + CACHE_TTL_SECONDS * 1000,
    })
  }

  private buildKey(text: string): string {
    return crypto.createHash('sha256').update(text).digest('hex')
  }
}

export const cacheService = new CacheService()
