import { NextFunction, Request, Response } from 'express'

const BLOCKED_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0']
const BLOCKED_PREFIXES = ['10.', '192.168.', '169.254.', '172.16.']

export function validateURLInput(req: Request, res: Response, next: NextFunction): void {
  const { url } = req.body as { url?: string }

  if (!url || typeof url !== 'string') {
    res.status(400).json({ error: 'URL is required.', code: 'VALIDATION_ERROR' })
    return
  }

  if (url.length > 2048) {
    res.status(400).json({ error: 'URL is too long. Maximum 2048 characters.', code: 'VALIDATION_ERROR' })
    return
  }

  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    res.status(400).json({ error: 'Enter a valid http or https URL.', code: 'VALIDATION_ERROR' })
    return
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    res.status(400).json({ error: 'Only http and https URLs are allowed.', code: 'VALIDATION_ERROR' })
    return
  }

  const hostname = parsed.hostname.toLowerCase()
  if (BLOCKED_HOSTS.includes(hostname) || BLOCKED_PREFIXES.some((prefix) => hostname.startsWith(prefix))) {
    res.status(400).json({ error: 'Private or localhost URLs are not allowed.', code: 'VALIDATION_ERROR' })
    return
  }

  next()
}
