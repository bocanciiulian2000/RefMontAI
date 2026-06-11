import { createHash } from 'crypto'
import { getDb } from '@/lib/db'

const DEFAULT_DAILY_LIMIT = 30

function getDailyLimit(route: string) {
  const envName = `REFMONTAI_${route.toUpperCase()}_DAILY_LIMIT`
  const configuredLimit = Number(process.env[envName] || process.env.REFMONTAI_API_DAILY_LIMIT)

  return Number.isInteger(configuredLimit) && configuredLimit > 0
    ? configuredLimit
    : DEFAULT_DAILY_LIMIT
}

function getApiKeyHash() {
  const keyMaterial = process.env.OPENAI_API_KEY || 'missing-openai-api-key'
  return createHash('sha256').update(keyMaterial).digest('hex')
}

function getWindowStart() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Bucharest',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

export function consumeUserApiQuota(userId: string, route: string) {
  const database = getDb()
  const apiKeyHash = getApiKeyHash()
  const windowStart = getWindowStart()
  const limit = getDailyLimit(route)

  return database.transaction(() => {
    const existing = database.prepare(`
      SELECT request_count
      FROM api_usage_windows
      WHERE user_id = ?
        AND api_key_hash = ?
        AND route = ?
        AND window_start = ?
    `).get(userId, apiKeyHash, route, windowStart) as { request_count: number } | undefined

    if (existing && existing.request_count >= limit) {
      return {
        allowed: false,
        limit,
        remaining: 0,
        resetAt: `${windowStart}T21:59:59.999Z`,
      }
    }

    const now = new Date().toISOString()
    const nextCount = (existing?.request_count ?? 0) + 1

    database.prepare(`
      INSERT INTO api_usage_windows (
        user_id, api_key_hash, route, window_start, request_count, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id, api_key_hash, route, window_start)
      DO UPDATE SET
        request_count = excluded.request_count,
        updated_at = excluded.updated_at
    `).run(userId, apiKeyHash, route, windowStart, nextCount, now)

    return {
      allowed: true,
      limit,
      remaining: Math.max(0, limit - nextCount),
      resetAt: `${windowStart}T21:59:59.999Z`,
    }
  })()
}
