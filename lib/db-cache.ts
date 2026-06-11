type CacheEntry<T> = {
  value: T
  expiresAt: number
  tags: Set<string>
}

const cache = new Map<string, CacheEntry<unknown>>()

export function getCachedDbValue<T>(
  key: string,
  ttlMs: number,
  tags: string[],
  getValue: () => T,
) {
  const now = Date.now()
  const entry = cache.get(key) as CacheEntry<T> | undefined

  if (entry && entry.expiresAt > now) {
    return entry.value
  }

  const value = getValue()
  cache.set(key, {
    value,
    expiresAt: now + ttlMs,
    tags: new Set(tags),
  })

  return value
}

export function invalidateDbCache(...tags: string[]) {
  if (tags.length === 0) {
    cache.clear()
    return
  }

  for (const [key, entry] of cache.entries()) {
    if (tags.some((tag) => entry.tags.has(tag))) {
      cache.delete(key)
    }
  }
}
