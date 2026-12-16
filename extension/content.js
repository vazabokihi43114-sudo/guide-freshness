// 攻略保鲜期 · 知乎体检扩展
// 主形态：在知乎答案/文章页右侧直接弹出分析面板，不跳网页。
const APP_BASE = 'https://espresso-monday-resize.ngrok-free.dev'
const API_BASE = 'https://espresso-monday-resize.ngrok-free.dev'
const PANEL_ID = 'guidefresh-panel'
const CURATED = window.__GUIDEFRESH_SCENARIOS__ || null
const FETCH_TIMEOUT_MS = 90000

function getPageText() {
  const selectors = [
    '.Post-RichText',
    '.AnswerItem .RichText',
    '.QuestionAnswer-content .RichText',
    '.RichText.ztext',
  ]

  const candidates = []
  for (const selector of selectors) {
    document.querySelectorAll(selector).forEach((element) => {
      const text = (element.innerText || '').trim()
      if (text.length > 80) candidates.push({ element, text })
    })
  }

  if (candidates.length) {
    const center = window.innerHeight / 2
    candidates.sort((a, b) => {
      const aTop = a.element.getBoundingClientRect().top
      const bTop = b.element.getBoundingClientRect().top
      return Math.abs(aTop - center) - Math.abs(bTop - center)
    })
    return candidates[0].text.slice(0, 6000)
  }

  return (document.body.innerText || '').trim().slice(0, 6000)
}

