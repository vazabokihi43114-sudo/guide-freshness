import { deepseekChat } from './llm.mjs'

const CACHE_TTL_MS = 10 * 60 * 1000
const CACHE_MAX_ITEMS = 40
const cache = new Map()

const VERDICTS = new Set(['expired', 'disputed', 'valid'])

function clip(text, max) {
  const clean = String(text || '')
    .replace(/<[^>]*>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  return clean.length > max ? `${clean.slice(0, max)}…` : clean
}

function cacheKey(payload) {
  return JSON.stringify({
    query: payload.query,
    claimIds: payload.claims.map((claim) => claim.id),
    evidence: payload.evidence.map((item) => item.text.slice(0, 40)),
    live: payload.liveItems.map((item) => item.title.slice(0, 40)),
  })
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

function extractJson(text) {
  const cleaned = String(text || '')
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim()

  for (let start = cleaned.indexOf('{'); start !== -1; start = cleaned.indexOf('{', start + 1)) {
    let depth = 0
    let inString = false
    let escaped = false

    for (let index = start; index < cleaned.length; index += 1) {
      const char = cleaned[index]
      if (inString) {
        if (escaped) {
          escaped = false
        } else if (char === '\\') {
          escaped = true
        } else if (char === '"') {
          inString = false
        }
        continue
      }

      if (char === '"') {
        inString = true
        continue
      }

      if (char === '{') depth += 1
      if (char === '}') {
        depth -= 1
        if (depth === 0) {
          try {
            return JSON.parse(cleaned.slice(start, index + 1))
          } catch {
            break
          }
        }
      }
    }
  }

  throw new Error('模型没有返回可解析的 JSON')
}

function buildPrompt(payload) {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Hong_Kong',
  }).format(new Date())
  const evidenceLines = payload.evidence.map((item) => {
    return `[${item.id}] ${item.date} ${item.label}：${clip(item.text, 220)}`
  })

  const liveLines = payload.liveItems.map((item, index) => {
    return `[L${index + 1}] ${item.date} 实时搜索·${item.votes}赞：${clip(item.title, 60)}｜${clip(item.excerpt, 180)}${item.comment ? `｜精选评论：${clip(item.comment, 90)}` : ''}`
  })

  const claimLines = payload.claims.map((claim) => {
    return `[${claim.id}] ${clip(claim.oldClaim, 160)}`
  })

  return `你是「攻略保鲜期」的事实核验引擎。今天是 ${today}。请检查一篇旧攻略里的断言，现在是否仍然成立。

规则：
1. 只能使用下面给出的证据，不得使用未提供的常识补全，不得编造政策、数字或日期。
2. 证据明确、且至少两条独立证据一致地显示已变化 → expired；证据互相冲突、来源单一、或只覆盖部分人群/领区 → disputed；证据一致支持旧说法 → valid。
3. reason 必须引用证据编号（如 C1、N2、L1），不超过 80 字；如果证据互相冲突，必须写出冲突双方（如“N2 说已取消，N3 说仍要看领区”）。
4. evidence 数组只能包含 O/C/N/F/L + 数字的编号，例如 ["O1","C2","L3"]；不要写“结果4”“第3条”这类文字。
5. patch 是给用户的可执行下一步，不超过 80 字。
6. confidence 是 0 到 1 之间的小数。
7. 必须覆盖每个 claim id，输出顺序与输入一致。
8. 宁可判 disputed，也不要用单条自媒体/攻略证据判 expired；日本签证等“领区/人群差异大”的主题尤其保守。
9. overall 必须与逐条 verdict 一致：只要有一条 disputed，就不能写“均不成立/全部失效”；应写“部分失效，需按领区/银行确认”。

只输出严格 JSON，不要 Markdown 代码块，不要额外解释：
{"overall":"一句话总评，不超过 60 字，必须与逐条 verdict 一致","claims":[{"id":"hk-1","verdict":"expired|disputed|valid","reason":"...","patch":"...","confidence":0.9,"evidence":["C1","N2"]}]}

旧攻略标题：${clip(payload.guideTitle, 120)}
旧攻略原文：${clip(payload.guideIntro, 300)}

待核验断言：
${claimLines.join('\n')}

人工证据包：
${evidenceLines.join('\n')}

知乎官方搜索实时样本（按赞同排序，可作为“最新证据”之一）：
${liveLines.join('\n') || '（无实时结果）'}`
}

