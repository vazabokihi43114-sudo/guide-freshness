// 生成决赛 5 页 PPT（v2：自动化为主、离线包降级为角落说明）。
// 用法：node scripts/build-finals-deck.mjs
import pptxgen from 'pptxgenjs'
import { resolve } from 'node:path'

const root = process.cwd()
const asset = (name) => resolve(root, 'docs/finals/assets', name)

const C = {
  paper: 'F3F0E8',
  card: 'FFFDF8',
  ink: '15181A',
  soft: '343A3A',
  muted: '625C51',
  muted2: '756E62',
  line: 'DED6C7',
  green: '176B55',
  greenSoft: 'E1F1E9',
  greenLine: 'A9D3C3',
  red: 'B33A2B',
  redSoft: 'F7E5DF',
  redLine: 'E5B7AD',
  amber: '855611',
  amberSoft: 'F8ECD7',
  amberLine: 'E6C994',
  blue: '245FB3',
}

const serif = 'SimSun'
const sans = 'Microsoft YaHei'
const mono = 'Consolas'

const pptx = new pptxgen()
pptx.layout = 'LAYOUT_16x9'
pptx.author = '冯晋毅 · 北风吹队'
pptx.company = '攻略保鲜期 · GuideFresh'
pptx.subject = '知乎黑客松 S3 决赛路演'
pptx.title = '攻略保鲜期 · 给旧攻略做审稿'

const addFooter = (slide, n, dark = false) => {
  slide.addText('攻略保鲜期 · GuideFresh · 知乎黑客松 S3', {
    x: 0.55, y: 5.3, w: 5.5, h: 0.2, fontFace: sans, fontSize: 8,
    color: dark ? '9A9488' : C.muted2, margin: 0,
  })
  slide.addText(String(n).padStart(2, '0'), {
    x: 9.2, y: 5.3, w: 0.3, h: 0.2, fontFace: mono, fontSize: 8,
    color: dark ? '9A9488' : C.muted2, align: 'right', margin: 0,
  })
}

const card = (slide, { x, y, w, h, fill = C.card, line = C.line, radius = 0.1, lineWidth = 0.8 }) => {
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h, rectRadius: radius,
    fill: { color: fill }, line: { color: line, width: lineWidth },
  })
}

const label = (slide, text, { x, y, w = 2, color = C.green, size = 9, align = 'left', bold = true }) => {
  slide.addText(text, {
    x, y, w, h: 0.22, fontFace: mono, fontSize: size, bold, color,
    charSpacing: 1.1, align, margin: 0,
  })
}

const body = (slide, text, { x, y, w, h, size = 11, color = C.soft, bold = false, font = sans, align = 'left', valign = 'top', lineSpacingMultiple = 1.15 }) => {
  slide.addText(text, {
    x, y, w, h, fontFace: font, fontSize: size, bold, color, align,
    valign, margin: 0, fit: 'shrink', lineSpacingMultiple,
  })
}

