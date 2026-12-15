import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  scenarios,
  verdictDescription,
  verdictLabel,
} from './data/scenarios'
import type { Claim, Scenario, SourceKind, Verdict } from './data/scenarios'
import { LiveEvidence } from './components/LiveEvidence'
import { DiffView } from './components/DiffView'
import { GenericReport } from './components/GenericReport'
import {
  analyzePage,
  fetchAiReview,
  fetchGenericAnalysis,
  fetchZhihuSearch,
  formatZhihuDate,
  truncate,
} from './lib/zhihu'
import type { AiReviewResult, GenericAnalysis } from './lib/zhihu'
import './App.css'

const kindLabel: Record<SourceKind, string> = {
  old: '旧高赞',
  comment: '评论区',
  new: '新回答',
  official: '官方入口',
}

const evidencePrefix: Record<SourceKind, string> = {
  old: 'O',
  comment: 'C',
  new: 'N',
  official: 'F',
}

function buildEvidence(scenario: Scenario) {
  const seen = new Set<string>()
  const counters: Record<string, number> = { O: 0, C: 0, N: 0, F: 0 }
  const items: Array<{
    id: string
    kind: string
    label: string
    date: string
    text: string
    url: string
  }> = []

  for (const claim of scenario.claims) {
    for (const source of claim.sources) {
      const key = `${source.kind}|${source.quote}`
      if (seen.has(key)) continue
      seen.add(key)
      const prefix = evidencePrefix[source.kind]
      counters[prefix] += 1
      items.push({
        id: `${prefix}${counters[prefix]}`,
        kind: source.kind,
        label: `${source.label} · ${source.author}`,
        date: source.date,
        text: source.quote,
        url: source.url,
      })
    }
  }

  return items
}

function readZhihuImport(): { scenarioId: string | null; notice: string } {
  if (typeof window === 'undefined') {
    return { scenarioId: null, notice: '' }
  }

  const params = new URLSearchParams(window.location.search)
  if (params.get('from') !== 'zhihu') {
    return { scenarioId: null, notice: '' }
  }

  const sourceUrl = params.get('url') || ''
  const sourceTitle = params.get('title') || ''
  const exact = scenarios.find(
    (item) => sourceUrl && (sourceUrl.includes(item.url) || item.url.includes(sourceUrl)),
  )
  const matched =
    exact ??
    scenarios.find((item) =>
      item.searchTerms.some((term) => sourceTitle.includes(term)),
    )

  if (matched) {
    return {
      scenarioId: matched.id,
      notice: `已从知乎页面导入：${sourceTitle.replace(/\s*-\s*知乎\s*$/, '') || matched.tab}`,
    }
  }

  return {
    scenarioId: null,
    notice:
      '这篇暂未收录。目前支持：香港银行开户、日本签证；其他场景会继续扩展。',
  }
}

function readAnalysisId() {
  if (typeof window === 'undefined') return ''
  return new URLSearchParams(window.location.search).get('analysis') || ''
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.2 4.2" />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon">
      <path d="M5 12h13M13 6l6 6-6 6" />
    </svg>
  )
}

function ExternalIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon icon-sm">
      <path d="M14 5h5v5M19 5l-8 8" />
      <path d="M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4" />
    </svg>
  )
}

function CommentIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon icon-sm">
      <path d="M20 12a7 7 0 0 1-7 7H7l-3 2v-5.5A7 7 0 0 1 11 5h2a7 7 0 0 1 7 7Z" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon icon-sm">
      <path d="m5 12 4.2 4.2L19 6.5" />
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon icon-sm">
      <path d="M12 4 3.6 19h16.8L12 4Z" />
      <path d="M12 9v4.5M12 16.5v.1" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon icon-sm">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  )
}

function VerdictBadge({ verdict }: { verdict: Verdict }) {
  return (
    <span className={`verdict verdict-${verdict}`}>
      {verdict === 'expired' ? (
        <AlertIcon />
      ) : verdict === 'valid' ? (
        <CheckIcon />
      ) : (
        <ClockIcon />
      )}
      {verdictLabel[verdict]}
    </span>
  )
}

