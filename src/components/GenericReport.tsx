import { DiffView } from './DiffView'
import type { Scenario } from '../data/scenarios'
import type { GenericAnalysis } from '../lib/zhihu'

function ExternalIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon icon-sm">
      <path d="M14 5h5v5M19 5l-8 8" />
      <path d="M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4" />
    </svg>
  )
}

function toScenario(analysis: GenericAnalysis): Scenario {
  const sourceById = new Map(
    analysis.sources.map((source) => [source.id, source]),
  )

  return {
    id: analysis.id,
    tab: '实验体检',
    query: analysis.query,
    badge: '实验模式 · 证据有限',
    guideTitle: analysis.title,
    author: '知乎页面',
    date: analysis.createdAt.slice(0, 10),
    likes: 0,
    comments: 0,
    url: analysis.url,
    scope: '实验模式 · 仅基于页面正文 + 官方搜索摘要',
    summary: analysis.summary,
    intro: analysis.oldExcerpt,
    commentLede: '',
    diffTitle: analysis.title,
    diffSummary: analysis.summary,
    diffs: analysis.diffs.map((diff, index) => ({
      id: `generic-${index + 1}`,
      severity: diff.severity,
      verdict: diff.verdict,
      oldQuote: diff.oldQuote,
      newQuote: diff.newQuote,
      change: diff.change,
      impact: diff.impact,
      action: diff.action,
      claimType: diff.claimType,
      usefulPart: diff.usefulPart,
      evidence: diff.evidence
        .map((id) => sourceById.get(id))
        .filter((source): source is NonNullable<typeof source> => Boolean(source?.url))
        .map((source) => ({
          id: source.id,
          label: source.title,
          date: source.date,
          url: source.url,
        })),
    })),
    checklist: analysis.checklist.length
      ? analysis.checklist
      : ['先以官方最新公告为准；出发前再核对一次材料、费用和预约。'],
    steps: [],
    claims: [],
    commentHighlights: [],
    timeline: [],
    searchTerms: [],
  }
}

export function GenericReport({
  analysis,
  onBack,
}: {
  analysis: GenericAnalysis
  onBack: () => void
}) {
  const scenario = toScenario(analysis)

  return (
    <section className="generic-page">
      <div className="container">
        <h1 className="sr-only">{analysis.title} · 实验模式体检</h1>
        <div className="experimental-banner">
          <span className="experimental-badge">实验模式 · 证据有限</span>
          <div>
            <strong>这不是人工逐条核验的结论。</strong>
            <p>
              仅基于你打开的页面正文 + 知乎官方搜索摘要，由 AI 自动抽取和判断；可能漏判、误判，或把旧内容当成新证据。
              涉及签证、银行、法律、医疗等高风险决策，请以官方最新公告为准。
            </p>
          </div>
          <button className="button button-ghost button-small" type="button" onClick={onBack}>
            返回离线验证包
          </button>
        </div>

        <div className="generic-meta">
          <span className="import-badge">FROM ZHIHU · EXPERIMENTAL</span>
          <span>{analysis.model}</span>
          <span>置信度 {Math.round(analysis.confidence * 100)}%</span>
          <span>{analysis.sources.length} 条实时样本</span>
        </div>

        <DiffView scenario={scenario} id="generic-diff" />

        <details className="generic-old">
          <summary>查看这篇旧回答的正文节选</summary>
          <p>{analysis.oldExcerpt}</p>
          <a href={analysis.url} target="_blank" rel="noreferrer">
            打开原帖 <ExternalIcon />
          </a>
        </details>

        <section className="generic-sources" aria-label="本次用到的实时样本">
          <div className="generic-sources-head">
            <div>
              <p className="section-kicker">SOURCES / LIVE</p>
              <h3>本次用到的实时样本</h3>
            </div>
            <span>AI 只应该使用这些来源；如有缺漏，请以原帖/官方为准</span>
          </div>
          <div className="generic-source-grid">
            {analysis.sources.map((source) => (
              <a
                className="generic-source"
                key={source.id}
                id={`evidence-source-${source.id}`}
                data-source-id={source.id}
                href={source.url}
                target="_blank"
                rel="noreferrer"
                title="打开原帖"
              >
                <span className="generic-source-top">
                  <span className="generic-source-id">{source.id}</span>
                  <span>{source.date}</span>
                  <span>{source.votes} 赞</span>
                </span>
                <strong>{source.title}</strong>
                <p>{source.excerpt}</p>
              </a>
            ))}
          </div>
        </section>

        <p className="generic-disclaimer">
          实验模式说明：AI 可能错。我们保留来源和日期，是为了让你能复核，而不是让你盲信。
          高风险决策请直接查银行/使领馆/监管机构官方公告。
        </p>
      </div>
    </section>
  )
}
