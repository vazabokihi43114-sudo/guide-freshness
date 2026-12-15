try {
  process.loadEnvFile?.('.env')
} catch {
  // .env is optional at import time; missing key is reported on call.
}

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || ''
const DEEPSEEK_BASE_URL = (process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com').replace(/\/+$/, '')
const DEFAULT_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-flash'
const CHAT_TIMEOUT_MS = 60 * 1000

export function hasDeepseekKey() {
  return Boolean(DEEPSEEK_API_KEY)
}

export function getDeepseekModel() {
  return DEFAULT_MODEL
}

/**
 * DeepSeek 官方 Chat Completions（OpenAI 兼容）。
 * json: true 时启用 response_format=json_object，调用方 prompt 必须包含 "JSON" 字样。
 */
export async function deepseekChat({
  messages,
  model = DEFAULT_MODEL,
  json = false,
  temperature = 0.2,
  maxTokens = 4096,
  timeoutMs = CHAT_TIMEOUT_MS,
}) {
  if (!DEEPSEEK_API_KEY) throw new Error('DEEPSEEK_API_KEY_NOT_CONFIGURED')
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new Error('messages 不能为空')
  }

  const body = {
    model,
    messages,
    stream: false,
    temperature,
    max_tokens: maxTokens,
  }
  if (json) body.response_format = { type: 'json_object' }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  let response
  try {
    response = await fetch(`${DEEPSEEK_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    })
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('DeepSeek API 超时，请稍后重试')
    }
    throw error
  } finally {
    clearTimeout(timer)
  }

  const text = await response.text()
  let data
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    throw new Error(`DeepSeek API 返回了非 JSON 响应（HTTP ${response.status}）`)
  }

  if (!response.ok) {
    throw new Error(data?.error?.message || data?.message || `DeepSeek API HTTP ${response.status}`)
  }

  return {
    model: data?.model ?? model,
    content: data?.choices?.[0]?.message?.content ?? '',
    reasoning: data?.choices?.[0]?.message?.reasoning_content ?? '',
    usage: data?.usage,
    fetchedAt: new Date().toISOString(),
  }
}