function SourceCard({ source }: { source: Claim['sources'][number] }) {
  return (
    <article className="source-card">
      <div className="source-top">
        <span className={`source-kind source-${source.kind}`}>
          {kindLabel[source.kind]}
        </span>
        <span className="source-meta">
          {source.author} · {source.date}
        </span>
      </div>
      <p className="source-quote">“{source.quote}”</p>
      <div className="source-bottom">
        {source.meta ? <span className="source-note">{source.meta}</span> : null}
        <a
          className="source-link"
          href={source.url}
          target="_blank"
          rel="noreferrer"
        >
          查看来源 <ExternalIcon />
        </a>
      </div>
    </article>
  )
}

function ClaimCard({
  claim,
  open,
  onToggle,
}: {
  claim: Claim
  open: boolean
  onToggle: () => void
}) {
  return (
    <article id={`claim-${claim.id}`} className={`claim-card claim-${claim.verdict}`}>
      <div className="claim-top">
        <span className="claim-index">{claim.index}</span>
        <VerdictBadge verdict={claim.verdict} />
        <span className="confidence">
          置信度 {Math.round(claim.confidence * 100)}%
        </span>
      </div>

      <h3 className="claim-title">{claim.title}</h3>

      <div className="claim-compare">
        <div className="compare-block compare-old">
          <span className="compare-label">原文说</span>
          <p>“{claim.oldClaim}”</p>
        </div>
        <div className="compare-block compare-new">
          <span className="compare-label">现在</span>
          <p>{claim.currentReality}</p>
        </div>
      </div>

      <div className="claim-patch">
        <span className="patch-label">怎么改</span>
        <p>{claim.patch}</p>
      </div>

      <button className="evidence-toggle" type="button" onClick={onToggle}>
        {open ? '收起证据' : `查看 ${claim.sources.length} 条证据`}
        <span className={open ? 'chevron open' : 'chevron'}>⌄</span>
      </button>

      {open ? (
        <div className="evidence-list">
          {claim.sources.map((source, sourceIndex) => (
            <SourceCard key={`${claim.id}-source-${sourceIndex}`} source={source} />
          ))}
        </div>
      ) : null}
    </article>
  )
}

