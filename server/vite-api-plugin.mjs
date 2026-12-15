import {
  globalSearchZhihu,
  hasZhihuSecret,
  searchZhihu,
} from './zhihu.mjs'
import { deepseekChat, hasDeepseekKey } from './llm.mjs'
import { verifyWithZhihu } from './verify.mjs'
import { analyzePage, getAnalysis } from './analyze-page.mjs'

function sendJson(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, ngrok-skip-browser-warning')
  res.end(JSON.stringify(body))
}

async function readBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > 1024 * 1024) throw new Error('请求体过大')
    chunks.push(chunk)
  }
  const raw = Buffer.concat(chunks).toString('utf8')
  return raw ? JSON.parse(raw) : {}
}

function createZhihuMiddleware() {
  return async (req, res, next) => {
    const url = new URL(req.url || '/', 'http://localhost')
    if (!url.pathname.startsWith('/api/zhihu/')) {
      next()
      return
    }

    if (req.method === 'OPTIONS') {
      res.statusCode = 204
      res.setHeader('Access-Control-Allow-Origin', '*')
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, ngrok-skip-browser-warning')
      res.end()
      return
    }

    try {
      if (url.pathname === '/api/zhihu/health') {
        sendJson(res, 200, { ok: true, hasSecret: hasZhihuSecret(), hasDeepseek: hasDeepseekKey() })
        return
      }

      if (!hasZhihuSecret()) {
        sendJson(res, 503, {
          ok: false,
          error: 'ZHIHU_ACCESS_SECRET_NOT_CONFIGURED',
          message: '请先在 developer.zhihu.com 创建 Access Secret，并写入 .env。',
        })
        return
      }

      if (url.pathname === '/api/zhihu/search') {
        const query = url.searchParams.get('query') || ''
        const count = Number(url.searchParams.get('count') || 6)
        const sortBy = url.searchParams.get('sortBy') || 'VoteUpCount:desc'
        const data = await searchZhihu({ query, count, sortBy })
        sendJson(res, 200, { ok: true, data })
        return
      }

      if (url.pathname === '/api/zhihu/global-search') {
        const query = url.searchParams.get('query') || ''
        const count = Number(url.searchParams.get('count') || 6)
        const data = await globalSearchZhihu({ query, count })
        sendJson(res, 200, { ok: true, data })
        return
      }

      if (url.pathname === '/api/zhihu/chat' && req.method === 'POST') {
        const body = await readBody(req)
        const data = await deepseekChat({
          messages: body.messages,
          model: body.model,
        })
        sendJson(res, 200, { ok: true, data })
        return
      }

      if (url.pathname === '/api/zhihu/verify' && req.method === 'POST') {
        const body = await readBody(req)
        const data = await verifyWithZhihu(body)
        sendJson(res, 200, { ok: true, data })
        return
      }

      if (url.pathname === '/api/zhihu/analyze-page' && req.method === 'POST') {
        const body = await readBody(req)
        const data = await analyzePage(body)
        sendJson(res, 200, { ok: true, data })
        return
      }

      if (url.pathname.startsWith('/api/zhihu/analysis/') && req.method === 'GET') {
        const id = url.pathname.split('/api/zhihu/analysis/')[1] || ''
        const data = getAnalysis(decodeURIComponent(id))
        if (!data) {
          sendJson(res, 404, {
            ok: false,
            error: 'ANALYSIS_NOT_FOUND',
            message: '分析结果不存在或已过期，请重新体检。',
          })
          return
        }
        sendJson(res, 200, { ok: true, data })
        return
      }

      sendJson(res, 404, { ok: false, error: 'NOT_FOUND' })
    } catch (error) {
      sendJson(res, 502, {
        ok: false,
        error: 'ZHIHU_API_ERROR',
        message: error instanceof Error ? error.message : String(error),
      })
    }
  }
}

export function zhihuApiPlugin() {
  return {
    name: 'zhihu-open-api',
    configureServer(server) {
      server.middlewares.use(createZhihuMiddleware())
    },
    configurePreviewServer(server) {
      server.middlewares.use(createZhihuMiddleware())
    },
  }
}
