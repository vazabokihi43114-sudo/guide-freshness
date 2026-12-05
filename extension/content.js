// 攻略保鲜期 · 知乎页面浮动按钮
// 公网 Demo：网页在 Cloudflare，扩展的分析 POST 走 ngrok（Cloudflare 会拦扩展来源的 POST）。
// 如果要换部署地址，只改这两行。
const APP_BASE = 'https://lets-amanda-gives-expires.trycloudflare.com'
const API_BASE = 'https://espresso-monday-resize.ngrok-free.dev'

function getPageText() {
  const selectors = [
    '.Post-RichText',
    '.AnswerItem .RichText',
    '.QuestionAnswer-content .RichText',
    '.RichText.ztext',
  ]

  let best = ''
  for (const selector of selectors) {
    document.querySelectorAll(selector).forEach((element) => {
      const text = (element.innerText || '').trim()
      if (text.length > best.length) best = text
    })
  }

  if (!best) best = (document.body.innerText || '').trim()
  return best.slice(0, 6000)
}

function openWithUrlFallback() {
  const target = new URL(APP_BASE)
  target.searchParams.set('from', 'zhihu')
  target.searchParams.set('url', location.href)
  target.searchParams.set('title', document.title)
  window.open(target.toString(), '_blank', 'noopener,noreferrer')
}

async function checkPage(button, label) {
  const text = getPageText()
  if (text.length < 80) {
    openWithUrlFallback()
    return
  }

  button.disabled = true
  label.textContent = '正在体检…'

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
    })
    const payload = await response.json().catch(() => null)
    if (!response.ok || !payload?.ok || !payload?.data?.id) {
      throw new Error(payload?.message || '分析失败')
    }
    window.open(
      `${APP_BASE}/?analysis=${encodeURIComponent(payload.data.id)}`,
      '_blank',
      'noopener,noreferrer',
    )
  } catch {
    openWithUrlFallback()
  } finally {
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
  button.title = '实验模式：读取当前页面正文 + 知乎官方搜索摘要，证据有限'

  const dot = document.createElement('span')
  dot.className = 'gf-dot'
  dot.setAttribute('aria-hidden', 'true')

  const label = document.createElement('span')
  label.textContent = '体检这篇攻略'

  button.append(dot, label)
  button.addEventListener('click', () => {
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