// ============================================================ 1 cover
{
  const s = pptx.addSlide()
  s.background = { color: C.paper }

  label(s, 'ZHIHU HACKATHON S3 / AI × 知识与探索', { x: 0.72, y: 0.55, w: 5.2 })

  s.addText('高赞，\n不等于最新。', {
    x: 0.68, y: 1.05, w: 5.8, h: 1.72, fontFace: serif, fontSize: 44,
    bold: true, color: C.ink, lineSpacingMultiple: 0.95, margin: 0,
  })

  s.addText('攻略保鲜期 · 给旧攻略做审稿', {
    x: 0.72, y: 2.92, w: 5.4, h: 0.5, fontFace: sans, fontSize: 22,
    bold: true, color: C.green, margin: 0,
  })

  body(s, '在知乎答案页，一键体检这篇攻略。\n旧说法 → 2026 实际 → 会怎么坑你 → 现在怎么做。', {
    x: 0.72, y: 3.5, w: 5.3, h: 0.8, size: 12, color: C.muted, lineSpacingMultiple: 1.3,
  })

  body(s, '北风吹队 · 冯晋毅  /  2026-12-19 深圳决赛', {
    x: 0.72, y: 4.72, w: 5.2, h: 0.25, size: 10, color: C.muted2,
  })

  // right: abstract "high-like card" with an expired stamp (no timeline dates)
  card(s, { x: 7.12, y: 0.82, w: 2.48, h: 3.38, fill: C.greenSoft, line: C.greenLine, radius: 0.12 })
  card(s, { x: 6.98, y: 0.98, w: 2.48, h: 3.38, fill: C.card, line: C.line, radius: 0.12 })
  label(s, '高赞回答 · 2024', { x: 7.2, y: 1.15, w: 1.6, color: C.red, size: 9 })
  body(s, '看起来很有道理\n点赞很高\n收藏很多', {
    x: 7.2, y: 1.48, w: 1.9, h: 0.95, size: 11, color: C.muted, lineSpacingMultiple: 1.45,
  })
  s.addShape(pptx.ShapeType.rect, { x: 7.2, y: 2.55, w: 2.02, h: 0.018, fill: { color: C.line }, line: { color: C.line, width: 0 } })
  body(s, '“照着做就行。”', {
    x: 7.2, y: 2.7, w: 2.0, h: 0.4, size: 17, color: C.ink, font: serif, bold: true,
  })
  // rotated red stamp
  s.addShape(pptx.ShapeType.roundRect, {
    x: 7.55, y: 3.05, w: 1.55, h: 0.62, rectRadius: 0.08, rotate: -9,
    fill: { color: C.card, transparency: 10 }, line: { color: C.red, width: 2.2 },
  })
  s.addText('可能已过期', {
    x: 7.55, y: 3.16, w: 1.55, h: 0.38, fontFace: serif, fontSize: 15,
    bold: true, color: C.red, align: 'center', rotate: -9, margin: 0,
  })
  body(s, '2024 高赞  ×  2026 现实', {
    x: 6.98, y: 4.5, w: 2.5, h: 0.25, size: 10, color: C.muted2, font: mono, align: 'center',
  })

  addFooter(s, 1)
}

// ============================================================ 2 problem
{
  const s = pptx.addSlide()
  s.background = { color: C.paper }
  s.addText('一篇 2024 年的高赞，今天可能让你白跑', {
    x: 0.55, y: 0.42, w: 8.9, h: 0.6, fontFace: serif, fontSize: 25,
    bold: true, color: C.ink, margin: 0,
  })

  card(s, { x: 0.55, y: 1.35, w: 3.95, h: 2.5, fill: C.redSoft, line: C.redLine })
  s.addShape(pptx.ShapeType.rect, { x: 0.55, y: 1.35, w: 0.06, h: 2.5, fill: { color: C.red }, line: { color: C.red, width: 0 } })
  label(s, '旧回答 · 272 赞 · 2024-07-22', { x: 0.82, y: 1.53, w: 3.4, color: C.red, size: 9 })
  s.addText('“现在开户容易的多，香港银行敞开怀抱欢迎内地人去开户。”', {
    x: 0.82, y: 1.9, w: 3.42, h: 1.25, fontFace: serif, fontSize: 17,
    color: C.ink, lineSpacingMultiple: 1.25, margin: 0, fit: 'shrink',
  })
  body(s, '读完会觉得：带四件套、walk in 就能办。', {
    x: 0.82, y: 3.35, w: 3.4, h: 0.3, size: 10, color: C.muted,
  })

  const items = [
    ['2025-06', '汇丰线下停开内地居民 One，\n只留 100 万港币卓越理财。', C.red],
    ['2025-11', 'App 恢复线上申请，\n90 天内赴港激活。', C.amber],
    ['2026-01', '非港 ID 新户需维持 1 万港币，\n否则每月 100 港币。', C.green],
  ]
  let y = 1.38
  items.forEach(([date, text, color]) => {
    s.addShape(pptx.ShapeType.ellipse, { x: 4.95, y: y + 0.08, w: 0.1, h: 0.1, fill: { color }, line: { color, width: 0 } })
    label(s, date, { x: 5.15, y, w: 0.95, color, size: 9 })
    body(s, text, { x: 6.1, y: y - 0.02, w: 3.35, h: 0.72, size: 10.5, color: C.soft, lineSpacingMultiple: 1.3 })
    y += 0.86
  })

  card(s, { x: 0.55, y: 4.2, w: 8.9, h: 0.82, fill: C.greenSoft, line: C.greenLine })
  body(s, '高赞会在搜索结果里排很多年；真正的更新埋在评论区中后段——\n但很少有人会一条条翻完，我们替你翻。', {
    x: 0.8, y: 4.3, w: 8.4, h: 0.62, size: 12.5, color: C.green, bold: true, lineSpacingMultiple: 1.2,
  })

  addFooter(s, 2)
}