function AiReviewPanel({
  review,
  claims,
  evidence,
}: {
  review: AiReviewResult
  claims: Claim[]
  evidence: Array<{ id: string; label: string; url: string }>
}) {
  const humanById = new Map(claims.map((claim) => [claim.id, claim]))
  const sourceById = new Map([
    ...evidence.map(
      (item) => [item.id, { label: item.label, url: item.url }] as const,
    ),
    ...review.liveItems.map(
      (item) => [item.id, { label: item.title, url: item.url }] as const,
    ),
  ])
  const changed = review.claims.filter((item) => {
    const human = humanById.get(item.id)
    return human && human.verdict !== item.verdict
  }).length

  return (
    <div className="ai-review">
      <div className="ai-review-head">
        <div>
          <span className="ai-badge">DeepSeek · {review.model}</span>
          <span className="ai-meta">
            {review.liveCount} 条官方实时样本 · {review.cached ? '缓存结果' : '刚刚生成'}
          </span>
        </div>
        <span className={`ai-diff ${changed > 0 ? 'has-diff' : ''}`}>
          {changed > 0 ? `${changed} 条与人工结论不同` : '与人工结论一致'}
        </span>
      </div>
      <p className="ai-overall">{review.overall}</p>
      <p className="ai-legend">
        O 旧帖 · C 评论 · N 新回答 · L 官方实时搜索 · 点击证据编号回源
      </p>
      <div className="ai-claim-grid">
        {review.claims.map((item) => {
          const human = humanById.get(item.id)
          const differs = human && human.verdict !== item.verdict
          return (
            <article className={`ai-claim ai-claim-${item.verdict}`} key={item.id}>
              <div className="ai-claim-top">
                <span className="ai-claim-id">{item.id.toUpperCase()}</span>
                <VerdictBadge verdict={item.verdict} />
                <span className="ai-confidence">
                  {Math.round(item.confidence * 100)}%
                </span>
              </div>
              <h4>{human?.title || item.id}</h4>
              <p className="ai-reason">{item.reason}</p>
              <p className="ai-patch">
                <span>怎么改</span>
                {item.patch}
              </p>
              <div className="ai-claim-foot">
                <span className="ai-evidence">
                  {item.evidence.length ? '证据 ' : '未标注证据'}
                  {item.evidence.map((ref) => {
                    const source = sourceById.get(ref)
                    return source?.url ? (
                      <a
                        key={ref}
                        href={source.url}
                        target="_blank"
                        rel="noreferrer"
                        title={source.label}
                      >
                        {ref}
                      </a>
                    ) : (
                      <span key={ref}>{ref}</span>
                    )
                  })}
                </span>
                {differs ? <span className="ai-flag">AI 有异议</span> : null}
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}

function GuideCard({
  scenario,
  onJump,
}: {
  scenario: Scenario
  onJump: (claimId: string | undefined) => void
}) {
  return (
    <aside className="guide-card">
      <div className="guide-head">
        <div className="avatar" aria-hidden="true">
          {scenario.author.slice(0, 1)}
        </div>
        <div>
          <p className="guide-author">{scenario.author}</p>
          <p className="guide-meta">
            {scenario.date} · {scenario.likes} 赞同 · {scenario.comments} 评论
          </p>
        </div>
        <span className="guide-badge">旧高赞</span>
      </div>

      <h2 className="guide-title">{scenario.guideTitle}</h2>
      <p className="guide-quote">{scenario.intro}</p>

      <div className="step-list">
        {scenario.steps.map((step, index) => (
          <div
            className={`step step-${step.verdict}`}
            key={`${scenario.id}-step-${index}`}
          >
            <span className="step-number">{String(index + 1).padStart(2, '0')}</span>
            <div className="step-body">
              <p className="step-text">{step.text}</p>
              <p className="step-note">
                {step.note || verdictDescription[step.verdict]}
              </p>
            </div>
            {step.claimId ? (
              <button
                className="step-jump"
                type="button"
                onClick={() => onJump(step.claimId)}
                aria-label={`定位到补丁 ${step.claimId}`}
              >
                <ArrowIcon />
              </button>
            ) : null}
          </div>
        ))}
      </div>

      <a className="guide-source" href={scenario.url} target="_blank" rel="noreferrer">
        打开知乎原帖 <ExternalIcon />
      </a>
    </aside>
  )
}

function App() {
  const [initialImport] = useState(readZhihuImport)
  const [scenarioId, setScenarioId] = useState(
    initialImport.scenarioId ?? scenarios[0].id,
  )
  const [query, setQuery] = useState('')
  const [searchHint, setSearchHint] = useState('')
  const [filter, setFilter] = useState<'all' | Verdict>('all')
  const [openEvidence, setOpenEvidence] = useState<Record<string, boolean>>({
    'hk-2': true,
    'jp-2': true,
  })
  const [copied, setCopied] = useState(false)
  const [analysisOpen, setAnalysisOpen] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiStage, setAiStage] = useState('')
  const [aiReview, setAiReview] = useState<AiReviewResult | null>(null)
  const [aiError, setAiError] = useState('')
  const [importNotice, setImportNotice] = useState(initialImport.notice)
  const [analysisId] = useState(readAnalysisId)
  const [showGeneric, setShowGeneric] = useState(Boolean(analysisId))
  const [generic, setGeneric] = useState<GenericAnalysis | null>(null)
  const [genericLoading, setGenericLoading] = useState(Boolean(analysisId))
  const [genericError, setGenericError] = useState('')
  const [genericTitle, setGenericTitle] = useState(() =>
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('title') || ''
      : '',
  )
  const [genericUrl, setGenericUrl] = useState(() =>
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('url') || ''
      : '',
  )
  const [genericText, setGenericText] = useState('')
  const analysisRef = useRef<HTMLElement>(null)
  const aiRequestRef = useRef(0)

  useEffect(() => {
    if (!analysisId) return
    let cancelled = false

    async function load() {
      setGenericLoading(true)
      setGenericError('')
      try {
        const data = await fetchGenericAnalysis(analysisId)
        if (!cancelled) setGeneric(data)
      } catch (error) {
        if (!cancelled) {
          setGenericError(
            error instanceof Error ? error.message : '分析结果加载失败，请重新体检。',
          )
        }
      } finally {
        if (!cancelled) setGenericLoading(false)
      }
    }

    void Promise.resolve().then(load)
    return () => {
      cancelled = true
    }
  }, [analysisId])

  const scenario = scenarios.find((item) => item.id === scenarioId) ?? scenarios[0]
  const counts = useMemo(
    () => ({
      expired: scenario.claims.filter((claim) => claim.verdict === 'expired').length,
      disputed: scenario.claims.filter((claim) => claim.verdict === 'disputed').length,
      valid: scenario.claims.filter((claim) => claim.verdict === 'valid').length,
    }),
    [scenario],
  )
  const freshnessScore = useMemo(() => {
    const weights: Record<Verdict, number> = {
      expired: 0,
      disputed: 50,
      valid: 100,
    }
    return Math.round(
      scenario.claims.reduce((sum, claim) => sum + weights[claim.verdict], 0) /
        scenario.claims.length,
    )
  }, [scenario])
  const sourceCount = useMemo(
    () => scenario.claims.reduce((sum, claim) => sum + claim.sources.length, 0),
    [scenario],
  )
  const filteredClaims = useMemo(
    () =>
      filter === 'all'
        ? scenario.claims
        : scenario.claims.filter((claim) => claim.verdict === filter),
    [filter, scenario],
  )

  function selectScenario(id: string) {
    aiRequestRef.current += 1
    setScenarioId(id)
    setFilter('all')
    setSearchHint('')
    setQuery('')
    setAnalysisOpen(false)
    setAiLoading(false)
    setAiStage('')
    setAiReview(null)
    setAiError('')
  }

  async function runAnalysis() {
    setAnalysisOpen(true)
    window.setTimeout(() => {
      analysisRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 80)
    if (aiLoading) return
    const requestId = aiRequestRef.current + 1
    aiRequestRef.current = requestId
    setAiLoading(true)
    setAiError('')
    setAiReview(null)
    try {
      setAiStage('正在取知乎官方实时样本…')
      let liveItems: Array<{
        title: string
        url: string
        date: string
        votes: number
        excerpt: string
        comment: string
      }> = []
      try {
        const search = await fetchZhihuSearch(
          scenario.query,
          'VoteUpCount:desc',
          5,
        )
        liveItems = (search.items || []).map((item) => ({
          title: item.Title,
          url: item.Url,
          date: formatZhihuDate(item.EditTime || item.CreateTime),
          votes: item.VoteUpCount,
          excerpt: truncate(item.ContentText, 180),
          comment: item.CommentInfoList?.[0]?.Content
            ? truncate(item.CommentInfoList[0].Content, 90)
            : '',
        }))
      } catch {
        // Live search is optional; continue with the curated evidence pack.
      }

      if (requestId !== aiRequestRef.current) return

      setAiStage('DeepSeek 正在逐条核验断言…')
      const result = await fetchAiReview({
        query: scenario.query,
        guideTitle: scenario.guideTitle,
        guideIntro: scenario.intro,
        claims: scenario.claims.map((claim) => ({
          id: claim.id,
          title: claim.title,
          oldClaim: claim.oldClaim,
        })),
        evidence: buildEvidence(scenario),
        liveItems,
      })
      if (requestId !== aiRequestRef.current) return
      setAiReview(result)
    } catch (error) {
      if (requestId !== aiRequestRef.current) return
      setAiError(
        error instanceof Error ? error.message : 'AI 复核失败，请稍后再试。',
      )
    } finally {
      if (requestId === aiRequestRef.current) {
        setAiLoading(false)
        setAiStage('')
      }
    }
  }

  function closeGeneric() {
    setShowGeneric(false)
    setGeneric(null)
    setGenericError('')
    setGenericLoading(false)
    window.history.replaceState(null, '', window.location.pathname)
  }

  async function runGenericFromText(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = genericText.trim()
    if (text.length < 80) {
      setShowGeneric(true)
      setGenericLoading(false)
      setGeneric(null)
      setGenericError('正文太短。请粘贴至少一段完整的攻略正文（80 字以上）再试。')
      return
    }

    setShowGeneric(true)
    setGenericLoading(true)
    setGenericError('')
    setGeneric(null)
    try {
      const data = await analyzePage({
        title: genericTitle.trim(),
        url: genericUrl.trim(),
        text,
      })
      setGeneric(data)
    } catch (error) {
      setGenericError(
        error instanceof Error ? error.message : '实验分析失败，请稍后再试。',
      )
    } finally {
      setGenericLoading(false)
    }
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = query.trim()
    if (!text) {
      setSearchHint('输入“香港银行开户”或“日本签证”试试。')
      return
    }
    const matched = scenarios.find((item) =>
      item.searchTerms.some((term) => text.includes(term)),
    )
    if (!matched) {
      setSearchHint('Demo 目前覆盖「香港银行开户」和「日本签证」，试试这两个关键词。')
      return
    }
    selectScenario(matched.id)
  }

  function scrollToClaim(claimId: string | undefined) {
    if (!claimId) return
    document.getElementById(`claim-${claimId}`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }

  async function copyPatchCard() {
    const topClaims = scenario.claims
      .slice(0, 3)
      .map((claim) => `- ${claim.title}：${claim.patch}`)
      .join('\n')
    const text = `攻略保鲜期 · ${scenario.query}\n旧帖：${scenario.guideTitle}（${scenario.date}）\n\n2026 补丁：\n${topClaims}\n\n所有结论均附来源；样例数据来自公开知乎内容。`
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="app">
      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="#top" aria-label="攻略保鲜期首页">
            <span className="brand-mark" aria-hidden="true">
              <span />
              <span />
            </span>
            <span>
              <strong>攻略保鲜期</strong>
              <small>GuideFresh · 高赞不等于最新</small>
            </span>
          </a>
          <nav className={`nav ${showGeneric ? 'nav-hidden' : ''}`} aria-label="主导航">
            <a href="#report">体检报告</a>
            <a href="#comments">评论区考古</a>
            <a href="#method">方法</a>
          </nav>
          <a
            className="header-badge"
            href="https://hackathon-s3.event.zhihu.com/"
            target="_blank"
            rel="noreferrer"
          >
            知乎黑客松 S3
          </a>
        </div>
      </header>

      <main id="top">
        {showGeneric ? (
          genericLoading ? (
            <section className="generic-page">
              <div className="container">
                <div className="generic-state-card">
                  <span className="ai-spinner" aria-hidden="true" />
                  <div>
                    <strong>正在用官方搜索 + DeepSeek 分析这篇页面…</strong>
                    <p>会先取实时样本，再抽 3–5 条时效性断言；大约 5–15 秒。</p>
                  </div>
                </div>
              </div>
            </section>
          ) : genericError ? (
            <section className="generic-page">
              <div className="container">
                <div className="generic-state-card generic-state-error">
                  <div>
                    <strong>实验分析没有完成</strong>
                    <p>{genericError}</p>
                    <button className="button button-ghost button-small" type="button" onClick={closeGeneric}>
                      返回精修示例
                    </button>
                  </div>
                </div>
              </div>
            </section>
          ) : generic ? (
            <GenericReport analysis={generic} onBack={closeGeneric} />
          ) : null
        ) : (
        <div>
        {importNotice ? (
          <section
            className={`import-section ${importNotice.includes('暂未收录') ? 'is-warning' : ''}`}
          >
            <div className="container">
              <div className="import-banner">
                <span className="import-badge">FROM ZHIHU</span>
                <span className="import-text">{importNotice}</span>
                <button
                  className="import-close"
                  type="button"
                  onClick={() => {
                    setImportNotice('')
                    window.history.replaceState(null, '', window.location.pathname)
                  }}
                >
                  关闭
                </button>
              </div>
            </div>
          </section>
        ) : null}

        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">
                ZHIHU HACKATHON S3 / AI × 知识与探索
              </p>
              <h1 className="display">
                高赞攻略，
                <br />
                <em>可能已经过期了。</em>
              </h1>
              <p className="lede">
                给知乎旧攻略做一次“时效性体检”：正文、评论区、最新回答、官方信息四路对照，标出哪一步已失效、现在该怎么做、证据在哪。
              </p>
              <div className="hero-actions">
                <a className="button button-primary" href="#report">
                  开始体检 <ArrowIcon />
                </a>
                <a className="button button-ghost" href="#method">
                  看它怎么判断
                </a>
              </div>
              <p className="hero-note">
                示例数据来自公开知乎内容 · 结论均附来源和日期
              </p>
            </div>

            <div className="hero-card" role="group" aria-label="攻略保鲜期示例卡">
              <div className="hero-card-top">
                <span className="mini-label">FRESHNESS CHECK</span>
                <span className="live-dot">LIVE DEMO</span>
              </div>
              <div className="freshness-score">
                <span className="score-number">{scenario.date.slice(0, 4)}</span>
                <span className="score-label">这篇高赞的年份</span>
              </div>
              <div className="hero-card-row">
                <span>旧帖赞同</span>
                <strong>{scenario.likes}</strong>
              </div>
              <div className="hero-card-row">
                <span>评论区</span>
                <strong>{scenario.comments}</strong>
              </div>
              <div className="mini-bars" aria-hidden="true">
                <span
                  className="bar expired"
                  style={{ width: `${(counts.expired / scenario.claims.length) * 100}%` }}
                />
                <span
                  className="bar disputed"
                  style={{ width: `${(counts.disputed / scenario.claims.length) * 100}%` }}
                />
                <span
                  className="bar valid"
                  style={{ width: `${(counts.valid / scenario.claims.length) * 100}%` }}
                />
              </div>
              <div className="hero-card-caption">
                <span className="dot expired" /> 已失效
                <span className="dot disputed" /> 存疑
                <span className="dot valid" /> 仍有效
              </div>
            </div>
          </div>
        </section>

        <section className="search-section">
          <div className="container">
            <form className="search-form" onSubmit={handleSearch}>
              <span className="search-leading">
                <SearchIcon />
              </span>
              <input
                className="search-input"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setSearchHint('')
                }}
                placeholder="输入一个攻略关键词，例如：香港银行开户 / 日本签证"
                aria-label="搜索攻略关键词"
              />
              <button className="search-button" type="submit">
                体检
              </button>
            </form>
            <div className="search-chips">
              <span>试试：</span>
              {scenarios.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="chip"
                  onClick={() => selectScenario(item.id)}
                >
                  {item.tab}
                </button>
              ))}
              <span className="chip chip-ghost">更多场景即将接入</span>
            </div>
            {searchHint ? <p className="search-hint">{searchHint}</p> : null}

            <details className="generic-entry">
              <summary>没有安装扩展？粘贴知乎正文，跑实验模式</summary>
              <form className="generic-form" onSubmit={runGenericFromText}>
                <div className="generic-form-row">
                  <input
                    value={genericTitle}
                    onChange={(event) => setGenericTitle(event.target.value)}
                    placeholder="标题（可选，例如：2024 香港开户攻略）"
                    aria-label="攻略标题"
                  />
                  <input
                    value={genericUrl}
                    onChange={(event) => setGenericUrl(event.target.value)}
                    placeholder="知乎链接（可选）"
                    aria-label="知乎链接"
                  />
                </div>
                <textarea
                  value={genericText}
                  onChange={(event) => setGenericText(event.target.value)}
                  placeholder="粘贴这篇回答/文章的正文，至少 80 字。实验模式只基于这段正文 + 官方搜索摘要，证据有限。"
                  aria-label="攻略正文"
                  rows={5}
                />
                <div className="generic-form-foot">
                  <span>
                    实验模式 · 证据有限：AI 可能漏判/误判，高风险决策请以官方公告为准。
                  </span>
                  <button className="button button-primary button-small" type="submit">
                    实验性体检
                  </button>
                </div>
              </form>
            </details>
          </div>
        </section>

        <LiveEvidence query={scenario.query} />

        <section className="report-section" id="report">
          <div className="container">
            <div className="scenario-switch" role="tablist" aria-label="选择场景">
              {scenarios.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={item.id === scenarioId}
                  className={`scenario-tab ${item.id === scenarioId ? 'active' : ''}`}
                  onClick={() => selectScenario(item.id)}
                >
                  <span className="tab-kicker">{item.id === 'hk-bank' ? '01' : '02'}</span>
                  <span>{item.tab}</span>
                  <span className="tab-count">{item.claims.length} 条结论</span>
                </button>
              ))}
            </div>

            <div className="report-head">
              <div>
                <p className="section-kicker">FRESHNESS REPORT / 2026</p>
                <h2 className="section-title">这篇旧攻略，和 2026 年差在哪？</h2>
              </div>
              <div className="report-actions">
                <button
                  className="button button-primary button-small"
                  type="button"
                  onClick={runAnalysis}
                  disabled={aiLoading}
                >
                  {aiLoading ? 'DeepSeek 复核中…' : '运行 AI 复核'}
                </button>
                <button className="button button-ghost button-small" type="button" onClick={copyPatchCard}>
                  {copied ? '已复制补丁' : '复制补丁卡'}
                </button>
                <a
                  className="button button-ghost button-small"
                  href={scenario.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  看原文 <ExternalIcon />
                </a>
              </div>
            </div>

            <div className="report-summary">
              <p>{scenario.summary}</p>
              <div className="summary-stats">
                <span className="summary-stat stat-expired">
                  <strong>{counts.expired}</strong> 已失效
                </span>
                <span className="summary-stat stat-disputed">
                  <strong>{counts.disputed}</strong> 存疑
                </span>
                <span className="summary-stat stat-valid">
                  <strong>{counts.valid}</strong> 仍有效
                </span>
                <span className={`summary-stat stat-freshness ${freshnessScore < 60 ? 'is-low' : 'is-good'}`}>
                  保鲜度 <strong>{freshnessScore}</strong>/100
                </span>
                <span className="scope">{scenario.scope}</span>
              </div>
            </div>

            <DiffView scenario={scenario} />

            {analysisOpen ? (
              <section ref={analysisRef} className={`analysis-panel ${aiLoading ? 'is-running' : ''}`}>
                <div className="analysis-head">
                  <div>
                    <span className="mini-label">EVIDENCE ENGINE v0.1</span>
                    <h3>这次复核做了什么</h3>
                  </div>
                  <button
                    className="analysis-close"
                    type="button"
                    onClick={() => setAnalysisOpen(false)}
                  >
                    收起
                  </button>
                </div>
                <div className="analysis-steps">
                  <div className="analysis-step">
                    <span className="analysis-num">01</span>
                    <strong>拆断言</strong>
                    <p>识别 {scenario.claims.length} 条时间敏感 claim：政策、门槛、价格、版本、流程。</p>
                  </div>
                  <div className="analysis-step">
                    <span className="analysis-num">02</span>
                    <strong>挖评论</strong>
                    <p>对齐 {scenario.commentHighlights.length} 条高价值评论，保留日期、作者和原文。</p>
                  </div>
                  <div className="analysis-step">
                    <span className="analysis-num">03</span>
                    <strong>找新证</strong>
                    <p>匹配 {sourceCount} 条正文 / 评论 / 新回答 / 官方证据，冲突时标“存疑”。</p>
                  </div>
                  <div className="analysis-step">
                    <span className="analysis-num">04</span>
                    <strong>出补丁</strong>
                    <p>生成 {counts.expired} 条已失效、{counts.disputed} 条存疑、{counts.valid} 条仍有效的补丁。</p>
                  </div>
                </div>
                {aiLoading ? (
                  <div className="ai-loading">
                    <span className="ai-spinner" aria-hidden="true" />
                    {aiStage || 'DeepSeek API 正在读取证据…'}
                  </div>
                ) : null}
                {aiError ? (
                  <div className="ai-error">
                    <strong>AI 复核未完成：</strong> {aiError}
                    <span>下方人工核验结论仍然可用。</span>
                  </div>
                ) : null}
                {aiReview ? (
                  <AiReviewPanel
                    review={aiReview}
                    claims={scenario.claims}
                    evidence={buildEvidence(scenario)}
                  />
                ) : null}
                <p className="analysis-note">
                  人工证据包负责“可追溯”，DeepSeek 复核负责“运行时再判断”；两边结论不一致时标出分歧，交给人裁决。
                </p>
              </section>
            ) : null}

            <div className="workspace-grid">
              <GuideCard scenario={scenario} onJump={scrollToClaim} />

              <div className="patch-column">
                <div className="patch-head">
                  <div>
                    <p className="section-kicker">PATCH NOTES</p>
                    <h3>完整证据链 · 2026 补丁卡</h3>
                  </div>
                  <div className="filter-row" role="group" aria-label="筛选结论">
                    {(['all', 'expired', 'disputed', 'valid'] as const).map((value) => (
                      <button
                        key={value}
                        type="button"
                        className={`filter ${filter === value ? 'active' : ''}`}
                        onClick={() => setFilter(value)}
                      >
                        {value === 'all' ? '全部' : verdictLabel[value]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="claim-list">
                  {filteredClaims.map((claim) => (
                    <ClaimCard
                      key={claim.id}
                      claim={claim}
                      open={Boolean(openEvidence[claim.id])}
                      onToggle={() =>
                        setOpenEvidence((previous) => ({
                          ...previous,
                          [claim.id]: !previous[claim.id],
                        }))
                      }
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="comment-section" id="comments">
          <div className="container">
            <div className="comment-head">
              <div>
                <p className="section-kicker">COMMENT ARCHAEOLOGY</p>
                <h2 className="section-title">评论区考古：正文没写，评论里有人补了</h2>
              </div>
              <a
                className="button button-ghost button-small"
                href={scenario.url}
                target="_blank"
                rel="noreferrer"
              >
                看全部 {scenario.comments} 条评论 <ExternalIcon />
              </a>
            </div>
            <p className="comment-lede">
              {scenario.commentLede}
            </p>
            <div className="timeline" role="region" tabIndex={0} aria-label="攻略时效性时间线">
              {scenario.timeline.map((event) => (
                <article
                  className={`timeline-event timeline-${event.kind}`}
                  key={`${event.date}-${event.label}`}
                >
                  <span className="timeline-dot" aria-hidden="true" />
                  <span className="timeline-date">{event.date}</span>
                  <span className={`timeline-label timeline-label-${event.kind}`}>
                    {event.label}
                  </span>
                  <p>{event.text}</p>
                </article>
              ))}
            </div>
            <div className="comment-grid">
              {scenario.commentHighlights.map((comment) => (
                <article className="comment-card" key={`${comment.author}-${comment.date}`}>
                  <div className="comment-top">
                    <span className="comment-avatar" aria-hidden="true">
                      {comment.author.slice(0, 1)}
                    </span>
                    <div>
                      <p className="comment-author">{comment.author}</p>
                      <p className="comment-date">{comment.date}</p>
                    </div>
                    <span className="comment-tag">
                      <CommentIcon /> 评论区
                    </span>
                  </div>
                  <p className="comment-quote">“{comment.quote}”</p>
                  <p className="comment-takeaway">{comment.takeaway}</p>
                  <a className="comment-link" href={comment.url} target="_blank" rel="noreferrer">
                    定位原评论 <ExternalIcon />
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="method-section" id="method">
          <div className="container">
            <div className="method-head">
              <p className="section-kicker">HOW IT WORKS</p>
              <h2 className="section-title">不是再写一篇攻略，是给旧攻略做证据链</h2>
              <p>
                我们把“正文、评论、新回答、官方信息”拆成可核验的断言，再用时间与来源判断它是否还成立。
              </p>
            </div>
            <div className="method-grid">
              {[
                {
                  num: '01',
                  title: '拆断言',
                  body: '把攻略里的政策、门槛、价格、版本、流程、截止时间拆成一条条可验证的 claim。',
                },
                {
                  num: '02',
                  title: '挖评论',
                  body: '只挑含日期、亲测、具体限制的评论；过滤情绪、广告和玩梗。评论也会过期，必须和新回答/官方对齐。',
                },
                {
                  num: '03',
                  title: '找新证',
                  body: '用最近 6–12 个月的新回答和官方入口交叉验证；没有证据就标“存疑”。',
                },
                {
                  num: '04',
                  title: '出补丁',
                  body: '输出红黄绿结论、原话、日期、来源链接；让用户知道下一步怎么做。',
                },
              ].map((item) => (
                <article className="method-step" key={item.num}>
                  <span className="method-num">{item.num}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
            <div className="method-callout">
              <strong>为什么不是“AI 总结”？</strong>
              <p>
                总结只告诉你“这篇写了什么”；我们告诉你“这篇现在还能不能信、哪一句不能信、该信谁”。
              </p>
            </div>
          </div>
        </section>
        </div>
        )}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>攻略保鲜期</strong>
            <p>高赞不等于最新。给旧攻略打上 2026 补丁。</p>
          </div>
          <div className="footer-meta">
            <span>知乎黑客松 S3 · AI × 知识与探索</span>
            <span>Demo data: 2026-12-05 · 官方 API 实时</span>
            <a href="/product-plan.pdf" target="_blank" rel="noreferrer">
              产品说明 PDF
            </a>
            <a href="/guidefresh-extension.zip" download>
              知乎体检扩展
            </a>
          </div>
        </div>
        <div className="container disclaimer">
          <p>
            本页为黑客松演示，不是签证、银行或法律建议。所有结论请以官方最新公告为准；示例内容来自公开知乎页面，引用处已附链接。
            AI 使用披露：代码与文案由 AI 辅助生成，证据包经人工核验；页面运行时调用 DeepSeek 官方 API 复核断言，AI 结论仅作辅助，请以原文和官方最新公告为准。
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
