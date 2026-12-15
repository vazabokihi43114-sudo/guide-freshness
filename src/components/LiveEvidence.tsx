import { useEffect, useState } from 'react'
import {
  fetchZhihuHealth,
  fetchZhihuSearch,
  formatZhihuDate,
  truncate,
} from '../lib/zhihu'
import type { ZhihuItem } from '../lib/zhihu'

type HealthState = 'checking' | 'ready' | 'no-secret' | 'offline'
type SortMode = 'VoteUpCount:desc' | 'EditTime:desc'

const sortLabels: Record<SortMode, string> = {
  'VoteUpCount:desc': '按赞同（旧高赞）',
  'EditTime:desc': '按最新（新回答）',
}

const contentLabels: Record<string, string> = {
  Answer: '回答',
  Article: '文章',
  Question: '问题',
  Video: '视频',
  ZVideo: '视频',
  Pin: '想法',
}

function cleanTitle(title: string) {
  return title.replace(/\s*-\s*知乎\s*$/, '')
}

function ExternalIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon icon-sm">
      <path d="M14 5h5v5M19 5l-8 8" />
      <path d="M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4" />
    </svg>
  )
}

export function LiveEvidence({ query }: { query: string }) {
  const [health, setHealth] = useState<HealthState>('checking')
  const [mode, setMode] = useState<SortMode>('VoteUpCount:desc')
  const [items, setItems] = useState<ZhihuItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fetchedAt, setFetchedAt] = useState('')
  const [cached, setCached] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchZhihuHealth()
      .then((result) => {
        if (cancelled) return
        setHealth(result.hasSecret ? 'ready' : 'no-secret')
      })
      .catch(() => {
        if (!cancelled) setHealth('offline')
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (health !== 'ready') return
    let cancelled = false

    async function load() {
      setLoading(true)
      setError('')
      try {
        const data = await fetchZhihuSearch(query, mode, 6)
        if (cancelled) return
        setItems(data.items || [])
        setFetchedAt(data.fetchedAt || '')
        setCached(Boolean(data.cached))
      } catch (requestError) {
        if (cancelled) return
        setItems([])
        setError(
          requestError instanceof Error ? requestError.message : '官方 API 请求失败',
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void Promise.resolve().then(load)
    return () => {
      cancelled = true
    }
  }, [health, mode, query])

  if (health === 'checking') {
    return (
      <section className="live-section">
        <div className="container">
          <div className="live-status">正在检查知乎官方 API…</div>
        </div>
      </section>
    )
  }

  if (health === 'no-secret') {
    return (
      <section className="live-section">
        <div className="container">
          <div className="live-offline">
            <span className="live-offline-badge">官方 API 待配置</span>
            <span>
              在 developer.zhihu.com 创建 Access Secret，写入 <code>.env</code> 后即可切换为实时搜索；当前展示手工核验证据包。
            </span>
          </div>
        </div>
      </section>
    )
  }

  if (health === 'offline') {
    return (
      <section className="live-section">
        <div className="container">
          <div className="live-offline">
            <span className="live-offline-badge">官方 API 未连接</span>
            <span>本地静态 Demo 可用；部署后配置 ZHIHU_ACCESS_SECRET 即可启用实时搜索。</span>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="live-section" id="live-api">
      <div className="container">
        <div className="live-head">
          <div>
            <p className="section-kicker">ZHIHU OPEN API / LIVE</p>
            <h2 className="live-title">同一关键词，按赞同 vs 按最新</h2>
            <p className="live-lede">
              直接调用知乎官方搜索 API：高赞旧帖和新回答的差距，会在这里实时出现。
            </p>
          </div>
          <div className="live-meta">
            <span className="live-dot">LIVE API</span>
            {fetchedAt ? (
              <span>
                {new Date(fetchedAt).toLocaleTimeString('zh-CN', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
                {cached ? ' · 缓存' : ''}
              </span>
            ) : null}
          </div>
        </div>

        <div className="live-toolbar">
          <div className="live-tabs" role="tablist" aria-label="官方 API 排序">
            {(Object.keys(sortLabels) as SortMode[]).map((value) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={mode === value}
                className={`live-tab ${mode === value ? 'active' : ''}`}
                onClick={() => setMode(value)}
              >
                {sortLabels[value]}
              </button>
            ))}
          </div>
          <span className="live-query">Query: {query}</span>
        </div>

        {loading ? (
          <div className="live-grid">
            {[0, 1, 2].map((index) => (
              <div className="live-card live-skeleton" key={index}>
                <span />
                <span />
                <span />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="live-error">{error}</div>
        ) : items.length === 0 ? (
          <div className="live-error">没有返回结果，换一个关键词试试。</div>
        ) : (
          <div className="live-grid">
            {items.map((item) => (
              <article className="live-card" key={item.ContentID}>
                <div className="live-card-top">
                  <span className="live-type">
                    {contentLabels[item.ContentType] || item.ContentType}
                  </span>
                  <span className="live-date">{formatZhihuDate(item.EditTime || item.CreateTime)}</span>
                </div>
                <h3 className="live-card-title">
                  <a href={item.Url} target="_blank" rel="noreferrer">
                    {cleanTitle(item.Title)}
                  </a>
                </h3>
                <p className="live-author">
                  {item.AuthorName}
                  {item.AuthorBadgeText ? ` · ${item.AuthorBadgeText}` : ''}
                </p>
                <p className="live-excerpt">{truncate(item.ContentText, 150)}</p>
                <div className="live-stats">
                  <span>{item.VoteUpCount} 赞同</span>
                  <span>{item.CommentCount} 评论</span>
                  <a href={item.Url} target="_blank" rel="noreferrer">
                    打开 <ExternalIcon />
                  </a>
                </div>
                {item.CommentInfoList?.length ? (
                  <div className="live-comments">
                    {item.CommentInfoList.slice(0, 2).map((comment, index) => (
                      <p key={`${item.ContentID}-comment-${index}`}>
                        “{truncate(comment.Content, 90)}”
                      </p>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        )}

        <p className="live-footnote">
          数据来自知乎开放平台 <code>zhihu_search</code>；按赞同/最新排序。
          实验模式用 DeepSeek 官方 API 做 claim 抽取与事实核验。
        </p>
      </div>
    </section>
  )
}