function make(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

function setPanelOpen(open) {
  const panel = document.getElementById(PANEL_ID)
  if (panel) panel.classList.toggle('gf-open', open)
  document.documentElement.classList.toggle('gf-panel-open', open)
}

function ensurePanel() {
  let panel = document.getElementById(PANEL_ID)
  if (panel) return panel

  panel = document.createElement('aside')
  panel.id = PANEL_ID
  panel.dataset.mode = 'experimental'
  panel.innerHTML = `
    <div class="gf-top">
      <div class="gf-brand">
        <span class="gf-mark" aria-hidden="true"></span>
        <span>攻略保鲜期</span>
        <span class="gf-badge">扩展</span>
        <span class="gf-version">v0.4.2</span>
      </div>
      <button class="gf-close" type="button" aria-label="关闭">×</button>
    </div>
    <div class="gf-alert">
      <span class="gf-alert-badge">实验模式 · 证据有限</span>
      <p>只基于当前页面正文 + 知乎官方搜索摘要，由 AI 自动抽取和判断；未经人工逐条核验，可能漏判/误判。签证、银行、法律、医疗等高风险决策，请以官方最新公告为准。</p>
    </div>
    <div class="gf-scroll">
      <div class="gf-body">
        <div class="gf-loading"><span class="gf-spinner" aria-hidden="true"></span>正在读取这篇回答 + 官方搜索…</div>
      </div>
      <div class="gf-footer">
        <a class="gf-full" href="${APP_BASE}/" target="_blank" rel="noreferrer">打开完整报告 ↗</a>
        <span>AI 可能错，请复核来源</span>
      </div>
    </div>
  `

  document.body.appendChild(panel)
  panel.querySelector('.gf-close').addEventListener('click', () => {
    setPanelOpen(false)
  })
  return panel
}

function setPanelMode(panel, report) {
  const alert = panel.querySelector('.gf-alert')
  const badge = panel.querySelector('.gf-badge')
  if (!alert) return

  if (report && report.curated) {
    panel.dataset.mode = 'curated'
    if (badge) badge.textContent = '离线验证包'
    alert.classList.add('gf-alert-curated')
    alert.innerHTML = `
      <span class="gf-alert-badge">离线验证包 · 已核验</span>
      <p>香港开户 / 日本签证是离线验证包，证据已核验并内置在扩展里，直接读取本地证据，不依赖网络。政策仍会变化，办理前请以银行 / 使领馆官方公告为准。</p>
    `
    return
  }

  panel.dataset.mode = 'experimental'
  if (badge) badge.textContent = '扩展'
  alert.classList.remove('gf-alert-curated')
  alert.innerHTML = `
    <span class="gf-alert-badge">实验模式 · 证据有限</span>
    <p>只基于当前页面正文 + 知乎官方搜索摘要，由 AI 自动抽取和判断；未经人工逐条核验，可能漏判/误判。签证、银行、法律、医疗等高风险决策，请以官方最新公告为准。</p>
  `
}

function setLoading(panel) {
  const body = panel.querySelector('.gf-body')
  body.replaceChildren()
  const loading = make('div', 'gf-loading')
  loading.append(make('span', 'gf-spinner'), document.createTextNode('正在读取这篇回答 + 官方搜索…'))
  body.appendChild(loading)
}

function renderError(panel, message) {
  const body = panel.querySelector('.gf-body')
  body.replaceChildren()
  const card = make('div', 'gf-error')
  card.append(
    make('strong', '', '实验分析没有完成'),
    make('p', '', message || '请换一篇回答，或直接用网页版粘贴正文。'),
  )
  const link = make('a', 'gf-full', '打开完整报告（需联网）')
  link.href = `${APP_BASE}/`
  link.target = '_blank'
  link.rel = 'noreferrer'
  card.appendChild(link)
  body.appendChild(card)
}

function verdictText(verdict) {
  if (verdict === 'expired') return '已失效'
  if (verdict === 'valid') return '仍有效'
  return '存疑'
}

function renderAnalysis(panel, analysis) {
  const body = panel.querySelector('.gf-body')
  body.replaceChildren()

  body.appendChild(
    make('p', 'gf-kicker', analysis.curated ? 'OFFLINE / 离线验证包 · 本地证据' : 'WHAT CHANGED / 2026'),
  )
  body.appendChild(make('h2', 'gf-title', analysis.title || '这篇知乎回答'))

  const meta = make('div', 'gf-meta')
  if (analysis.curated) {
    meta.append(
      make('span', '', analysis.model || '离线验证包'),
      make('span', '', analysis.evidenceSummary || `${(analysis.sources || []).length} 条已核验证据`),
    )
  } else {
    meta.append(
      make('span', '', analysis.model || 'deepseek-flash'),
      make('span', '', `置信度 ${Math.round((analysis.confidence || 0) * 100)}%`),
      make('span', '', `${(analysis.sources || []).length} 条实时样本`),
    )
  }
  body.appendChild(meta)
  body.appendChild(make('p', 'gf-summary', analysis.summary || ''))

  const sourceById = new Map((analysis.sources || []).map((source) => [source.id, source]))

  ;(analysis.diffs || []).forEach((diff, index) => {
    const card = make('article', `gf-diff gf-sev-${diff.severity || 'medium'}`)
    const head = make('div', 'gf-diff-head')
    head.append(
      make('span', 'gf-index', String(index + 1).padStart(2, '0')),
      make('span', `gf-sev gf-sev-label-${diff.severity || 'medium'}`, diff.severity === 'high' ? '高风险' : diff.severity === 'low' ? '低风险' : '中风险'),
      make('span', `gf-verdict gf-verdict-${diff.verdict || 'disputed'}`, verdictText(diff.verdict)),
    )
    if (diff.claimType === 'absolute') {
      const claimBadge = make('span', 'gf-claim-type gf-claim-absolute', '绝对化承诺')
      claimBadge.title = '原文的绝对化承诺/语气，不等于可验证的保证'
      head.append(claimBadge)
    }
    head.append(make('h3', 'gf-change', diff.change || ''))
    card.appendChild(head)

    const compare = make('div', 'gf-compare')
    const oldSide = make('div', 'gf-side gf-old')
    oldSide.append(
      make('span', 'gf-side-label', diff.claimType === 'absolute' ? '旧回答 · 原话（绝对化）' : '旧回答 · 你正在看的'),
      make('p', '', diff.oldQuote || ''),
    )
    const arrow = make('div', 'gf-arrow', '→')
    arrow.setAttribute('aria-hidden', 'true')
    const newSide = make('div', 'gf-side gf-new')
    newSide.append(
      make('span', 'gf-side-label', diff.claimType === 'absolute' ? '2025–2026 · 证据核对' : '2025–2026 · 最新证据'),
      make('p', '', diff.newQuote || ''),
    )
    compare.append(oldSide, arrow, newSide)
    card.appendChild(compare)

    if (diff.usefulPart) {
      const useful = make('div', 'gf-useful')
      useful.append(make('span', '', '可参考的部分'), make('p', '', diff.usefulPart))
      card.appendChild(useful)
    }

    const takeaway = make('div', 'gf-takeaway')
    const impact = make('div', 'gf-impact')
    impact.append(make('span', '', '会怎么坑你'), make('p', '', diff.impact || ''))
    const action = make('div', 'gf-action')
    action.append(make('span', '', '现在怎么做'), make('p', '', diff.action || ''))
    takeaway.append(impact, action)
    card.appendChild(takeaway)

    if (Array.isArray(diff.evidence) && diff.evidence.length) {
      const evidence = make('div', 'gf-evidence')
      evidence.appendChild(make('span', 'gf-evidence-label', '证据'))
      diff.evidence.forEach((id) => {
        const source = sourceById.get(id)
        if (!source) {
          evidence.appendChild(make('span', '', id))
          return
        }
        const link = make('button', 'gf-evidence-link', `${id} · ${source.title || '来源'}`)
        link.type = 'button'
        link.title = `跳到下方证据 ${id}`
        link.setAttribute('aria-label', `跳到下方证据 ${id}`)
        link.addEventListener('click', () => {
          const target = body.querySelector(`[data-source-id="${id}"]`)
          if (!target) {
            if (source.url) window.open(source.url, '_blank', 'noopener')
            return
          }
          target.scrollIntoView({ behavior: 'smooth', block: 'center' })
          target.classList.add('gf-source-flash')
          window.setTimeout(() => target.classList.remove('gf-source-flash'), 1600)
        })
        evidence.appendChild(link)
      })
      card.appendChild(evidence)
    }

    body.appendChild(card)
  })

  const diffCards = Array.from(body.querySelectorAll('.gf-diff'))
  const extraCards = diffCards.slice(2)
  if (extraCards.length) {
    extraCards.forEach((card) => card.classList.add('gf-extra'))
    const more = make('button', 'gf-more', `展开剩余 ${extraCards.length} 条`)
    more.type = 'button'
    more.addEventListener('click', () => {
      const expanded = extraCards[0].classList.contains('gf-extra-visible')
      extraCards.forEach((card) => card.classList.toggle('gf-extra-visible', !expanded))
      more.textContent = expanded ? `展开剩余 ${extraCards.length} 条` : '收起'
    })
    body.appendChild(more)
  }

  if (Array.isArray(analysis.checklist) && analysis.checklist.length) {
    body.appendChild(make('h3', 'gf-section-title', '出发前检查清单'))
    const list = make('ul', 'gf-checklist')
    analysis.checklist.forEach((item) => list.appendChild(make('li', '', item)))
    body.appendChild(list)
  }

  if (Array.isArray(analysis.sources) && analysis.sources.length) {
    body.appendChild(
      make('h3', 'gf-section-title', analysis.curated ? '已核验证据（可回源）' : '本次用到的实时样本'),
    )
    const sources = make('div', 'gf-sources')
    analysis.sources.forEach((source) => {
      if (!source.url) return
      const link = make('a', 'gf-source')
      link.href = source.url
      link.target = '_blank'
      link.rel = 'noreferrer'
      link.id = `gf-source-${source.id}`
      link.dataset.sourceId = source.id
      link.title = '打开原帖'
      const top = [source.id || '', source.date || '', source.votes != null ? `${source.votes} 赞` : '']
        .filter(Boolean)
        .join(' · ')
      link.append(
        make('span', 'gf-source-top', top),
        make('strong', '', source.title || ''),
        make('p', '', source.excerpt || ''),
      )
      sources.appendChild(link)
    })
    body.appendChild(sources)
  }

  body.appendChild(
    make(
      'p',
      'gf-disclaimer',
      analysis.curated
        ? '离线验证包：证据已核验，但政策仍会变化。办理前请以银行 / 使领馆官方公告为准，本产品不构成签证或银行建议。'
        : '实验模式：AI 可能漏判/误判。我们保留来源和日期，是为了让你复核，而不是让你盲信。高风险决策请查官方公告。',
    ),
  )

  const full = panel.querySelector('.gf-full')
  full.href = `${APP_BASE}/?analysis=${encodeURIComponent(analysis.id)}`
}

async function checkPage(button, label) {
  const panel = ensurePanel()
  setPanelOpen(true)
  const scroller = panel.querySelector('.gf-scroll')
  if (scroller) scroller.scrollTop = 0

  // 离线验证包：本地证据包，零网络请求，现场秒开。
  const curated = CURATED ? CURATED.detect(location.href) : null
  if (curated) {
    setPanelMode(panel, curated)
    renderAnalysis(panel, curated)
    return
  }

  setPanelMode(panel, null)
  const text = getPageText()

  if (text.length < 80) {
    renderError(panel, '页面正文太短，无法分析。请打开一篇具体的回答/文章再试。')
    return
  }

  button.disabled = true
  label.textContent = '正在体检…'
  setLoading(panel)

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)

  try {
    const response = await fetch(`${API_BASE}/api/zhihu/analyze-page`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify({
        title: document.title,
        url: location.href,
        text,
      }),
      signal: controller.signal,
    })
    const payload = await response.json().catch(() => null)
    if (!response.ok || !payload?.ok || !payload?.data) {
      throw new Error(payload?.message || '分析失败')
    }
    renderAnalysis(panel, payload.data)
  } catch (error) {
    const aborted = error instanceof Error && error.name === 'AbortError'
    renderError(
      panel,
      aborted
        ? '分析超时。香港开户 / 日本签证是离线验证包，可离线秒开；其他页面需要联网。'
        : '连不上分析服务。香港开户 / 日本签证是离线验证包，可离线秒开；其他页面需要联网。',
    )
  } finally {
    clearTimeout(timer)
    button.disabled = false
    label.textContent = '体检这篇攻略'
  }
}

function mount() {
  if (document.getElementById('guidefresh-fab')) return

  const wrap = document.createElement('div')
  wrap.id = 'guidefresh-fab'

  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'gf-button'
  const curated = CURATED ? CURATED.detect(location.href) : null
  button.title = curated
    ? '离线验证包：证据已核验，离线秒开'
    : '实验模式：读取当前页面正文 + 知乎官方搜索摘要，证据有限'

  const dot = document.createElement('span')
  dot.className = 'gf-dot'
  dot.setAttribute('aria-hidden', 'true')

  const label = document.createElement('span')
  label.textContent = '体检这篇攻略'

  button.append(dot, label)
  button.addEventListener('click', () => {
    const panel = document.getElementById(PANEL_ID)
    if (panel && panel.classList.contains('gf-open')) {
      setPanelOpen(false)
      return
    }
    void checkPage(button, label)
  })

  wrap.appendChild(button)
  document.body.appendChild(wrap)
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount, { once: true })
} else {
  mount()
}
