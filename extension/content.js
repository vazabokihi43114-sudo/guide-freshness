// 攻略保鲜期 · 知乎页面浮动按钮
// 如果要换部署地址，只改这一行。
const APP_BASE = 'https://lets-amanda-gives-expires.trycloudflare.com'

// 目前已完成人工证据包的页面；其他页面会打开“暂未收录”提示。
const SUPPORTED_PATTERNS = [
  /296398067/, // 香港银行开户旧高赞回答
  /3526080477/,
  /614535113/, // 日本签证旧攻略
]

function isSupported() {
  return SUPPORTED_PATTERNS.some((pattern) => pattern.test(location.href))
}

function mount() {
  if (!isSupported()) return
  if (document.getElementById('guidefresh-fab')) return

  const wrap = document.createElement('div')
  wrap.id = 'guidefresh-fab'

  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'gf-button'
  button.title = '用攻略保鲜期检查这篇回答是否过期'

  const dot = document.createElement('span')
  dot.className = 'gf-dot'
  dot.setAttribute('aria-hidden', 'true')

  const label = document.createElement('span')
  label.textContent = '体检这篇攻略'

  button.append(dot, label)
  button.addEventListener('click', () => {
    const target = new URL(APP_BASE)
    target.searchParams.set('from', 'zhihu')
    target.searchParams.set('url', location.href)
    target.searchParams.set('title', document.title)
    window.open(target.toString(), '_blank', 'noopener,noreferrer')
  })

  wrap.appendChild(button)
  document.body.appendChild(wrap)
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount, { once: true })
} else {
  mount()
}