// ============================================================ 3 solution
{
  const s = pptx.addSlide()
  s.background = { color: C.paper }
  s.addText('不跳网页：在你正在看的那篇旁边，做一次审稿', {
    x: 0.55, y: 0.38, w: 8.9, h: 0.55, fontFace: serif, fontSize: 24,
    bold: true, color: C.ink, margin: 0,
  })

  // left: stylized extension panel (large readable text, no tiny screenshot)
  card(s, { x: 0.5, y: 1.08, w: 5.95, h: 4.05, fill: C.card, line: C.line, radius: 0.12 })
  s.addShape(pptx.ShapeType.roundRect, { x: 0.7, y: 1.22, w: 0.22, h: 0.22, rectRadius: 0.06, fill: { color: C.ink }, line: { color: C.ink, width: 0 } })
  s.addText('攻略保鲜期', { x: 0.98, y: 1.17, w: 1.5, h: 0.3, fontFace: serif, fontSize: 15, bold: true, color: C.ink, margin: 0 })
  s.addShape(pptx.ShapeType.roundRect, { x: 2.3, y: 1.22, w: 0.95, h: 0.22, rectRadius: 0.11, fill: { color: C.greenSoft }, line: { color: C.greenLine, width: 0.6 } })
  s.addText('旁批式审稿', { x: 2.3, y: 1.24, w: 0.95, h: 0.18, fontFace: sans, fontSize: 7.5, bold: true, color: C.green, align: 'center', margin: 0 })
  label(s, 'v0.4.2', { x: 5.55, y: 1.23, w: 0.65, color: C.muted2, size: 8, bold: false, align: 'right' })
  s.addShape(pptx.ShapeType.line, { x: 0.7, y: 1.55, w: 5.55, h: 0, line: { color: C.line, width: 0.8 } })

  label(s, 'WHAT CHANGED / 2026', { x: 0.72, y: 1.66, w: 3.0, size: 8.5 })
  body(s, '这篇 2024 高赞，\n已被 2025–2026 年的 3 次变化推翻', {
    x: 0.72, y: 1.86, w: 5.45, h: 0.62, size: 15.5, color: C.ink, font: serif, bold: true, lineSpacingMultiple: 1.05,
  })
  body(s, '它说的“容易、四件套、walk in”只对当时的某些银行成立。', {
    x: 0.72, y: 2.48, w: 5.45, h: 0.28, size: 10, color: C.muted,
  })

  card(s, { x: 0.72, y: 2.83, w: 5.5, h: 1.98, fill: C.paper, line: C.line, radius: 0.1 })
  s.addShape(pptx.ShapeType.rect, { x: 0.72, y: 2.83, w: 0.055, h: 1.98, fill: { color: C.red }, line: { color: C.red, width: 0 } })
  label(s, '01', { x: 0.88, y: 2.95, w: 0.3, color: C.muted2, size: 8.5, bold: false })
  s.addShape(pptx.ShapeType.roundRect, { x: 1.18, y: 2.93, w: 0.55, h: 0.22, rectRadius: 0.11, fill: { color: C.redSoft }, line: { color: C.redSoft, width: 0 } })
  s.addText('高风险', { x: 1.18, y: 2.945, w: 0.55, h: 0.18, fontFace: sans, fontSize: 8, bold: true, color: C.red, align: 'center', margin: 0 })
  s.addShape(pptx.ShapeType.roundRect, { x: 1.78, y: 2.93, w: 0.55, h: 0.22, rectRadius: 0.11, fill: { color: C.amberSoft }, line: { color: C.amberSoft, width: 0 } })
  s.addText('已失效', { x: 1.78, y: 2.945, w: 0.55, h: 0.18, fontFace: sans, fontSize: 8, bold: true, color: C.amber, align: 'center', margin: 0 })
  body(s, '从“敞开怀抱”变成“按银行、账户、渠道、月份拆开”。', {
    x: 0.88, y: 3.2, w: 5.15, h: 0.34, size: 13.5, color: C.ink, font: serif, bold: true,
  })

  // old quote
  card(s, { x: 0.88, y: 3.62, w: 2.45, h: 0.52, fill: C.redSoft, line: C.redLine, radius: 0.06 })
  label(s, '旧回答 · 你正在看的', { x: 0.98, y: 3.66, w: 2.25, color: C.muted2, size: 6.8, bold: false })
  body(s, '现在开户容易的多，香港银行敞开怀抱欢迎内地人去开户。', {
    x: 0.98, y: 3.83, w: 2.25, h: 0.28, size: 8.4, color: C.soft,
  })
  s.addText('→', { x: 3.38, y: 3.72, w: 0.25, h: 0.25, fontFace: serif, fontSize: 13, color: C.green, margin: 0 })
  // new evidence
  card(s, { x: 3.68, y: 3.62, w: 2.4, h: 0.52, fill: C.greenSoft, line: C.greenLine, radius: 0.06 })
  label(s, '2025–2026 · 最新证据', { x: 3.78, y: 3.66, w: 2.2, color: C.muted2, size: 6.8, bold: false })
  body(s, '汇丰 One 线下/线上路径、1 万港币余额、材料清单都变了。', {
    x: 3.78, y: 3.83, w: 2.2, h: 0.28, size: 8.4, color: C.soft,
  })

  // impact / action
  card(s, { x: 0.88, y: 4.2, w: 2.45, h: 0.48, fill: '#faf7ef', line: C.line, radius: 0.06 })
  body(s, '会怎么坑你：直接去网点可能被拒。', { x: 0.98, y: 4.27, w: 2.25, h: 0.34, size: 8.3, color: C.soft, bold: true })
  card(s, { x: 3.68, y: 4.2, w: 2.4, h: 0.48, fill: '#faf7ef', line: C.line, radius: 0.06 })
  body(s, '现在怎么做：先 App 申请，备 1 万港币。', { x: 3.78, y: 4.27, w: 2.2, h: 0.34, size: 8.3, color: C.soft, bold: true })

  // right bullets
  const points = [
    ['01', '就在答案页', '右下角「体检这篇攻略」，右侧 560px 面板，不换站、不重搜。'],
    ['02', '断言（Claim）级差分', '旧说法 → 2026 实际\n→ 会怎么坑你 → 现在怎么做。'],
    ['03', '证据可回源', '每条带编号、日期、原帖链接；点击证据可跳到来源卡片。'],
  ]
  let py = 1.25
  points.forEach(([n, title, text]) => {
    label(s, n, { x: 6.8, y: py, w: 0.35, size: 11 })
    body(s, title, { x: 7.15, y: py - 0.03, w: 2.4, h: 0.3, size: 13, color: C.ink, bold: true })
    body(s, text, { x: 6.8, y: py + 0.3, w: 2.7, h: 0.72, size: 9.5, color: C.muted, lineSpacingMultiple: 1.25 })
    py += 1.05
  })
  card(s, { x: 6.8, y: 4.35, w: 2.65, h: 0.62, fill: C.greenSoft, line: C.greenLine })
  body(s, '零跳转 · 旁批式审稿', { x: 6.95, y: 4.5, w: 2.35, h: 0.3, size: 10.5, color: C.green, bold: true, align: 'center' })

  addFooter(s, 3)
}