function normalizeResult(parsed, payload, model) {
  const output = Array.isArray(parsed?.claims) ? parsed.claims : []
  const byId = new Map(output.map((item) => [String(item?.id || ''), item]))
  const validEvidenceIds = new Set([
    ...payload.evidence.map((item) => item.id),
    ...payload.liveItems.map((_, index) => `L${index + 1}`),
  ])
  const claims = payload.claims.map((claim) => {
    const item = byId.get(claim.id) || {}
    const verdict = VERDICTS.has(item.verdict) ? item.verdict : 'disputed'
    const confidence = Number(item.confidence)
    return {
      id: claim.id,
      verdict,
      reason: clip(item.reason, 180) || '证据不足，暂标存疑。',
      patch: clip(item.patch, 180) || '以官方最新公告为准，出发前再次核对。',
      confidence: Number.isFinite(confidence)
        ? Math.min(1, Math.max(0, confidence))
        : 0.5,
      evidence: Array.isArray(item.evidence)
        ? item.evidence
            .map((value) => String(value).trim().toUpperCase())
            .filter((value) => validEvidenceIds.has(value))
            .slice(0, 4)
        : [],
    }
  })

  const matched = claims.filter((claim) => byId.has(claim.id)).length
  if (matched === 0) {
    throw new Error('直答 API 返回的结果没有匹配任何断言')
  }

  return {
    overall: clip(parsed?.overall, 160) || 'AI 已完成复核。',
    claims,
    model,
    fetchedAt: new Date().toISOString(),
    liveCount: payload.liveItems.length,
    liveItems: payload.liveItems.map((item, index) => ({
      id: `L${index + 1}`,
      title: clip(item.title, 80),
      url: item.url,
      date: item.date,
      votes: item.votes,
    })),
  }
}

export async function verifyWithZhihu(payload) {
  if (!payload || !Array.isArray(payload.claims) || payload.claims.length === 0) {
    throw new Error('claims 不能为空')
  }
  if (payload.claims.length > 8) {
    throw new Error('一次最多复核 8 条断言')
  }
  if (!Array.isArray(payload.evidence) || payload.evidence.length === 0) {
    throw new Error('evidence 不能为空')
  }

  const safePayload = {
    query: clip(payload.query, 80),
    guideTitle: clip(payload.guideTitle, 160),
    guideIntro: clip(payload.guideIntro, 500),
    claims: payload.claims.map((claim) => ({
      id: clip(claim.id, 40),
      title: clip(claim.title, 160),
      oldClaim: clip(claim.oldClaim, 300),
    })),
    evidence: payload.evidence.slice(0, 24).map((item) => ({
      id: clip(item.id, 20),
      kind: clip(item.kind, 20),
      label: clip(item.label, 60),
      date: clip(item.date, 20),
      text: clip(item.text, 300),
    })),
    liveItems: Array.isArray(payload.liveItems)
      ? payload.liveItems.slice(0, 6).map((item) => ({
          title: clip(item.title, 120),
          url: clip(item.url, 300),
          date: clip(item.date, 20),
          votes: Number(item.votes) || 0,
          excerpt: clip(item.excerpt, 220),
          comment: clip(item.comment, 120),
        }))
      : [],
  }

  const key = cacheKey(safePayload)
  const cached = readCache(key)
  if (cached) return { ...cached, cached: true }

  const prompt = buildPrompt(safePayload)
  const messages = [{ role: 'user', content: prompt }]
  let response = await deepseekChat({ messages, json: true, temperature: 0.2 })
  let parsed
  try {
    parsed = extractJson(response.content)
  } catch {
    response = await deepseekChat({ messages, json: true, temperature: 0.1 })
    parsed = extractJson(response.content)
  }
  const result = normalizeResult(parsed, safePayload, response.model)
  writeCache(key, result)
  return { ...result, cached: false }
}
