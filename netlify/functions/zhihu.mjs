import {
  globalSearchZhihu,
  hasZhihuSecret,
  searchZhihu,
} from '../../server/zhihu.mjs'
import { deepseekChat, hasDeepseekKey } from '../../server/llm.mjs'
import { verifyWithZhihu } from '../../server/verify.mjs'
import { analyzePage, getAnalysis } from '../../server/analyze-page.mjs'

function json(statusCode, body) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, ngrok-skip-browser-warning',
    },
    body: JSON.stringify(body),
  }
}

export async function handler(event) {
  const path = event.path || ''
  const params = event.queryStringParameters || {}

  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, ngrok-skip-browser-warning',
      },
      body: '',
    }
  }

  if (path.endsWith('/health')) {
    return json(200, { ok: true, hasSecret: hasZhihuSecret(), hasDeepseek: hasDeepseekKey() })
  }

  if (!hasZhihuSecret()) {
    return json(503, {
      ok: false,
      error: 'ZHIHU_ACCESS_SECRET_NOT_CONFIGURED',
      message: '请先在 developer.zhihu.com 创建 Access Secret，并配置环境变量。',
    })
  }

  try {
    if (path.endsWith('/search')) {
      const data = await searchZhihu({
        query: params.query || '',
        count: Number(params.count || 6),
        sortBy: params.sortBy || 'VoteUpCount:desc',
      })
      return json(200, { ok: true, data })
    }

    if (path.endsWith('/global-search')) {
      const data = await globalSearchZhihu({
        query: params.query || '',
        count: Number(params.count || 6),
      })
      return json(200, { ok: true, data })
    }

    if (path.endsWith('/chat') && event.httpMethod === 'POST') {
      const body = event.body ? JSON.parse(event.body) : {}
      const data = await deepseekChat({
        messages: body.messages,
        model: body.model,
      })
      return json(200, { ok: true, data })
    }

    if (path.endsWith('/verify') && event.httpMethod === 'POST') {
      const body = event.body ? JSON.parse(event.body) : {}
      const data = await verifyWithZhihu(body)
      return json(200, { ok: true, data })
    }

    if (path.endsWith('/analyze-page') && event.httpMethod === 'POST') {
      const body = event.body ? JSON.parse(event.body) : {}
      const data = await analyzePage(body)
      return json(200, { ok: true, data })
    }

    if (path.includes('/analysis/') && event.httpMethod === 'GET') {
      const id = decodeURIComponent(path.split('/analysis/')[1] || '')
      const data = getAnalysis(id)
      if (!data) {
        return json(404, {
          ok: false,
          error: 'ANALYSIS_NOT_FOUND',
          message: '分析结果不存在或已过期，请重新体检。',
        })
      }
      return json(200, { ok: true, data })
    }

    return json(404, { ok: false, error: 'NOT_FOUND' })
  } catch (error) {
    return json(502, {
      ok: false,
      error: 'ZHIHU_API_ERROR',
      message: error instanceof Error ? error.message : String(error),
    })
  }
}