// ============================================================ 4 automation
{
  const s = pptx.addSlide()
  s.background = { color: C.paper }
  s.addText('自动化流水线：从页面到证据链，实时跑出来', {
    x: 0.55, y: 0.38, w: 8.9, h: 0.55, fontFace: serif, fontSize: 23,
    bold: true, color: C.ink, margin: 0,
  })

  const steps = [
    ['01', '页面 DOM 抽取', '只读当前页面正文，不爬全站、不绕过登录'],
    ['02', 'Claim 拆解', '抽出可执行断言与旧原话，绑定 claimType'],
    ['03', '知乎官方搜索召回', '按赞同/最新取实时样本 + 精选评论，合并去重'],
    ['04', 'LLM 交叉核验', 'DeepSeek 严格 JSON；证据编号白名单；缺证据=存疑；绝对化承诺默认存疑'],
  ]
  let sy = 1.12
  steps.forEach(([n, title, desc], i) => {
    card(s, { x: 0.55, y: sy, w: 4.45, h: 0.78, fill: C.card, line: C.line, radius: 0.08 })
    label(s, n, { x: 0.72, y: sy + 0.12, w: 0.35, size: 9.5 })
    body(s, title, { x: 1.1, y: sy + 0.08, w: 3.7, h: 0.26, size: 11.5, color: C.ink, bold: true })
    body(s, desc, { x: 1.1, y: sy + 0.36, w: 3.72, h: 0.36, size: 8.8, color: C.muted, lineSpacingMultiple: 1.15 })
    if (i < steps.length - 1) {
      s.addShape(pptx.ShapeType.line, {
        x: 2.78, y: sy + 0.78, w: 0, h: 0.16,
        line: { color: C.green, width: 1.6, endArrowType: 'triangle' },
      })
    }
    sy += 0.94
  })

  // right: three engineering guardrails (directly related to the pipeline)
  label(s, '三道工程护栏', { x: 5.35, y: 0.98, w: 3.0, color: C.green, size: 9 })
  const guards = [
    ['01', '证据编号白名单', '模型只能引用本次搜索样本；编造的编号直接丢弃。'],
    ['02', '缺证据 = 存疑', '证据冲突、来源单一或只覆盖部分人群，不判“仍有效”。'],
    ['03', '绝对化承诺 = 存疑', '“百分百 / 包过 / 一定过”默认存疑，并拆出可参考建议。'],
  ]
  let gy = 1.28
  guards.forEach(([n, title, desc]) => {
    card(s, { x: 5.35, y: gy, w: 4.1, h: 1.05, fill: C.card, line: C.line, radius: 0.08 })
    label(s, n, { x: 5.52, y: gy + 0.13, w: 0.35, size: 9.5 })
    body(s, title, { x: 5.9, y: gy + 0.1, w: 3.35, h: 0.28, size: 12, color: C.ink, bold: true })
    body(s, desc, { x: 5.52, y: gy + 0.45, w: 3.7, h: 0.5, size: 9.5, color: C.muted, lineSpacingMultiple: 1.2 })
    gy += 1.18
  })

  body(s, '已实测 11 篇真实攻略  ·  未来可接入知乎搜索，做成站内「保鲜度」标识', {
    x: 0.55, y: 4.96, w: 8.9, h: 0.3, size: 10.5, color: C.green, bold: true,
  })

  addFooter(s, 4)
}

