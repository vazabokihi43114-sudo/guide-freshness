import type { Scenario } from '../data/scenarios'

const severityLabel = {
  high: '高风险',
  medium: '中风险',
  low: '低风险',
} as const

const verdictText = {
  expired: '已失效',
  disputed: '存疑',
  valid: '仍有效',
} as const

function ExternalIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon icon-sm">
      <path d="M14 5h5v5M19 5l-8 8" />
      <path d="M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4" />
    </svg>
  )
}

export function DiffView({
  scenario,
  id = 'diff',
}: {
  scenario: Scenario
  id?: string
}) {
  const highRisk = scenario.diffs.filter((item) => item.severity === 'high').length

  return (
    <section className="diff-section" id={id}>
      <div className="diff-heading">
        <div>
          <p className="section-kicker">WHAT CHANGED / 2026</p>
          <h2 className="diff-title">{scenario.diffTitle}</h2>
          <p className="diff-lede">{scenario.diffSummary}</p>
        </div>
        <div className="diff-stats" role="group" aria-label="差异统计">
          <span>
            <strong>{scenario.diffs.length}</strong> 个关键差距
          </span>
          <span className="diff-stat-high">
            <strong>{highRisk}</strong> 个高风险
          </span>
        </div>
      </div>

      <div className="diff-rows">
        {scenario.diffs.map((item, index) => (
          <article className={`diff-row diff-row-${item.severity}`} key={item.id}>
            <div className="diff-row-head">
              <span className="diff-index">{String(index + 1).padStart(2, '0')}</span>
              <span className={`diff-severity diff-severity-${item.severity}`}>
                {severityLabel[item.severity]}
              </span>
              {item.verdict ? (
                <span className={`verdict verdict-${item.verdict}`}>
                  {verdictText[item.verdict]}
                </span>
              ) : null}
              {item.claimType === 'absolute' ? (
                <span
                  className="diff-claim-type diff-claim-absolute"
                  title="原文的绝对化承诺/语气，不等于可验证的保证"
                >
                  绝对化承诺
                </span>
              ) : null}
              <h3>{item.change}</h3>
            </div>

            <div className="diff-compare">
              <div className="diff-side diff-side-old">
                <span className="diff-label">
                  {item.claimType === 'absolute' ? '旧回答 · 原话（绝对化）' : '旧回答 · 你正在看的'}
                </span>
                <p>“{item.oldQuote}”</p>
              </div>
              <div className="diff-arrow" aria-hidden="true">
                →
              </div>
              <div className="diff-side diff-side-new">
                <span className="diff-label">
                  {item.claimType === 'absolute' ? '2025–2026 · 证据核对' : '2025–2026 · 最新证据（综合）'}
                </span>
                <p>{item.newQuote}</p>
              </div>
            </div>

            {item.usefulPart ? (
              <div className="diff-useful">
                <span>可参考的部分</span>
                <p>{item.usefulPart}</p>
              </div>
            ) : null}

            <div className="diff-takeaway">
              <div className="diff-impact">
                <span>会怎么坑你</span>
                <p>{item.impact}</p>
              </div>
              <div className="diff-action">
                <span>现在怎么做</span>
                <p>{item.action}</p>
              </div>
            </div>

            <div className="diff-evidence">
              <span className="diff-evidence-label">证据</span>
              {item.evidence.map((evidence) => (
                <a
                  key={`${item.id}-${evidence.url}`}
                  href={evidence.url}
                  target="_blank"
                  rel="noreferrer"
                  title={evidence.id ? `跳到下方证据 ${evidence.id}` : undefined}
                  onClick={(event) => {
                    if (!evidence.id) return
                    const target = document.getElementById(`evidence-source-${evidence.id}`)
                    if (!target) return
                    event.preventDefault()
                    target.scrollIntoView({ behavior: 'smooth', block: 'center' })
                    target.classList.add('is-flash')
                    window.setTimeout(() => target.classList.remove('is-flash'), 1600)
                  }}
                >
                  {evidence.label} · {evidence.date}
                  <ExternalIcon />
                </a>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div className="checklist-card">
        <div className="checklist-head">
          <p className="section-kicker">BEFORE YOU GO</p>
          <h3>出发前检查清单</h3>
          <p>把这篇攻略关掉之前，先把这几件事确认一遍。</p>
        </div>
        <ul className="checklist">
          {scenario.checklist.map((item) => (
            <li key={item}>
              <span className="check-box" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
