try {
  process.loadEnvFile?.('.env')
} catch {
  // .env is optional; the app falls back to curated evidence packs.
}

const ACCESS_SECRET = process.env.ZHIHU_ACCESS_SECRET || ''
const BASE_URL = 'https://developer.zhihu.com'
const CACHE_TTL_MS = 10 * 60 * 1000
const CACHE_MAX_ITEMS = 100
const cache = new Map()

export function hasZhihuSecret() {
  return Boolean(ACCESS_SECRET)
}

function authHeaders() {
  return {
    Authorization: `Bearer ${ACCESS_SECRET}`,
    'X-Request-Timestamp': String(Math.floor(Date.now() / 1000)),
    'Content-Type': 'application/json',
  }
}

function cacheKey(path, params) {
  return `${path}?${new URLSearchParams(params).toString()}`
}

function readCache(key) {
  const hit = cache.get(key)
  if (!hit) return null
  if (Date.now() - hit.createdAt > CACHE_TTL_MS) {
    cache.delete(key)
    return null
  }
  return hit.value
}

function writeCache(key, value) {
  if (cache.size >= CACHE_MAX_ITEMS) {
    const oldest = cache.keys().next().value
    if (oldest) cache.delete(oldest)
  }
  cache.set(key, { createdAt: Date.now(), value })
}

async function requestJson(url, init) {
  const response = await fetch(url, {
    ...init,
    signal: AbortSignal.timeout(15000),
  })
  const text = await response.text()
  let data
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    throw new Error(`知乎 API 返回了非 JSON 响应（HTTP ${response.status}）`)
  }
  if (!response.ok) {
    throw new Error(data?.Message || data?.error?.message || `知乎 API HTTP ${response.status}`)
  }
  if (data && typeof data.Code === 'number' && data.Code !== 0) {
    throw new Error(data.Message || `知乎 API Code ${data.Code}`)
  }
  return data
}

export async function searchZhihu({ query, count = 6, sortBy = 'VoteUpCount:desc' }) {
  if (!ACCESS_SECRET) throw new Error('ZHIHU_ACCESS_SECRET_NOT_CONFIGURED')
  const cleanQuery = String(query || '').trim()
  if (!cleanQuery) throw new Error('Query 不能为空')
  const safeCount = Math.min(10, Math.max(1, Number(count) || 6))
  const params = {
    Query: cleanQuery,
    Count: String(safeCount),
    SortBy: sortBy,
  }
  const key = cacheKey('/api/v1/content/zhihu_search', params)
  const cached = readCache(key)
  if (cached) return { ...cached, cached: true }

  const url = `${BASE_URL}/api/v1/content/zhihu_search?${new URLSearchParams(params)}`
  const data = await requestJson(url, { headers: authHeaders() })
  const result = {
    items: data?.Data?.Items ?? [],
    searchHashId: data?.Data?.SearchHashId ?? '',
    fetchedAt: new Date().toISOString(),
    cached: false,
  }
  writeCache(key, result)
  return result
}

export async function globalSearchZhihu({ query, count = 6 }) {
  if (!ACCESS_SECRET) throw new Error('ZHIHU_ACCESS_SECRET_NOT_CONFIGURED')
  const cleanQuery = String(query || '').trim()
  if (!cleanQuery) throw new Error('Query 不能为空')
  const safeCount = Math.min(20, Math.max(1, Number(count) || 6))
  const params = { Query: cleanQuery, Count: String(safeCount), SearchDB: 'all' }
  const key = cacheKey('/api/v1/content/global_search', params)
  const cached = readCache(key)
  if (cached) return { ...cached, cached: true }

  const url = `${BASE_URL}/api/v1/content/global_search?${new URLSearchParams(params)}`
  const data = await requestJson(url, { headers: authHeaders() })
  const result = {
    items: data?.Data?.Items ?? [],
    fetchedAt: new Date().toISOString(),
    cached: false,
  }
  writeCache(key, result)
  return result
}

export async function zhidaChat({ messages, model = 'zhida-fast-1p5' }) {
  if (!ACCESS_SECRET) throw new Error('ZHIHU_ACCESS_SECRET_NOT_CONFIGURED')
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new Error('messages 不能为空')
  }
  const allowedModels = new Set(['zhida-fast-1p5', 'zhida-thinking-1p5', 'zhida-agent'])
  const safeModel = allowedModels.has(model) ? model : 'zhida-fast-1p5'
  const data = await requestJson(`${BASE_URL}/v1/chat/completions`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ model: safeModel, messages, stream: false }),
  })
  return {
    model: data?.model ?? safeModel,
    content: data?.choices?.[0]?.message?.content ?? '',
    reasoning: data?.choices?.[0]?.message?.reasoning_content ?? '',
    fetchedAt: new Date().toISOString(),
  }
}