// ============================================================ 5 closing
{
  const s = pptx.addSlide()
  s.background = { color: C.ink }

  s.addText('我们不是再写一篇攻略，\n是给旧攻略做审稿。', {
    x: 0.75, y: 1.0, w: 6.2, h: 1.7, fontFace: serif, fontSize: 30,
    bold: true, color: C.card, lineSpacingMultiple: 1.18, margin: 0,
  })
  body(s, '高赞不等于最新；补丁也会过期，所以持续复核。', {
    x: 0.8, y: 2.95, w: 6.0, h: 0.35, size: 13, color: 'C9C2B3',
  })
  body(s, '攻略保鲜期 · GuideFresh', {
    x: 0.8, y: 4.1, w: 4.2, h: 0.3, size: 12, color: C.greenSoft, bold: true,
  })
  body(s, '北风吹队 · 冯晋毅', {
    x: 0.8, y: 4.42, w: 4.2, h: 0.25, size: 9.5, color: '9A9488',
  })

  // QR code
  s.addShape(pptx.ShapeType.roundRect, { x: 7.15, y: 1.05, w: 2.15, h: 2.15, rectRadius: 0.12, fill: { color: C.card }, line: { color: C.card, width: 0 } })
  s.addImage({ path: asset('05-qr.png'), x: 7.23, y: 1.13, w: 1.99, h: 1.99 })
  body(s, '扫码打开飞书材料夹\n决赛提交包：扩展 / 演示 / PPT', {
    x: 6.9, y: 3.3, w: 2.65, h: 0.55, size: 9.5, color: 'C9C2B3', align: 'center', lineSpacingMultiple: 1.25,
  })
  s.addText('谢谢', {
    x: 7.0, y: 4.15, w: 2.45, h: 0.5, fontFace: serif, fontSize: 26,
    bold: true, color: C.card, align: 'center', margin: 0,
  })

  addFooter(s, 5, true)
}

const out = resolve(root, 'docs/finals/攻略保鲜期-决赛路演.pptx')
await pptx.writeFile({ fileName: out })
console.log('wrote', out)
